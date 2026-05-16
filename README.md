# LaravelStudio

Десктопное приложение на **Electron** для создания Laravel-проектов без программирования. Интерфейс вдохновлён **Visual Studio** (тёмная тема, панель активности, боковая панель, вкладки, строка состояния).

## Возможности

- **Мастер Laravel** — пошаговое создание проекта: имя, папка, версия, БД, галочки (Auth, Breeze, Jetstream, API, Redis, очереди…)
- **Конструктор страниц** — добавление блоков (заголовок, текст, кнопка, меню, карточка, колонки…) и экспорт в Blade-шаблон
- **Проверка окружения** — PHP и Composer в строке состояния
- **Проекты** — быстрый доступ к последнему созданному проекту

## Требования

- [Node.js](https://nodejs.org/) 18+
- [PHP](https://windows.php.net/download/) в PATH
- [Composer](https://getcomposer.org/download/) в PATH

## Запуск

```bash
cd LaravelStudio
npm install
npm run dev
```

## Сборка

```bash
npm run build
npm run package
```

## Структура

```
LaravelStudio/
├── electron/          # Main process, IPC, вызов composer
├── src/
│   ├── components/    # UI: layout, designer
│   ├── views/         # Экраны приложения
│   ├── store/         # Zustand state
│   └── styles/        # VS-тема
└── package.json
```

## Лицензия

MIT
