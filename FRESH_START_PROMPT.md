# 🚀 Промпт для создания калькулятора статов охотников с нуля

## 📋 Описание проекта

Создай одностраничное веб-приложение **Калькулятор статов охотников** — инструмент для расчета характеристик охотников в игре с учетом экипировки, баффов, костюмов и других модификаторов, а так же анализа экипировки.

## 🎯 Основная функциональность

### Управление охотниками
- Поддержка **22 охотников** (охотник 1, охотник 2, ..., охотник 22)
- Переключение между охотниками через выпадающий список
- Переименование охотников
- Сохранение всех данных в **localStorage** (ключ: `hunters_data`)
- Экспорт всех охотников в JSON файл
- Импорт охотников из JSON файла
- Очистка данных по охотнику 
- Для каждого охотника можно задать:
  - **Роль**: Танк / Атакующий / Лекарь (или не выбрано)
  - **Класс**: Маг / Лучник / Паладин / Берсерк / Темный рыцарь (или не выбрано)
  - **Флаг**: "Учитывать в анализе" (чекбокс)

## 📑 Структура вкладок

### 1. 🛡️ Экипировка (Equipment) - Основная вкладка

#### Круговое меню экипировки
Визуальное представление с центральным кругом (иконка охотника) и 8 слотами экипировки по кругу:
1. **Ожерелье** (necklace)
2. **Оружие** (weapon)
3. **Кольцо** (ring)
4. **Пояс** (belt)
5. **Ботинки** (boots)
6. **Перчатки** (gloves)
7. **Броня** (armor)
8. **Шлем** (helmet)

#### Панель деталей предмета
При клике на слот открывается панель с полями:
- **Качество**: выпадающий список (пусто, Обычное, Редкое, Эпическое, Легендарное)
- **Руна**:
  - Тип руны: выпадающий список (ОЗ, Атака, Защита, Крит, Скорость атаки, Уклонение, Крит урон, Вампиризм, Доп урон, и другие)
  - Значение руны: число
- **Статы предмета** (динамический список, можно добавлять/удалять):
  - Стат: выпадающий список (ОЗ%, Атака%, Защита%, Шанс крита%, Скорость атаки%, Уклонение%, Крит урон%, Вампиризм%, Доп урон%, и другие)
  - Варианты статов: Положительный, Отрицательный
  - Значение: число

#### Дополнительные слоты (отдельные)
- **Костюм оружия** (модальное окно): Оружие / Нет
- **Костюм одежды** (модальное окно): Одежда / Нет
- **Крылья** (модальное окно): Крылья / Нет
- **Медаль** (модальное окно): Лучшая / Высокая / Нет
- **Питомец** (модальное окно): Питомец / Нет

#### Панели анализа
- **Анализ слабых мест** (слева): показывает статы, которые ниже капов
- **Уровни базовых статов** (справа): позволяет повышать уровни статов (Белый/Синий/Оранжевый/Фиолетовый)
  - Основные статы (ОЗ, Атака, Защита, Сытость, Настроение, Выносливость): Белый, Синий, Оранжевый, Фиолетовый
  - Специальные статы (Крит, Скорость атаки, Уклонение): Белый, Синий, Оранжевый, Фиолетовый

#### Авто-расчет ДПС
- Количество тестов (по умолчанию 10)
- Время одного теста в секундах (по умолчанию 180)
- Симуляция боя с учетом критов
- Отображение результатов: средний ДПС, минимальный, максимальный

#### Панель Итоговых статов
- Статы (ОЗ, Сытость, Настроение, Выносливость,  Атака, Защита, Крит, Скорость атаки, Уклонение)

### 3. 📚 Все баффы (All Buffs)
- Единый список всех баффов с экипировки

### 4. 🎮 Статы с игры
- Ввод текущих статов из игры (9 полей):
  - ОЗ, Атака, Защита, Шанс крита (%), Скорость атаки, Уклонение (%)
  - Сытость, Настроение, Выносливость
- Кнопка "Пересчитать" - фиксирует текущие статы и баффы как итоговые(считает статы и баффы как базовые)
- Автоматический пересчет итоговых статов при изменении баффов

### 5. 🎁 Новые шмотки (New Items)
- Добавление новых предметов для сравнения
- Сравнение с текущей экипировкой
- Рекомендации по замене экипировки(если меняются статы в большую пользу)
- Рекомендации по замене экипировки между охотниками (если нужна замена у другого)
- Отображение разницы в статах
- Учет флага "Учитывать в анализе" для каждого охотника

### 6. 🎯 Распределение охотников (Hunter Assignment)
- Автоматический расчет ДПС для каждого охотника
- Распределение по типам монстров:
  - 🐒 Примат
  - 💀 Нежить
  - 👹 Демон
- Отображение количества охотников на каждом типе
- Общий урон по каждому типу(учитывать бафы по типам)
- Таблица с рекомендациями (лучшее поле для каждого охотника)

## 🔢 Логика расчета статов
### Базовые статы
9 основных статов:
- `hp` (ОЗ)
- `attack` (Атака)
- `defense` (Защита)
- `satiety` (Сытость)
- `mood` (Настроение)
- `stamina` (Выносливость)
- `crit` (Шанс крита, %)
- `attackSpeed` (Скорость атаки, секунды)
- `evasion` (Уклонение, %)




### Формула расчета итоговых статов при изменении процентов баффов от базы
#### Для ОЗ, Атаки, Защиты:
```
Итоговое значение = Базовое значение * (1 + сумма всех процентных модификаторов / 100)
```

#### Для Сытости, Настроения, Выносливости:
```
Итоговое значение = Базовое значение × (1 + сумма всех процентных модификаторов / 100)
```

#### Для Крита, Уклонения:
## При добавлении модификатора (модификатор базы вырос или уменьшился)
```
Итоговое значение = Базовое значение + или - сумма добавленного модификатора
```

#### Для Скорости атаки:
```
Итоговая скорость = Базовая скорость × (1 - сумма процентных модификаторов / 100)
```
(Отрицательные проценты уменьшают время атаки, т.е. увеличивают скорость)

### Источники модификаторов (в порядке применения)

1. **Экипировка**:
   - Базовые значения предметов (для ОЗ, Атаки, Защиты)
   - Статы предметов (процентные)
   - Руны (процентные или абсолютные)

2. **Отрицательные статы** (применяются в конце, после всех положительных)

### Капы (ограничения)
- **Крит**: максимум 100%
- **Скорость атаки**: минимум 0.25 секунды
- **Уклонение**: максимум 100%

При превышении капа значение обрезается до максимума/минимума.

## 🎨 Визуальный дизайн

### Цветовая схема
- **Фон**: Темный градиент от `#0f1419` через `#1a1f2e` до `#16202e`
- **Контейнер**: `#18181b` с закругленными углами (15px)
- **Акцентные цвета**:
  - Индиго/фиолетовый: `#6366f1`, `#4f46e5`, `#818cf8`
  - Текст: `#a5b4fc`, `#c7d2fe`
  - Границы: `#3f3f46`, `#27272a`

### Анимации
- Пульсация заголовка
- Плавное появление карточек (fade-in, slide-in)
- Hover-эффекты с трансформациями
- Анимация иконок (float, pulse)

### Компоненты
- **Карточки статов**: Цветные левые границы (синий, фиолетовый, оранжевый)
- **Индикация капов**: 
  - Зеленый - достигнут кап
  - Красный - превышен кап
  - Оранжевый - не достигнут кап

## 🏗️ Архитектурные требования

### Структура проекта
```
hunter-calculator/
├── index.html
├── package.json
├── README.md
├── CHANGELOG.md
├── ARCHITECTURE.md
├── src/
│   ├── main.js
│   ├── app.js
│   ├── components/
│   ├── managers/
│   ├── services/
│   │   ├── CalculationService.js
│   │   ├── StorageService.js
│   │   ├── ValidationService.js
│   │   ├── LoggerService.js
│   │   ├── PerformanceMonitor.js
│   │   ├── ErrorTracker.js
│   │   ├── ConfigService.js
│   │   └── VersionManager.js
│   ├── utils/
│   ├── views/
│   ├── styles/
│   └── config/
│       └── default-config.js
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── performance/
│   └── fixtures/
├── docs/
│   ├── api/
│   └── guides/
└── public/
    ├── sw.js (Service Worker)
    └── manifest.json
```

