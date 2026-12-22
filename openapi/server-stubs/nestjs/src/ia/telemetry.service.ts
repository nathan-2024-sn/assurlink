import { Injectable } from '@nestjs/common';
import { TelemetryEvent } from './ia.types';

export const MAX_EVENTS_PER_BATCH = 5000;
const MAX_EVENTS_PER_CUSTOMER = 10000;
// Borne la mémoire du MVP : au-delà, l'assuré le plus ancien est oublié.
const MAX_TRACKED_CUSTOMERS = 1000;

// Opportunité « HAUT DÉBIT » : ingestion de flux volumineux issus des objets
// connectés. Stockage en mémoire pour le MVP, à remplacer par une file de
// messages et une base de séries temporelles.
@Injectable()
export class TelemetryService {
  private readonly store = new Map<string, TelemetryEvent[]>();

  ingest(orgId: string, events: TelemetryEvent[]): { accepted: number; rejected: number; errors: string[] } {
    let accepted = 0;
    const errors: string[] = [];
    events.forEach((e, i) => {
      const problem = this.validate(e);
      if (problem) {
        if (errors.length < 20) errors.push(`événement ${i} : ${problem}`);
        return;
      }
      const key = JSON.stringify([orgId, e.customer_id]);
      let list = this.store.get(key);
      if (!list) {
        if (this.store.size >= MAX_TRACKED_CUSTOMERS) {
          const oldest = this.store.keys().next().value;
          if (oldest !== undefined) this.store.delete(oldest);
        }
        list = [];
      }
      list.push({ device_id: e.device_id, customer_id: e.customer_id, type: e.type, value: e.value, timestamp: e.timestamp });
      if (list.length > MAX_EVENTS_PER_CUSTOMER) list.splice(0, list.length - MAX_EVENTS_PER_CUSTOMER);
      this.store.set(key, list);
      accepted++;
    });
    return { accepted, rejected: events.length - accepted, errors };
  }

  summary(orgId: string, customerId: string) {
    const events = this.store.get(JSON.stringify([orgId, customerId])) ?? [];
    // Objet sans prototype : un type d'événement nommé « __proto__ » reste une simple clé.
    const byType: Record<string, { count: number; avg_value: number | null }> = Object.create(null);
    for (const e of events) {
      const s = (byType[e.type] ??= { count: 0, avg_value: null });
      s.count++;
      if (typeof e.value === 'number') {
        s.avg_value = s.avg_value === null ? e.value : s.avg_value + (e.value - s.avg_value) / s.count;
      }
    }
    return { customer_id: customerId, total_events: events.length, by_type: byType };
  }

  private validate(e: TelemetryEvent): string | null {
    if (!e || typeof e !== 'object') return 'format invalide';
    if (!e.device_id || typeof e.device_id !== 'string') return 'device_id manquant';
    if (!e.customer_id || typeof e.customer_id !== 'string') return 'customer_id manquant';
    if (!e.type || typeof e.type !== 'string') return 'type manquant';
    if (typeof e.timestamp !== 'string' || Number.isNaN(Date.parse(e.timestamp))) return 'timestamp invalide';
    if (e.value !== undefined && (typeof e.value !== 'number' || !Number.isFinite(e.value))) {
      return 'value doit être un nombre';
    }
    return null;
  }
}
