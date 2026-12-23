const base64url = obj =>
  btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const tokenWithScope = scope =>
  [
    base64url({ alg: 'HS256', typ: 'JWT' }),
    base64url({ sub: 'u1', preferred_username: 'ops@example.com', scope, exp: Math.floor(Date.now() / 1000) + 3600 }),
    'signature'
  ].join('.')

describe('New blackout from an alert', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.mockAlertDetail('a1b2c3d4')
    cy.intercept('POST', '/api/blackout', { body: { id: 'bo-002', status: 'ok' } }).as('createBlackout')
  })

  const blackoutButton = () => cy.contains('.v-toolbar .v-btn .v-icon', /^\s*notifications_off\s*$/).parents('.v-btn').first()

  it('opens the new-blackout form filled in from the alert', () => {
    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')

    blackoutButton().click()

    cy.location('pathname').should('eq', '/blackouts')
    cy.location('search').should('eq', '')
    cy.get('.v-dialog--active').within(() => {
      cy.contains('New Blackout')
      cy.get('input[aria-label="Resource"]').should('have.value', 'web01')
      cy.get('input[aria-label="Event"]').should('have.value', 'NodeDown')
      cy.get('input[aria-label="Group"]').should('have.value', 'Network')
      cy.contains('button', 'Save').click()
    })

    cy.wait('@createBlackout').its('request.body').should(body => {
      expect(body).to.deep.include({
        environment: 'Production',
        service: ['Web'],
        resource: 'web01',
        event: 'NodeDown',
        group: 'Network',
        tags: [],
        origin: null
      })
      expect(new Date(body.endTime) > new Date(body.startTime)).to.be.true
    })
  })

  const visitAs = scope => {
    cy.visit('/alert/a1b2c3d4', {
      onBeforeLoad(win) {
        win.localStorage.setItem('auth.token', tokenWithScope(scope))
      }
    })
    cy.wait('@getAlert')
    cy.contains('.v-toolbar .v-icon', /^\s*delete\s*$/).should('be.visible')
  }

  it('is offered only to users who can create blackouts', () => {
    cy.fixture('config.json').then(config => {
      cy.intercept('GET', '/api/config', { body: { ...config, auth_required: true, allow_readonly: false } })
    })

    visitAs('read write:alerts write:blackouts')
    cy.contains('.v-toolbar .v-icon', /^\s*notifications_off\s*$/).should('be.visible')

    visitAs('read write:alerts')
    cy.contains('.v-toolbar .v-icon', /^\s*notifications_off\s*$/).should('not.be.visible')
  })
})