### Ключевые модули

#### EventBus (utils/eventBus.js)
Система событий для связи компонентов:
```javascript
class EventBus {
  on(event, callback)
  off(event, callback)
  emit(event, data)
}
```

#### HunterManager (managers/HunterManager.js)
Управление данными охотников:
```javascript
class HunterManager {
  getHunter(id)
  updateHunter(id, data)
  switchHunter(id)
  exportAll()
  importAll(data)
}
```

#### CalculationService (services/CalculationService.js)
Расчет статов с кэшированием и дебаунсингом:
```javascript
class CalculationService {
  calculateStats(hunterId) // с кэшированием и дебаунсингом 300ms
  invalidateCache(hunterId)
  calculateDPS(hunterId, options)
}
```

#### StorageService (services/StorageService.js)
Управление сохранением с батчингом:
```javascript
class StorageService {
  save(key, data) // с батчингом (сохранять раз в 5 секунды)
  load(key)
  backup()
  restore(backup)
}
```

#### HistoryManager (utils/history.js)
Система undo/redo:
```javascript
class HistoryManager {
  push(command)
  undo()
  redo()
  canUndo()
  canRedo()
}
```

#### ValidationService (services/ValidationService.js)
Валидация данных:
```javascript
class ValidationService {
  validateStat(stat, value)
  validateEquipment(equipment)
  getErrors()
}
```

#### LoggerService (services/LoggerService.js)
Подробная система логирования:
```javascript
class LoggerService {
  debug(message, data, context)
  info(message, data, context)
  warn(message, data, context)
  error(message, error, context)
  logCalculation(hunterId, input, output, duration)
  logUserAction(action, details)
  logPerformance(operation, duration, metadata)
  getLogs(level, startTime, endTime, filters)
  exportLogs(format) // 'json' | 'txt' | 'csv'
  clearLogs(olderThan)
  setLogLevel(level) // 'DEBUG' | 'INFO' | 'WARN' | 'ERROR'
}
```

**Уровни логирования:**
- `DEBUG`: Детальная отладочная информация (расчеты, кэширование, события)
- `INFO`: Общая информация (действия пользователя, загрузка данных)
- `WARN`: Предупреждения (валидация, превышение капов, деградация)
- `ERROR`: Ошибки (исключения, критические сбои)

**Что логировать:**
- Все расчеты статов (входные данные, результат, время выполнения)
- Действия пользователя (изменение экипировки, переключение охотников, импорт/экспорт)
- Ошибки валидации и обработки
- Производительность (время расчетов, время сохранения, время рендеринга)
- События EventBus (опционально, только на уровне DEBUG)
- Изменения кэша (инвалидация, попадания, промахи)
- Операции с хранилищем (сохранение, загрузка, резервное копирование)
- Ошибки синхронизации между вкладками

**Хранение логов:**
- IndexedDB для хранения истории логов (до 10,000 записей)
- Автоматическая ротация старых логов (удаление записей старше 7 дней)
- Структура записи: `{ timestamp, level, message, data, context, stackTrace? }`

**UI для логов:**
- Панель разработчика (DevTools) с фильтрацией по уровню, времени, контексту
- Экспорт логов в JSON/TXT/CSV
- Поиск по логам
- Визуализация производительности (графики времени выполнения операций)

## ⚠️ Важные требования

### Производительность
- **Дебаунсинг**: `calculateStats()` должен вызываться с задержкой 300ms после последнего изменения
- **Кэширование**: Результаты расчетов кэшируются, инвалидируются при изменении данных
- **Батчинг**: Сохранение в localStorage происходит раз в 5 секунды, не при каждом изменении
- **requestAnimationFrame**: Обновление UI через requestAnimationFrame для плавности
- **Виртуализация**: Виртуализация длинных списков (если необходимо)
- **Lazy loading**: Ленивая загрузка компонентов и данных
- **Code splitting**: Разделение кода на чанки для уменьшения начальной загрузки
- **Мемоизация**: Мемоизация тяжелых вычислений (useMemo, useCallback в React или аналог)
- **Web Workers**: Использование Web Workers для тяжелых расчетов (если необходимо)
- **Профилирование**: Регулярное профилирование производительности с помощью DevTools
- **Метрики**: Отслеживание Core Web Vitals (LCP, FID, CLS)

### UX
- **Undo/Redo**: Система отмены действий (Ctrl+Z / Ctrl+Shift+Z)
- **Валидация**: Проверка всех введенных значений, визуальная индикация ошибок
- **Tooltips**: Подсказки при наведении на поля
- **Toast-уведомления**: Для важных действий (сохранение, ошибки)
- **Горячие клавиши**: Клавиатурные сокращения

### Надежность
- **Обработка ошибок**: Все критические операции в try-catch
- **Graceful degradation**: При ошибке показывать сообщение, не ломать UI
- **Резервное копирование**: Автоматическое копирование в IndexedDB каждые 5 минут
- **Восстановление**: Возможность восстановления из резервной копии


### Обратная совместимость
- Данные из старой версии (localStorage с ключом `hunters_data`) должны загружаться
- Поддержка старого формата данных (миграция при загрузке)

### Безопасность
- **Валидация входных данных**: Все пользовательские данные валидируются перед использованием
- **Санитизация**: Очистка данных перед сохранением (предотвращение XSS)
- **Ограничение размера**: Ограничение размера импортируемых файлов (максимум 10MB)
- **CSP заголовки**: Content Security Policy для предотвращения XSS атак
- **Безопасное хранение**: Критичные данные не хранятся в localStorage (использовать IndexedDB с шифрованием при необходимости)

### Оптимизация памяти
- **Очистка слушателей**: Удаление event listeners при уничтожении компонентов
- **Ленивая загрузка**: Загрузка данных только при необходимости
- **Ограничение кэша**: Ограничение размера кэша расчетов (LRU алгоритм)
- **Очистка логов**: Автоматическая ротация и удаление старых логов
- **WeakMap/WeakSet**: Использование для временных данных, которые могут быть собраны GC
- **Профилирование памяти**: Инструменты для отслеживания утечек памяти

## 📊 Структура данных

### Формат данных охотника
```javascript
{
  [hunterId]: {
    name: string,                    // Имя охотника (по умолчанию "Охотник N")
    role: string,                    // "tank" | "dps" | "healer" | ""
    hunterClass: string,             // "mage" | "archer" | "paladin" | "berserker" | "dark-knight" | ""
    includeInAnalysis: boolean,      // Учитывать в анализе
    
    base: {                          // Базовые статы
      hp: number,
      attack: number,
      defense: number,
      satiety: number,
      mood: number,
      stamina: number,
      crit: number,
      attackSpeed: number,
      evasion: number
    },
    
    baseLevels: {                    // Уровни базовых статов
      hp: "white" | "blue" | "orange" | "purple",
      attack: "white" | "blue" | "orange" | "purple",
      // ... и т.д.
    },
    
    equipment: {
      [slotId]: {
        quality: string,             // "" | "common" | "rare" | "epic" | "legendary"
        base: number,                 // Базовое значение (для некоторых предметов)
        attackSpeed: number,          // Только для оружия
        rune: {
          type: string,               // Тип руны
          value: number               // Значение руны
        },
        stats: [                      // Массив статов
          { stat: string, value: number }
        ]
      }
    },
    
    buffs: {
      [buffId]: boolean | string      // Чекбоксы и радиокнопки
    },
    
    personalPetsStats: [              // Бафф личных питомцев
      { stat: string, value: number }
    ],
    
    hunterBuffs: [                    // Бафф охотника (ручные)
      { stat: string, value: number }
    ],
    
    standardBuffs: {                  // Стандартные баффы
      [buffType]: [
        { stat: string, value: number }
      ]
    },
    
    calcBase: {                       // Статы с игры
      finalStats: {
        hp: number,
        attack: number,
        // ... и т.д.
      },
      savedModifiers: { ... },
      equipment: { ... }
    }
  }
}
```

