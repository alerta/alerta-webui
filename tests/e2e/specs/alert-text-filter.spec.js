describe('Alert text filter', () => {
  beforeEach(() => {
    cy.mockApi()
  })

  it('searches on the server and shows what it returns', () => {
    cy.visit('/alerts')
    cy.wait('@getAlerts')

    cy.fixture('alerts.json').then(fixture => {
      const alerts = fixture.alerts.filter(a => a.resource === 'db01')
      cy.intercept({ method: 'GET', pathname: '/api/alerts', query: { search: 'DB01' } }, {
        body: { ...fixture, alerts, total: alerts.length }
      }).as('searchAlerts')
    })
    cy.intercept({ method: 'GET', pathname: '/api/environments', query: { search: 'DB01' } }, {
      body: { environments: [{ environment: 'Production', count: 1 }], status: 'ok', total: 1 }
    }).as('searchEnvironments')

    cy.contains('.v-icon', 'filter_list').click()
    cy.get('.v-navigation-drawer input[type="text"]').first().type('DB01')
    cy.wait('@searchAlerts')
    cy.wait('@searchEnvironments')
    cy.get('@searchAlerts.all').should('have.length', 1)

    cy.get('table tbody tr').should('have.length', 1)
    cy.get('table').contains('db01')
    cy.contains('1-1 of 1')
  })
})
