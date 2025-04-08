export function checkRepositoryAPI(req, res, next) {
  const [protocol] = process.env.VUE_APP_DOCHUB_ROOT_MANIFEST.split(':');

  if (protocol === 'bitbucket') {
    next();
  } else {
    return res
      .status(404)
      .json({ message: 'Данное API поддерживает только Bitbucket Open API' });
  }
}