## 🔧 CI/CD и автоматизация

### GitHub Actions / GitLab CI

**Workflow для тестирования:**
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run test:unit
      - run: npm run test:integration
      - run: npm run test:coverage
      - run: npm run test:e2e
```

**Workflow для проверки качества:**
- Линтинг (ESLint)
- Форматирование (Prettier)
- Проверка типов (если используется TypeScript)
- Проверка покрытия кода (минимум 80%)

**Workflow для сборки:**
- Сборка production версии
- Минификация и оптимизация
- Создание артефактов для деплоя

### Pre-commit хуки
- Проверка линтинга перед коммитом
- Автоматическое форматирование
- Запуск unit тестов
- Проверка покрытия кода

### Автоматизация развертывания
- Автоматический деплой на GitHub Pages / Netlify / Vercel
- Версионирование релизов
- Создание release notes из CHANGELOG

## 🚀 Начало разработки

### Этап 1: Базовая структура
1. Создать структуру папок
2. Реализовать EventBus
3. Создать базовые классы (HunterManager, StorageService)
4. Настроить систему модулей (ES6 imports)
5. Минимальный HTML с подключением модулей

### Этап 2: Основной функционал
1. Реализовать переключение охотников
2. Создать вкладку "Экипировка" с круговым меню
3. Реализовать панель деталей предмета
4. Добавить расчет статов (базовая версия)

### Этап 3: Баффы и расчеты
1. Реализовать все типы баффов
2. Улучшить расчет статов (учесть все модификаторы)
3. Добавить капы
4. Реализовать расчет ДПС

### Этап 4: Остальные вкладки
1. Вкладка "Статы с игры"
2. Вкладка "Новые шмотки"
3. Вкладка "Распределение охотников"

### Этап 5: Оптимизация и UX
1. Дебаунсинг и кэширование
2. Undo/Redo
3. Валидация
4. Tooltips и подсказки
5. Система логирования

### Этап 6: Тестирование
1. Unit тесты для всех сервисов
2. Интеграционные тесты
3. E2E тесты для основных сценариев
4. Тесты производительности

## 🧪 Тестирование

### Структура тестов
```
hunter-calculator/
├── tests/
│   ├── unit/
│   │   ├── services/
│   │   │   ├── CalculationService.test.js
│   │   │   ├── StorageService.test.js
│   │   │   ├── ValidationService.test.js
│   │   │   └── LoggerService.test.js
│   │   ├── managers/
│   │   │   ├── HunterManager.test.js
│   │   │   └── HistoryManager.test.js
│   │   └── utils/
│   │       ├── eventBus.test.js
│   │       └── helpers.test.js
│   ├── integration/
│   │   ├── calculation-flow.test.js
│   │   ├── storage-flow.test.js
│   │   └── hunter-management.test.js
│   ├── e2e/
│   │   ├── equipment-management.spec.js
│   │   ├── stats-calculation.spec.js
│   │   ├── import-export.spec.js
│   │   └── dps-calculation.spec.js
│   ├── performance/
│   │   ├── calculation-benchmark.test.js
│   │   ├── storage-benchmark.test.js
│   │   └── rendering-benchmark.test.js
│   └── fixtures/
│       ├── hunters-data.json
│       └── test-scenarios.json
```

### Инструменты тестирования
- **Unit тесты**: Vitest или Jest
- **E2E тесты**: Playwright или Cypress
- **Покрытие кода**: Минимум 80% для критических модулей
- **CI/CD**: GitHub Actions / GitLab CI для автоматического запуска тестов

### Unit тесты

#### CalculationService.test.js
```javascript
describe('CalculationService', () => {
  test('calculateStats - базовый расчет статов')
  test('calculateStats - учет процентных модификаторов')
  test('calculateStats - учет абсолютных модификаторов')
  test('calculateStats - применение капов (крит, уклонение, скорость атаки)')
  test('calculateStats - отрицательные статы применяются после положительных')
  test('calculateStats - кэширование результатов')
  test('calculateStats - инвалидация кэша при изменении данных')
  test('calculateDPS - корректность расчета ДПС')
  test('calculateDPS - учет критов в симуляции')
  test('calculateDPS - статистика (мин, макс, средний)')
})
```

#### StorageService.test.js
```javascript
describe('StorageService', () => {
  test('save - сохранение данных в localStorage')
  test('save - батчинг (сохранение раз в 5 секунд)')
  test('load - загрузка данных из localStorage')
  test('backup - создание резервной копии в IndexedDB')
  test('restore - восстановление из резервной копии')
  test('migration - миграция старых форматов данных')
  test('error handling - обработка ошибок при переполнении localStorage')
})
```

#### HunterManager.test.js
```javascript
describe('HunterManager', () => {
  test('getHunter - получение данных охотника')
  test('updateHunter - обновление данных охотника')
  test('switchHunter - переключение между охотниками')
  test('exportAll - экспорт всех охотников в JSON')
  test('importAll - импорт охотников из JSON')
  test('importAll - валидация импортируемых данных')
  test('clearHunter - очистка данных охотника')
})
```

#### ValidationService.test.js
```javascript
describe('ValidationService', () => {
  test('validateStat - валидация корректных значений')
  test('validateStat - валидация некорректных значений (отрицательные, NaN, Infinity)')
  test('validateStat - валидация капов')
  test('validateEquipment - валидация структуры экипировки')
  test('validateEquipment - валидация обязательных полей')
  test('getErrors - получение списка ошибок')
})
```

#### LoggerService.test.js
```javascript
describe('LoggerService', () => {
  test('log levels - фильтрация по уровням')
  test('log storage - сохранение логов в IndexedDB')
  test('log rotation - ротация старых логов')
  test('exportLogs - экспорт в разные форматы')
  test('performance logging - логирование производительности')
})
```

### Интеграционные тесты

#### calculation-flow.test.js
```javascript
describe('Calculation Flow Integration', () => {
  test('Полный цикл: изменение экипировки → расчет статов → отображение')
  test('Синхронизация между вкладками при изменении данных')
  test('Пересчет при изменении базовых статов')
  test('Пересчет при изменении баффов')
  test('Пересчет при изменении уровней статов')
})
```

#### storage-flow.test.js
```javascript
describe('Storage Flow Integration', () => {
  test('Сохранение → перезагрузка страницы → восстановление данных')
  test('Импорт → валидация → сохранение → экспорт')
  test('Резервное копирование → восстановление')
  test('Миграция данных при обновлении версии')
})
```

### E2E тесты

#### equipment-management.spec.js
```javascript
describe('Equipment Management E2E', () => {
  test('Добавление предмета в слот экипировки')
  test('Изменение качества предмета')
  test('Добавление руны к предмету')
  test('Добавление/удаление статов предмета')
  test('Удаление предмета из слота')
  test('Сохранение изменений в localStorage')
})
```

#### stats-calculation.spec.js
```javascript
describe('Stats Calculation E2E', () => {
  test('Расчет статов при изменении экипировки')
  test('Отображение итоговых статов в панели')
  test('Индикация капов (зеленый/красный/оранжевый)')
  test('Анализ слабых мест (статы ниже капов)')
  test('Расчет ДПС с отображением результатов')
})
```

#### import-export.spec.js
```javascript
describe('Import/Export E2E', () => {
  test('Экспорт всех охотников в JSON файл')
  test('Импорт охотников из JSON файла')
  test('Валидация импортируемых данных')
  test('Обработка ошибок при импорте некорректных данных')
  test('Сохранение данных после импорта')
})
```

### Тесты производительности

#### calculation-benchmark.test.js
```javascript
describe('Calculation Performance', () => {
  test('Расчет статов для 22 охотников < 100ms')
  test('Расчет ДПС (10 тестов) < 500ms')
  test('Кэширование ускоряет повторные расчеты в 10+ раз')
  test('Дебаунсинг предотвращает избыточные расчеты')
})
```

#### storage-benchmark.test.js
```javascript
describe('Storage Performance', () => {
  test('Сохранение данных 22 охотников < 50ms')
  test('Загрузка данных 22 охотников < 100ms')
  test('Резервное копирование < 200ms')
  test('Батчинг уменьшает количество записей в localStorage')
})
```

### Тестовые данные и фикстуры

#### fixtures/hunters-data.json
```json
{
  "hunter1": {
    "name": "Тестовый охотник 1",
    "role": "dps",
    "hunterClass": "mage",
    "base": { ... },
    "equipment": { ... }
  },
  ...
}
```

#### fixtures/test-scenarios.json
```json
{
  "scenarios": [
    {
      "name": "Максимальный крит",
      "description": "Проверка капа крита на 100%",
      "input": { ... },
      "expected": { "crit": 100 }
    },
    {
      "name": "Минимальная скорость атаки",
      "description": "Проверка капа скорости атаки на 0.25",
      "input": { ... },
      "expected": { "attackSpeed": 0.25 }
    }
  ]
}
```

### Запуск тестов

```bash
# Unit тесты
npm run test:unit

