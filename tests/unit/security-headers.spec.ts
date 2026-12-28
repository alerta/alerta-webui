/// <reference types="node" />
import fs from 'fs'
import path from 'path'

const root = path.resolve(__dirname, '../..')
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8')

const documentHeaders = ['Content-Security-Policy', 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy']

function nginxHeaders(): Record<string, string> {
  const headers = {}
  for (const [, name, value] of read('nginx.conf').matchAll(/add_header\s+(\S+)\s+"([^"]*)"\s+always;/g)) {
    headers[name] = value
  }
  return headers
}

describe('security headers', () => {
  it('nginx sends them on every response', () => {
    const headers = nginxHeaders()
    expect(headers).toMatchObject({
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    })
    expect(headers['Content-Security-Policy']).toMatch(/(^|; )script-src 'self'/)
    expect(headers['Content-Security-Policy']).toMatch(/(^|; )frame-ancestors 'none'/)
  })

  it('static.json sends the same headers with every page and nosniff with every asset', () => {
    const nginx = nginxHeaders()
    const routes = JSON.parse(read('static.json')).headers

    for (const route of ['/**', '/']) {
      for (const name of documentHeaders) {
        expect(routes[route][name]).toBe(nginx[name])
      }
    }
    for (const route of Object.keys(routes)) {
      expect(routes[route]['X-Content-Type-Options']).toBe('nosniff')
    }
  })

  it('index.html has no inline script for the policy to block', () => {
    const tags = read('public/index.html').match(/<script\b[^>]*>[\s\S]*?<\/script\b[^>]*>/gi) || []
    expect(tags.length).toBeGreaterThan(0)
    for (const tag of tags) {
      const inner = tag.slice(0, tag.toLowerCase().lastIndexOf('</script'))
      const open = inner.slice(0, inner.lastIndexOf('>') + 1)
      const body = inner.slice(open.length)
      expect(open).toMatch(/\ssrc=["'][^"']+["']/i)
      expect(body.trim()).toBe('')
    }
  })
})
