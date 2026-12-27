import api from './index'
import {path} from './path'

export default {
  createBlackout(data: object) {
    return api.post('/blackout', data)
  },
  getBlackout(id: string) {
    return api.get(path`/blackout/${id}`)
  },
  getBlackouts(query: object) {
    const config = {
      params: query
    }
    return api.get('/blackouts', config)
  },
  updateBlackout(id: string, data: object) {
    return api.put(path`/blackout/${id}`, data)
  },
  deleteBlackout(id: string) {
    return api.delete(path`/blackout/${id}`)
  }
}
