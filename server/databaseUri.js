const srvPattern =
  /^mongodb\+srv:\/\/[^\s@:/?#]+:[^\s@:/?#]+@(?:[a-z0-9-]+\.)+mongodb\.net\/[a-zA-Z0-9_-]+(?:\?[^#\s]*)?$/;
const atlasOptions = new Set([
  'retrywrites',
  'w',
  'appname',
  'authsource',
  'authmechanism',
  'readpreference',
  'tls',
  'ssl',
]);

export function databaseUri(uri) {
  const srv = typeof uri === 'string' && srvPattern.test(uri);
  if (!srv && !(typeof uri === 'string' && uri.startsWith('mongodb://'))) {
    throw Error(
      'Use explicit MongoDB hosts or an Atlas SRV URI with a database name',
    );
  }
  const options = new URLSearchParams(uri.slice(uri.indexOf('?') + 1));
  for (const [name, value] of options) {
    const key = name.toLowerCase();
    if (
      key === 'authmechanism' &&
      !['SCRAM-SHA-256', 'SCRAM-SHA-1'].includes(value.toUpperCase())
    )
      throw Error('Use SCRAM authentication');
    if (
      srv &&
      (!atlasOptions.has(key) ||
        (['tls', 'ssl'].includes(key) && value !== 'true'))
    )
      throw Error('Unsupported Atlas option. Keep TLS enabled.');
  }
  return uri;
}
