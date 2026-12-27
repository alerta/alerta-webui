import axios from 'axios'
import Vue from 'vue'

import AlertsApi from '@/services/api/alert.service'
import AuthApi from '@/services/api/auth.service'
import BlackoutsApi from '@/services/api/blackout.service'
import CustomersApi from '@/services/api/customer.service'
import GroupsApi from '@/services/api/group.service'
import HeartbeatsApi from '@/services/api/heartbeat.service'
import KeysApi from '@/services/api/key.service'
import PermsApi from '@/services/api/perms.service'
import UsersApi from '@/services/api/user.service'
import {createRouter} from '@/router'

jest.mock('axios', () => ({
  request: jest.fn(),
  CancelToken: {source: () => ({token: 'token', cancel: jest.fn()})}
}))
jest.mock('@/main', () => ({store: {getters: {getConfig: () => false}}}))
jest.mock('@/views/Alerts.vue', () => ({render: h => h('div')}))
jest.mock('@/views/Alert.vue', () => ({render: h => h('div')}))

const ORIGIN = 'https://alerta.example'

const request = axios.request as jest.Mock

function sentUrl(baseURL = `${ORIGIN}/api`): URL {
  expect(request).toHaveBeenCalledTimes(1)
  const {url} = request.mock.calls[0][0]
  return new URL(`${baseURL.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`, ORIGIN)
}

const calls: Array<[string, (id: string) => Promise<unknown>, string]> = [
  ['getAlert', id => AlertsApi.getAlert(id), '/alert/:id'],
  ['setStatus', id => AlertsApi.setStatus(id, {}), '/alert/:id/status'],
  ['actionAlert', id => AlertsApi.actionAlert(id, {}), '/alert/:id/action'],
  ['tagAlert', id => AlertsApi.tagAlert(id, {}), '/alert/:id/tag'],
  ['untagAlert', id => AlertsApi.untagAlert(id, {}), '/alert/:id/untag'],
  ['updateAttributes', id => AlertsApi.updateAttributes(id, {}), '/alert/:id/attributes'],
  ['addNote', id => AlertsApi.addNote(id, {}), '/alert/:id/note'],
  ['getNotes', id => AlertsApi.getNotes(id), '/alert/:id/notes'],
  ['updateNote', id => AlertsApi.updateNote(id, id, {}), '/alert/:id/note/:id'],
  ['deleteNote', id => AlertsApi.deleteNote(id, id), '/alert/:id/note/:id'],
  ['deleteAlert', id => AlertsApi.deleteAlert(id), '/alert/:id'],
  ['confirm', id => AuthApi.confirm(id), '/auth/confirm/:id'],
  ['reset', id => AuthApi.reset(id, 'secret'), '/auth/reset/:id'],
  ['getBlackout', id => BlackoutsApi.getBlackout(id), '/blackout/:id'],
  ['updateBlackout', id => BlackoutsApi.updateBlackout(id, {}), '/blackout/:id'],
  ['deleteBlackout', id => BlackoutsApi.deleteBlackout(id), '/blackout/:id'],
  ['getCustomer', id => CustomersApi.getCustomer(id), '/customer/:id'],
  ['updateCustomer', id => CustomersApi.updateCustomer(id, {}), '/customer/:id'],
  ['deleteCustomer', id => CustomersApi.deleteCustomer(id), '/customer/:id'],
  ['getGroup', id => GroupsApi.getGroup(id), '/group/:id'],
  ['getGroupUsers', id => GroupsApi.getGroupUsers(id), '/group/:id/users'],
  ['updateGroup', id => GroupsApi.updateGroup(id, {}), '/group/:id'],
  ['addUserToGroup', id => GroupsApi.addUserToGroup(id, id), '/group/:id/user/:id'],
  ['removeUserFromGroup', id => GroupsApi.removeUserFromGroup(id, id), '/group/:id/user/:id'],
  ['deleteGroup', id => GroupsApi.deleteGroup(id), '/group/:id'],
  ['getHeartbeat', id => HeartbeatsApi.getHeartbeat(id), '/heartbeat/:id'],
  ['deleteHeartbeat', id => HeartbeatsApi.deleteHeartbeat(id), '/heartbeat/:id'],
  ['getKey', id => KeysApi.getKey(id), '/key/:id'],
  ['updateKey', id => KeysApi.updateKey(id, {}), '/key/:id'],
  ['deleteKey', id => KeysApi.deleteKey(id), '/key/:id'],
  ['updatePerm', id => PermsApi.updatePerm(id, {}), '/perm/:id'],
  ['deletePerm', id => PermsApi.deletePerm(id), '/perm/:id'],
  ['getUser', id => UsersApi.getUser(id), '/user/:id'],
  ['getUserAttributes', id => UsersApi.getUserAttributes(id), '/user/:id/attributes'],
  ['updateUser', id => UsersApi.updateUser(id, {}), '/user/:id'],
  ['updateUserAttributes', id => UsersApi.updateUserAttributes(id, {}), '/user/:id/attributes'],
  ['deleteUser', id => UsersApi.deleteUser(id), '/user/:id'],
  ['getGroups', id => UsersApi.getGroups(id), '/user/:id/groups']
]

