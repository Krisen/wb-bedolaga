import type { Subscription } from '@/types';

/** За сколько дней до конца главной кнопкой становится «Продлить». */
const ENDING_SOON_DAYS = 3;

/** Пора продлевать. Суточный тариф продлевается сам, у пробного продления нет. */
export function isEndingSoon(
  subscription: Pick<Subscription, 'days_left' | 'is_daily' | 'is_trial'>,
): boolean {
  return (
    subscription.days_left <= ENDING_SOON_DAYS && !subscription.is_daily && !subscription.is_trial
  );
}
