import Alerts from '@/views/Alerts.vue'

jest.mock('export-to-csv', () => ({}))

const alert = (id: string, lastReceiveId: string, environment = 'Production') => ({
  id,
  lastReceiveId,
  environment,
  status: 'open',
  repeat: false
})

function makeVm(isRepeatSound = false, environment: string | null = null) {
  const vm: any = {
    announced: new Set(),
    filter: {environment},
    isMute: false,
    isRepeatSound,
    openUnrepeatedAlerts: [],
    playSound: jest.fn()
  }
  vm.announceNewAlerts = (Alerts as any).methods.announceNewAlerts.bind(vm)
  return vm
}

describe('alert sound', () => {
  it('plays once for each new alert occurrence', () => {
    const vm = makeVm()
    vm.openUnrepeatedAlerts = [alert('a', '1')]
    vm.announceNewAlerts()
    vm.announceNewAlerts()
    expect(vm.playSound).toHaveBeenCalledTimes(1)

    vm.openUnrepeatedAlerts = [alert('a', '1'), alert('b', '2')]
    vm.announceNewAlerts()
    vm.announceNewAlerts()
    expect(vm.playSound).toHaveBeenCalledTimes(2)

    vm.openUnrepeatedAlerts = [alert('a', '3'), alert('b', '2')]
    vm.announceNewAlerts()
    expect(vm.playSound).toHaveBeenCalledTimes(3)
  })

  it('does not use up new alerts while muted', () => {
    const vm = makeVm()
    vm.isMute = true
    vm.openUnrepeatedAlerts = [alert('a', '1')]
    vm.announceNewAlerts()
    expect(vm.playSound).not.toHaveBeenCalled()

    vm.isMute = false
    vm.announceNewAlerts()
    expect(vm.playSound).toHaveBeenCalledTimes(1)
  })

  it('stays quiet when there is nothing open', () => {
    const vm = makeVm(true)
    vm.announceNewAlerts()
    expect(vm.playSound).not.toHaveBeenCalled()
  })

  it('repeats on every refresh when asked to', () => {
    const vm = makeVm(true)
    vm.openUnrepeatedAlerts = [alert('a', '1')]
    vm.announceNewAlerts()
    vm.announceNewAlerts()
    vm.announceNewAlerts()
    expect(vm.playSound).toHaveBeenCalledTimes(3)
  })

  it('only sounds for the selected environment, and not again when switching to another', () => {
    const vm = makeVm(false, 'Production')
    vm.openUnrepeatedAlerts = [alert('a', '1', 'Development')]
    vm.announceNewAlerts()
    expect(vm.playSound).not.toHaveBeenCalled()

    vm.filter.environment = 'Development'
    vm.announceNewAlerts()
    expect(vm.playSound).not.toHaveBeenCalled()

    vm.openUnrepeatedAlerts = [alert('a', '1', 'Development'), alert('b', '2', 'Development')]
    vm.announceNewAlerts()
    expect(vm.playSound).toHaveBeenCalledTimes(1)
  })
})
