// Keep the Mongoose 8 lab on explicit hosts without driver SRV or OIDC paths.
export function databaseUri(uri) {
  if (typeof uri !== 'string' || !uri.startsWith('mongodb://'))
    throw Error('Use a standard mongodb:// replica URI with explicit hosts');
  const options = new URLSearchParams(uri.slice(uri.indexOf('?') + 1));
  for (const [key, value] of options) {
    if (
      key.toLowerCase() === 'authmechanism' &&
      !['SCRAM-SHA-256', 'SCRAM-SHA-1'].includes(value.toUpperCase())
    )
      throw Error('Use SCRAM authentication');
  }
  return uri;
}
