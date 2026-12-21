import AuthApi from '@/services/api/auth.service'

import {Auth} from '@/services/auth'

export function makeStore(auth: Auth) {
  return {
    namespaced: true,

    state: {
      isAuthenticated: auth.isAuthenticated(),
      token: auth.getToken(),
      payload: auth.getPayload(),
      error: null,

      isSending: false
    },

    mutations: {
      SET_AUTH(state, [token, payload]) {
        state.isAuthenticated = true
        state.token = token
        state.payload = payload
        state.error = null
      },
      SET_ERROR(state, error) {
        state.error = error
      },
      RESET_AUTH(state) {
        state.isAuthenticated = false
        state.token = null
        state.payload = {}
      },
      SET_SENDING(state) {
        state.isSending = true
      },
      RESET_SENDING(state) {
        state.isSending = false
      }
    },

    actions: {
      signup({commit, dispatch}, {name, email, password, text}) {
        commit('SET_SENDING')
        return auth
          .register({
            name,
            email,
            password,
            text
          })
          .then(() => commit('SET_AUTH', [auth.getToken(), auth.getPayload()]))
          .then(() => dispatch('getUserPrefs', {}, {root: true}))
          .finally(() => commit('RESET_SENDING'))
      },
      login({commit, dispatch}, credentials) {
        return auth
          .login(credentials)
          .then(() => commit('SET_AUTH', [auth.getToken(), auth.getPayload()]))
          .then(() => dispatch('getUserPrefs', {}, {root: true}))
          .catch(error => {
            throw error
          })
      },
      authenticate(context, {provider, redirect}) {
        return auth.authenticate(provider, redirect)
      },
      completeLogin({commit}) {
        return auth
          .completeLogin()
          .then(done => done && commit('SET_AUTH', [auth.getToken(), auth.getPayload()]))
          .catch(error => commit('SET_ERROR', error.response?.data?.message || error.message))
      },
      setToken({commit, dispatch}, {token}) {
        auth.setToken(token)
        commit('SET_AUTH', [token, auth.getPayload()])
        dispatch('getUserPrefs', {}, {root: true})
      },
      confirm({commit}, token) {
        return AuthApi.confirm(token)
      },
      forgot({commit}, email) {
        commit('SET_SENDING')
        return AuthApi.forgot(email).finally(() => commit('RESET_SENDING'))
      },
      reset({commit}, [token, password]) {
        return AuthApi.reset(token, password)
      },
      logout({commit}) {
        return auth
          .logout()
          .then(response => {
            return response
          })
          .finally(() => commit('RESET_AUTH'))
      }
    },

    getters: {
      getOptions() {
        return auth.options
      },
      getPayload(state) {
        return state.payload
      },
      isLoggedIn(state) {
        return state.isAuthenticated
      },
      getUsername(state) {
        return state.payload && state.payload.preferred_username
      },
      getAvatar(state) {
        return state.payload && state.payload.picture
      },
      scopes(state) {
        return state.payload && state.payload.scope ? state.payload.scope.split(' ') : []
      },
      customers(state) {
        return state.payload.customers && state.payload.customers.length == 0 ? ['ALL (*)'] : state.payload.customers
      },
      isAdmin(state, getters) {
        if (getters.isLoggedIn) {
          return getters.scopes.includes('admin')
        }
        return false
      }
    }
  }
}
