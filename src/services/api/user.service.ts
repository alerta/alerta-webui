import api from './index'
import {path} from './path'

export default {
  createUser(data: object) {
    return api.post('/user', data)
  },
  getUser(userId: string) {
    return api.get(path`/user/${userId}`)
  },
  getUserAttributes(userId: string) {
    return api.get(path`/user/${userId}/attributes`)
  },
  getMeAttributes() {
    return api.get('/user/me/attributes')
  },
  getUsers(query: object) {
    const config = {
      params: query
    }
    return api.get('/users', config)
  },
  updateUser(userId: string, data: object) {
    return api.put(path`/user/${userId}`, data)
  },
  updateMe(data: object) {
    return api.put('/user/me', data)
  },
  updateUserAttributes(userId: string, attributes: object) {
    const data = {
      attributes: attributes
    }
    return api.put(path`/user/${userId}/attributes`, data)
  },
  updateMeAttributes(attributes: object) {
    const data = {
      attributes: attributes
    }
    return api.put('/user/me/attributes', data)
  },
  deleteUser(userId: string) {
    return api.delete(path`/user/${userId}`)
  },
  getGroups(userId: string) {
    return api.get(path`/user/${userId}/groups`)
  }
}
