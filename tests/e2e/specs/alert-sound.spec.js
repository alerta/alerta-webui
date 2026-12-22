const base64url = obj =>
  btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const token = [
  base64url({ alg: 'HS256', typ: 'JWT' }),
  base64url({
    sub: 'u1',
    name: 'Ops User',
    preferred_username: 'ops@example.com',
    provider: 'basic',
    roles: ['user'],
    scope: 'read write',
    exp: Math.floor(Date.now() / 1000) + 3600
  }),
  'signature'
].join('.')

const visitWithSound = prefs => {
  cy.intercept('GET', '/api/user/me/attributes', {
    body: { attributes: { prefs: { isMute: false, refreshInterval: 500, ...prefs }, queries: [] }, status: 'ok' }
  })
  cy.visit('/alerts', {
    onBeforeLoad(win) {
      win.localStorage.setItem('auth.token', token)
      cy.stub(win.HTMLMediaElement.prototype, 'play').resolves().as('play')
    }
  })
  cy.wait('@getAlerts')
}

// the first poll is scheduled at the default 5 s, before the 500 ms preference loads
const refreshes = n => {
  for (let i = 0; i < n; i++) cy.wait('@getAlerts', { timeout: 10000 })
}

describe('Alert sound', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.fixture('config.json').then(config => {
      cy.intercept('GET', '/api/config', {
        body: { ...config, auth_required: true, allow_readonly: false, provider: 'basic' }
      })
    })
  })

  it('plays once per new alert, not on every refresh', () => {
    visitWithSound({})
    refreshes(3)
    cy.get('@play').should('have.been.calledOnce')

    cy.fixture('alerts.json').then(fixture => {
      const alerts = fixture.alerts.map(a => (a.lastReceiveId === 'a1b2c3d4' ? { ...a, lastReceiveId: 'z9y8x7w6' } : a))
      cy.intercept('GET', '/api/alerts*', { body: { ...fixture, alerts } }).as('getAlerts')
    })
    refreshes(3)
    cy.get('@play').should('have.been.calledTwice')
  })

  it('repeats until acknowledged when that preference is on', () => {
    visitWithSound({ repeatSound: true })
    refreshes(3)
    cy.get('@play').its('callCount').should('be.gte', 4)
  })
})
