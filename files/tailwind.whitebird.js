// WhiteBird: три скругления и шрифты поверх конфига кабинета.
// Отдельный файл, чтобы обновления tailwind.config.js не ломали патч.
import base from './tailwind.config.js';

const extend = base.theme.extend;

// 12 — мелкие детали, 18 — поля и вложенные плитки, 28 — карточки. Кнопки круглые, см. whitebird.css.
const SMALL = '12px';
const MEDIUM = '18px';
const LARGE = '28px';

export default {
  ...base,
  theme: {
    ...base.theme,
    extend: {
      ...extend,
      borderRadius: {
        ...extend.borderRadius,
        lg: SMALL,
        linear: SMALL,
        xl: MEDIUM,
        '2xl': MEDIUM,
        'linear-lg': MEDIUM,
        '3xl': LARGE,
        '4xl': LARGE,
        bento: LARGE,
      },
      fontFamily: {
        ...extend.fontFamily,
        display: extend.fontFamily.sans,
        mono: ['Twemoji Country Flags', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
};
