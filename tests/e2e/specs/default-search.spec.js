const base64url = obj =>
  btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const token = [
  base64url({ alg: 'HS256', typ: 'JWT' }),
  base64url({ sub: 'u1', preferred_username: 'ops@example.com', scope: 'read write', exp: Math.floor(Date.now() / 1000) + 3600 }),
  'signature'
].join('.')

const loggedIn = { onBeforeLoad: win => win.localStorage.setItem('auth.token', token) }

const queries = [
  { text: 'Team XY', q: 'group:"team-xy"', default: true },
  { text: 'Databases', q: 'service:Database' }
]

describe('Default saved search', () => {
  beforeEach(() => {
    cy.mockApi()
    cy.intercept('GET', '/api/user/me/attributes', { body: { attributes: { prefs: {}, queries }, status: 'ok' } }).as('getMeAttributes')
    cy.intercept({ method: 'GET', pathname: '/api/alerts', query: { q: 'group:"team-xy"' } }).as('defaultSearch')
  })

  it('is applied when the console opens without a search', () => {
    cy.visit('/alerts', loggedIn)
    cy.wait('@getMeAttributes')
    cy.wait('@defaultSearch')
    cy.location('search').should(search => expect(new URLSearchParams(search).get('q')).to.eq('group:"team-xy"'))
  })

  it('is not applied to a link with its own search', () => {
    cy.visit('/alerts?q=service:Web', loggedIn)
    cy.wait('@getMeAttributes')
    cy.wait('@getAlerts')
    cy.location('search').should(search => expect(new URLSearchParams(search).get('q')).to.eq('service:Web'))
    cy.get('@defaultSearch.all').should('have.length', 0)
  })

  it('can be moved to another saved search', () => {
    cy.intercept('PUT', '/api/user/me/attributes', { body: { status: 'ok' } }).as('putMeAttributes')
    cy.visit('/heartbeats', loggedIn)
    cy.wait(['@getMeAttributes', '@getMeAttributes'])

    cy.get('.v-toolbar__side-icon').not('.v-navigation-drawer .v-toolbar__side-icon').should('be.visible').click()
    cy.get('.v-navigation-drawer--open')
      .should($drawer => expect($drawer[0].getBoundingClientRect().left).to.eq(0))
      .contains('.v-list__group__header', 'Searches')
      .click()
    cy.contains('.v-list__tile', 'Team XY').find('.default-search').should('have.text', 'star')
    cy.contains('.v-list__tile', 'Databases').find('.default-search').should('have.text', 'star_border').click()

    cy.wait('@putMeAttributes').its('request.body.attributes.queries').should('deep.equal', [
      { text: 'Team XY', q: 'group:"team-xy"', default: false },
      { text: 'Databases', q: 'service:Database', default: true }
    ])
    cy.get('@defaultSearch.all').should('have.length', 0)
  })
})
