import CustomersApi from '@/services/api/customer.service'
import {fetchAll} from '@/common/fetchAll'

const namespaced = true

const state = {
  isLoading: false,

  customers: []
}

const mutations = {
  SET_LOADING(state) {
    state.isLoading = true
  },
  SET_CUSTOMERS(state, customers) {
    state.isLoading = false
    state.customers = customers
  },
  RESET_LOADING(state) {
    state.isLoading = false
  }
}

const actions = {
  getCustomers({commit}) {
    commit('SET_LOADING')
    return fetchAll(CustomersApi.getCustomers, 'customers')
      .then(customers => commit('SET_CUSTOMERS', customers))
      .catch(() => commit('RESET_LOADING'))
  },
  createCustomer({dispatch, commit}, customer) {
    return CustomersApi.createCustomer(customer).then(response => {
      dispatch('getCustomers')
    })
  },
  updateCustomer({dispatch, commit}, [customerId, update]) {
    return CustomersApi.updateCustomer(customerId, update).then(response => {
      dispatch('getCustomers')
    })
  },
  deleteCustomer({dispatch, commit}, customerId) {
    return CustomersApi.deleteCustomer(customerId).then(response => {
      dispatch('getCustomers')
    })
  }
}

const getters = {
  customers: state => {
    return state.customers
      .map(c => c.customer)
      .filter(c => !!c)
      .sort((a, b) => a.localeCompare(b, undefined, {sensitivity: 'base'}))
  }
}

export default {
  namespaced,
  state,
  mutations,
  actions,
  getters
}
