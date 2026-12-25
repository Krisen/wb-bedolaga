import type { Subscription, SubscriptionListItem } from '@/types';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** Подписка из списка в том виде, который ждёт карточка главного экрана. */
export function fromListItem(item: SubscriptionListItem): Subscription {
  const left = item.end_date ? Math.max(0, new Date(item.end_date).getTime() - Date.now()) : 0;
  const limit = item.traffic_limit_gb;
  return {
    ...item,
    start_date: '',
    end_date: item.end_date ?? '',
    days_left: Math.floor(left / DAY_MS),
    hours_left: Math.floor((left % DAY_MS) / HOUR_MS),
    minutes_left: Math.floor((left % HOUR_MS) / 60_000),
    time_left_display: '',
    traffic_used_percent: limit > 0 ? Math.min(100, (item.traffic_used_gb / limit) * 100) : 0,
    connected_squads: item.connected_squads ?? [],
    servers: [],
    autopay_days_before: 0,
    hide_subscription_link: false,
    is_active: true,
    is_expired: false,
    is_limited: false,
    tariff_id: item.tariff_id ?? undefined,
    tariff_name: item.tariff_name ?? undefined,
  };
}
