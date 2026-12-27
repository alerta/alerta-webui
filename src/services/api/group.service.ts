import api from './index'
import {path} from './path'

export default {
  createGroup(data: object) {
    return api.post('/group', data)
  },
  getGroup(groupId: string) {
    return api.get(path`/group/${groupId}`)
  },
  getGroupUsers(groupId: string) {
    return api.get(path`/group/${groupId}/users`)
  },
  getGroups(query: object) {
    const config = {
      params: query
    }
    return api.get('/groups', config)
  },
  updateGroup(groupId: string, data: object) {
    return api.put(path`/group/${groupId}`, data)
  },
  addUserToGroup(groupId: string, userId: string) {
    return api.put(path`/group/${groupId}/user/${userId}`, {})
  },
  removeUserFromGroup(groupId: string, userId: string) {
    return api.delete(path`/group/${groupId}/user/${userId}`, {})
  },
  deleteGroup(groupId: string) {
    return api.delete(path`/group/${groupId}`)
  }
}
