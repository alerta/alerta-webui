const IDP = 'http://localhost:8080/idp'
const AUTHORIZE = `${IDP}/realms/alerta/protocol/openid-connect/auth`

const base64url = obj =>
  btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const token = [
  base64url({ alg: 'HS256', typ: 'JWT' }),
  base64url({
    sub: 'u1',
    name: 'Ops User',
    preferred_username: 'ops@example.com',
    provider: 'keycloak',
    roles: ['user'],
    scope: 'read write',
    exp: Math.floor(Date.now() / 1000) + 3600
  }),
  'signature'
].join('.')

const seedLogin = (pending) => ({
  onBeforeLoad(win) {
    win.sessionStorage.setItem('auth.oauth', JSON.stringify(pending))
  }
})

describe('OAuth login by redirect', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.fixture('config.json').then(config => {
      cy.intercept('GET', '/api/config', {
        body: {
          ...config,
          auth_required: true,
          allow_readonly: false,
          provider: 'keycloak',
          client_id: 'alerta-ui',
          keycloak_url: IDP,
          keycloak_realm: 'alerta'
        }
      }).as('getConfig')
    })
    cy.intercept('GET', `${AUTHORIZE}*`, { body: '<html><body>identity provider</body></html>' }).as('idp')
    cy.intercept('POST', '/api/auth/keycloak', { body: { token } }).as('exchange')
  })

  it('logs in by redirect and returns to the page that was asked for', () => {
    cy.visit('/heartbeats')

    cy.wait('@idp').then(({ request }) => {
      const params = new URL(request.url).searchParams
      expect(params.get('response_type')).to.eq('code')
      expect(params.get('client_id')).to.eq('alerta-ui')
      expect(params.get('redirect_uri')).to.eq('http://localhost:8080/')
      expect(params.get('state')).to.match(/^[0-9a-f]{32}$/)

      cy.window().then(win => {
        const pending = JSON.parse(win.sessionStorage.getItem('auth.oauth'))
        expect(pending).to.deep.eq({ provider: 'keycloak', state: params.get('state'), redirect: '/heartbeats' })
      })

      cy.visit(`/?code=abc&state=${params.get('state')}`)
      cy.wait('@exchange')
        .its('request.body')
        .should('deep.eq', {
          code: 'abc',
          clientId: 'alerta-ui',
          redirectUri: 'http://localhost:8080/',
          state: params.get('state')
        })
    })

    cy.wait('@getHeartbeats').its('request.headers.authorization').should('eq', `Bearer ${token}`)
    cy.location().should(loc => {
      expect(loc.pathname).to.eq('/heartbeats')
      expect(loc.search).to.eq('')
    })
    cy.contains('web01').should('be.visible')
    cy.window().then(win => {
      expect(win.localStorage.getItem('auth.token')).to.eq(token)
      expect(win.sessionStorage.getItem('auth.oauth')).to.eq(null)
    })
    cy.get('@idp.all').should('have.length', 1)
  })

  it('shows the error from the identity provider and does not start another login', () => {
    cy.visit(
      '/?error=access_denied&error_description=User%20cancelled%20login&state=s1',
      seedLogin({ provider: 'keycloak', state: 's1', redirect: '/alerts' })
    )

    cy.location('pathname').should('eq', '/login')
    cy.contains('User cancelled login').should('be.visible')
    cy.get('@exchange.all').should('have.length', 0)
    cy.get('@idp.all').should('have.length', 0)
  })

  it('refuses a response whose state does not match the login request', () => {
    cy.visit('/?code=abc&state=forged', seedLogin({ provider: 'keycloak', state: 's1', redirect: '/alerts' }))

    cy.location('pathname').should('eq', '/login')
    cy.contains('Login response does not match the login request').should('be.visible')
    cy.get('@exchange.all').should('have.length', 0)
    cy.get('@idp.all').should('have.length', 0)
    cy.window().its('localStorage').invoke('getItem', 'auth.token').should('eq', null)
  })

  it('shows the error when the code exchange fails', () => {
    cy.intercept('POST', '/api/auth/keycloak', {
      statusCode: 401,
      body: { status: 'error', message: 'Invalid authorization code', code: 401 }
    }).as('exchange')

    cy.visit('/?code=bad&state=s1', seedLogin({ provider: 'keycloak', state: 's1', redirect: '/alerts' }))

    cy.wait('@exchange')
    cy.location('pathname').should('eq', '/login')
    cy.contains('Invalid authorization code').should('be.visible')
    cy.get('@idp.all').should('have.length', 0)
  })
})