# Интеграционные тесты
npm run test:integration

# E2E тесты
npm run test:e2e

# Все тесты
npm run test

# Тесты с покрытием
npm run test:coverage

# Тесты производительности
npm run test:performance
```

### Критерии качества тестов
- **Покрытие кода**: Минимум 80% для сервисов и менеджеров
- **Покрытие веток**: Минимум 75%
- **Время выполнения**: Все unit тесты < 5 секунд
- **Изоляция**: Каждый тест независим, нет побочных эффектов
- **Читаемость**: Тесты самодокументируемые, понятные имена
- **Поддержка**: Тесты обновляются вместе с кодом

## 🔄 Как все работает: Архитектура и потоки данных

### Общая архитектура

Приложение построено на **архитектуре событийно-ориентированной системы** с разделением на слои:

```
┌─────────────────────────────────────────────────────────┐
│                    UI Layer (Views)                     │
│  (EquipmentView, StatsView, BuffsView, etc.)            │
└────────────────────┬────────────────────────────────────┘
                     │ События (EventBus)
┌────────────────────▼────────────────────────────────────┐
│              Business Logic Layer                       │
│  (HunterManager, CalculationService, ValidationService) │
└────────────────────┬────────────────────────────────────┘
                     │ Вызовы сервисов
┌────────────────────▼────────────────────────────────────┐
│              Services Layer                             │
│  (StorageService, LoggerService, PerformanceMonitor)    │
└────────────────────┬────────────────────────────────────┘
                     │ Сохранение/Загрузка
┌────────────────────▼────────────────────────────────────┐
│              Storage Layer                              │
│  (localStorage, IndexedDB)                              │
└─────────────────────────────────────────────────────────┘
```

### Инициализация приложения

**При загрузке страницы:**

1. **main.js** запускается первым
   ```javascript
   // 1. Инициализация сервисов
   const logger = new LoggerService();
   const config = new ConfigService();
   const storage = new StorageService();
   const eventBus = new EventBus();
   
   // 2. Загрузка конфигурации
   config.load();
   logger.setLogLevel(config.get('logLevel', 'INFO'));
   
   // 3. Загрузка данных
   const data = storage.load('hunters_data');
   if (data) {
     // Проверка версии и миграция при необходимости
     const versionManager = new VersionManager();
     if (versionManager.needsMigration(data)) {
       data = versionManager.migrate(data);
     }
   }
   
   // 4. Инициализация менеджеров
   const hunterManager = new HunterManager(data, eventBus);
   const calculationService = new CalculationService(eventBus, logger);
   
   // 5. Запуск приложения
   const app = new App(hunterManager, calculationService, eventBus);
   app.init();
   ```

2. **App.js** создает UI и подписывается на события
   ```javascript
   class App {
     init() {
       // Создание вкладок
       this.equipmentView = new EquipmentView(this.hunterManager, this.eventBus);
       this.statsView = new StatsView(this.calculationService, this.eventBus);
       // ...
       
       // Подписка на события
       this.eventBus.on('hunter:switched', (hunterId) => {
         this.updateAllViews(hunterId);
       });
       
       this.eventBus.on('equipment:changed', (hunterId, slotId) => {
         this.handleEquipmentChange(hunterId, slotId);
       });
     }
   }
   ```

### Поток данных: Изменение экипировки

**Сценарий: Пользователь изменяет качество предмета в слоте "Оружие"**

```
1. Пользователь кликает на слот "Оружие"
   └─> EquipmentView открывает модальное окно с деталями предмета

2. Пользователь выбирает "Легендарное" в поле "Качество"
   └─> EquipmentView вызывает:
       eventBus.emit('equipment:quality:changed', {
         hunterId: 'hunter1',
         slotId: 'weapon',
         quality: 'legendary'
       })

3. EventBus передает событие всем подписчикам:
   ├─> HunterManager.updateHunter() - обновляет данные
   │   └─> Сохраняет новое качество в hunter.equipment.weapon.quality
   │   └─> eventBus.emit('hunter:updated', 'hunter1')
   │
   ├─> HistoryManager.push() - сохраняет команду для undo/redo
   │   └─> { type: 'EQUIPMENT_QUALITY_CHANGED', ... }
   │
   └─> LoggerService.info() - логирует действие
       └─> { level: 'INFO', message: 'Equipment quality changed', ... }

4. HunterManager обновляет данные и эмитит 'hunter:updated'
   └─> CalculationService подписан на это событие
       └─> calculationService.invalidateCache('hunter1')
       └─> calculationService.calculateStats('hunter1') // с дебаунсингом 300ms

5. CalculationService рассчитывает статы (через 300ms после последнего изменения):
   ├─> Получает данные охотника из HunterManager
   ├─> Применяет все модификаторы (экипировка, баффы, уровни)
   ├─> Применяет капы (крит ≤ 100%, скорость ≥ 0.25, уклонение ≤ 100%)
   ├─> Кэширует результат
   ├─> LoggerService.debug() - логирует расчет
   └─> eventBus.emit('stats:calculated', { hunterId: 'hunter1', stats: {...} })

6. StatsView получает событие 'stats:calculated'
   └─> Обновляет UI с новыми статами
   └─> requestAnimationFrame(() => this.render())

7. StorageService (в фоне, с батчингом):
   └─> Через 5 секунд после последнего изменения:
       └─> storage.save('hunters_data', allHuntersData)
       └─> LoggerService.info() - логирует сохранение
       └─> PerformanceMonitor.trackOperation() - отслеживает время сохранения
```

### Поток данных: Расчет ДПС

**Сценарий: Пользователь запускает расчет ДПС**

```
1. Пользователь нажимает кнопку "Рассчитать ДПС"
   └─> EquipmentView вызывает:
       calculationService.calculateDPS('hunter1', {
         testCount: 10,
         testDuration: 180
       })

2. CalculationService.calculateDPS():
   ├─> PerformanceMonitor.trackOperation('calculateDPS', async () => {
   │     // Симуляция боя
   │     const results = [];
   │     for (let i = 0; i < 10; i++) {
   │       let totalDamage = 0;
   │       const startTime = Date.now();
   │       
   │       while (Date.now() - startTime < 180000) {
   │         // Атака с учетом крита
   │         const isCrit = Math.random() < critChance;
   │         const damage = isCrit ? attack * critDamage : attack;
   │         totalDamage += damage;
   │         
   │         // Ждем скорость атаки
   │         await sleep(attackSpeed * 1000);
   │       }
   │       
   │       results.push(totalDamage / 180); // ДПС
   │     }
   │     
   │     return {
   │       average: average(results),
   │       min: Math.min(...results),
   │       max: Math.max(...results)
   │     };
   │   })
   │
   ├─> LoggerService.logCalculation() - логирует расчет
   └─> eventBus.emit('dps:calculated', { hunterId: 'hunter1', results: {...} })

3. EquipmentView получает событие 'dps:calculated'
   └─> Отображает результаты в UI
```

### Поток данных: Импорт охотников

**Сценарий: Пользователь импортирует JSON файл**

```
1. Пользователь выбирает файл через <input type="file">
   └─> FileReader читает файл
       └─> JSON.parse() парсит содержимое

