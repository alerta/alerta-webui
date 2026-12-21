const base64url = obj =>
  btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const tokenFor = provider => [
  base64url({ alg: 'HS256', typ: 'JWT' }),
  base64url({
    sub: 'u1',
    name: 'Jane Doe',
    preferred_username: 'jane@example.com',
    provider,
    roles: ['user'],
    scope: 'read write',
    exp: Math.floor(Date.now() / 1000) + 3600
  }),
  'signature'
].join('.')

const visitAs = provider => {
  cy.visit('/alerts', {
    onBeforeLoad(win) {
      win.localStorage.setItem('auth.token', tokenFor(provider))
    }
  })
  cy.wait('@getAlerts')
  cy.get('.v-avatar:visible').click()
}

describe('Change password from the profile menu', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.fixture('config.json').then(config => {
      cy.intercept('GET', '/api/config', {
        body: { ...config, auth_required: true, allow_readonly: false, provider: 'basic' }
      }).as('getConfig')
    })
    cy.intercept('PUT', '/api/user/me', { statusCode: 500, body: {} }).as('updateMe')
  })

  it('is not offered to users of an external identity provider', () => {
    visitAs('keycloak')
    cy.contains('Log Out').should('be.visible')
    cy.contains('Change Password').should('not.exist')
  })

  it('sends the current and new password, and keeps the user logged in on a wrong current password', () => {
    visitAs('basic')
    cy.contains('.change-password', 'Change Password').click()

    cy.get('input[name="current-password"]').type('old-secret')
    cy.get('input[name="new-password"]').type('new-secret')
    cy.get('input[name="confirm-password"]').type('mistyped')
    cy.contains('button', 'Save').click()
    cy.contains('Passwords entered don\'t match').should('be.visible')
    cy.get('@updateMe.all').should('have.length', 0)

    cy.intercept('PUT', '/api/user/me', {
      statusCode: 403,
      body: { status: 'error', code: 403, message: 'current password is incorrect', errors: [] }
    }).as('wrongPassword')
    cy.get('input[name="confirm-password"]').clear().type('new-secret')
    cy.contains('button', 'Save').click()
    cy.wait('@wrongPassword').its('request.body').should('deep.equal', {
      currentPassword: 'old-secret',
      password: 'new-secret'
    })
    cy.contains('current password is incorrect', { matchCase: false }).should('be.visible')
    cy.url().should('include', '/alerts')
    cy.get('input[name="current-password"]').should('be.visible')
    cy.contains('.v-snack button', 'CLOSE').click()

    cy.intercept('PUT', '/api/user/me', { body: { status: 'ok', user: {} } }).as('changed')
    cy.get('input[name="current-password"]').clear().type('right-secret')
    cy.contains('button', 'Save').click()
    cy.wait('@changed').its('request.body').should('deep.equal', {
      currentPassword: 'right-secret',
      password: 'new-secret'
    })
    cy.contains('Password changed.').should('be.visible')
    cy.get('input[name="current-password"]').should('not.exist')
    cy.window().its('localStorage').invoke('getItem', 'auth.token').should('exist')
  })
})
