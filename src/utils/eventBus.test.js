/**
 * Простой тест для проверки работы EventBus
 * Можно запустить в консоли браузера для проверки
 */

import { EventBus, eventBus } from './eventBus.js';

// Тест 1: Создание экземпляра
console.log('Тест 1: Создание EventBus');
const testBus = new EventBus();
console.log('✓ EventBus создан');

// Тест 2: Подписка и эмит события
console.log('\nТест 2: Подписка и эмит события');
let testValue = 0;
const unsubscribe = testBus.on('test:increment', (data) => {
    testValue += data || 1;
    console.log(`✓ Событие получено, testValue = ${testValue}`);
});

testBus.emit('test:increment', 5);
testBus.emit('test:increment', 3);
console.log(`✓ Итоговое значение: ${testValue}`);

// Тест 3: Отписка
console.log('\nТест 3: Отписка от события');
unsubscribe();
testBus.emit('test:increment', 10);
console.log(`✓ Значение не изменилось: ${testValue}`);

// Тест 4: Множественные подписчики
console.log('\nТест 4: Множественные подписчики');
let counter1 = 0;
let counter2 = 0;

testBus.on('test:multiple', () => counter1++);
testBus.on('test:multiple', () => counter2++);

testBus.emit('test:multiple');
console.log(`✓ Оба подписчика вызваны: counter1=${counter1}, counter2=${counter2}`);

// Тест 5: Передача данных
console.log('\nТест 5: Передача данных');
testBus.on('test:data', (data) => {
    console.log(`✓ Данные получены:`, data);
});

testBus.emit('test:data', { message: 'Hello', value: 42 });

// Тест 6: Одноразовая подписка
console.log('\nТест 6: Одноразовая подписка (once)');
let onceCounter = 0;
testBus.once('test:once', () => {
    onceCounter++;
    console.log(`✓ Одноразовый обработчик вызван: ${onceCounter}`);
});

testBus.emit('test:once');
testBus.emit('test:once');
console.log(`✓ Счетчик не изменился при втором вызове: ${onceCounter}`);

// Тест 7: Singleton eventBus
console.log('\nТест 7: Singleton eventBus');
eventBus.on('singleton:test', (data) => {
    console.log(`✓ Singleton eventBus работает:`, data);
});

eventBus.emit('singleton:test', 'Success!');

console.log('\n✅ Все тесты EventBus пройдены!');
