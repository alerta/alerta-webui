import Alerts from '@/views/Alerts.vue'
import AlertIndicator from '@/components/AlertIndicator.vue'

jest.mock('export-to-csv', () => ({}))

const INTERVAL = 5000

const flushPromises = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

function deferred() {
  const pending: Array<() => void> = []
  const request = jest.fn(() => new Promise<void>(resolve => pending.push(resolve)))
  const resolveAll = async () => {
    pending.splice(0).forEach(resolve => resolve())
    await flushPromises()
  }
  return {request, resolveAll}
}

function bindMethods(component: any, vm: any) {
  Object.entries(component.methods).forEach(([name, fn]: [string, any]) => (vm[name] = fn.bind(vm)))
  return vm
}

function makeAlerts() {
  const alerts = deferred()
  const component = Alerts as any
  const vm = bindMethods(component, {
    ...component.data(),
    refreshInterval: INTERVAL,
    openUnrepeatedAlerts: [],
    announced: new Set(),
    filter: {},
    isRepeatSound: false,
    isMute: true,
    defaultTab: 'ALL',
    $store: {getters: {'alerts/getHash': '#'}, dispatch: jest.fn()}
  })
  vm.getAlerts = alerts.request
  vm.getEnvironments = jest.fn()
  const start = () => {
    vm.cancelTimer()
    vm.refreshAlerts()
  }
  const destroy = () => component.beforeDestroy.call(vm)
  const changeFilter = () => component.watch.filter.handler.call(vm)
  return {vm, alerts, start, destroy, changeFilter}
}

function makeIndicator() {
  const counts = deferred()
  const component = AlertIndicator as any
  const vm = bindMethods(component, {...component.data(), refreshInterval: INTERVAL})
  vm.getCounts = counts.request
  vm.getMostSevere = jest.fn()
  const start = () => {
    vm.cancelTimer()
    vm.refreshCounts()
  }
  const destroy = () => component.beforeDestroy.call(vm)
  return {vm, counts, start, destroy}
}

describe('refresh polling', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  describe('Alerts', () => {
    it('polls every refresh interval while mounted', async () => {
      const {alerts, start} = makeAlerts()
      start()
      await alerts.resolveAll()
      jest.advanceTimersByTime(INTERVAL)
      expect(alerts.request).toHaveBeenCalledTimes(2)
    })

    it('stops polling when destroyed while a refresh is in flight', async () => {
      const {alerts, start, destroy} = makeAlerts()
      start()
      destroy()
      await alerts.resolveAll()
      jest.advanceTimersByTime(INTERVAL * 3)
      expect(alerts.request).toHaveBeenCalledTimes(1)
      expect(jest.getTimerCount()).toBe(0)
    })

    it('keeps a single polling loop when the filter changes while a refresh is in flight', async () => {
      const {alerts, start, changeFilter} = makeAlerts()
      start()
      changeFilter()
      await alerts.resolveAll()
      expect(jest.getTimerCount()).toBe(1)
      jest.advanceTimersByTime(INTERVAL)
      expect(alerts.request).toHaveBeenCalledTimes(3)
    })
  })

  describe('AlertIndicator', () => {
    it('polls every refresh interval while mounted', async () => {
      const {counts, start} = makeIndicator()
      start()
      await counts.resolveAll()
      jest.advanceTimersByTime(INTERVAL)
      expect(counts.request).toHaveBeenCalledTimes(2)
    })

    it('stops polling when destroyed while a count request is in flight', async () => {
      const {counts, start, destroy} = makeIndicator()
      start()
      destroy()
      await counts.resolveAll()
      jest.advanceTimersByTime(INTERVAL * 3)
      expect(counts.request).toHaveBeenCalledTimes(1)
      expect(jest.getTimerCount()).toBe(0)
    })
  })
})
