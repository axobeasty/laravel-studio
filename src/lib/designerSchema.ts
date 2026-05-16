import type { ComponentPaletteItem, ElementType, ElementTypeMeta } from '../types/designer'

const alignOptions = [
  { value: 'left', label: 'Слева' },
  { value: 'center', label: 'По центру' },
  { value: 'right', label: 'Справа' }
]

const styleFields = [
  { key: 'align', label: 'Выравнивание', type: 'select' as const, options: alignOptions },
  { key: 'className', label: 'CSS-классы (Tailwind)', type: 'text' as const, placeholder: 'mt-4 shadow-lg' }
]

export const PALETTE_ITEMS: ComponentPaletteItem[] = [
  {
    type: 'hero',
    label: 'Hero-блок',
    icon: '⭐',
    category: 'Секции',
    defaultProps: {
      title: 'Добро пожаловать',
      subtitle: 'Создайте сайт за минуты',
      buttonText: 'Начать',
      buttonHref: '#',
      bgColor: '#1e3a5f',
      align: 'center'
    }
  },
  {
    type: 'section',
    label: 'Секция',
    icon: '▭',
    category: 'Секции',
    defaultProps: { title: 'Секция', padding: '48', bgColor: '#f8fafc', align: 'left' }
  },
  {
    type: 'navbar',
    label: 'Меню',
    icon: '☰',
    category: 'Навигация',
    defaultProps: { brand: 'Мой сайт', link1: 'Главная', link2: 'О нас', link3: 'Контакты', align: 'left' }
  },
  {
    type: 'footer',
    label: 'Подвал',
    icon: '▬',
    category: 'Навигация',
    defaultProps: { text: '© 2026 Мой сайт. Все права защищены.', align: 'center' }
  },
  {
    type: 'heading',
    label: 'Заголовок',
    icon: 'H',
    category: 'Текст',
    defaultProps: { text: 'Заголовок', level: '2', align: 'left' }
  },
  {
    type: 'paragraph',
    label: 'Текст',
    icon: '¶',
    category: 'Текст',
    defaultProps: { text: 'Введите текст параграфа…', align: 'left' }
  },
  {
    type: 'list',
    label: 'Список',
    icon: '•',
    category: 'Текст',
    defaultProps: { items: 'Пункт 1\nПункт 2\nПункт 3', align: 'left' }
  },
  {
    type: 'alert',
    label: 'Уведомление',
    icon: '!',
    category: 'Текст',
    defaultProps: { text: 'Важное сообщение', variant: 'info', align: 'left' }
  },
  {
    type: 'button',
    label: 'Кнопка',
    icon: '▢',
    category: 'Интерактив',
    defaultProps: { text: 'Нажми меня', href: '#', variant: 'primary', align: 'left' }
  },
  {
    type: 'link',
    label: 'Ссылка',
    icon: '🔗',
    category: 'Интерактив',
    defaultProps: { text: 'Подробнее', href: '#', align: 'left' }
  },
  {
    type: 'image',
    label: 'Изображение',
    icon: '🖼',
    category: 'Медиа',
    defaultProps: { src: 'https://placehold.co/800x400', alt: 'Изображение', align: 'center' }
  },
  {
    type: 'card',
    label: 'Карточка',
    icon: '▣',
    category: 'Блоки',
    defaultProps: { title: 'Заголовок карточки', text: 'Описание карточки', align: 'left' }
  },
  {
    type: 'columns',
    label: 'Колонки',
    icon: '▥',
    category: 'Блоки',
    defaultProps: { cols: '3', col1: 'Колонка 1', col2: 'Колонка 2', col3: 'Колонка 3', align: 'left' }
  },
  {
    type: 'form',
    label: 'Форма',
    icon: '📋',
    category: 'Формы',
    defaultProps: {
      title: 'Связаться с нами',
      emailPlaceholder: 'Email',
      messagePlaceholder: 'Сообщение',
      submitText: 'Отправить',
      align: 'left'
    }
  },
  {
    type: 'input',
    label: 'Поле ввода',
    icon: '▭',
    category: 'Формы',
    defaultProps: { label: 'Email', placeholder: 'you@example.com', inputType: 'email', align: 'left' }
  },
  {
    type: 'textarea',
    label: 'Текстовая область',
    icon: '▤',
    category: 'Формы',
    defaultProps: { label: 'Сообщение', placeholder: 'Ваш текст…', rows: '4', align: 'left' }
  },
  {
    type: 'divider',
    label: 'Разделитель',
    icon: '—',
    category: 'Разметка',
    defaultProps: { align: 'left' }
  },
  {
    type: 'spacer',
    label: 'Отступ',
    icon: '↕',
    category: 'Разметка',
    defaultProps: { height: '32', align: 'left' }
  }
]

export const PALETTE_CATEGORIES = [...new Set(PALETTE_ITEMS.map((p) => p.category))]

export function getPaletteItem(type: ElementType): ComponentPaletteItem | undefined {
  return PALETTE_ITEMS.find((p) => p.type === type)
}

