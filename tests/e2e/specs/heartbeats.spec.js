describe('Heartbeats', () => {
  beforeEach(() => {
    cy.mockApi()
  })

  it('displays heartbeat list', () => {
    cy.visit('/heartbeats')
    cy.wait('@getHeartbeats')
    cy.contains('web01').should('be.visible')
    cy.contains('db01').should('be.visible')
  })

  it('shows heartbeat status', () => {
    cy.visit('/heartbeats')
    cy.wait('@getHeartbeats')
    cy.get('table').contains('.label', 'Ok').should('be.visible')
    cy.get('table').contains('.label', 'Slow').should('be.visible')
  })

  it('can delete a heartbeat', () => {
    cy.intercept('DELETE', '/api/heartbeat/hb-001', {
      body: { status: 'ok' }
    }).as('deleteHeartbeat')

    cy.visit('/heartbeats')
    cy.wait('@getHeartbeats')

    cy.contains('tr', 'web01').contains('button', 'delete').click({ force: true })
    cy.wait('@deleteHeartbeat')
  })

  it('handles empty heartbeats', () => {
    cy.intercept('GET', '/api/config', { fixture: 'config.json' }).as('getConfig')
    cy.intercept('GET', '/api/heartbeats*', {
      body: { heartbeats: [], status: 'ok' }
    }).as('getHeartbeats')
    cy.intercept('GET', '/api/user/me/attributes', {
      body: { attributes: { prefs: {}, queries: [] }, status: 'ok' }
    }).as('getMeAttributes')

    cy.visit('/heartbeats')
    cy.wait('@getHeartbeats')
  })
})
