"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseProductLine = parseProductLine;
exports.parseProfile = parseProfile;
exports.parseTelemetry = parseTelemetry;
const common_1 = require("@nestjs/common");
const PRODUCT_LINES = ['auto', 'sante', 'habitation'];
function parseProductLine(value) {
    if (typeof value !== 'string' || !PRODUCT_LINES.includes(value)) {
        throw new common_1.BadRequestException(`product_line doit valoir : ${PRODUCT_LINES.join(', ')}`);
    }
    return value;
}
function parseProfile(value) {
    if (!value || typeof value !== 'object')
        throw new common_1.BadRequestException('profile est obligatoire');
    const p = value;
    if (typeof p.age !== 'number' || p.age < 0 || p.age > 120) {
        throw new common_1.BadRequestException('profile.age doit être un nombre entre 0 et 120');
    }
    for (const k of ['dependents', 'claims_last_3_years', 'monthly_income_xof']) {
        if (p[k] !== undefined && (typeof p[k] !== 'number' || p[k] < 0)) {
            throw new common_1.BadRequestException(`profile.${k} doit être un nombre positif`);
        }
    }
    return p;
}
function parseTelemetry(value) {
    if (value === undefined || value === null)
        return {};
    if (typeof value !== 'object')
        throw new common_1.BadRequestException('telemetry doit être un objet');
    const t = value;
    for (const k of ['speeding_ratio', 'night_driving_ratio']) {
        const v = t[k];
        if (v !== undefined && (typeof v !== 'number' || v < 0 || v > 1)) {
            throw new common_1.BadRequestException(`telemetry.${k} doit être compris entre 0 et 1`);
        }
    }
    return t;
}
//# sourceMappingURL=validation.js.map