const encodedIds = ['a?b=1#c', 'a&b=1', 'a b%20ü', '%2e%2e%2f_bulk', '...', 'x..y']

const refusedIds = ['', '.', '..', '../_bulk/alerts', 'a/b', '..\\_bulk', 'a\\b']

describe('API paths', () => {
  beforeEach(() => {
    request.mockReset().mockResolvedValue({data: {}})
    Vue.prototype.$track = jest.fn()
  })

  describe.each(calls)('%s', (name, call, template) => {
    it.each(encodedIds)('sends %j as one path segment', async id => {
      await call(id)

      for (const baseURL of [`${ORIGIN}/api`, '/api']) {
        const url = sentUrl(baseURL)
        expect(url.origin).toBe(ORIGIN)
        expect(url.pathname).toBe('/api' + template.replace(/:id/g, encodeURIComponent(id)))
        expect(url.search).toBe('')
        expect(url.hash).toBe('')
      }
    })

    it.each(refusedIds)('refuses %j without sending a request', async id => {
      await expect(call(id)).rejects.toThrow('Invalid API path')
      expect(request).not.toHaveBeenCalled()
    })
  })

  it('sends a plain ID unchanged', async () => {
    await AlertsApi.getAlert('5a5b5c5d-0000-4000-8000-000000000001')
    expect(sentUrl().pathname).toBe('/api/alert/5a5b5c5d-0000-4000-8000-000000000001')
  })
})

describe('links to API paths', () => {
  const router = createRouter('/')

  beforeEach(() => {
    request.mockReset().mockResolvedValue({data: {}})
    Vue.prototype.$track = jest.fn()
  })

  it.each([
    ['/confirm/..%2F..%2Fmanagement%2Fhousekeeping%3Fexpired%3D-1%26info%3D-1', p => AuthApi.confirm(p.token)],
    ['/reset/..%2F..%2Fuser', p => AuthApi.reset(p.token, 'secret')],
    ['/alert/..%2Fmanagement%2Fhousekeeping%3Fexpired%3D-1%26info%3D-1%23', p => AlertsApi.getAlert(p.id)],
    ['/alert/%2E%2E%2F_bulk%2Falerts', p => AlertsApi.getNotes(p.id)]
  ])('a link to %s sends no request', async (link, call) => {
    const {params} = router.match(link)
    expect(params.token || params.id).toContain('../')

    await expect(call(params)).rejects.toThrow('Invalid API path')
    expect(request).not.toHaveBeenCalled()
  })

  it.each([
    ['/confirm/abc%3Fx%3D1%23y', p => AuthApi.confirm(p.token), '/api/auth/confirm/abc%3Fx%3D1%23y'],
    ['/reset/abc%3Fx%3D1%23y', p => AuthApi.reset(p.token, 'secret'), '/api/auth/reset/abc%3Fx%3D1%23y'],
    ['/alert/abc%3Fx%3D1%23y', p => AlertsApi.getAlert(p.id), '/api/alert/abc%3Fx%3D1%23y']
  ])('a link to %s requests only its own API path', async (link, call, pathname) => {
    await call(router.match(link).params)

    const url = sentUrl()
    expect(url.pathname).toBe(pathname)
    expect(url.search).toBe('')
    expect(url.hash).toBe('')
  })

  it('links to an alert by its ID as one path segment', () => {
    const id = '../_bulk/alerts?x=1#y'
    const {href} = router.resolve({name: 'alert', params: {id}})

    expect(href).toBe('/alert/..%2F_bulk%2Falerts%3Fx=1%23y')
    expect(router.match(href).params.id).toBe(id)
  })
})

describe('API timing labels', () => {
  beforeEach(() => {
    request.mockReset().mockResolvedValue({data: {}})
    Vue.prototype.$track = jest.fn()
  })

  it.each([
    ['reset', () => AuthApi.reset('s3cr3t-t0ken', 'pw'), '/auth/reset/:id'],
    ['confirm', () => AuthApi.confirm('s3cr3t-t0ken'), '/auth/confirm/:id'],
    ['deleteKey', () => KeysApi.deleteKey('k3y-s3cr3t'), '/key/:id'],
    ['deleteNote', () => AlertsApi.deleteNote('a1', 'n1'), '/alert/:id/note/:id'],
    ['removeUserFromGroup', () => GroupsApi.removeUserFromGroup('g1', 'u1'), '/group/:id/user/:id'],
    ['getUserAttributes', () => UsersApi.getUserAttributes('u1'), '/user/:id/attributes'],
    ['getAlerts', () => AlertsApi.getAlerts({q: 'secret'}), '/alerts']
  ])('%s sends no ID or token to analytics', async (name, call, label) => {
    await call()

    expect(Vue.prototype.$track).toHaveBeenCalledWith('timing_complete', expect.objectContaining({event_label: label}))
  })
})
