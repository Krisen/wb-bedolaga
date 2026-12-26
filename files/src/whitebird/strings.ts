import { uiLocale } from '@/utils/uiLocale';

/**
 * Несколько подписей, которых нет в переводах кабинета. Отдельным файлом, а не
 * в src/locales: те меняются в каждом релизе, и патч на них не ложился бы.
 */
type Lang = 'ru' | 'en' | 'zh' | 'fa';

const TEXT = {
  hello: { ru: 'Привет, {name}!', en: 'Hi, {name}!', zh: '你好，{name}！', fa: 'سلام، {name}!' },
  helloNoName: { ru: 'Привет!', en: 'Hi!', zh: '你好！', fa: 'سلام!' },
  manage: { ru: 'Управлять', en: 'Manage', zh: '管理', fa: 'مدیریت' },
  spent: {
    ru: '{value} за период',
    en: '{value} used',
    zh: '已用 {value}',
    fa: '{value} مصرف شده',
  },
  // Короткие надписи: кнопка стоит в одной строке со сроком.
  connect: { ru: 'Подключить', en: 'Connect', zh: '连接', fa: 'اتصال' },
  turnOn: { ru: 'Включить', en: 'Turn on', zh: '开启', fa: 'فعال‌سازی' },
  buyMore: { ru: 'Докупить', en: 'Buy more', zh: '加购', fa: 'خرید بیشتر' },
  tryFree: {
    ru: 'Попробуйте бесплатно',
    en: 'Try for free',
    zh: '免费试用',
    fa: 'رایگان امتحان کنید',
  },
  skipTrial: {
    ru: 'Сразу выбрать тариф',
    en: 'Choose a plan now',
    zh: '直接选择套餐',
    fa: 'انتخاب مستقیم تعرفه',
  },
  otherTariff: {
    ru: 'Выбрать другой тариф',
    en: 'Choose another plan',
    zh: '选择其他套餐',
    fa: 'انتخاب تعرفه دیگر',
  },
  more: { ru: 'Подробнее', en: 'More', zh: '更多', fa: 'بیشتر' },
  less: { ru: 'Свернуть', en: 'Less', zh: '收起', fa: 'کمتر' },
  current: { ru: 'Текущий', en: 'Current', zh: '当前', fa: 'فعلی' },
  fromBalance: {
    ru: 'С баланса, за {days} до окончания',
    en: 'From balance, {days} before expiry',
    zh: '到期前 {days}从余额扣款',
    fa: 'از موجودی، {days} پیش از پایان',
  },
  chargeEvery: {
    ru: 'Списывать раз в',
    en: 'Charge every',
    zh: '扣款周期',
    fa: 'برداشت هر',
  },
  connectAutopay: {
    ru: 'Подключить автоплатёж',
    en: 'Set up autopay',
    zh: '开通自动付款',
    fa: 'فعال‌سازی پرداخت خودکار',
  },
  ended: { ru: 'Закончилась', en: 'Expired', zh: '已到期', fa: 'پایان یافت' },
  endedTrial: { ru: 'Закончился', en: 'Expired', zh: '已到期', fa: 'پایان یافت' },
  lessThanHour: { ru: 'Меньше часа', en: 'Under an hour', zh: '不到一小时', fa: 'کمتر از یک ساعت' },
} as const;

const UNITS = {
  day: {
    ru: { one: 'день', few: 'дня', other: 'дней' },
    en: { one: 'day', other: 'days' },
    zh: { other: '天' },
    fa: { other: 'روز' },
  },
  hour: {
    ru: { one: 'час', few: 'часа', other: 'часов' },
    en: { one: 'hour', other: 'hours' },
    zh: { other: '小时' },
    fa: { other: 'ساعت' },
  },
} as const satisfies Record<string, Record<Lang, { other: string; one?: string; few?: string }>>;

const DAY_MS = 86_400_000;
/** Дальше этого срока «18 января» без года уже непонятно. */
const YEAR_NEEDED_DAYS = 300;

function lang(): Lang {
  const code = uiLocale().slice(0, 2);
  return code === 'ru' || code === 'zh' || code === 'fa' ? code : 'en';
}

export function wbText(key: keyof typeof TEXT, vars: Record<string, string> = {}): string {
  return TEXT[key][lang()].replace(/\{(\w+)\}/g, (_, name: string) => vars[name] ?? '');
}

/** «24 дня», «5 часов»: число и слово не разрываются переносом. */
export function wbDuration(count: number, unit: keyof typeof UNITS): string {
  const forms: { other: string; one?: string; few?: string } = UNITS[unit][lang()];
  const rule = new Intl.PluralRules(uiLocale()).select(count);
  const word = (rule === 'one' ? forms.one : rule === 'few' ? forms.few : undefined) ?? forms.other;
  return `${count}\u00A0${word}`;
}

/** Сколько осталось: дни, в последний день часы. */
export function wbTimeLeft(daysLeft: number, hoursLeft: number): string {
  if (daysLeft > 0) return wbDuration(daysLeft, 'day');
  return hoursLeft > 0 ? wbDuration(hoursLeft, 'hour') : wbText('lessThanHour');
}

/** «18 января», в последний день со временем, для далёких дат с годом. */
export function wbDate(iso: string, withTime = false): string {
  const date = new Date(iso);
  const far = Math.abs(date.getTime() - Date.now()) > YEAR_NEEDED_DAYS * DAY_MS;
  return date.toLocaleString(uiLocale(), {
    day: 'numeric',
    month: 'long',
    ...(far && { year: 'numeric' }),
    ...(withTime && { hour: '2-digit', minute: '2-digit' }),
  });
}

/** «200,00 ₽» → «200 ₽»: в крупной цене нулевые копейки только мешают. */
export function trimZeroCents(price: string): string {
  return price.replace(/[.,]00(?!\d)/, '');
}