2. ValidationService.validateImportData(data)
   ├─> Проверяет структуру данных
   ├─> Проверяет типы значений
   ├─> Проверяет обязательные поля
   └─> Возвращает { valid: boolean, errors: [...] }

3. Если валидация успешна:
   ├─> StorageService.backup() - создает резервную копию текущих данных
   │   └─> Сохраняет в IndexedDB с timestamp
   │
   ├─> VersionManager.migrate() - мигрирует данные если нужно
   │
   ├─> HunterManager.importAll(data)
   │   └─> Обновляет внутреннее состояние
   │   └─> eventBus.emit('hunters:imported', data)
   │
   ├─> StorageService.save() - сохраняет новые данные
   │
   └─> LoggerService.info() - логирует импорт
       └─> { message: 'Hunters imported', count: data.length }

4. Если валидация не прошла:
   └─> ErrorTracker.trackError() - отслеживает ошибку
   └─> Toast-уведомление пользователю с ошибками
```

### Поток данных: Автосохранение

**Сценарий: Автоматическое сохранение каждые 5 секунд**

```
1. При каждом изменении данных:
   └─> StorageService.scheduleSave(data)
       └─> Очищает предыдущий таймер
       └─> Устанавливает новый таймер на 5 секунд

2. Через 5 секунд (если не было новых изменений):
   ├─> StorageService.save('hunters_data', data)
   │   ├─> JSON.stringify(data)
   │   ├─> localStorage.setItem('hunters_data', jsonString)
   │   └─> try-catch для обработки ошибок (переполнение localStorage)
   │
   ├─> LoggerService.debug() - логирует сохранение
   │   └─> { message: 'Auto-saved', size: jsonString.length }
   │
   └─> PerformanceMonitor.trackOperation() - отслеживает время

3. Параллельно (каждые 5 минут):
   └─> StorageService.backup()
       └─> Сохраняет в IndexedDB (резервная копия)
       └─> Очищает старые резервные копии (оставляет последние 10)
```

### Поток данных: Undo/Redo

**Сценарий: Пользователь нажимает Ctrl+Z**

```
1. Горячая клавиша перехватывается (keydown event)
   └─> HistoryManager.undo()

2. HistoryManager.undo():
   ├─> Получает последнюю команду из стека
   ├─> Выполняет обратное действие (command.undo())
   │   └─> Например: вернуть старое качество предмета
   │
   ├─> eventBus.emit('action:undone', command)
   │
   └─> LoggerService.debug() - логирует отмену

3. HunterManager получает событие и обновляет данные
   └─> CalculationService пересчитывает статы
   └─> UI обновляется
```

### Синхронизация между вкладками

**Сценарий: Изменение в одной вкладке отражается в другой**

```
1. Изменение в EquipmentView
   └─> eventBus.emit('equipment:changed', ...)

2. EventBus передает событие всем подписчикам:
   ├─> EquipmentView (текущая вкладка) - уже обновлена
   ├─> StatsView - обновляет панель статов
   ├─> BuffsView - обновляет список баффов
   └─> NewItemsView - пересчитывает сравнение

3. Все вкладки синхронизированы через EventBus
   └─> Нет прямых зависимостей между компонентами
```

### Логирование в действии

**Пример логов при типичной сессии:**

```
[INFO] 2024-01-15 10:00:00 - Application initialized
[DEBUG] 2024-01-15 10:00:01 - Loaded 22 hunters from storage
[INFO] 2024-01-15 10:00:05 - Hunter switched: hunter1
[DEBUG] 2024-01-15 10:00:10 - Equipment quality changed: hunter1.weapon -> legendary
[DEBUG] 2024-01-15 10:00:10 - Cache invalidated: hunter1
[DEBUG] 2024-01-15 10:00:13 - Stats calculated: hunter1 (duration: 2.5ms)
[INFO] 2024-01-15 10:00:15 - Auto-saved hunters data (size: 45KB)
[PERF] 2024-01-15 10:00:20 - calculateDPS: 1250ms (10 tests)
[WARN] 2024-01-15 10:00:25 - Crit cap reached: 100% (hunter1)
[ERROR] 2024-01-15 10:00:30 - Validation error: Invalid stat value (NaN)
```

### Обработка ошибок

**Сценарий: Ошибка при сохранении (переполнение localStorage)**

```
1. StorageService.save() пытается сохранить данные
   └─> localStorage.setItem() выбрасывает QuotaExceededError

2. try-catch перехватывает ошибку:
   ├─> ErrorTracker.trackError(error, { context: 'storage:save' })
   │
   ├─> LoggerService.error() - логирует ошибку
   │   └─> { level: 'ERROR', message: 'Storage quota exceeded', stackTrace: ... }
   │
   ├─> Показывает пользователю toast-уведомление:
   │   "Не удалось сохранить. Попробуйте экспортировать данные."
   │
   └─> Предлагает экспорт в файл как альтернативу
```

### Производительность: Кэширование и дебаунсинг

**Как работает оптимизация:**

```
1. Пользователь быстро изменяет несколько полей:
   - Изменение 1 → CalculationService.scheduleCalculation() (таймер 300ms)
   - Изменение 2 → CalculationService.scheduleCalculation() (таймер сброшен, новый 300ms)
   - Изменение 3 → CalculationService.scheduleCalculation() (таймер сброшен, новый 300ms)
   
2. Через 300ms после последнего изменения:
   └─> Выполняется ОДИН расчет вместо трех
   └─> Экономия: 66% вычислений

3. При повторном запросе тех же данных:
   └─> CalculationService проверяет кэш
   └─> Если данные не изменились → возвращает из кэша (0ms вместо 2.5ms)
```

### Резервное копирование

**Автоматическое резервное копирование:**

```
1. Каждые 5 минут (setInterval):
   └─> StorageService.backup()
       ├─> Получает текущие данные из localStorage
       ├─> Сохраняет в IndexedDB с timestamp
       │   └─> Key: `backup_${timestamp}`
       │
       ├─> Очищает старые резервные копии (оставляет последние 10)
       │
       └─> LoggerService.debug() - логирует создание резервной копии

2. При необходимости восстановления:
   └─> StorageService.restore(backupId)
       ├─> Загружает данные из IndexedDB
       ├─> Восстанавливает в localStorage
       └─> Перезагружает приложение
