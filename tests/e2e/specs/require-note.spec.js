describe('Actions that require a note', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.fixture('config.json').then(config => {
      cy.intercept('GET', '/api/config', { body: { ...config, require_note_for_actions: ['close'] } }).as('getConfig')
    })
    cy.intercept('PUT', '/api/alert/*/action', { body: { status: 'ok' } }).as('action')
  })

  const rowButton = (resource, icon) =>
    cy.contains('tr', resource).contains('.action-buttons .v-icon', new RegExp(`^\\s*${icon}\\s*$`)).parents('.v-btn').first()

  it('asks for a note before closing an alert from the list', () => {
    cy.visit('/alerts')
    cy.wait('@getAlerts')

    rowButton('web01', 'highlight_off').click({ force: true })
    cy.get('.note-prompt:visible').should('be.visible').contains('Close: Add note')
    cy.get('.note-prompt:visible').contains('button', 'OK').click()
    cy.contains('Text is required')
    cy.get('.note-prompt:visible input').type('Replaced disk{enter}')

    cy.wait('@action').its('request.body').should('deep.include', { action: 'close', text: 'Replaced disk' })
    cy.get('.note-prompt:visible').should('not.exist')
  })

  it('does nothing if the note is cancelled', () => {
    cy.visit('/alerts')
    cy.wait('@getAlerts')

    rowButton('web01', 'highlight_off').click({ force: true })
    cy.get('.note-prompt:visible').contains('button', 'Cancel').click()
    cy.get('.note-prompt:visible').should('not.exist')
    cy.get('@action.all').should('have.length', 0)
  })

  it('acts at once for actions that need no note', () => {
    cy.visit('/alerts')
    cy.wait('@getAlerts')

    rowButton('web01', 'check').click({ force: true })
    cy.wait('@action').its('request.body.action').should('equal', 'ack')
    cy.get('.note-prompt:visible').should('not.exist')
  })

  it('asks once for a bulk close and sends the note with every alert', () => {
    cy.visit('/alerts')
    cy.wait('@getAlerts')
    cy.contains('tr', 'web01').find('.trend-arrow').click()
    cy.contains('tr', 'app01').find('.select-box .v-input--selection-controls__input').click()

    cy.contains('.v-toolbar .v-btn .v-icon', /^\s*highlight_off\s*$/).click()
    cy.get('.note-prompt:visible input').type('Maintenance over{enter}')

    cy.wait(['@action', '@action']).then(calls => {
      calls.forEach(c => expect(c.request.body).to.deep.include({ action: 'close', text: 'Maintenance over' }))
    })
  })

  it('asks for a note before closing from the alert detail', () => {
    cy.mockAlertDetail('a1b2c3d4')
    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')

    cy.contains('.v-toolbar button', /^\s*highlight_off\s*$/).click()
    cy.get('.note-prompt:visible input').type('False alarm{enter}')
    cy.wait('@action').its('request.body').should('deep.include', { action: 'close', text: 'False alarm' })
  })

  it('uses the note already typed in the alert detail', () => {
    cy.mockAlertDetail('a1b2c3d4')
    cy.visit('/alert/a1b2c3d4')
    cy.wait('@getAlert')

    cy.contains('button', 'Add note').click()
    cy.contains('.v-text-field:visible', 'Add note').find('input').type('Root cause: cron')
    cy.get('form:visible').contains('button', 'Close').click()
    cy.wait('@action').its('request.body').should('deep.include', { action: 'close', text: 'Root cause: cron' })
    cy.get('.note-prompt:visible').should('not.exist')
  })
})
