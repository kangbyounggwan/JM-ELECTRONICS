import assert from 'node:assert/strict'
import { test } from 'node:test'
import handler from '../api/releases.js'
import { compareVersions, maxBytes, releasePaths, selectReleases, versionOf } from '../src/downloads/catalog.mjs'
import { inspectInstaller, prepareRelease } from '../src/downloads/publication.mjs'

const sha256 = '4e'.repeat(32)
const sample = { version: '3.3.2', sha256, size: 108778904 }

function release(version = sample.version) {
  const paths = releasePaths(version)
  return {
    tag_name: paths.tag, published_at: '2026-12-31T03:11:02Z', draft: false, prerelease: false,
    body: '## 한국어\r\n- 표시할 내용\r\n## English\r\n- Update\r\n## Installation\r\n- Extra\r\nSHA-256: ' + sha256,
    assets: [{
      name: paths.filename, browser_download_url: paths.download, state: 'uploaded',
      digest: 'sha256:' + sha256, size: sample.size,
    }],
  }
}

test('numeric versions determine latest, even when an older tag was published later', () => {
  const older = { ...release('3.3.9'), published_at: '2027-01-01T03:30:00Z' }
  const items = selectReleases([older, release('3.10.2'), release('3.3.10'), release('3.10.2')])
  assert.deepEqual(items.map(i => i.version), ['3.10.2', '3.3.10', '3.3.9'])
  assert.ok(compareVersions('4.0.0', '3.99.1') > 0)
  assert.deepEqual(items[0].notes, { ko: ['표시할 내용'], en: ['Update'] })
  assert.equal(items[0].sha256, sha256)
  assert.equal('body' in items[0], false)
})

test('only public stable installer releases appear, with strict IDs and URLs', () => {
  assert.deepEqual(selectReleases([]), [])
  assert.throws(() => selectReleases({ message: 'unavailable' }))
  for (const change of [
    { draft: true }, { draft: undefined }, { prerelease: true }, { published_at: 'not a date' },
    { tag_name: 'v3.3.2' }, { tag_name: 'jm-process-v03.3.2' }, { tag_name: 'jm-process-v3.3.2-rc1' },
    { assets: [] }, { assets: [...release().assets, ...release().assets] },
    { body: 'SHA-256: ' + 'b'.repeat(64) }, { body: 'SHA-256: invalid' },
  ]) {
    assert.deepEqual(selectReleases([null, { ...release(), ...change }]), [])
  }
  for (const change of [
    { name: 'JM-process-portable-3.3.2.exe' }, { name: 'JM-process-setup-3.3.1.exe' },
    { browser_download_url: 'https://example.com/JM-process-setup-3.3.2.exe' },
    { digest: null }, { digest: 'sha256:abc' }, { state: 'new' }, { size: maxBytes + 1 }, { size: 0 },
  ]) {
    const item = release()
    Object.assign(item.assets[0], change)
    assert.deepEqual(selectReleases([item]), [])
  }
  const extra = release()
  extra.assets.push({ name: 'portable.exe' })
  assert.equal(selectReleases([extra]).length, 1)
  assert.equal(JSON.stringify(selectReleases([extra])).includes('portable'), false)
  assert.equal(releasePaths(sample.version).download, 'https://github.com/kangbyounggwan/JM-ELECTRONICS/releases/download/jm-process-v3.3.2/JM-process-setup-3.3.2.exe')
})

test('preparation only accepts versioned Windows installers, with local SHA-256', async () => {
  const filename = releasePaths(sample.version).filename
  assert.equal(versionOf(filename), sample.version)
  assert.equal(versionOf('../' + filename), '')
  assert.equal(versionOf('JM-process-portable-3.3.2.exe'), '')
  await assert.rejects(inspectInstaller(new File(['x'], 'project.xlsx')), /name/)
  await assert.rejects(inspectInstaller(new File(['x'], filename)), /size/)
  const bytes = new Uint8Array(1024 ** 2)
  await assert.rejects(inspectInstaller(new File([bytes], filename)), /format/)
  bytes.set([77, 90])
  bytes[60] = 128
  bytes.set([80,69], 128)
  const info = await inspectInstaller(new File([bytes], filename))
  assert.equal(info.version, sample.version)
  assert.equal(info.size, bytes.length)
  assert.match(info.sha256, /^[a-f0-9]{64}$/)
})

test('management form round-trips notes, encoding and digest through the public feed', () => {
  const url = new URL(prepareRelease(sample, 'A&B + 사양\n• 드릴 #1', 'Review + edit'))
  assert.equal(url.origin, 'https://github.com')
  assert.equal(url.pathname, '/kangbyounggwan/JM-ELECTRONICS/releases/new')
  assert.equal(url.searchParams.get('target'), 'main')
  assert.equal(url.searchParams.get('tag'), 'jm-process-v3.3.2')
  const body = url.searchParams.get('body')
  assert.ok(body.includes('SHA-256: ' + sha256))
  const [item] = selectReleases([{ ...release(), body }])
  assert.deepEqual(item.notes.ko, ['A&B + 사양', '드릴 #1'])
  assert.deepEqual(item.notes.en, ['Review + edit'])
  assert.throws(() => prepareRelease(sample, ' ', ''), /required/)
  assert.throws(() => prepareRelease(sample, 'foo\n'.repeat(13), ''), /long/)
})

function response() {
  return {
    headers: {}, setHeader(k, v) { this.headers[k] = v },
    end(content) { this.body = content },
  }
}

test('API exposes read-only metadata, never accepts a publish request or arbitrary upstream URL', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.github.com/repos/kangbyounggwan/JM-ELECTRONICS/releases?per_page=100')
    assert.equal(options.credentials, 'omit')
    return Response.json([release()])
  })
  const rejected = response()
  await handler({ method: 'POST' }, rejected)
  assert.equal(rejected.statusCode, 405)
  assert.equal(fetch.mock.callCount(), 0)
  const out = response()
  await handler({ method: 'GET', url: '/api/releases?repo=other' }, out)
  assert.equal(out.statusCode, 200)
  assert.equal(JSON.parse(out.body)[0].version, sample.version)
  assert.match(out.headers['Vercel-CDN-Cache-Control'], /s-maxage=60/)
  const head = response()
  await handler({ method: 'HEAD' }, head)
  assert.equal(head.statusCode, 200)
  assert.equal(head.body, undefined)
})

test('an upstream outage cannot overwrite good data with a cached empty catalog', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('error', { status: 403 }))
  const out = response()
  await handler({ method: 'GET' }, out)
  assert.equal(out.statusCode, 503)
  assert.equal(out.headers['Cache-Control'], 'no-store')
  assert.equal(out.headers['Vercel-CDN-Cache-Control'], undefined)
})