```

### Тестирование в действии

**Как тесты проверяют работу:**

```javascript
// Unit тест для CalculationService
test('calculateStats - кэширование результатов', () => {
  const service = new CalculationService(eventBus, logger);
  
  // Первый вызов - расчет
  const stats1 = service.calculateStats('hunter1');
  expect(stats1).toBeDefined();
  
  // Второй вызов - из кэша
  const stats2 = service.calculateStats('hunter1');
  expect(stats2).toBe(stats1); // Тот же объект из кэша
  
  // Изменение данных - инвалидация кэша
  service.invalidateCache('hunter1');
  const stats3 = service.calculateStats('hunter1');
  expect(stats3).not.toBe(stats1); // Новый расчет
});
```

## ✅ Критерии готовности

Приложение готово, если:
1. ✅ Все 6 вкладок работают
2. ✅ Расчет статов корректен (проверить на известных значениях)
3. ✅ Данные сохраняются и загружаются
4. ✅ Производительность хорошая (нет лагов)
5. ✅ UI выглядит хорошо (темная тема, анимации)
6. ✅ Есть undo/redo
7. ✅ Есть валидация
8. ✅ Работает на разных браузерах
9. ✅ Система логирования работает (все уровни, экспорт, ротация)
10. ✅ Unit тесты написаны и проходят (покрытие > 80%)
11. ✅ Интеграционные тесты написаны и проходят
12. ✅ E2E тесты для основных сценариев проходят
13. ✅ Тесты производительности проходят (все метрики в норме)
14. ✅ Документация написана (README, JSDoc, CHANGELOG)
15. ✅ Система миграций данных работает
16. ✅ Мониторинг производительности работает
17. ✅ Обработка ошибок с логированием работает
18. ✅ Горячие клавиши работают
19. ✅ Accessibility соответствует стандартам (WCAG 2.1 AA)
20. ✅ Офлайн режим работает (Service Worker)

## 📈 Мониторинг и метрики

### PerformanceMonitor (services/PerformanceMonitor.js)
Мониторинг производительности приложения:
```javascript
class PerformanceMonitor {
  trackOperation(name, fn) // Обертка для отслеживания операций
  getMetrics() // Получение метрик производительности
  getAverageTime(operation) // Среднее время выполнения операции
  getSlowOperations(threshold) // Операции медленнее порога
  resetMetrics() // Сброс метрик
}
```

**Отслеживаемые метрики:**
- Время расчета статов (среднее, минимальное, максимальное)
- Время сохранения данных
- Время рендеринга компонентов
- Использование памяти
- Количество операций в секунду
- Процент попаданий в кэш

**UI для метрик:**
- Панель производительности в DevTools
- Визуализация метрик (графики)
- Предупреждения о медленных операциях

### ErrorTracker (services/ErrorTracker.js)
Отслеживание и анализ ошибок:
```javascript
class ErrorTracker {
  trackError(error, context)
  getErrorStats() // Статистика ошибок
  getRecentErrors(limit) // Последние ошибки
  groupErrorsByType() // Группировка ошибок по типам
}
```

**Отслеживание:**
- Все необработанные ошибки
- Ошибки валидации
- Ошибки сохранения/загрузки
- Ошибки расчетов
- Ошибки синхронизации

## ⚙️ Конфигурация

### ConfigService (services/ConfigService.js)
Управление конфигурацией приложения:
```javascript
class ConfigService {
  get(key, defaultValue)
  set(key, value)
  reset() // Сброс к значениям по умолчанию
  export() // Экспорт конфигурации
  import(config) // Импорт конфигурации
}
```

**Настройки:**
- Уровень логирования (DEBUG, INFO, WARN, ERROR)
- Интервал автосохранения (по умолчанию 5 секунд)
- Интервал резервного копирования (по умолчанию 5 минут)
- Дебаунсинг расчетов (по умолчанию 300ms)
- Количество тестов ДПС (по умолчанию 10)
- Время одного теста ДПС (по умолчанию 180 секунд)
- Максимальное количество логов (по умолчанию 10,000)
- Время хранения логов (по умолчанию 7 дней)
- Включение/выключение анимаций
- Тема оформления (темная/светлая)

**Хранение конфигурации:**
- localStorage с ключом `hunter_calculator_config`
- Значения по умолчанию в коде
- Миграция конфигурации при обновлении версии

## 📚 Документация

### Требования к документации

#### JSDoc комментарии
Все публичные методы должны иметь JSDoc комментарии:
```javascript
/**
 * Рассчитывает итоговые статы охотника с учетом всех модификаторов
 * @param {string} hunterId - ID охотника
 * @param {Object} options - Опции расчета
 * @param {boolean} options.useCache - Использовать кэш (по умолчанию true)
 * @returns {Object} Объект с итоговыми статами
 * @throws {Error} Если охотник не найден
 * @example
 * const stats = calculationService.calculateStats('hunter1');
 * console.log(stats.hp); // 15000
 */
