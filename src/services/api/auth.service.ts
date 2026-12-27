import api from './index'
import {path} from './path'

export default {
  confirm(token: string) {
    return api.post(path`/auth/confirm/${token}`, {})
  },
  forgot(email: string) {
    const data = {
      email: email
    }
    return api.post('/auth/forgot', data)
  },
  reset(token: string, password: string) {
    const data = {
      password: password
    }
    return api.post(path`/auth/reset/${token}`, data)
  }
}
