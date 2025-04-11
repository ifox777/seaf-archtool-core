/**
 * Процессор для обработки числовых полей
 */
export class NumberProcessor {
    constructor() {
        this.minMaxValues = new Map();
        this.debug = false;
    }

    /**
     * Включает режим отладки
     */
    enableDebug() {
        this.debug = true;
    }

    /**
     * Обучает процессор на числовых значениях
     * @param {string} field - название поля
     * @param {Array<number>} values - значения для обучения
     */
    fit(field, values) {
        if (this.debug) {
            console.log(`Тренировка числового поля ${field} на ${values.length} значениях`);
        }

        // Фильтруем только числовые значения
        const numericValues = values.filter(val => 
            val !== undefined && val !== null && !isNaN(Number(val))
        ).map(Number);

        if (numericValues.length === 0) {
            if (this.debug) {
                console.log(`Не найдено числовых значений для поля ${field}`);
            }
            return this;
        }

        const min = Math.min(...numericValues);
        const max = Math.max(...numericValues);
        
        this.minMaxValues.set(field, { min, max });
        
        if (this.debug) {
            console.log(`Числовое поле ${field}: min=${min}, max=${max}`);
        }
        
        return this;
    }

    /**
     * Нормализует числовое значение
     * @param {string} field - название поля
     * @param {number} value - значение для нормализации
     * @returns {number} - нормализованное значение [0-1]
     */
    transform(field, value) {
        if (!this.minMaxValues.has(field)) {
            return 0;
        }

        const { min, max } = this.minMaxValues.get(field);
        
        // Если min равен max, возвращаем 0.5 (среднее)
        if (min === max) {
            return 0.5;
        }
        
        // Преобразуем в число
        const numValue = Number(value);
        
        // Если значение не числовое, возвращаем 0
        if (isNaN(numValue)) {
            return 0;
        }
        
        // Нормализуем значение от 0 до 1
        return (numValue - min) / (max - min);
    }

    /**
     * Проверяет, обучено ли поле
     * @param {string} field - название поля
     * @returns {boolean} - результат проверки
     */
    isFitted(field) {
        return this.minMaxValues.has(field);
    }
} 