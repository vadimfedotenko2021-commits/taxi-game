import { createContext, useContext } from 'react';

export type Lang = 'ru' | 'en' | 'uk';

export const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'uk', label: 'Українська', flag: '🇺🇦' },
];

type Dict = Record<string, string>;

const ru: Dict = {
  'app.loading': 'Загружаем игру...',
  'app.error.title': 'Не удалось запустить игру',
  'app.error.noPlayer': 'Игрок не найден',
  'app.demo': 'Демо-режим (вне Telegram). Прогресс сохраняется за этим браузером.',
  'start.title': 'Такси-симулятор',
  'start.subtitle': 'Стань лучшим таксистом города',
  'start.button': 'Старт',
  'start.tagline': 'Зарабатывай, прокачивай машины, поднимайся в рейтинге',
  'nav.home': 'Дом',
  'nav.orders': 'Заказы',
  'nav.garage': 'Гараж',
  'nav.shop': 'Магазин',
  'nav.service': 'Сервис',
  'nav.rating': 'Рейтинг',
  'nav.settings': 'Настройки',
  'home.balance': 'Баланс',
  'home.takeOrders': 'Брать заказы',
  'home.takeOrdersDesc': 'Зарабатывай монеты и опыт',
  'home.garage': 'Гараж',
  'home.garageDesc': 'Машины в коллекции:',
  'home.shop': 'Магазин',
  'home.shopDesc': 'Допы и улучшения',
  'home.service': 'Сервис',
  'home.serviceDesc': 'Заправка и ремонт',
  'home.rating': 'Рейтинг',
  'home.ratingDesc': 'Топ игроков',
  'home.career': 'Карьера',
  'home.level': 'Уровень',
  'home.trips': 'Поездок',
  'home.earned': 'Заработано',
  'home.noCar': 'Машина не выбрана',
  'home.openGarage': 'Открыть гараж',
  'home.fuelLow': 'Мало бензина — заправьтесь',
  'home.conditionLow': 'Машина требует ремонта',
  'home.tier': 'Уровень',
  'header.trips': 'поездок',
  'header.xp': 'Опыт',
  'header.fuel': 'Бензин',
  'header.condition': 'Состояние',
  'header.speed': 'Скорость',
  'header.comfort': 'Комфорт',
  'header.bonus': 'Бонус',
  'orders.title': 'Доступные заказы',
  'orders.subtitle': 'Выберите поездку и заработайте',
  'orders.refresh': 'Обновить',
  'orders.empty': 'Заказов нет',
  'orders.loadOrders': 'Загрузить заказы',
  'orders.passenger': 'Пассажир',
  'orders.accept': 'Принять заказ',
  'orders.inTransit': 'В пути...',
  'orders.newOrdersLoaded': 'Новые заказы загружены.',
  'orders.emptyTank': 'Бак пуст — заправьтесь на экране «Сервис».',
  'orders.trip': 'Поездка',
  'orders.remaining': 'Осталось',
  'orders.vip': 'ВИП',
  'orders.passengers': 'пассажиров',
  'orders.needSeats': 'Нужно мест:',
  'garage.title': 'Гараж',
  'garage.owned': 'В коллекции',
  'garage.buy': 'Купить',
  'garage.select': 'Выбрать',
  'garage.selected': 'Выбрано',
  'garage.locked': 'Требуется уровень',
  'garage.cantAfford': 'Не хватает',
  'garage.coins': 'монет',
  'garage.bought': 'Куплена!',
  'garage.selectedMsg': 'Машина выбрана',
  'garage.all': 'Все',
  'garage.cat.economy': 'Эконом',
  'garage.cat.sedan': 'Седан',
  'garage.cat.suv': 'Внедорожник',
  'garage.cat.luxury': 'Люкс',
  'garage.cat.sport': 'Спорт',
  'garage.cat.electric': 'Электро',
  'garage.cat.van': 'Минивэн',
  'garage.seats': 'мест',
  'shop.title': 'Магазин допов',
  'shop.installed': 'Установлено:',
  'shop.from': 'из',
  'shop.vipTitle': 'ВИП-клиенты',
  'shop.vipDesc': 'С определённым шансом среди заказов появляются ВИП-клиенты — они платят в 3-7 раза больше обычного тарифа и дают двойной опыт. Допы из категории «Заработок» повышают этот шанс.',
  'shop.fuel': 'Топливо',
  'shop.comfort': 'Комфорт',
  'shop.earnings': 'Заработок',
  'shop.durability': 'Прочность',
  'shop.install': 'Установить',
  'shop.requiresLevel': 'Требуется уровень',
  'shop.notEnough': 'Не хватает',
  'shop.coins': 'монет',
  'shop.clickToInstall': 'Нажмите, чтобы установить',
  'shop.insufficient': 'Недостаточно денег для покупки.',
  'shop.skillTitle': 'Тренировка вождения',
  'shop.skillDesc': 'Повысьте уровень вождения за монеты — выше навык, довольнее пассажиры.',
  'shop.skillCurrent': 'Текущий уровень:',
  'shop.skillMax': 'Максимум достигнут!',
  'shop.skillBuy': 'Купить',
  'shop.skillBoost': 'бонус к навыку',
  'service.title': 'Сервис',
  'service.refuel': 'Заправить',
  'service.repair': 'Ремонт',
  'service.fullTank': 'Полный бак',
  'service.refuelCost': 'Стоимость заправки',
  'service.repairCost': 'Стоимость ремонта',
  'service.refueled': 'Машина заправлена!',
  'service.repaired': 'Машина отремонтирована!',
  'service.noMoney': 'Недостаточно денег.',
  'rating.title': 'Рейтинг игроков',
  'rating.subtitle': 'Топ водителей по заработку',
  'rating.you': 'Вы',
  'rating.rank': 'Место',
  'rating.player': 'Игрок',
  'rating.earnings': 'Заработано',
  'rating.empty': 'Пока нет данных',
  'skill.title': 'Уровень вождения',
  'skill.satisfaction': 'Настроение пассажира',
  'tutorial.skip': 'Пропустить',
  'tutorial.next': 'Далее',
  'tutorial.back': 'Назад',
  'tutorial.start': 'Поехали!',
  'tutorial.step1Title': 'Добро пожаловать, таксист!',
  'tutorial.step1Desc': 'Это симулятор такси. Вы будете возить пассажиров, зарабатывать монеты, покупать новые машины и прокачивать свою карьеру.',
  'tutorial.step2Title': 'Заказы',
  'tutorial.step2Desc': 'На вкладке «Заказы» выбирайте пассажира и нажимайте «Принять заказ». За каждую поездку вы получаете монеты, опыт и улучшение рейтинга. Иногда попадаются ВИП-клиенты — они платят в несколько раз больше!',
  'tutorial.step3Title': 'Гараж',
  'tutorial.step3Desc': 'Заработав достаточно монет, покупайте новые машины в «Гараже». Каждая машина быстрее, комфортнее и даёт больший бонус к тарифу. Для покупки нужен определённый уровень.',
  'tutorial.step4Title': 'Магазин допов',
  'tutorial.step4Desc': 'В «Магазине» можно купить улучшения: увеличенный бак, экономные форсунки, усиленную подвеску и бейджи, повышающие шанс ВИП-клиентов. Допы работают автоматически.',
  'tutorial.step5Title': 'Сервис',
  'tutorial.step5Desc': 'Бензин и состояние машины расходуются при поездках. На вкладке «Сервис» заправляйте бак и ремонтируйте машину. Без бензина или сломанная машина — заказы недоступны.',
  'tutorial.step6Title': 'Рейтинг и рост',
  'tutorial.step6Desc': 'Опыт повышает ваш уровень, открывая новые машины и допы. Зарабатывайте больше, чтобы подняться в рейтинге игроков. Удачи на дорогах!',
  'settings.title': 'Настройки',
  'settings.language': 'Язык',
  'settings.haptics': 'Вибрация',
  'settings.hapticsOn': 'Включена',
  'settings.hapticsOff': 'Выключена',
  'settings.about': 'О игре',
  'settings.aboutText': 'Такси-симулятор — игра, где вы развозите пассажиров, зарабатываете монеты и строите карьеру водителя. Чем больше поездок — тем выше уровень и больше возможностей.',
  'settings.version': 'Версия',
  'settings.repeatTutorial': 'Пройти обучение заново',
  'settings.repeatTutorialBtn': 'Запустить',
};

