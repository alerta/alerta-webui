import api from './index'
import {path} from './path'
import axios from 'axios'

let queryInProgress

export default {
  getAlert(alertId: string) {
    return api.get(path`/alert/${alertId}`)
  },
  setStatus(alertId: string, data: object) {
    return api.put(path`/alert/${alertId}/status`, data)
  },
  actionAlert(alertId: string, data: object) {
    return api.put(path`/alert/${alertId}/action`, data)
  },
  tagAlert(alertId: string, data: object) {
    return api.put(path`/alert/${alertId}/tag`, data)
  },
  untagAlert(alertId: string, data: object) {
    return api.put(path`/alert/${alertId}/untag`, data)
  },
  updateAttributes(alertId: string, attributes: object) {
    const data = {
      attributes: attributes
    }
    return api.put(path`/alert/${alertId}/attributes`, data)
  },
  addNote(alertId: string, data: object) {
    return api.put(path`/alert/${alertId}/note`, data)
  },
  getNotes(alertId: string) {
    return api.get(path`/alert/${alertId}/notes`)
  },
  updateNote(alertId: string, noteId: string, data: object) {
    return api.put(path`/alert/${alertId}/note/${noteId}`, data)
  },
  deleteNote(alertId: string, noteId: string) {
    return api.delete(path`/alert/${alertId}/note/${noteId}`)
  },
  getAlerts(query: object) {
    if (query && queryInProgress) {
      queryInProgress.cancel('Too many search requests. Cancelling current query.')
    }
    queryInProgress = axios.CancelToken.source()
    const config = {
      params: query,
      cancelToken: queryInProgress.token
    }
    return api.get('/alerts', config)
  },
  getAlertHistory(query: object) {
    const config = {
      params: query
    }
    return api.get('/alerts/history', config)
  },
  getCounts(query: object) {
    const config = {
      params: query
    }
    return api.get('/alerts/count', config)
  },
  getTop10Count(query: object) {
    const config = {
      params: query
    }
    return api.get('/alerts/top10/count', config)
  },
  getTop10Flapping(query: object) {
    const config = {
      params: query
    }
    return api.get('/alerts/top10/flapping', config)
  },
  getTop10Standing(query: object) {
    const config = {
      params: query
    }
    return api.get('/alerts/top10/standing', config)
  },

  deleteAlert(alertId: string) {
    return api.delete(path`/alert/${alertId}`)
  },

  getEnvironments(query: object) {
    const config = {
      params: query
    }
    return api.get('/environments', config)
  },
  getServices(query: object) {
    const config = {
      params: query
    }
    return api.get('/services', config)
  },
  getGroups(query: object) {
    const config = {
      params: query
    }
    return api.get('/alerts/groups', config)
  },
  getTags(query: object) {
    const config = {
      params: query
    }
    return api.get('/alerts/tags', config)
  }
}
