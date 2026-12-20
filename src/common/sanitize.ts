import DOMPurify from 'dompurify'

const ALLOWED_TAGS = ['a', 'b', 'i', 'em', 'strong', 'code', 'pre', 'br', 'p', 'span', 'ul', 'ol', 'li']
const ALLOWED_ATTR = ['href', 'title']
// http, https, mailto and relative URLs
const ALLOWED_URI_REGEXP = /^(?:(?:https?|mailto):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i

DOMPurify.addHook('afterSanitizeAttributes', node => {
  if (node.tagName === 'A' && node.hasAttribute('href')) {
    node.setAttribute('target', '_blank')
    node.setAttribute('rel', 'noopener noreferrer')
  }
})

const TAG = /<\/?[a-z][^>]*>/i

export function hasMarkup(value: unknown): boolean {
  return typeof value === 'string' && (value.includes('http://') || value.includes('https://') || TAG.test(value))
}

export function sanitizeHtml(value: unknown): string {
  if (value === null || value === undefined) {
    return ''
  }
  return DOMPurify.sanitize(String(value), {ALLOWED_TAGS, ALLOWED_ATTR, ALLOWED_URI_REGEXP})
}
