import { useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { wbText } from './strings';

/**
 * Описание тарифа из админки. Коротко, чтобы карточки были ровными,
 * целиком по кнопке. Кнопка есть, только если текст не поместился.
 */
export function WbTariffText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [isCut, setIsCut] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const measure = () => setIsCut(el.scrollHeight > el.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [open]);

  return (
    <div className="wb-tariff-text">
      <p ref={ref} className={cn(!open && 'wb-tariff-text-short')}>
        {text}
      </p>
      {(isCut || open) && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {wbText(open ? 'less' : 'more')}
        </button>
      )}
    </div>
  );
}
