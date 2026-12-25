import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { SubscriptionMirrorSelector } from '@/components/connection/SubscriptionMirrorSelector';
import { needsTariff, planTitle, tariffSelectionPath } from '@/utils/legacySubscription';
import type { Subscription } from '@/types';
import { WbPlan } from './WbPlan';
import { wbDate, wbText, wbTimeLeft } from './strings';

/** За сколько дней до конца главной кнопкой становится «Продлить». */
const ENDING_SOON_DAYS = 3;

interface WbActivePlanProps {
  subscription: Subscription;
  connectedDevices: number;
  /** Экран самой подписки: устройства и выбор зеркала там уже есть ниже. */
  onSubscriptionPage?: boolean;
}

/** Действующая подписка: одна главная кнопка и, если нужно, тихая ссылка под плиткой. */
export function WbActivePlan({
  subscription,
  connectedDevices,
  onSubscriptionPage = false,
}: WbActivePlanProps) {
  const { t } = useTranslation();
  const { id, days_left: daysLeft, is_trial: isTrial } = subscription;

  const devicesFull =
    subscription.device_limit > 0 && connectedDevices >= subscription.device_limit;
  const canConnect = !!subscription.subscription_url && !devicesFull;
  const connectPath = `/connection?sub=${id}`;

  // Суточный тариф продлевается сам. Пробному сначала нужно подключиться,
  // а выбор тарифа всегда под рукой ссылкой.
  const endingSoon = daysLeft <= ENDING_SOON_DAYS && !subscription.is_daily;
  const renewFirst = endingSoon && !isTrial;
  const requiresTariff = needsTariff(subscription);

  return (
    <>
      <WbPlan
        label={isTrial ? t('subscription.trialStatus') : planTitle(subscription, t)}
        value={wbTimeLeft(daysLeft, subscription.hours_left)}
        sub={t('dashboard.validUntil', { date: wbDate(subscription.end_date, daysLeft <= 0) })}
        warn={renewFirst}
      >
        {renewFirst ? (
          <Link
            to={requiresTariff ? tariffSelectionPath(id) : `/subscriptions/${id}/renew`}
            className="wb-cta"
          >
            {requiresTariff
              ? t('subscription.cta.moveToTariff')
              : t('dashboard.expired.quickRenew')}
          </Link>
        ) : canConnect ? (
          <Link to={connectPath} className="wb-cta" data-onboarding="connect-devices">
            {wbText('connect')}
          </Link>
        ) : (
          // Свободных мест нет: ведём туда, где лишнее устройство можно отключить.
          devicesFull &&
          !onSubscriptionPage && (
            <Link to={`/subscriptions/${id}`} className="wb-cta wb-cta-quiet">
              {t('subscription.devices')}
            </Link>
          )
        )}
      </WbPlan>

      {isTrial && (
        <Link
          to={requiresTariff ? tariffSelectionPath(id) : '/subscription/purchase'}
          className="wb-link"
        >
          {t('subscription.trialInfo.upgradeNow')}
        </Link>
      )}
      {renewFirst && canConnect && (
        <Link to={connectPath} className="wb-link" data-onboarding="connect-devices">
          {t('dashboard.connectDevice')}
        </Link>
      )}

      {/* Показывается, только если в боте настроены зеркала ссылки. */}
      {!onSubscriptionPage && canConnect && (
        <SubscriptionMirrorSelector
          subscriptionId={id}
          hidden={subscription.hide_subscription_link}
        />
      )}
    </>
  );
}
