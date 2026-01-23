# 🎯 Hunter Stats Calculator

Калькулятор статов охотников с поддержкой экипировки, баффов, расчетов ДПС и распределения охотников по типам монстров.

## 📋 Описание

Приложение для расчета и анализа статов охотников в игре. Позволяет:
- Управлять экипировкой 22 охотников
- Рассчитывать итоговые статы с учетом всех модификаторов
- Анализировать слабые места и оптимизировать билды
- Сравнивать новые предметы с текущими
- Рассчитывать ДПС с учетом критов
- Распределять охотников по типам монстров

## 🚀 Установка и запуск

### Требования
- Node.js 18+ 
- npm или yarn

### Установка зависимостей
```bash
npm install
```

### Запуск в режиме разработки
```bash
npm run dev
```
Приложение откроется на `http://localhost:5173`

### Сборка для продакшена
```bash
npm run build
```

### Просмотр собранной версии
```bash
npm run preview
```

## 🧪 Тестирование

### Unit тесты
```bash
npm run test:unit
```

### Интеграционные тесты
```bash
npm run test:integration
```

### Тесты производительности
```bash
npm run test:performance
```

### E2E тесты (Playwright)
```bash
npm run test:e2e
```

### Покрытие кода
```bash
npm run test:coverage
```

## 📁 Структура проекта

```
hunter-calculator/
├── src/
│   ├── main.js              # Точка входа
│   ├── app.js               # Главный класс приложения
│   ├── components/          # UI компоненты
│   │   ├── Tabs.js
│   │   ├── StatsPanel.js
│   │   ├── EquipmentDetailPanel.js
│   │   ├── DPSPanel.js
│   │   └── ...
│   ├── managers/            # Бизнес-логика
│   │   └── HunterManager.js
│   ├── services/            # Сервисы
│   │   ├── CalculationService.js
│   │   ├── StorageService.js
│   │   ├── ValidationService.js
│   │   ├── LoggerService.js
│   │   └── ...
│   ├── utils/              # Утилиты
│   │   ├── eventBus.js
│   │   └── helpers.js
│   ├── views/              # Представления (вкладки)
│   │   ├── EquipmentView.js
│   │   ├── BuffsView.js
│   │   ├── GameStatsView.js
│   │   └── ...
│   ├── styles/             # Стили
│   │   └── main.css
│   └── config/             # Конфигурация
│       └── default-config.js
├── tests/                  # Тесты
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── performance/
├── public/                 # Статические файлы
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🎮 Основные функции

### 1. Экипировка
- Круговое меню с 8 слотами экипировки
- Детальная настройка каждого предмета (качество, руна, статы)
- Дополнительные слоты (костюмы, крылья, медаль, питомец)
- Уровни базовых статов (Белый/Синий/Оранжевый/Фиолетовый)

### 2. Расчет статов
- Автоматический расчет итоговых статов
- Учет всех модификаторов из экипировки
- Применение капов (крит ≤ 100%, скорость ≥ 0.25с)
- Расчет УРН (урон в секунду)

### 3. Анализ
- Панель слабых мест (статы ниже капов)
- Панель итоговых статов с индикацией капов
- Расчет ДПС с симуляцией боя

### 4. Все баффы
- Список всех активных баффов из экипировки
- Фильтрация и сортировка
- Группировка по категориям

### 5. Статы с игры
- Ввод статов из игры
- Фиксация как базовых значений
- Автоматический пересчет

### 6. Новые шмотки
- Сравнение новых предметов с текущими
- Рекомендации по замене
- Применение изменений

### 7. Распределение охотников
- Распределение по типам монстров (Примат, Нежить, Демон)
- Расчет ДПС для каждого охотника
- Рекомендации по назначению

## 🔧 Технологии

- **Vite** - сборщик и dev-сервер
- **Vitest** - unit и интеграционные тесты
- **Playwright** - E2E тесты
- **Vanilla JavaScript** - без фреймворков
- **IndexedDB** - хранение логов и резервных копий
- **localStorage** - основное хранилище данных

## 🚀 GitHub и CI/CD

### Настройка репозитория

1. **Создайте репозиторий на GitHub** (если еще не создан)

2. **Инициализируйте git** (если еще не сделано):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/ВАШ_USERNAME/HUNTER_TOOL.git
   git push -u origin main
   ```

3. **Настройте GitHub Pages** (для автоматического деплоя):
   - Перейдите в Settings → Pages
   - Source: выберите "GitHub Actions"
   - Workflow автоматически запустится при пуше в main/master

### GitHub Actions

Проект включает два workflow:

- **CI** (`.github/workflows/ci.yml`):
  - Запускает тесты на Node.js 18 и 20
  - Выполняет unit, integration и performance тесты
  - Собирает проект
  - Запускает E2E тесты с Playwright
  - Генерирует отчеты о покрытии кода

- **Deploy** (`.github/workflows/deploy.yml`):
  - Автоматически деплоит на GitHub Pages при пуше в main/master
  - Можно запустить вручную через Actions → Deploy to GitHub Pages

### Badges (опционально)

Добавьте badges в начало README для отображения статуса:
```markdown
![CI](https://github.com/ВАШ_USERNAME/HUNTER_TOOL/workflows/CI/badge.svg)
![Deploy](https://github.com/ВАШ_USERNAME/HUNTER_TOOL/workflows/Deploy%20to%20GitHub%20Pages/badge.svg)
```

## 📝 Лицензия

G4lKir95
