describe('Kiosk mode', () => {
  beforeEach(() => {
    cy.mockApi()
  })

  it('hides the navigation and keeps kiosk out of the alert search', () => {
    cy.visit('/alerts?kiosk=1&status=open')
    cy.wait('@getAlerts').its('request.url').then(url => {
      expect(url).not.to.include('kiosk')
      expect(url).to.include('status=open')
    })
    cy.wait('@getEnvironments').its('request.url').should('not.include', 'kiosk')
    cy.get('table').contains('Critical')
    cy.get('.toolbar-title').should('not.exist')
  })

  it('shows the navigation without kiosk', () => {
    cy.visit('/alerts')
    cy.wait('@getAlerts')
    cy.get('.toolbar-title').should('exist')
  })
})