calculateStats(hunterId, options = {}) { ... }
```

#### README.md
- Описание проекта
- Установка и запуск
- Структура проекта
- Основные компоненты
- Примеры использования
- API документация

#### CHANGELOG.md
- История изменений
- Версионирование (Semantic Versioning)
- Список новых функций
- Исправленные баги
- Известные проблемы

#### ARCHITECTURE.md
- Архитектура приложения
- Диаграммы компонентов
- Потоки данных
- Принятые решения и их обоснование

## 🔄 Версионирование и миграции

### VersionManager (services/VersionManager.js)
Управление версиями данных и миграциями:
```javascript
class VersionManager {
  getCurrentVersion() // Текущая версия приложения
  getDataVersion(data) // Версия данных
  needsMigration(data) // Требуется ли миграция
  migrate(data, fromVersion, toVersion) // Миграция данных
  getMigrationHistory() // История миграций
}
```

**Версионирование:**
- Версия приложения: `package.json` (Semantic Versioning)
- Версия данных: хранится в структуре данных (`dataVersion`)
- Автоматическая миграция при загрузке старых данных

**Миграции:**
- Каждая миграция - отдельная функция
- Миграции идемпотентны (можно применять несколько раз)
- Логирование всех миграций
- Откат миграций (при необходимости)

**Пример структуры миграций:**
```javascript
const migrations = {
  '1.0.0': (data) => { /* миграция с версии 1.0.0 */ },
  '1.1.0': (data) => { /* миграция с версии 1.1.0 */ },
  '2.0.0': (data) => { /* миграция с версии 2.0.0 */ }
};
```

## 🎯 Дополнительные улучшения UX

### Горячие клавиши
- `Ctrl+S` / `Cmd+S`: Сохранить данные
- `Ctrl+Z` / `Cmd+Z`: Отменить действие
- `Ctrl+Shift+Z` / `Cmd+Shift+Z`: Повторить действие
- `Ctrl+E` / `Cmd+E`: Экспорт данных
- `Ctrl+I` / `Cmd+I`: Импорт данных
- `Ctrl+/` / `Cmd+/`: Показать справку по горячим клавишам
- `Esc`: Закрыть модальное окно / панель
- `Tab`: Переключение между слотами экипировки
- `1-6`: Переключение между вкладками

### Подсказки и туториал
- **Tooltips**: Подсказки при наведении на все элементы интерфейса
- **Туториал**: Интерактивный туториал для новых пользователей
- **Справка**: Встроенная справка с примерами
- **Примеры данных**: Предзагруженные примеры охотников для демонстрации

### Accessibility (a11y)
- **ARIA атрибуты**: Правильная разметка для screen readers
- **Клавиатурная навигация**: Полная поддержка навигации с клавиатуры
- **Контрастность**: Соответствие WCAG 2.1 AA
- **Фокус**: Визуальная индикация фокуса на элементах
- **Альтернативный текст**: Для всех иконок и изображений

### Офлайн режим
- **Service Worker**: Кэширование статических ресурсов
- **IndexedDB**: Хранение данных для офлайн работы
- **Индикация**: Показ статуса подключения (онлайн/офлайн)
- **Синхронизация**: Автоматическая синхронизация при восстановлении соединения

### Экспорт/импорт с валидацией
- **Валидация схемы**: Проверка структуры импортируемых данных (JSON Schema)
- **Предпросмотр**: Показ данных перед импортом
- **Частичный импорт**: Возможность импорта только выбранных охотников
- **Резервная копия**: Автоматическое создание резервной копии перед импортом
- **Форматы экспорта**: JSON, CSV (для таблиц), PDF (для отчетов)

### Настройки пользователя
- **Персонализация**: Сохранение пользовательских настроек
- **Темы**: Темная/светлая тема (с автоматическим определением системной темы)
- **Язык**: Интернационализация (i18n) - русский/английский
- **Компактный режим**: Уменьшение отступов для больших экранов
- **Размер шрифта**: Настройка размера шрифта

## 🏆 Лучшие практики разработки

### Код-стайл и качество
- **ESLint**: Использование ESLint с правилами для чистого кода
- **Prettier**: Автоматическое форматирование кода
- **Конвенции именования**: 
  - Классы: PascalCase (`HunterManager`)
  - Функции/переменные: camelCase (`calculateStats`)
  - Константы: UPPER_SNAKE_CASE (`MAX_HUNTERS`)
  - Приватные методы: `_privateMethod()`
- **Комментарии**: Комментировать сложную логику, не очевидные решения
- **DRY принцип**: Не повторять код, выносить в функции/утилиты
- **SOLID принципы**: Следование принципам SOLID для архитектуры
- **Размер функций**: Функции не более 50 строк (в идеале 20-30)
- **Размер модулей**: Модули не более 300 строк

### Git workflow
- **Ветвление**: Feature branches для новых функций
- **Коммиты**: Осмысленные сообщения коммитов (Conventional Commits)
- **Pull Requests**: Code review перед мерджем
- **Теги**: Версионирование релизов через git tags

### Рефакторинг
- **Постоянный рефакторинг**: Улучшение кода при каждом изменении
- **Технический долг**: Отслеживание и планомерное устранение
- **Метрики качества**: Отслеживание сложности кода (cyclomatic complexity)







## 👤 Действия пользователя: Как работать с приложением

### Первый запуск

**Что видит пользователь:**
1. Открывается страница с темным дизайном
2. Вверху выпадающий список с 22 охотниками (по умолчанию "Охотник 1", "Охотник 2", ...)
3. По умолчанию выбран "Охотник 1"
4. Видны 6 вкладок: Экипировка, Все баффы, Статы с игры, Новые шмотки, Распределение охотников
5. Вкладка "Экипировка" открыта по умолчанию

**Что делает пользователь:**
- Ничего особенного не требуется - приложение готово к работе
- Все данные автоматически сохраняются в браузере

### Работа с охотниками

**Переключение между охотниками:**
1. Пользователь кликает на выпадающий список вверху
2. Видит список из 22 охотников
3. Выбирает нужного (например, "Охотник 5")
4. Вся информация переключается на выбранного охотника
5. Все вкладки показывают данные этого охотника

**Переименование охотника:**
1. Пользователь кликает на имя охотника (или кнопку "Переименовать")
2. Появляется поле ввода
3. Вводит новое имя (например, "Мой главный танк")
4. Нажимает Enter или кнопку "Сохранить"
5. Имя обновляется везде

**Настройка охотника:**
1. Пользователь видит поля: "Роль", "Класс", "Учитывать в анализе"
2. Выбирает роль из списка: Танк / Атакующий / Лекарь (или оставляет пустым)
3. Выбирает класс: Маг / Лучник / Паладин / Берсерк / Темный рыцарь (или оставляет пустым)
4. Ставит галочку "Учитывать в анализе" если нужно
5. Все сохраняется автоматически

### Работа с экипировкой (основная вкладка)

**Просмотр экипировки:**
1. Пользователь видит круговое меню:
   - В центре иконка охотника
   - Вокруг 8 слотов экипировки по кругу (Ожерелье, Оружие, Кольцо, Пояс, Ботинки, Перчатки, Броня, Шлем)
2. Слоты могут быть пустыми или содержать предметы
3. Справа видит панель "Итоговые статы" с текущими значениями

**Добавление/изменение предмета:**
1. Пользователь кликает на слот экипировки (например, "Оружие")
2. Открывается панель с деталями предмета
3. Выбирает качество: Обычное / Редкое / Эпическое / Легендарное (или оставляет пустым)
4. Добавляет руну:
   - Выбирает тип руны (ОЗ, Атака, Защита, Крит и т.д.)
   - Вводит значение (например, 15%)
5. Добавляет статы предмета:
   - Нажимает "Добавить стат"
   - Выбирает тип стата (ОЗ%, Атака%, Крит% и т.д.)
   - Выбирает: Положительный или Отрицательный
   - Вводит значение (например, 20%)
   - Может добавить несколько статов
6. Закрывает панель (клик вне панели или кнопка "Закрыть")
7. **Автоматически** пересчитываются итоговые статы
8. Видит обновленные значения в панели "Итоговые статы"

**Дополнительные слоты:**
1. Пользователь видит кнопки: "Костюм оружия", "Костюм одежды", "Крылья", "Медаль", "Питомец"
2. Кликает на нужную кнопку
3. Открывается модальное окно с вариантами
4. Выбирает нужный вариант (например, "Крылья" или "Нет")
5. Закрывает окно
6. Статы автоматически пересчитываются

**Анализ слабых мест:**
1. Пользователь видит панель слева "Анализ слабых мест"
2. Видит список статов, которые ниже капов (например, "Крит: 45% (кап: 100%)")
3. Статы подсвечены оранжевым цветом
4. Может кликнуть на стат, чтобы быстро перейти к его улучшению

**Уровни базовых статов:**
1. Пользователь видит панель справа "Уровни базовых статов"
2. Для каждого стата видит кнопки: Белый / Синий / Оранжевый / Фиолетовый
3. Кликает на нужный уровень (например, "Фиолетовый" для ОЗ)
4. Статы автоматически пересчитываются с учетом нового уровня

**Расчет ДПС:**
1. Пользователь видит панель "Авто-расчет ДПС"
2. Может изменить количество тестов (по умолчанию 10)
3. Может изменить время одного теста в секундах (по умолчанию 180)
4. Нажимает кнопку "Рассчитать ДПС"
5. Видит индикатор загрузки (расчет может занять несколько секунд)
6. Получает результаты:
   - Средний ДПС (например, 1250)
   - Минимальный ДПС (например, 1100)
   - Максимальный ДПС (например, 1400)

### Работа с баффами (вкладка "Все баффы")

**Просмотр баффов:**
1. Пользователь переключается на вкладку "Все баффы"
2. Видит единый список всех баффов с экипировки текущего охотника
3. Видит тип баффа, значение, источник (из какого предмета)
4. Может отсортировать или отфильтровать баффы

### Работа со статами из игры (вкладка "Статы с игры")

**Ввод статов:**
1. Пользователь переключается на вкладку "Статы с игры"
2. Видит 9 полей для ввода:
   - ОЗ, Атака, Защита
   - Шанс крита (%), Скорость атаки, Уклонение (%)
   - Сытость, Настроение, Выносливость
3. Вводит значения из игры (например, копирует из игры и вставляет)
4. Нажимает кнопку "Пересчитать"
5. Приложение фиксирует эти статы как базовые
6. Все дальнейшие расчеты будут идти от этих базовых значений

**Автоматический пересчет:**
- При изменении баффов в других вкладках, итоговые статы автоматически пересчитываются
- Пользователь видит обновленные значения в реальном времени

### Работа с новыми предметами (вкладка "Новые шмотки")

**Добавление нового предмета:**
1. Пользователь переключается на вкладку "Новые шмотки"
2. Нажимает "Добавить предмет"
3. Заполняет данные предмета (качество, руна, статы) - аналогично экипировке
4. Выбирает слот, с которым сравнивать (например, "Оружие")
5. Нажимает "Сравнить"

**Просмотр сравнения:**
1. Видит таблицу сравнения:
   - Текущий предмет в слоте
   - Новый предмет
   - Разница в статах (зеленым - улучшение, красным - ухудшение)
2. Видит рекомендацию: "Рекомендуется заменить" или "Не рекомендуется"
3. Может применить замену кнопкой "Применить"
4. Или может проверить, подойдет ли предмет другому охотнику

**Рекомендации между охотниками:**
1. Приложение анализирует всех охотников с флагом "Учитывать в анализе"
2. Показывает, кому из охотников этот предмет подойдет лучше
3. Пользователь может переключиться на другого охотника и применить предмет там

### Распределение охотников (вкладка "Распределение охотников")

**Просмотр распределения:**
1. Пользователь переключается на вкладку "Распределение охотников"
2. Видит три типа монстров: 🐒 Примат, 💀 Нежить, 👹 Демон
3. Для каждого типа видит:
   - Количество охотников на этом типе
   - Общий урон по этому типу
4. Видит таблицу с рекомендациями:
   - Для каждого охотника показано лучшее поле (тип монстра)
   - ДПС на каждом типе
   - Рекомендация куда поставить охотника

**Использование рекомендаций:**
1. Пользователь видит, что охотник 5 лучше всего подходит для Приматов
2. Может вручную распределить охотников по полям
3. Видит, как меняется общий урон при перераспределении

### Импорт и экспорт данных

**Экспорт данных:**
1. Пользователь нажимает кнопку "Экспорт" (обычно в меню или вверху)
2. Выбирает формат: JSON
3. Файл автоматически скачивается на компьютер
4. Файл содержит все данные всех 22 охотников

**Импорт данных:**
1. Пользователь нажимает кнопку "Импорт"
2. Выбирает JSON файл с компьютера
3. Приложение проверяет файл на корректность
4. Если все хорошо:
   - Показывает предпросмотр данных
   - Спрашивает подтверждение
   - Заменяет текущие данные импортированными
   - Показывает уведомление "Данные успешно импортированы"
5. Если есть ошибки:
   - Показывает список ошибок
   - Предлагает исправить файл

**Резервное копирование:**
- Происходит автоматически каждые 5 минут
- Пользователь может вручную создать резервную копию через меню
- Может восстановить из резервной копии, если что-то пошло не так

### Горячие клавиши

**Основные комбинации:**
- `Ctrl+Z` / `Cmd+Z` - Отменить последнее действие
- `Ctrl+Shift+Z` / `Cmd+Shift+Z` - Повторить отмененное действие
- `Ctrl+S` / `Cmd+S` - Сохранить данные (принудительно)
- `Ctrl+E` / `Cmd+E` - Экспорт данных
- `Ctrl+I` / `Cmd+I` - Импорт данных
- `Esc` - Закрыть модальное окно
- `1-6` - Переключение между вкладками

### Что происходит автоматически

**Пользователь не замечает, но происходит:**
1. **Автосохранение** - каждые 5 секунд данные сохраняются в браузер
2. **Резервное копирование** - каждые 5 минут создается резервная копия
3. **Пересчет статов** - при любом изменении статы пересчитываются (с задержкой 300ms для оптимизации)
4. **Валидация** - все введенные значения проверяются на корректность
5. **Логирование** - все действия записываются в логи (для отладки)








## 🚀 Развертывание и запуск

### Локальная разработка

**Требования:**
- Node.js версии 18 или выше
- npm или yarn
- Современный браузер (Chrome, Firefox, Edge, Safari)

**Установка и запуск:**

```bash
# 1. Клонирование репозитория (если есть)
git clone <repository-url>
cd hunter-calculator

