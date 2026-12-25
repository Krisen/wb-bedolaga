import type { ReactNode } from 'react';

interface WbTileProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  /** Кнопка или стрелка справа сверху. */
  children?: ReactNode;
}

/** Плитка: подпись, крупное значение, пояснение. */
export function WbTile({ icon, label, value, sub, children }: WbTileProps) {
  return (
    <div className="wb-tile">
      <div className="wb-tile-head">
        <span className="wb-tile-icon" aria-hidden="true">
          {icon}
        </span>
        {children}
      </div>
      <div className="wb-tile-label">{label}</div>
      <div className="wb-tile-value">{value}</div>
      {sub && <div className="wb-tile-sub">{sub}</div>}
    </div>
  );
}
