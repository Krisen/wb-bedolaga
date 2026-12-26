import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { SubscriptionMirrorSelector } from '@/components/connection/SubscriptionMirrorSelector';
import { cn } from '@/lib/utils';
import { needsTariff, planTitle, tariffSelectionPath } from '@/utils/legacySubscription';
import type { Subscription } from '@/types';
import { WbPlan } from './WbPlan';
import { isEndingSoon } from './endingSoon';
import { wbDate, wbText, wbTimeLeft } from './strings';

interface WbActivePlanProps {
  subscription: Subscription;
  connectedDevices: number;
  /**
   * Продление и смена тарифа, только на экране подписки. Там же ниже есть
   * устройства и выбор зеркала, поэтому ссылки на них плитка не показывает.
   */
  actions?: ReactNode;
}

/** Действующая подписка: одна главная кнопка и, если нужно, тихая ссылка под плиткой. */
export function WbActivePlan({ subscription, connectedDevices, actions }: WbActivePlanProps) {
  const { t } = useTranslation();
  const { id, days_left: daysLeft, is_trial: isTrial } = subscription;

  const devicesFull =
    subscription.device_limit > 0 && connectedDevices >= subscription.device_limit;
  const canConnect = !!subscription.subscription_url && !devicesFull;
  const connectPath = `/connection?sub=${id}`;

  // Пробному сначала нужно подключиться, а выбор тарифа всегда под рукой ссылкой.
  const renewFirst = isEndingSoon(subscription);
  const requiresTariff = needsTariff(subscription);

  return (
    <>
      <WbPlan
        label={isTrial ? t('subscription.trialStatus') : planTitle(subscription, t)}
        value={wbTimeLeft(daysLeft, subscription.hours_left)}
        sub={t('dashboard.validUntil', { date: wbDate(subscription.end_date, daysLeft <= 0) })}
        warn={renewFirst}
      >
        {renewFirst && !actions ? (
          <Link
            to={requiresTariff ? tariffSelectionPath(id) : `/subscriptions/${id}/renew`}
            className="wb-cta"
          >
            {requiresTariff
              ? t('subscription.cta.moveToTariff')
              : t('dashboard.expired.quickRenew')}
          </Link>
        ) : canConnect ? (
          // Главная кнопка на экране одна: пора продлевать — значит, это не «Подключить».
          <Link
            to={connectPath}
            className={cn('wb-cta', renewFirst && 'wb-cta-quiet')}
            data-onboarding="connect-devices"
          >
            {wbText('connect')}
          </Link>
        ) : (
          // Свободных мест нет: ведём туда, где лишнее устройство можно отключить.
          devicesFull &&
          !actions && (
            <Link to={`/subscriptions/${id}`} className="wb-cta wb-cta-quiet">
              {t('subscription.devices')}
            </Link>
          )
        )}
        {actions}
      </WbPlan>

      {isTrial && !actions && (
        <Link
          to={requiresTariff ? tariffSelectionPath(id) : '/subscription/purchase'}
          className="wb-link"
        >
          {t('subscription.trialInfo.upgradeNow')}
        </Link>
      )}
      {renewFirst && canConnect && !actions && (
        <Link to={connectPath} className="wb-link" data-onboarding="connect-devices">
          {t('dashboard.connectDevice')}
        </Link>
      )}

      {/* Показывается, только если в боте настроены зеркала ссылки. */}
      {!actions && canConnect && (
        <SubscriptionMirrorSelector
          subscriptionId={id}
          hidden={subscription.hide_subscription_link}
        />
      )}
    </>
  );
}