export const ELEMENT_META: Record<ElementType, ElementTypeMeta> = {
  hero: {
    label: 'Hero-блок',
    propFields: [
      { key: 'title', label: 'Заголовок', type: 'text' },
      { key: 'subtitle', label: 'Подзаголовок', type: 'textarea' },
      { key: 'buttonText', label: 'Текст кнопки', type: 'text' },
      { key: 'buttonHref', label: 'Ссылка кнопки', type: 'url' },
      { key: 'bgColor', label: 'Цвет фона', type: 'color' },
      ...styleFields
    ]
  },
  section: {
    label: 'Секция',
    propFields: [
      { key: 'title', label: 'Заголовок секции', type: 'text' },
      { key: 'content', label: 'Содержимое', type: 'textarea' },
      { key: 'padding', label: 'Отступ (px)', type: 'number', min: 0, max: 120 },
      { key: 'bgColor', label: 'Цвет фона', type: 'color' },
      ...styleFields
    ]
  },
  navbar: {
    label: 'Меню',
    propFields: [
      { key: 'brand', label: 'Название', type: 'text' },
      { key: 'link1', label: 'Ссылка 1', type: 'text' },
      { key: 'link2', label: 'Ссылка 2', type: 'text' },
      { key: 'link3', label: 'Ссылка 3', type: 'text' },
      ...styleFields
    ]
  },
  footer: {
    label: 'Подвал',
    propFields: [
      { key: 'text', label: 'Текст', type: 'textarea' },
      ...styleFields
    ]
  },
  heading: {
    label: 'Заголовок',
    propFields: [
      { key: 'text', label: 'Текст', type: 'text' },
      {
        key: 'level',
        label: 'Уровень',
        type: 'select',
        options: ['1', '2', '3', '4', '5', '6'].map((n) => ({ value: n, label: `H${n}` }))
      },
      ...styleFields
    ]
  },
  paragraph: {
    label: 'Текст',
    propFields: [
      { key: 'text', label: 'Текст', type: 'textarea' },
      ...styleFields
    ]
  },
  list: {
    label: 'Список',
    propFields: [
      { key: 'items', label: 'Пункты (по одному на строку)', type: 'textarea' },
      ...styleFields
    ]
  },
  alert: {
    label: 'Уведомление',
    propFields: [
      { key: 'text', label: 'Текст', type: 'textarea' },
      {
        key: 'variant',
        label: 'Тип',
        type: 'select',
        options: [
          { value: 'info', label: 'Инфо' },
          { value: 'success', label: 'Успех' },
          { value: 'warning', label: 'Предупреждение' },
          { value: 'error', label: 'Ошибка' }
        ]
      },
      ...styleFields
    ]
  },
  button: {
    label: 'Кнопка',
    propFields: [
      { key: 'text', label: 'Текст', type: 'text' },
      { key: 'href', label: 'Ссылка', type: 'url' },
      {
        key: 'variant',
        label: 'Стиль',
        type: 'select',
        options: [
          { value: 'primary', label: 'Основная' },
          { value: 'secondary', label: 'Вторичная' },
          { value: 'outline', label: 'Контур' }
        ]
      },
      ...styleFields
    ]
  },
  link: {
    label: 'Ссылка',
    propFields: [
      { key: 'text', label: 'Текст', type: 'text' },
      { key: 'href', label: 'URL', type: 'url' },
      ...styleFields
    ]
  },
  image: {
    label: 'Изображение',
    propFields: [
      { key: 'src', label: 'URL', type: 'url' },
      { key: 'alt', label: 'Подпись', type: 'text' },
      ...styleFields
    ]
  },
  card: {
    label: 'Карточка',
    propFields: [
      { key: 'title', label: 'Заголовок', type: 'text' },
      { key: 'text', label: 'Описание', type: 'textarea' },
      ...styleFields
    ]
  },
  columns: {
    label: 'Колонки',
    propFields: [
      {
        key: 'cols',
        label: 'Количество',
        type: 'select',
        options: [
          { value: '2', label: '2' },
          { value: '3', label: '3' },
          { value: '4', label: '4' }
        ]
      },
      { key: 'col1', label: 'Колонка 1', type: 'textarea' },
      { key: 'col2', label: 'Колонка 2', type: 'textarea' },
      { key: 'col3', label: 'Колонка 3', type: 'textarea' },
      { key: 'col4', label: 'Колонка 4', type: 'textarea' },
      ...styleFields
    ]
  },
  form: {
    label: 'Форма',
    propFields: [
      { key: 'title', label: 'Заголовок', type: 'text' },
      { key: 'emailPlaceholder', label: 'Подсказка email', type: 'text' },
      { key: 'messagePlaceholder', label: 'Подсказка сообщения', type: 'text' },
      { key: 'submitText', label: 'Кнопка отправки', type: 'text' },
      ...styleFields
    ]
  },
  input: {
    label: 'Поле ввода',
    propFields: [
      { key: 'label', label: 'Подпись', type: 'text' },
      { key: 'placeholder', label: 'Подсказка', type: 'text' },
      {
        key: 'inputType',
        label: 'Тип',
        type: 'select',
        options: [
          { value: 'text', label: 'Текст' },
          { value: 'email', label: 'Email' },
          { value: 'password', label: 'Пароль' },
          { value: 'number', label: 'Число' }
        ]
      },
      ...styleFields
    ]
  },
  textarea: {
    label: 'Текстовая область',
    propFields: [
      { key: 'label', label: 'Подпись', type: 'text' },
      { key: 'placeholder', label: 'Подсказка', type: 'text' },
      { key: 'rows', label: 'Строк', type: 'number', min: 2, max: 12 },
      ...styleFields
    ]
  },
  divider: {
    label: 'Разделитель',
    propFields: [...styleFields]
  },
  spacer: {
    label: 'Отступ',
    propFields: [
      { key: 'height', label: 'Высота (px)', type: 'number', min: 8, max: 200 },
      ...styleFields
    ]
  }
}
