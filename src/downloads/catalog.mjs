// Shared by the public feed, the fallback reader and the release form.
export const repository = 'kangbyounggwan/JM-ELECTRONICS'
export const releasesUrl = 'https://github.com/' + repository + '/releases'
const upstream = 'https://api.github.com/repos/' + repository + '/releases?per_page=100'
const part = '(0|[1-9][0-9]{0,5})'
const semver = [part, part, part].join('\\.')
const tagPattern = new RegExp('^jm-process-v(' + semver + ')$')
const filePattern = new RegExp('^JM-process-setup-(' + semver + ')\\.exe$')
export const maxBytes = 250 * 1024 * 1024
export const minBytes = 1024 * 1024

/** @param {string} name */
export function versionOf(name) {
  return filePattern.exec(name)?.[1] ?? ''
}

/** @param {string} a @param {string} b */
export function compareVersions(a, b) {
  const x = a.split('.').map(Number)
  const y = b.split('.').map(Number)
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}

/** @param {string} version */
export function releasePaths(version) {
  const tag = 'jm-process-v' + version
  const filename = 'JM-process-setup-' + version + '.exe'
  return {
    tag, filename,
    download: releasesUrl + '/download/' + tag + '/' + filename,
    edit: releasesUrl + '/edit/' + tag,
    details: releasesUrl + '/tag/' + tag,
  }
}

/** @param {string} body */
function readNotes(body) {
  const notes = { ko: /** @type {string[]} */ ([]), en: /** @type {string[]} */ ([]) }
  let section
  for (const line of body.split(/\r?\n/)) {
    if (/^#/.test(line)) {
      section = line.trim() === '## 한국어' ? notes.ko : line.trim() === '## English' ? notes.en : null
    } else if (section && /^- \S/.test(line) && section.length < 12) {
      section.push(line.slice(2).trim().slice(0, 320))
    }
  }
  return notes
}

/** @param {unknown} payload */
export function selectReleases(payload) {
  if (!Array.isArray(payload)) throw new Error('Invalid release feed')
  const versions = new Map()
  for (const item of payload) {
    if (item?.draft !== false || item.prerelease !== false || !Array.isArray(item.assets)) continue
    const version = typeof item.tag_name === 'string' && tagPattern.exec(item.tag_name)?.[1]
    if (!version || versions.has(version) || !Number.isFinite(Date.parse(item.published_at))) continue
    const paths = releasePaths(version)
    const matches = item.assets.filter((a) => a?.name === paths.filename)
    if (matches.length !== 1) continue
    const [asset] = matches
    if (asset.state !== 'uploaded' || asset.browser_download_url !== paths.download) continue
    if (!Number.isSafeInteger(asset.size) || asset.size < minBytes || asset.size > maxBytes) continue
    if (!/^sha256:[0-9a-f]{64}$/.test(asset.digest)) continue
    const sha256 = String(asset.digest).slice(7)
    const body = typeof item.body === 'string' ? item.body : ''
    const declared = body.match(/^SHA-256:[ \t]*(.*)$/im)
    if (declared && declared[1].trim().toLowerCase() !== sha256) continue
    versions.set(version, {
      version: String(version), size: Number(asset.size), sha256,
      date: new Date(item.published_at).toISOString(), notes: readNotes(body),
    })
  }
  return Array.from(versions.values()).sort((a, b) => compareVersions(b.version, a.version))
}

/** @param {AbortSignal} signal */
export async function fetchPublished(signal) {
  const response = await fetch(upstream, {
    headers: { Accept: 'application/vnd.github+json' },
    credentials: 'omit', referrerPolicy: 'no-referrer', signal,
  })
  if (!response.ok) throw new Error('Release source unavailable')
  return selectReleases(await response.json())
}
