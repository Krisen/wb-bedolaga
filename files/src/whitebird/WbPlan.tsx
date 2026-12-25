import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface WbPlanProps {
  /** Подпись сверху: тариф или «Пробный период». */
  label: ReactNode;
  /** Крупно: сколько осталось. */
  value: ReactNode;
  sub?: ReactNode;
  /** Срок на исходе или вышел: значение оранжевое. */
  warn?: boolean;
  /** Вместо числа слова («Закончилась»): чуть мельче, чтобы кнопка осталась рядом. */
  words?: boolean;
  /** Одна кнопка справа. Не поместилась — встаёт под текст во всю ширину. */
  children?: ReactNode;
}

/**
 * Главный блок экрана. Устроен как плитки под ним: подпись, значение,
 * пояснение по одной линии, справа одна кнопка.
 */
export function WbPlan({ label, value, sub, warn = false, words = false, children }: WbPlanProps) {
  return (
    <section className={cn('wb-plan', warn && 'wb-plan-warn', words && 'wb-plan-words')}>
      <div className="wb-plan-text">
        <h2 className="wb-tile-label">{label}</h2>
        <div className="wb-plan-value">{value}</div>
        {sub && <div className="wb-tile-sub">{sub}</div>}
      </div>
      {children}
    </section>
  );
}
