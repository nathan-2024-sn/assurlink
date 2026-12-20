import { Injectable } from '@nestjs/common';
import { TelemetryEvent } from './ia.types';

export const MAX_EVENTS_PER_BATCH = 5000;
const MAX_EVENTS_PER_CUSTOMER = 10000;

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
      const key = `${orgId}:${e.customer_id}`;
      const list = this.store.get(key) ?? [];
      list.push(e);
      if (list.length > MAX_EVENTS_PER_CUSTOMER) list.splice(0, list.length - MAX_EVENTS_PER_CUSTOMER);
      this.store.set(key, list);
      accepted++;
    });
    return { accepted, rejected: events.length - accepted, errors };
  }

  summary(orgId: string, customerId: string) {
    const events = this.store.get(`${orgId}:${customerId}`) ?? [];
    const byType: Record<string, { count: number; avg_value: number | null }> = {};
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
    if (!e.device_id) return 'device_id manquant';
    if (!e.customer_id) return 'customer_id manquant';
    if (!e.type) return 'type manquant';
    if (!e.timestamp || Number.isNaN(Date.parse(e.timestamp))) return 'timestamp invalide';
    if (e.value !== undefined && typeof e.value !== 'number') return 'value doit être un nombre';
    return null;
  }
}
