import api from './index'
import {path} from './path'

export default {
  createPerm(data: object) {
    return api.post('/perm', data)
  },
  getPerms(query: object) {
    const config = {
      params: query
    }
    return api.get('/perms', config)
  },
  updatePerm(id: string, data: object) {
    return api.put(path`/perm/${id}`, data)
  },
  deletePerm(id: string) {
    return api.delete(path`/perm/${id}`)
  },

  getScopes() {
    return api.get('/scopes')
  }
}
