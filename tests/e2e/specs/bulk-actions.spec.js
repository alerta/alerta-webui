describe('Bulk actions', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.intercept('PUT', '/api/alert/*/action', { body: { status: 'ok' } }).as('action')
    cy.intercept('PUT', '/api/alert/*/note', { body: { status: 'ok' } }).as('note')
    cy.visit('/alerts')
    cy.wait('@getAlerts')
  })

  const select = (...resources) => {
    cy.contains('tr', resources[0]).find('.trend-arrow').click()
    resources.slice(1).forEach(r => cy.contains('tr', r).find('.select-box .v-input--selection-controls__input').click())
    cy.contains('.v-icon', 'arrow_back').should('be.visible')
  }

  const toolbarButton = icon => cy.contains('.v-toolbar .v-btn .v-icon', new RegExp(`^\\s*${icon}\\s*$`)).parents('.v-btn').first()

  it('acks every selected alert with the same note', () => {
    select('web01', 'app01')
    toolbarButton('note_add').click()
    cy.get('.bulk-note-dialog input').type('Investigating')
    cy.get('.bulk-note-dialog').contains('button', 'Ack').click()

    cy.wait(['@action', '@action']).then(calls => {
      expect(calls.map(c => c.request.url.split('/').slice(-2)[0]).sort()).to.deep.equal(['a1b2c3d4', 'i9j0k1l2'])
      calls.forEach(c => {
        expect(c.request.body.action).to.equal('ack')
        expect(c.request.body.text).to.equal('Investigating')
      })
    })
    cy.wait('@getAlerts')
    cy.contains('.v-icon', 'arrow_back').should('not.exist')
  })

  it('adds a note to every selected alert', () => {
    select('web01', 'db01')
    toolbarButton('note_add').click()
    cy.get('.bulk-note-dialog').contains('button', 'Add note').click()
    cy.contains('Text is required')

    cy.get('.bulk-note-dialog input').type('Known issue{enter}')
    cy.wait(['@note', '@note']).then(calls => {
      calls.forEach(c => expect(c.request.body).to.deep.equal({ text: 'Known issue' }))
    })
    cy.get('@action.all').should('have.length', 0)
    cy.contains('.v-icon', 'arrow_back').should('not.exist')
  })

  it('clears a single selection and refreshes after a bulk ack', () => {
    select('web01')
    cy.intercept('GET', '/api/alerts*').as('refresh')
    toolbarButton('check').click()
    cy.wait('@action').its('request.body.action').should('equal', 'ack')
    cy.wait('@refresh')
    cy.contains('.v-icon', 'arrow_back').should('not.exist')
  })

  it('keeps the selection when a request fails', () => {
    cy.intercept('PUT', '/api/alert/*/action', { statusCode: 500, body: { status: 'error', code: 500, message: 'boom' } }).as('action')
    select('web01', 'app01')
    toolbarButton('highlight_off').click()
    cy.wait(['@action', '@action'])
    cy.contains('boom', { matchCase: false })
    cy.contains('.v-icon', 'arrow_back').should('be.visible')
  })
})
