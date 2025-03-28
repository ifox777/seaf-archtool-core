import { sectionDeepLog } from './consts.mjs';

export const createChildPath = (path, key) => {
  return `${path === '/' ? '' : path}/${key}`;
};

export const checkIsObject = (object) => {
  return (
    Boolean(object) && !Array.isArray(object) && typeof object === 'object'
  );
};

export const getStorePath = (path) => {
  const structPath = (path || '/').split('/');
  const storePath = structPath
    .slice(0, sectionDeepLog[structPath[1] || '$default$'] + 1)
    .join('/');

  return storePath;
};

export const getImportsDifferences = ({ new: newImports, old: oldImports }) => {
  const diff = [];

  [...newImports, ...oldImports].forEach((uri) => {
    const hasInNewImports = newImports.includes(uri);
    const hasInOldImports = oldImports.includes(uri);

    if (hasInNewImports && hasInOldImports) return null;

    diff.push({
      uri,
      action: hasInNewImports ? 'add' : 'remove'
    });
  });

  return diff;
};
