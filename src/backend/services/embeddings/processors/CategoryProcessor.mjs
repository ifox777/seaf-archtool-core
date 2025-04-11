/**
 * Процессор для обработки категориальных полей
 */
export class CategoryProcessor {
    constructor() {
        this.categories = new Map();
        this.debug = false;
    }

    /**
     * Включает режим отладки
     */
    enableDebug() {
        this.debug = true;
    }

    /**
     * Обучает процессор на уникальных значениях категориального поля
     * @param {string} field - название поля
     * @param {Array<string>} values - значения для обучения
     */
    fit(field, values) {
        if (this.debug) {
            console.log(`Тренировка поля ${field} на ${values.length} значениях`);
            console.log('Примеры значений:', values.slice(0, 3));
        }

        const uniqueValues = [...new Set(values.filter(val => val !== undefined && val !== null))];
        
        if (this.debug) {
            console.log(`Уникальных категорий для ${field}: ${uniqueValues.length}`);
            console.log('Уникальные категории:', uniqueValues);
        }

        this.categories.set(field, uniqueValues);
        
        if (this.debug) {
            console.log(`Карта категорий теперь содержит ${this.categories.size} полей`);
        }
        
        return this;
    }

    /**
     * Возвращает количество категорий для данного поля
     * @param {string} field - название поля
     * @returns {number} - количество категорий
     */
    getCategoriesCount(field) {
        if (this.debug) {
            console.log(`Получение количества категорий для поля ${field}`);
            console.log(`Всего полей в карте категорий: ${this.categories.size}`);
            if (this.categories.has(field)) {
                console.log(`Уникальные категории для ${field}:`, this.categories.get(field));
            }
        }
        
        if (!this.categories.has(field)) {
            return 0;
        }
        
        return this.categories.get(field).length;
    }

    /**
     * Трансформирует значение в one-hot вектор
     * @param {string} field - название поля
     * @param {string} value - значение
     * @returns {Array<number>} - one-hot вектор
     */
    transform(field, value) {
        if (!this.categories.has(field)) {
            return [];
        }

        const categories = this.categories.get(field);
        const vector = new Array(categories.length).fill(0);
        
        const index = categories.indexOf(value);
        if (index !== -1) {
            vector[index] = 1;
        }
        
        return vector;
    }

    /**
     * Проверяет, обучено ли поле
     * @param {string} field - название поля
     * @returns {boolean} - результат проверки
     */
    isFitted(field) {
        return this.categories.has(field) && this.categories.get(field).length > 0;
    }
} 