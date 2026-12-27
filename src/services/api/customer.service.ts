import api from './index'
import {path} from './path'

export default {
  createCustomer(data: object) {
    return api.post('/customer', data)
  },
  getCustomer(id: string) {
    return api.get(path`/customer/${id}`)
  },
  getCustomers(query: object) {
    const config = {
      params: query
    }
    return api.get('/customers', config)
  },
  updateCustomer(id: string, data: object) {
    return api.put(path`/customer/${id}`, data)
  },
  deleteCustomer(id: string) {
    return api.delete(path`/customer/${id}`)
  }
}
