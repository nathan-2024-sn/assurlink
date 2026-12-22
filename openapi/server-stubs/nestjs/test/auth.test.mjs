import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';

const AUD = 'https://api.test';
const PORTS = { ok: 3461, unconfigured: 3462, down: 3463 };
const servers = [];
let idp, issuer, good, other;

const base = (name) => `http://127.0.0.1:${PORTS[name]}/api/v1`;

async function start(name, env) {
  const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('AUTH_')));
  const child = spawn(process.execPath, ['dist/main.js'], { env: { ...clean, PORT: PORTS[name], ...env } });
  servers.push(child);
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(`${base(name)}/health`)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`serveur ${name} non démarré`);
}

function token({ key = good.privateKey, alg = 'RS256', iss = issuer, aud = AUD, exp = '5m', sub = 'u1', claims = { org_id: 'org-a' } } = {}) {
  const jwt = new SignJWT(claims).setProtectedHeader({ alg, kid: 'k1' }).setIssuer(iss).setAudience(aud);
  if (sub) jwt.setSubject(sub);
  if (exp) jwt.setExpirationTime(exp);
  return jwt.sign(key);
}

const call = (path, jwt, init = {}, name = 'ok') =>
  fetch(base(name) + path, {
    ...init,
    headers: { 'content-type': 'application/json', ...(jwt ? { authorization: `Bearer ${jwt}` } : {}), ...init.headers },
  });

const quote = (org, jwt, headers = {}) =>
  call(`/organizations/${org}/quotes/instant`, jwt, {
    method: 'POST',
    headers,
    body: JSON.stringify({ product_line: 'auto', profile: { age: 30 } }),
  });

before(async () => {
  good = await generateKeyPair('RS256');
  other = await generateKeyPair('RS256');
  const jwk = { ...(await exportJWK(good.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
  idp = createServer((_, res) => res.setHeader('content-type', 'application/json').end(JSON.stringify({ keys: [jwk] })));
  await new Promise((r) => idp.listen(0, '127.0.0.1', r));
  issuer = `http://127.0.0.1:${idp.address().port}/`;
  await Promise.all([
    start('ok', { AUTH_ISSUER: issuer, AUTH_AUDIENCE: AUD }),
    start('unconfigured', {}),
    start('down', { AUTH_ISSUER: issuer, AUTH_AUDIENCE: AUD, AUTH_JWKS_URI: 'http://127.0.0.1:9/jwks' }),
  ]);
});

after(() => {
  servers.forEach((s) => s.kill());
  idp?.close();
});

test('la santé et la racine restent publiques', async () => {
  assert.equal((await call('/health')).status, 200);
  assert.equal((await fetch(`http://127.0.0.1:${PORTS.ok}/`)).status, 200);
});

test('toutes les routes métier refusent une requête sans jeton', async () => {
  const routes = [
    ['GET', '/users/me'],
    ['POST', '/organizations/org-a/quotes'],
    ['POST', '/organizations/org-a/quotes/instant'],
    ['POST', '/organizations/org-a/ia/risk-assessments'],
    ['POST', '/organizations/org-a/ia/personalized-offers'],
    ['POST', '/organizations/org-a/ia/telemetry/events'],
    ['GET', '/organizations/org-a/ia/telemetry/customers/c1/summary'],
  ];
  for (const [method, path] of routes) assert.equal((await call(path, null, { method })).status, 401, path);
});

test('un jeton valide donne accès à son organisation', async () => {
  const jwt = await token();
  assert.equal((await quote('org-a', jwt)).status, 201);
  assert.deepEqual(await (await call('/users/me', jwt)).json(), { id: 'u1', email: null, organizations: ['org-a'] });
});

test("un jeton valide ne donne pas accès à une autre organisation", async () => {
  assert.equal((await quote('org-b', await token())).status, 403);
  assert.equal((await quote('org-a', await token({ claims: {} }))).status, 403);
});

test('les jetons falsifiés, expirés ou mal destinés sont refusés', async () => {
  const cases = {
    signature: await token({ key: other.privateKey }),
    hs256: await token({ key: new TextEncoder().encode('x'.repeat(32)), alg: 'HS256' }),
    expiré: await token({ exp: Math.floor(Date.now() / 1000) - 60 }),
    'sans expiration': await token({ exp: null }),
    'sans sujet': await token({ sub: null }),
    émetteur: await token({ iss: 'https://autre.test/' }),
    audience: await token({ aud: 'autre' }),
    'alg none': `${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from('{"sub":"u1"}').toString('base64url')}.`,
    illisible: 'abc',
  };
  for (const [name, jwt] of Object.entries(cases)) assert.equal((await quote('org-a', jwt)).status, 401, name);
});

test("une clé d'idempotence ne traverse pas les organisations", async () => {
  const jwt = await token({ claims: { org_id: ['a', 'a:b'] } });
  const one = await (await quote('a:b', jwt, { 'idempotency-key': 'c' })).json();
  const two = await (await quote('a', jwt, { 'idempotency-key': 'b:c' })).json();
  assert.notEqual(one.id, two.id);
});

test("sans configuration ou sans fournisseur joignable, l'API refuse l'accès", async () => {
  const jwt = await token();
  for (const name of ['unconfigured', 'down']) assert.equal((await call('/users/me', jwt, {}, name)).status, 503, name);
});

test("le claim d'organisation accepte un nom exact ou un chemin", async () => {
  const { readOrganizations } = (await import('../dist/auth/token.service.js')).default;
  assert.deepEqual(readOrganizations({ 'https://assurlink.sn/orgs': ['x'] }, 'https://assurlink.sn/orgs'), ['x']);
  assert.deepEqual(readOrganizations({ app_metadata: { org_id: 'y' } }, 'app_metadata.org_id'), ['y']);
  assert.deepEqual(readOrganizations({}, 'constructor.name'), []);
});
