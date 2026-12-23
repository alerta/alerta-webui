import AlertDetail from '@/components/AlertDetail.vue'
import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

describe('AlertDetail search by value', () => {
  const queryBy = (AlertDetail as any).methods.queryBy
  let router: VueRouter

  async function click(attribute: string, value: string) {
    queryBy.call({$router: router}, attribute, value)
    await new Promise(resolve => setTimeout(resolve, 0))
  }

  beforeEach(() => {
    router = new VueRouter({mode: 'abstract', routes: [{path: '/alerts'}, {path: '/alert/:id'}]})
    router.push('/alert/a1')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('searches for the clicked value', async () => {
    await click('resource', 'web01')
    expect(router.currentRoute.path).toBe('/alerts')
    expect(router.currentRoute.query).toEqual({q: 'resource:"web01"'})
  })

  it('stays on the alert when the click ends a text selection', async () => {
    jest.spyOn(window, 'getSelection').mockReturnValue({toString: () => 'web01'} as Selection)
    await click('resource', 'web01')
    expect(router.currentRoute.path).toBe('/alert/a1')
  })

  it('searches for a value containing #, & and %', async () => {
    await click('_.region', 'eu#1 & us%2')
    expect(router.currentRoute.query).toEqual({q: '_.region:"eu#1 & us%2"'})
  })
})
