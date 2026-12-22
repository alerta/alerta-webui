const base64url = obj =>
  btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const token = [
  base64url({ alg: 'HS256', typ: 'JWT' }),
  base64url({
    sub: 'u1',
    name: 'jane@example.com',
    preferred_username: 'jane@example.com',
    provider: 'proxy',
    roles: ['user'],
    scope: 'read write',
    exp: Math.floor(Date.now() / 1000) + 3600
  }),
  'signature'
].join('.')

describe('Login through an authenticating proxy', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.fixture('config.json').then(config => {
      cy.intercept('GET', '/api/config', {
        body: { ...config, auth_required: true, allow_readonly: false, provider: 'basic', auth_proxy: true }
      }).as('getConfig')
    })
  })

  it('logs in without a login page', () => {
    cy.intercept('GET', '/api/auth/proxy', { body: { token } }).as('proxyLogin')

    cy.visit('/heartbeats')

    cy.wait('@proxyLogin')
    cy.wait('@getHeartbeats').its('request.headers.authorization').should('eq', `Bearer ${token}`)
    cy.location('pathname').should('eq', '/heartbeats')
    cy.contains('web01').should('be.visible')
    cy.window().its('localStorage').invoke('getItem', 'auth.token').should('eq', token)
  })

  it('shows the login page when the request did not come through the proxy', () => {
    cy.intercept('GET', '/api/auth/proxy', {
      statusCode: 401,
      body: { status: 'error', message: 'proxy authentication required', code: 401 }
    }).as('proxyLogin')

    cy.visit('/heartbeats')

    cy.wait('@proxyLogin')
    cy.location('pathname').should('eq', '/login')
    cy.contains('proxy authentication required').should('not.exist')
  })

  it('shows why the proxy user cannot log in', () => {
    cy.intercept('GET', '/api/auth/proxy', {
      statusCode: 403,
      body: { status: 'error', message: 'User jane@example.com not active', code: 403 }
    }).as('proxyLogin')

    cy.visit('/heartbeats')

    cy.wait('@proxyLogin')
    cy.location('pathname').should('eq', '/login')
    cy.contains('User jane@example.com not active').should('be.visible')
  })
})
