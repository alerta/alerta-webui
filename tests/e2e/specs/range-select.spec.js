describe('Selecting a range of alerts', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.visit('/alerts')
    cy.wait('@getAlerts')
  })

  const checkbox = resource => cy.contains('tr', resource).find('.select-box .v-input--selection-controls__input')
  const isSelected = resource => cy.contains('tr', resource).find('.select-box input').should('have.attr', 'aria-checked', 'true')
  const isNotSelected = resource => cy.contains('tr', resource).find('.select-box input').should('have.attr', 'aria-checked', 'false')

  it('selects every alert between a click and a shift-click', () => {
    cy.contains('tr', 'web01').find('.trend-arrow').click()
    checkbox('app01').click({ shiftKey: true })

    isSelected('web01')
    isSelected('db01')
    isSelected('app01')
    cy.contains('3 selected')
  })

  it('works upwards from the last checkbox clicked', () => {
    cy.contains('tr', 'app01').find('.trend-arrow').click()
    checkbox('web01').click({ shiftKey: true })

    isSelected('web01')
    isSelected('db01')
    isSelected('app01')
  })

  it('selects one alert at a time without shift', () => {
    cy.contains('tr', 'web01').find('.trend-arrow').click()
    checkbox('app01').click()

    isSelected('web01')
    isNotSelected('db01')
    isSelected('app01')
    cy.contains('2 selected')
  })
})
