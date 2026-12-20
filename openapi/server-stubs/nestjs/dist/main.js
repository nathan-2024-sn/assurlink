"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    // Lots de télémétrie IoT volumineux (jusqu'à 5 000 événements par requête).
    app.useBodyParser('json', { limit: '5mb' });
    // La racine « / » reste hors préfixe pour servir la page d'accueil de l'API.
    app.setGlobalPrefix('api/v1', { exclude: ['/'] });
    app.enableCors();
    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
    await app.listen(port);
    console.log(`Server running on http://localhost:${port}/api/v1`);
}
bootstrap();
//# sourceMappingURL=main.js.map