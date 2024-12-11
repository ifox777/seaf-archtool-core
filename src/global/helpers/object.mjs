export default function findNullPaths(obj, currentPath = '') {
    const emptyPaths = [];

    if (Array.isArray(obj)) {
        obj.forEach((value, index) => {
            const path = `${currentPath}[${index}]`;

            if (value === null || value === '' || value === undefined) {
                emptyPaths.push(path);
            } else if (typeof value === 'object' && value !== null) {
                emptyPaths.push(...findNullPaths(value, path));
            }
        });
    } else if (typeof obj === 'object' && obj !== null) {
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                const value = obj[key];
                const path = currentPath ? `${currentPath}/${key}` : key;

                if (value === null || value === '' || value === undefined) {
                    emptyPaths.push(path);
                } else if (typeof value === 'object' && value !== null) {
                    emptyPaths.push(...findNullPaths(value, path));
                }
            }
        }
    }

    return emptyPaths;
}

