describe('Alert Detail', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.mockAlertDetail('a1b2c3d4')
  })

  it('displays alert detail when clicking an alert', () => {
    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')
    cy.contains('web01').should('be.visible')
    cy.contains('NodeDown').should('be.visible')
    cy.contains('Node web01 is not responding').should('be.visible')
  })

  it('shows alert metadata', () => {
    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')
    cy.contains('Critical').should('be.visible')
    cy.contains('Production').should('be.visible')
    cy.contains('Network').should('be.visible')
  })

  it('shows alert action buttons', () => {
    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')
    // Action buttons should be present in toolbar
    cy.get('.v-toolbar').should('be.visible')
  })

  it('can acknowledge an alert', () => {
    cy.intercept('PUT', '/api/alert/a1b2c3d4/action', {
      body: { status: 'ok' }
    }).as('actionAlert')

    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')

    cy.contains('.v-toolbar button', /^\s*check\s*$/).click()
    cy.wait('@actionAlert').its('request.body').should('have.property', 'action', 'ack')
  })

  it('can add a note to an alert', () => {
    cy.intercept('PUT', '/api/alert/a1b2c3d4/note', {
      body: { status: 'ok' }
    }).as('addNote')

    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')

    cy.contains('button', 'Add note').click()
    cy.contains('.v-text-field', 'Add note').find('input').type('Test note from E2E')
    cy.get('form').contains('button', 'Add note').click()
    cy.wait('@addNote').its('request.body').should('have.property', 'text', 'Test note from E2E')
  })

  it('shows alert history', () => {
    cy.mockAlertDetail('a1b2c3d4', {
      history: [
        {
          id: 'hist-1',
          event: 'NodeDown',
          severity: 'critical',
          value: 'DOWN',
          text: 'Node went down',
          type: 'severity',
          updateTime: '2024-01-15T10:30:01.000Z'
        }
      ]
    })

    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')
    cy.contains('NodeDown').should('be.visible')
  })
})
