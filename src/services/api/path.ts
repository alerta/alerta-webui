export function path(strings: TemplateStringsArray, ...values: unknown[]): string {
  return strings.reduce((url, s, i) => url + encodeURIComponent(String(values[i - 1])) + s)
}

// Browsers resolve "." and ".." even when percent-encoded, and proxies such as nginx decode "%2F" before
// resolving them, so no encoding makes these segments safe.
function isSafeSegment(segment: string): boolean {
  try {
    const value = decodeURIComponent(segment)
    return value !== '' && value !== '.' && value !== '..' && !/[/\\]/.test(value)
  } catch (e) {
    return false
  }
}

export function isSafePath(url: string): boolean {
  return url.split(/[?#]/)[0].split('/').slice(1).every(isSafeSegment)
}

export function redactIds(url: string): string {
  return url
    .split(/[?#]/)[0]
    .replace(/\/(alert|note|blackout|customer|group|heartbeat|key|perm|user|confirm|reset)\/[^/]+/g, '/$1/:id')
}
