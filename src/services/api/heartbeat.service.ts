import api from './index'
import {path} from './path'

export default {
  getHeartbeat(id: string) {
    return api.get(path`/heartbeat/${id}`)
  },
  getHeartbeats(query: object) {
    const config = {
      params: query
    }
    return api.get('/heartbeats', config)
  },
  deleteHeartbeat(id: string) {
    return api.delete(path`/heartbeat/${id}`)
  }
}
