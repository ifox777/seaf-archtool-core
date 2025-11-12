export function validateRootManifest(rootJson) {
    if (!rootJson) {
        throw Error('root manifest object not exist (undefined or null)');
    }
    let imports = rootJson.imports;
    if (!imports) {
        throw Error('root manifest not contains \'imports\' directive');
    }
    if(!Array.isArray(imports)) {
        throw Error('root manifest \'imports\' directive not array, but must be');
    }
    if(typeof imports[0] !== 'object') {
        throw Error('root manifest \'imports\' directive elements not object, but must be object with params \'root\' and \'domain\'.');
    }
    let errors = [];
    for(let imp in imports) {
        if (!imports[imp].root) {
            errors.push(`Error in root manifest: imports[${imp}] must have 'root' property, which direct on domain root manifest`);
        }
        if (!imports[imp].domain) {
            errors.push(`Error in root manifest: imports[${imp}] must have 'domain' property, which direct on domain root manifest`);
        }
    }
    if (errors.length > 0) {
        throw Error(errors.join('; '));
    }
}