# 2. Установка зависимостей
npm install

# 3. Запуск в режиме разработки
npm run dev

# Приложение откроется в браузере по адресу:
# http://localhost:5173 (или другой порт, который укажет Vite)
```

**Структура для разработки:**
```
hunter-calculator/
├── src/              # Исходный код
├── tests/            # Тесты
├── public/           # Статические файлы
├── index.html        # Точка входа
├── package.json      # Зависимости и скрипты
└── vite.config.js    # Конфигурация Vite
```

**Скрипты разработки:**
```json
{
  "scripts": {
    "dev": "vite",                    // Запуск dev-сервера
    "build": "vite build",            // Сборка для production
    "preview": "vite preview",       // Просмотр production сборки
    "test": "vitest",                 // Запуск тестов
    "test:unit": "vitest run unit",  // Unit тесты
    "test:e2e": "playwright test",   // E2E тесты
    "lint": "eslint src",            // Проверка кода
    "format": "prettier --write src" // Форматирование
  }
}
```

### Production сборка

**Сборка приложения:**

```bash
# Создание оптимизированной сборки
npm run build

# Результат будет в папке dist/
# Содержит минифицированный код, оптимизированные ресурсы
```

**Что происходит при сборке:**
1. Минификация JavaScript и CSS
2. Оптимизация изображений
3. Tree-shaking (удаление неиспользуемого кода)
4. Code splitting (разделение на чанки)
5. Создание source maps для отладки

### Локальное использование (без сервера)

**Вариант 1: Просто открыть файл**
```
1. Собрать проект: npm run build
2. Открыть файл dist/index.html в браузере
3. Приложение работает полностью локально
4. Все данные сохраняются в браузере (localStorage, IndexedDB)
```

**Вариант 2: Простой HTTP-сервер**
```bash
# После сборки (npm run build)
cd dist

# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve -s . -l 8000

# Открыть в браузере: http://localhost:8000
```

### Хостинг в интернете

**Вариант 1: GitHub Pages (бесплатно)**

```bash
# 1. Создать репозиторий на GitHub
# 2. Настроить GitHub Actions для автоматического деплоя

# .github/workflows/deploy.yml
name: Deploy to GitHub Pages
on:
  push:
    branches: [ main ]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist

# 3. Приложение будет доступно по адресу:
# https://username.github.io/hunter-calculator/
```

**Вариант 2: Netlify (бесплатно, проще всего)**

```bash
# 1. Зарегистрироваться на netlify.com
# 2. Подключить GitHub репозиторий
# 3. Настроить:
#    Build command: npm run build
#    Publish directory: dist
# 4. Netlify автоматически деплоит при каждом push
# 5. Получаете URL: https://your-app.netlify.app
```

**Вариант 3: Vercel (бесплатно)**

```bash
# 1. Установить Vercel CLI
npm i -g vercel

# 2. В папке проекта
vercel

# 3. Следовать инструкциям
# 4. Получаете URL: https://your-app.vercel.app
```

**Вариант 4: Свой сервер (VPS, облако)**

```bash
# 1. Собрать проект
npm run build

# 2. Загрузить папку dist/ на сервер
# 3. Настроить веб-сервер (Nginx, Apache)

# Пример конфигурации Nginx:
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/hunter-calculator/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Особенности развертывания

**SPA (Single Page Application) особенности:**
- Приложение работает полностью на клиенте
- Не нужен backend-сервер
- Все данные хранятся в браузере пользователя
- Нужна правильная настройка роутинга (все запросы → index.html)

**Service Worker (офлайн режим):**
- При первом посещении кэшируются ресурсы
- Приложение работает офлайн
- Обновления загружаются автоматически при подключении к интернету

**HTTPS обязателен для:**
- Service Worker
- IndexedDB (в некоторых браузерах)
- Лучшая безопасность

### Рекомендуемый подход

**Для разработки:**
```
npm run dev
→ Локальный сервер на http://localhost:5173
→ Hot Module Replacement (изменения видны сразу)
→ Source maps для отладки
```

**Для production:**
```
1. Сборка: npm run build
2. Хостинг: Netlify / Vercel / GitHub Pages
3. Результат: https://your-app.netlify.app
```

**Преимущества:**
- ✅ Полностью бесплатно (на бесплатных планах)
- ✅ Автоматический деплой при push в Git
- ✅ HTTPS из коробки
- ✅ CDN для быстрой загрузки
- ✅ Не нужен свой сервер

### Обновление приложения

**Для пользователей:**
1. При открытии приложения проверяется новая версия
2. Если есть обновление - показывается уведомление
3. Пользователь может обновить страницу (F5)
4. Service Worker автоматически обновляет кэш
5. Данные пользователя сохраняются (они в браузере)

**Для разработчика:**
```bash
# 1. Внести изменения
# 2. Закоммитить и запушить
git add .
git commit -m "feat: новая функция"
git push

# 3. CI/CD автоматически соберет и задеплоит
# 4. Пользователи увидят обновление при следующем открытии
```

### Резервное копирование данных пользователя

**Важно понимать:**
- Все данные хранятся **локально в браузере пользователя**
- Если пользователь очистит данные браузера - данные потеряются
- Поэтому важно:
  1. Регулярно экспортировать данные (кнопка "Экспорт")
  2. Сохранять JSON файлы на компьютере
  3. Импортировать при необходимости

**Рекомендация пользователям:**
- Экспортировать данные раз в неделю
- Хранить резервные копии на компьютере или в облаке (Google Drive, Dropbox)

## 💡 Важные детали реализации

### Отрицательные статы
- Отрицательные статы из экипировки применяются **после** всех положительных модификаторов
- Это важно для правильного расчета

### Оружие в зависимости от класса охотника и скорость атаки
- Маг: Посох (2.30)
- Лучник: Лук (2.00)
- Паладин: Молот (2.50)
- Берсерк: Топор (2.00)
- Темный рыцарь: Глефа (2.30)

### Скорость атаки
- Оружие может иметь свою скорость атаки (заменяет базовую)
- Процентные модификаторы применяются к этой скорости
- Минимальная скорость: 0.25 секунды

### Синхронизация
- Изменения в одной вкладке должны синхронизироваться с другими

---

**Начни разработку с Этапа 1. Создай базовую структуру проекта и минимальную рабочую версию для переключения охотников.**
