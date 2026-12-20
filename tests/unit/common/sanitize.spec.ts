import Vue from 'vue'

import {hasMarkup, sanitizeHtml} from '@/common/sanitize'
import '@/directives/safeHtml'

describe('sanitizeHtml', () => {
  it('removes script elements', () => {
    expect(sanitizeHtml('ok<script>alert(1)</script>')).toBe('ok')
  })

  it('removes elements that can run script', () => {
    expect(sanitizeHtml('<img src=x onerror=alert(1)>')).toBe('')
    expect(sanitizeHtml('<svg onload=alert(1)></svg>')).toBe('')
    expect(sanitizeHtml('<iframe src="https://example.com"></iframe>')).toBe('')
  })

  it('removes event handlers and styles from allowed elements', () => {
    expect(sanitizeHtml('<b onclick="alert(1)" style="color:red">bold</b>')).toBe('<b>bold</b>')
  })

  it('removes javascript and data URLs but keeps the link text', () => {
    expect(sanitizeHtml('<a href="javascript:alert(1)">x</a>')).toBe('<a>x</a>')
    expect(sanitizeHtml('<a href=" JaVaScRiPt:alert(1)">x</a>')).toBe('<a>x</a>')
    expect(sanitizeHtml('<a href="data:text/html,<script>alert(1)</script>">x</a>')).toBe('<a>x</a>')
  })

  it('keeps http, https, mailto and relative links and opens them in a new tab', () => {
    for (const href of [
      'http://example.com/a?b=1',
      'https://example.com',
      'mailto:ops@example.com',
      '/alerts',
      '#/alert/1'
    ]) {
      expect(sanitizeHtml(`<a href="${href}">link</a>`)).toBe(
        `<a href="${href}" target="_blank" rel="noopener noreferrer">link</a>`
      )
    }
  })

  it('keeps basic formatting', () => {
    const html = '<p><strong>Disk</strong> at <em>95%</em><br><code>/var</code></p><ul><li>one</li></ul>'
    expect(sanitizeHtml(html)).toBe(html)
  })

  it('escapes text that looks like markup', () => {
    expect(sanitizeHtml('latency <5ms & rising')).toBe('latency &lt;5ms &amp; rising')
  })

  it('turns non-strings into text', () => {
    expect(sanitizeHtml(null)).toBe('')
    expect(sanitizeHtml(undefined)).toBe('')
    expect(sanitizeHtml(42)).toBe('42')
  })
})

describe('v-safe-html', () => {
  it('renders sanitized HTML and updates it', async () => {
    const vm = new Vue({
      data: () => ({html: 'a<script>alert(1)</script><b>b</b>'}),
      render(h) {
        return h('span', {directives: [{name: 'safe-html', value: this.html}]})
      }
    }).$mount()
    expect(vm.$el.innerHTML).toBe('a<b>b</b>')

    vm.html = '<img src=x onerror=alert(1)><i>c</i>'
    await vm.$nextTick()
    expect(vm.$el.innerHTML).toBe('<i>c</i>')
  })
})

describe('hasMarkup', () => {
  it('is true for strings with HTML tags or URLs', () => {
    expect(hasMarkup('<pre>diff text</pre>')).toBe(true)
    expect(hasMarkup('line one<br>line two')).toBe(true)
    expect(hasMarkup('see https://example.com')).toBe(true)
  })

  it('is false for plain text and non-strings', () => {
    expect(hasMarkup('disk 95% full')).toBe(false)
    expect(hasMarkup('a < b and c > d')).toBe(false)
    expect(hasMarkup(42)).toBe(false)
    expect(hasMarkup(['<b>x</b>'])).toBe(false)
    expect(hasMarkup(null)).toBe(false)
  })
})
