import axios, {AxiosResponse} from 'axios'

const TOKEN_KEY = 'auth.token'
const PENDING_KEY = 'auth.oauth'

export interface Provider {
  name: string
  url: string
  clientId: string
  authorizationEndpoint: string
  redirectUri: string
  scope: string
  params?: Record<string, string>
}

interface PendingLogin {
  provider: string
  state: string
  redirect: string
}

export function providers(config): Record<string, Provider> {
  const basePath = config.base_path || process.env.BASE_URL
  const redirectUri = window.location.origin + (basePath || '')
  const scope = Array.isArray(config.oidc_scopes) && config.oidc_scopes.length ? config.oidc_scopes.join(' ') : null
  const oidc = {clientId: config.client_id, redirectUri, scope: scope || 'openid profile email'}

  return {
    azure: {
      ...oidc,
      name: 'Azure Active Directory',
      url: '/auth/azure',
      authorizationEndpoint:
        config.oidc_auth_url || `https://login.microsoftonline.com/${config.azure_tenant}/oauth2/v2.0/authorize`
    },
    cognito: {
      ...oidc,
      name: 'Amazon Cognito',
      url: '/auth/openid',
      authorizationEndpoint:
        config.oidc_auth_url || `https://${config.cognito_domain}.auth.${config.aws_region}.amazoncognito.com/login`
    },
    github: {
      ...oidc,
      name: 'GitHub',
      url: '/auth/github',
      authorizationEndpoint: `${config.github_url}/login/oauth/authorize`,
      scope: 'user:email read:org'
    },
    gitlab: {
      ...oidc,
      name: 'GitLab',
      url: '/auth/gitlab',
      authorizationEndpoint: config.oidc_auth_url || `${config.gitlab_url}/oauth/authorize`,
      scope: scope || 'openid'
    },
    google: {
      ...oidc,
      name: 'Google',
      url: '/auth/google',
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/auth'
    },
    keycloak: {
      ...oidc,
      name: 'Keycloak',
      url: '/auth/keycloak',
      authorizationEndpoint:
        config.oidc_auth_url || `${config.keycloak_url}/realms/${config.keycloak_realm}/protocol/openid-connect/auth`
    },
    openid: {
      ...oidc,
      name: 'OpenID',
      url: '/auth/openid',
      authorizationEndpoint: config.oidc_auth_url
    },
    pingfederate: {
      ...oidc,
      name: 'PingFederate',
      url: '/auth/pingfederate',
      authorizationEndpoint: config.pingfederate_url,
      redirectUri: window.location.origin + (basePath || '/'),
      params: {pfidpadapterid: 'kerberos'}
    }
  }
}

export function authorizationUrl(provider: Provider, state: string): string {
  const query = new URLSearchParams({
    response_type: 'code',
    client_id: provider.clientId,
    redirect_uri: provider.redirectUri,
    scope: provider.scope,
    state,
    ...provider.params
  })
  return `${provider.authorizationEndpoint}?${query}`
}

export function decodePayload(token: string | null) {
  if (!token || token.split('.').length !== 3) {
    return undefined
  }
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const binary = window.atob(base64)
    const utf8 = Array.from(binary, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
    return JSON.parse(decodeURIComponent(utf8))
  } catch (e) {
    return undefined
  }
}

function randomState(): string {
  const bytes = window.crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

function safeRedirect(path: unknown): string {
  return typeof path === 'string' && /^\/(?![/\\])/.test(path) ? path : '/'
}

export function makeAuth(config, navigate = (url: string) => window.location.assign(url)) {
  const basePath = (config.base_path || process.env.BASE_URL || '/').replace(/\/$/, '')
  const options = {providers: providers(config)}

  function getToken(): string | null {
    return window.localStorage.getItem(TOKEN_KEY)
  }

  function setToken(token: string | undefined) {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token)
    }
  }

  function getPayload() {
    return decodePayload(getToken())
  }

  function isAuthenticated(): boolean {
    const token = getToken()
    if (!token) {
      return false
    }
    const exp = getPayload()?.exp
    return typeof exp !== 'number' || Date.now() / 1000 < exp
  }

  function storeToken(response: AxiosResponse) {
    setToken(response.data && response.data.token)
    return response
  }

  function replaceUrl(path: string) {
    window.history.replaceState(null, '', basePath + path)
  }

  function proxyLogin(): Promise<boolean> {
    return axios.get('/auth/proxy').then(
      response => !!storeToken(response).data?.token,
      error => {
        if (error.response?.status === 401) {
          return false
        }
        throw error
      }
    )
  }

  return {
    options,
    getToken,
    setToken,
    getPayload,
    isAuthenticated,

    authorize<T extends {headers?: any}>(request: T): T {
      request.headers = request.headers || {}
      if (isAuthenticated()) {
        request.headers['Authorization'] = `Bearer ${getToken()}`
      } else {
        delete request.headers['Authorization']
      }
      return request
    },

    login(credentials) {
      return axios.post('/auth/login', credentials).then(storeToken)
    },

    register(user) {
      return axios.post('/auth/signup', user).then(storeToken)
    },

    logout() {
      if (!isAuthenticated()) {
        window.localStorage.removeItem(TOKEN_KEY)
        return Promise.reject(new Error('There is no currently authenticated user'))
      }
      return axios.post('/auth/logout').finally(() => window.localStorage.removeItem(TOKEN_KEY))
    },

    authenticate(name: string, redirect?: string): Promise<never> {
      const provider = options.providers[name]
      if (!provider) {
        return Promise.reject(new Error(`Unknown authentication provider (${name})`))
      }
      const pending: PendingLogin = {provider: name, state: randomState(), redirect: safeRedirect(redirect)}
      window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending))
      navigate(authorizationUrl(provider, pending.state))
      return new Promise(() => {})
    },

    async completeLogin(): Promise<boolean> {
      const params = new URLSearchParams(window.location.search)
      const stored = window.sessionStorage.getItem(PENDING_KEY)
      if (!stored || !params.has('state')) {
        return config.auth_proxy && !isAuthenticated() ? proxyLogin() : false
      }
      window.sessionStorage.removeItem(PENDING_KEY)

      try {
        const pending: PendingLogin = JSON.parse(stored)
        const provider = options.providers[pending.provider]
        if (!provider || params.get('state') !== pending.state) {
          throw new Error('Login response does not match the login request')
        }
        if (params.has('error')) {
          throw new Error(params.get('error_description') || params.get('error') || '')
        }
        await axios
          .post(provider.url, {
            code: params.get('code'),
            clientId: provider.clientId,
            redirectUri: provider.redirectUri,
            state: pending.state
          })
          .then(storeToken)
        replaceUrl(safeRedirect(pending.redirect))
        return true
      } catch (error) {
        replaceUrl('/login')
        throw error
      }
    }
  }
}

export type Auth = ReturnType<typeof makeAuth>
