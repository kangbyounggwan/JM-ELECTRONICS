import { maxBytes, minBytes, releasePaths, releasesUrl, versionOf } from './catalog.mjs'

/** @param {File} file */
export async function inspectInstaller(file) {
  const version = versionOf(file.name)
  if (!version) throw new Error('name')
  if (file.size < minBytes || file.size > maxBytes) throw new Error('size')
  const header = new DataView(await file.slice(0, 4096).arrayBuffer())
  if (header.byteLength < 64 || header.getUint16(0, true) !== 0x5a4d) throw new Error('format')
  const offset = header.getUint32(60, true)
  if (offset < 64 || offset + 24 > header.byteLength || header.getUint32(offset, true) !== 0x4550) {
    throw new Error('format')
  }
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  const sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
  return { version, sha256, size: file.size }
}

/** @param {string} text */
function bullets(text) {
  return text.split(/\r?\n/).map(s => s.trim().replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean).map(s => '- ' + s)
}

/**
 * @param {{version: string, sha256: string, size: number}} file
 * @param {string} korean
 * @param {string} english
 */
export function prepareRelease(file, korean, english) {
  const paths = releasePaths(file.version)
  const ko = bullets(korean)
  const en = bullets(english)
  if (!ko.length && !en.length) throw new Error('required')
  if ([ko, en].some(lines => lines.length > 12 || lines.some(line => line.length > 322))) throw new Error('long')
  const body = [
    ...(ko.length ? ['## 한국어', '', ...ko, ''] : []),
    ...(en.length ? ['## English', '', ...en, ''] : []),
    '## 설치 · Installation', '',
    'Windows x64 · ' + paths.filename + ' · ' + file.size + ' bytes', '',
    'SHA-256: ' + file.sha256,
  ].join('\n')
  const params = new URLSearchParams({
    tag: paths.tag, target: 'main', title: 'JM 공정관리 ' + file.version + ' · Windows x64', body,
  })
  const url = releasesUrl + '/new?' + params.toString()
  if (url.length > 7000) throw new Error('long')
  return url
}
