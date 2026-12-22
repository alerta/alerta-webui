describe('When the API cannot be reached', () => {
  beforeEach(() => {
    cy.mockApi()
  })

  it('warns that the alerts are stale until a refresh succeeds', () => {
    cy.visit('/alerts')
    cy.wait('@getAlerts')
    cy.get('.api-unreachable').should('not.be.visible')

    cy.intercept('GET', '/api/alerts*', { forceNetworkError: true }).as('networkDown')
    cy.wait('@networkDown', { timeout: 10000 })
    cy.get('.api-unreachable')
      .should('be.visible')
      .invoke('text')
      .should('match', /Showing alerts from .*\d{2}:\d{2}/)
    cy.get('table').contains('Critical')

    cy.intercept('GET', '/api/alerts*', {
      statusCode: 502,
      headers: { 'content-type': 'text/html' },
      body: '<html><body><h1>502 Bad Gateway</h1></body></html>'
    }).as('badGateway')
    cy.wait('@badGateway', { timeout: 10000 })
    cy.get('.api-unreachable').should('be.visible')
    cy.contains('.v-snack', '(502)').should('be.visible').and('not.contain', 'undefined')

    cy.intercept('GET', '/api/alerts*', { fixture: 'alerts.json' }).as('backUp')
    cy.wait('@backUp', { timeout: 10000 })
    cy.get('.api-unreachable').should('not.be.visible')
  })

  it('does not treat a rejected query as an outage', () => {
    cy.visit('/alerts')
    cy.wait('@getAlerts')
    cy.intercept('GET', '/api/alerts*', {
      statusCode: 400,
      body: { status: 'error', code: 400, message: 'Invalid filter parameter: foo', errors: [] }
    }).as('badQuery')
    cy.wait('@badQuery', { timeout: 10000 })
    cy.contains('.v-snack', 'Invalid filter parameter: foo').should('be.visible')
    cy.get('.api-unreachable').should('not.be.visible')
  })
})
