import { fetchPublished } from '../src/downloads/catalog.mjs'

/** @param {import('node:http').IncomingMessage} req @param {import('node:http').ServerResponse} res */
export default async function releases(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    res.statusCode = 405
    res.end('{"error":"method_not_allowed"}')
    return
  }
  try {
    const items = await fetchPublished(AbortSignal.timeout(4500))
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
    res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=60')
    res.statusCode = 200
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(items))
  } catch {
    res.statusCode = 503
    res.end(req.method === 'HEAD' ? undefined : '{"error":"temporarily_unavailable"}')
  }
}
