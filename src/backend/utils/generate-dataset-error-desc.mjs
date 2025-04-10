export default function generateDatasetErrorDesc(id, error) {
    let output = `Ошибка при обсчёте датасета ${id}.\n${error.message}`;
    if (error.code) {
        output += `\nКод ошибки: ${error.code}.`;
    }
    if (error.value) {
        output += `\nЗаписанное значение: ${error.value}.`;
    }
    if (error.position) {
        output += `\nНа позиции ${error.position}.`;
    }
    if (error.token) {
        output += `\nОшибочный токен: ${error.token}.`;
    }
    return output;
}

