"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryService = exports.MAX_EVENTS_PER_BATCH = void 0;
const common_1 = require("@nestjs/common");
exports.MAX_EVENTS_PER_BATCH = 5000;
const MAX_EVENTS_PER_CUSTOMER = 10000;
// Opportunité « HAUT DÉBIT » : ingestion de flux volumineux issus des objets
// connectés. Stockage en mémoire pour le MVP, à remplacer par une file de
// messages et une base de séries temporelles.
let TelemetryService = class TelemetryService {
    constructor() {
        this.store = new Map();
    }
    ingest(orgId, events) {
        let accepted = 0;
        const errors = [];
        events.forEach((e, i) => {
            const problem = this.validate(e);
            if (problem) {
                if (errors.length < 20)
                    errors.push(`événement ${i} : ${problem}`);
                return;
            }
            const key = `${orgId}:${e.customer_id}`;
            const list = this.store.get(key) ?? [];
            list.push(e);
            if (list.length > MAX_EVENTS_PER_CUSTOMER)
                list.splice(0, list.length - MAX_EVENTS_PER_CUSTOMER);
            this.store.set(key, list);
            accepted++;
        });
        return { accepted, rejected: events.length - accepted, errors };
    }
    summary(orgId, customerId) {
        var _a;
        const events = this.store.get(`${orgId}:${customerId}`) ?? [];
        const byType = {};
        for (const e of events) {
            const s = (byType[_a = e.type] ?? (byType[_a] = { count: 0, avg_value: null }));
            s.count++;
            if (typeof e.value === 'number') {
                s.avg_value = s.avg_value === null ? e.value : s.avg_value + (e.value - s.avg_value) / s.count;
            }
        }
        return { customer_id: customerId, total_events: events.length, by_type: byType };
    }
    validate(e) {
        if (!e || typeof e !== 'object')
            return 'format invalide';
        if (!e.device_id)
            return 'device_id manquant';
        if (!e.customer_id)
            return 'customer_id manquant';
        if (!e.type)
            return 'type manquant';
        if (!e.timestamp || Number.isNaN(Date.parse(e.timestamp)))
            return 'timestamp invalide';
        if (e.value !== undefined && typeof e.value !== 'number')
            return 'value doit être un nombre';
        return null;
    }
};
exports.TelemetryService = TelemetryService;
exports.TelemetryService = TelemetryService = __decorate([
    (0, common_1.Injectable)()
], TelemetryService);
//# sourceMappingURL=telemetry.service.js.map