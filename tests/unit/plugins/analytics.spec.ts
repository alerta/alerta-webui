import Vue from 'vue'
import VueRouter from 'vue-router'
import GoogleAnalytics from '@/plugins/analytics'

Vue.use(VueRouter)

const SECRETS = ['s3cr3t-t0ken', 'oauth-c0de', 'a1b2c3']

function makeRouter(base = '/') {
  const component = {render: h => h('div')}
  const routes = ['/alerts', '/alert/:id', '/login', '/confirm/:token', '/reset/:token'].map(path => ({
    path,
    component
  }))
  return new VueRouter({mode: 'abstract', base, routes})
}

function hits(): unknown[][] {
  return window.dataLayer.map(args => Array.from(args))
}

function pageViews() {
  return hits()
    .filter(([command, action]) => command === 'event' && action === 'page_view')
    .map(([, , params]) => params)
}

describe('Google Analytics', () => {
  let FakeVue: {prototype: {$track?: (action: string, params?: object) => void}}

  beforeEach(() => {
    window.dataLayer = []
    window.history.replaceState(null, '', `/reset/${SECRETS[0]}?code=${SECRETS[1]}`)
    FakeVue = {prototype: {}}
  })

  afterEach(() => {
    document.head.querySelectorAll('script').forEach(s => s.remove())
  })

  it('tracks nothing without a tracking ID', () => {
    GoogleAnalytics.install(FakeVue, {trackingId: null, router: makeRouter()})

    FakeVue.prototype.$track!('timing_complete', {event_label: '/alerts'})
    expect(hits()).toEqual([])
  })

  it('sends route templates, never tokens, codes or IDs from the address', async () => {
    const router = makeRouter()
    GoogleAnalytics.install(FakeVue, {trackingId: 'G-TEST', router})

    await router.push(`/reset/${SECRETS[0]}?code=${SECRETS[1]}`)
    FakeVue.prototype.$track!('timing_complete', {name: 'POST', event_label: '/auth/reset/:id'})
    await router.push(`/confirm/${SECRETS[0]}`)
    await router.push({path: '/login', query: {redirect: `/reset/${SECRETS[0]}`, code: SECRETS[1]}})
    await router.push(`/alert/${SECRETS[2]}`)

    const sent = JSON.stringify(hits())
    for (const secret of SECRETS) {
      expect(sent).not.toContain(secret)
    }
    expect(pageViews()).toEqual([
      {page_path: '/reset/:token', page_location: 'http://localhost/reset/:token'},
      {page_path: '/confirm/:token', page_location: 'http://localhost/confirm/:token'},
      {page_path: '/login', page_location: 'http://localhost/login'},
      {page_path: '/alert/:id', page_location: 'http://localhost/alert/:id'}
    ])
  })

  it('does not let gtag send its own page view of the address', () => {
    GoogleAnalytics.install(FakeVue, {trackingId: 'G-TEST', router: makeRouter('/alerta/')})

    const config = hits().find(([command]) => command === 'config')
    expect(config).toEqual([
      'config',
      'G-TEST',
      {send_page_view: false, page_path: '/', page_location: 'http://localhost/alerta/'}
    ])
  })

  it('sends events with the current route template as their page', async () => {
    const router = makeRouter('/alerta/')
    GoogleAnalytics.install(FakeVue, {trackingId: 'G-TEST', router})

    await router.push(`/reset/${SECRETS[0]}`)
    FakeVue.prototype.$track!('timing_complete', {event_label: '/auth/reset/:id'})

    expect(hits().pop()).toEqual([
      'event',
      'timing_complete',
      {
        page_path: '/reset/:token',
        page_location: 'http://localhost/alerta/reset/:token',
        event_label: '/auth/reset/:id'
      }
    ])
  })
})