const en: Dict = {
  ...ru,
  'app.loading': 'Loading game...',
  'app.error.title': 'Failed to start the game',
  'app.error.noPlayer': 'Player not found',
  'start.title': 'Taxi Simulator',
  'start.subtitle': "Become the city's best taxi driver",
  'start.button': 'Start',
  'nav.home': 'Home',
  'nav.orders': 'Orders',
  'nav.garage': 'Garage',
  'nav.shop': 'Shop',
  'nav.service': 'Service',
  'nav.rating': 'Rating',
  'nav.settings': 'Settings',
  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.haptics': 'Haptics',
  'settings.hapticsOn': 'On',
  'settings.hapticsOff': 'Off',
  'settings.about': 'About',
  'settings.version': 'Version',
  'settings.repeatTutorial': 'Repeat tutorial',
  'settings.repeatTutorialBtn': 'Start',
};

const uk: Dict = {
  ...ru,
  'app.loading': 'Завантажуємо гру...',
  'app.error.title': 'Не вдалося запустити гру',
  'app.error.noPlayer': 'Гравця не знайдено',
  'start.title': 'Симулятор таксі',
  'start.subtitle': 'Стань найкращим таксистом міста',
  'start.button': 'Старт',
  'nav.home': 'Головна',
  'nav.orders': 'Замовлення',
  'nav.garage': 'Гараж',
  'nav.shop': 'Магазин',
  'nav.service': 'Сервіс',
  'nav.rating': 'Рейтинг',
  'nav.settings': 'Налаштування',
  'settings.title': 'Налаштування',
  'settings.language': 'Мова',
  'settings.haptics': 'Вібрація',
  'settings.hapticsOn': 'Увімкнено',
  'settings.hapticsOff': 'Вимкнено',
  'settings.about': 'Про гру',
  'settings.version': 'Версія',
  'settings.repeatTutorial': 'Пройти навчання знову',
  'settings.repeatTutorialBtn': 'Запустити',
};

export const translations: Record<Lang, Dict> = { ru, en, uk };

export type GameSettings = {
  lang: Lang;
  haptics: boolean;
  tutorialSeen: boolean;
};

export type I18nContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
  settings: GameSettings;
  updateSettings: (patch: Partial<GameSettings>) => void;
};

export const I18nContext = createContext<I18nContextValue | null>(null);

export const useI18n = (): I18nContextValue => {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within I18nProvider');
  return context;
};

export const translate = (lang: Lang, key: string): string => translations[lang]?.[key] ?? ru[key] ?? key;

export const DEFAULT_SETTINGS: GameSettings = {
  lang: 'ru',
  haptics: true,
  tutorialSeen: false,
};

export const SETTINGS_KEY = 'taxi_settings';

export const loadSettings = (): GameSettings => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: GameSettings): void => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore unavailable browser storage.
  }
};
