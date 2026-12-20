import AlertIndicator from '@/components/AlertIndicator.vue'

function makeIndicator(query: any) {
  const component = AlertIndicator as any
  const vm: any = {...component.data(), query, $store: {dispatch: jest.fn()}}
  Object.entries(component.methods).forEach(([name, fn]: [string, any]) => (vm[name] = fn.bind(vm)))
  vm.refreshList = jest.fn()
  return vm
}

function searchQuery(vm: any): string {
  const [, query] = vm.$store.dispatch.mock.calls.find(([action]: [string]) => action === 'alerts/updateQuery')
  return query.toString()
}

describe('AlertIndicator selectAsi', () => {
  it('applies the panel query when the panel is clicked', () => {
    const vm = makeIndicator('customer=SI_SUPPORT_MCO')
    vm.selectAsi()
    expect(searchQuery(vm)).toBe('customer=SI_SUPPORT_MCO')
    expect(vm.$store.dispatch).toHaveBeenCalledWith(
      'alerts/setFilter',
      expect.objectContaining({customer: ['SI_SUPPORT_MCO']})
    )
    expect(vm.refreshList).toHaveBeenCalled()
  })

  it('adds the severity when a severity count is clicked', () => {
    const vm = makeIndicator([['environment', 'Production']])
    vm.selectAsi('critical')
    expect(searchQuery(vm)).toBe('environment=Production&severity=critical')
  })

  it('replaces a severity already in the panel query', () => {
    const vm = makeIndicator('group=Misc&severity=major')
    vm.selectAsi('minor')
    expect(searchQuery(vm)).toBe('group=Misc&severity=minor')
  })

  it('does not change the panel query', () => {
    const query = {q: 'event:Heartbeat'}
    const vm = makeIndicator(query)
    vm.selectAsi('warning')
    expect(searchQuery(vm)).toBe('q=event%3AHeartbeat&severity=warning')
    expect(query).toEqual({q: 'event:Heartbeat'})
  })
})
