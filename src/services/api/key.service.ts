import api from './index'
import {path} from './path'

export default {
  createKey(data: object) {
    return api.post('/key', data)
  },
  getKey(key: string) {
    return api.get(path`/key/${key}`)
  },
  getKeys(query: object) {
    const config = {
      params: query
    }
    return api.get('/keys', config)
  },
  updateKey(key: string, data: object) {
    return api.put(path`/key/${key}`, data)
  },
  deleteKey(key: string) {
    return api.delete(path`/key/${key}`)
  }
}
