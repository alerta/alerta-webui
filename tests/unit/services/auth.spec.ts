import axios from 'axios'
import {authorizationUrl, decodePayload, makeAuth, providers} from '@/services/auth'

jest.mock('axios', () => ({get: jest.fn(), post: jest.fn()}))

const config = {
  client_id: 'alerta',
  azure_tenant: 'contoso',
  cognito_domain: 'alerta',
  aws_region: 'eu-west-1',
  gitlab_url: 'https://gitlab.example.com',
  keycloak_url: 'https://keycloak.example.com',
  keycloak_realm: 'ops',
  pingfederate_url: 'https://sso.example.com/as/authorization.oauth2',
  oidc_auth_url: null,
  base_path: '/'
}

function jwt(payload: object): string {
  const utf8 = encodeURIComponent(JSON.stringify(payload)).replace(/%([0-9A-F]{2})/g, (_, h) =>
    String.fromCharCode(parseInt(h, 16))
  )
  const b64url = window.btoa(utf8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `header.${b64url}.signature`
}

function endpoints(overrides = {}) {
  return Object.fromEntries(
    Object.entries(providers({...config, ...overrides})).map(([name, p]) => [name, p.authorizationEndpoint])
  )
}

describe('providers', () => {
  it('uses the discovered authorization endpoint for OIDC providers', () => {
    const url = 'https://idp.example.com/realms/ops/protocol/openid-connect/auth'
    const e = endpoints({oidc_auth_url: url})
    for (const provider of ['azure', 'cognito', 'gitlab', 'keycloak', 'openid']) {
      expect(e[provider]).toBe(url)
    }
  })

  it('builds the endpoint from provider settings without a discovered one', () => {
    const e = endpoints()
    expect(e.azure).toBe('https://login.microsoftonline.com/contoso/oauth2/v2.0/authorize')
    expect(e.cognito).toBe('https://alerta.auth.eu-west-1.amazoncognito.com/login')
    expect(e.gitlab).toBe('https://gitlab.example.com/oauth/authorize')
    expect(e.keycloak).toBe('https://keycloak.example.com/realms/ops/protocol/openid-connect/auth')
  })

  it('redirects back to the base path', () => {
    expect(providers({...config, base_path: '/alerta/'}).openid.redirectUri).toBe('http://localhost/alerta/')
  })
})

describe('scopes', () => {
  const scopes = (overrides = {}) =>
    Object.fromEntries(Object.entries(providers({...config, ...overrides})).map(([name, p]) => [name, p.scope]))

  it('uses each provider default when the server sets no scopes', () => {
    for (const overrides of [{}, {oidc_scopes: []}]) {
      const s = scopes(overrides)
      expect(s.openid).toBe('openid profile email')
      expect(s.keycloak).toBe('openid profile email')
      expect(s.gitlab).toBe('openid')
      expect(s.github).toBe('user:email read:org')
    }
  })

  it('requests the server-configured scopes from every OIDC provider but not GitHub', () => {
    const s = scopes({oidc_scopes: ['openid', 'profile', 'email', 'groups']})
    for (const name of ['azure', 'cognito', 'gitlab', 'google', 'keycloak', 'openid', 'pingfederate']) {
      expect(s[name]).toBe('openid profile email groups')
    }
    expect(s.github).toBe('user:email read:org')

    const url = new URL(
      authorizationUrl(
        providers({...config, oidc_auth_url: 'https://dex.example.com/auth', oidc_scopes: ['openid', 'groups']}).openid,
        'abc'
      )
    )
    expect(url.searchParams.get('scope')).toBe('openid groups')
  })
})

describe('authorizationUrl', () => {
  it('requests a code with client, redirect, scope, state and provider extras', () => {
    const url = new URL(authorizationUrl(providers(config).pingfederate, 'abc'))
    expect(Object.fromEntries(url.searchParams)).toEqual({
      response_type: 'code',
      client_id: 'alerta',
      redirect_uri: 'http://localhost/',
      scope: 'openid profile email',
      state: 'abc',
      pfidpadapterid: 'kerberos'
    })
  })
})

describe('decodePayload', () => {
  it('decodes base64url JWT payloads including non-ASCII names', () => {
    expect(decodePayload(jwt({name: 'Jürgen ✓', sub: '?>?>'}))).toEqual({name: 'Jürgen ✓', sub: '?>?>'})
  })

  it('returns undefined for missing or opaque tokens', () => {
    expect(decodePayload(null)).toBeUndefined()
    expect(decodePayload('opaque')).toBeUndefined()
    expect(decodePayload('a.!!!.c')).toBeUndefined()
  })
})

describe('makeAuth', () => {
  const get = axios.get as jest.Mock
  const post = axios.post as jest.Mock

  beforeAll(() => {
    const {randomFillSync} = require('crypto')
    Object.defineProperty(window, 'crypto', {value: {getRandomValues: randomFillSync}, configurable: true})
  })

  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.history.replaceState(null, '', '/')
    get.mockReset()
    post.mockReset()
  })

  describe('token', () => {
    it('is stored under the key vue-authenticate used, so sessions survive the upgrade', () => {
      const token = jwt({exp: Date.now() / 1000 + 60})
      window.localStorage.setItem('auth.token', token)
      expect(makeAuth(config).getToken()).toBe(token)
    })

    it('is authenticated until the JWT expires', () => {
      const auth = makeAuth(config)
      expect(auth.isAuthenticated()).toBe(false)
      auth.setToken(jwt({exp: Date.now() / 1000 + 60}))
      expect(auth.isAuthenticated()).toBe(true)
      auth.setToken(jwt({exp: Date.now() / 1000 - 60}))
      expect(auth.isAuthenticated()).toBe(false)
    })

    it('adds a bearer token to requests only when authenticated', () => {
      const auth = makeAuth(config)
      expect(auth.authorize({headers: {Authorization: 'stale'}}).headers).toEqual({})
      const token = jwt({exp: Date.now() / 1000 + 60})
      auth.setToken(token)
      expect(auth.authorize({headers: {}}).headers).toEqual({Authorization: `Bearer ${token}`})
    })

    it('logout removes the token even when the request fails', async () => {
      const auth = makeAuth(config)
      auth.setToken(jwt({exp: Date.now() / 1000 + 60}))
      post.mockRejectedValue(new Error('offline'))
      await expect(auth.logout()).rejects.toThrow('offline')
      expect(post).toHaveBeenCalledWith('/auth/logout')
      expect(auth.getToken()).toBeNull()
    })

    it('login stores the token from the response', async () => {
      post.mockResolvedValue({data: {token: 'abc'}})
      await makeAuth(config).login({username: 'u', password: 'p'})
      expect(post).toHaveBeenCalledWith('/auth/login', {username: 'u', password: 'p'})
      expect(window.localStorage.getItem('auth.token')).toBe('abc')
    })
  })

  describe('authenticate', () => {
    it('redirects to the provider with a random state remembered for the callback', () => {
      const navigate = jest.fn()

      makeAuth(config, navigate).authenticate('keycloak', '/alerts?status=open')

      const pending = JSON.parse(window.sessionStorage.getItem('auth.oauth') as string)
      expect(pending).toEqual({
        provider: 'keycloak',
        state: expect.stringMatching(/^[0-9a-f]{32}$/),
        redirect: '/alerts?status=open'
      })
      const url = new URL(navigate.mock.calls[0][0])
      expect(url.origin + url.pathname).toBe('https://keycloak.example.com/realms/ops/protocol/openid-connect/auth')
      expect(url.searchParams.get('state')).toBe(pending.state)
    })

    it('never redirects back off-site after login', () => {
      const auth = makeAuth(config, jest.fn())
      for (const redirect of ['//evil.example.com', '/\\evil.example.com', 'https://evil.example.com']) {
        auth.authenticate('openid', redirect)
        expect(JSON.parse(window.sessionStorage.getItem('auth.oauth') as string).redirect).toBe('/')
      }
    })

    it('rejects unknown providers', async () => {
      const navigate = jest.fn()
      await expect(makeAuth(config, navigate).authenticate('nope')).rejects.toThrow(
        'Unknown authentication provider (nope)'
      )
      expect(navigate).not.toHaveBeenCalled()
    })
  })

  describe('completeLogin', () => {
    function pending(state = 'expected', redirect = '/alerts?status=open') {
      window.sessionStorage.setItem('auth.oauth', JSON.stringify({provider: 'openid', state, redirect}))
    }

    it('ignores page loads that are not a login callback', async () => {
      window.history.replaceState(null, '', '/?state=expected&code=xyz')
      expect(await makeAuth(config).completeLogin()).toBe(false)
      pending()
      window.history.replaceState(null, '', '/alerts')
      expect(await makeAuth(config).completeLogin()).toBe(false)
      expect(post).not.toHaveBeenCalled()
    })

    it('exchanges the code, stores the token and returns to the original page', async () => {
      pending()
      window.history.replaceState(null, '', '/?code=xyz&state=expected&session_state=s')
      post.mockResolvedValue({data: {token: 'alerta-token'}})

      expect(await makeAuth(config).completeLogin()).toBe(true)

      expect(post).toHaveBeenCalledWith('/auth/openid', {
        code: 'xyz',
        clientId: 'alerta',
        redirectUri: 'http://localhost/',
        state: 'expected'
      })
      expect(window.localStorage.getItem('auth.token')).toBe('alerta-token')
      expect(window.location.pathname + window.location.search).toBe('/alerts?status=open')
      expect(window.sessionStorage.getItem('auth.oauth')).toBeNull()
    })

    it('rejects a callback whose state does not match, without exchanging the code', async () => {
      pending()
      window.history.replaceState(null, '', '/?code=xyz&state=forged')

      await expect(makeAuth(config).completeLogin()).rejects.toThrow('does not match')

      expect(post).not.toHaveBeenCalled()
      expect(window.location.pathname + window.location.search).toBe('/login')
    })

    it('reports an error returned by the provider', async () => {
      pending()
      window.history.replaceState(null, '', '/?error=access_denied&error_description=User+cancelled&state=expected')

      await expect(makeAuth(config).completeLogin()).rejects.toThrow('User cancelled')

      expect(post).not.toHaveBeenCalled()
      expect(window.location.pathname).toBe('/login')
    })
  })

  describe('proxy login', () => {
    const proxyConfig = {...config, auth_proxy: true}

    it('gets a token from the auth proxy when there is none', async () => {
      get.mockResolvedValue({data: {token: 'proxy-token'}})

      expect(await makeAuth(proxyConfig).completeLogin()).toBe(true)

      expect(get).toHaveBeenCalledWith('/auth/proxy')
      expect(window.localStorage.getItem('auth.token')).toBe('proxy-token')
    })

    it('replaces an expired token', async () => {
      window.localStorage.setItem('auth.token', jwt({exp: Date.now() / 1000 - 60}))
      get.mockResolvedValue({data: {token: 'proxy-token'}})

      expect(await makeAuth(proxyConfig).completeLogin()).toBe(true)
      expect(window.localStorage.getItem('auth.token')).toBe('proxy-token')
    })

    it('keeps a valid token without asking the proxy', async () => {
      window.localStorage.setItem('auth.token', jwt({exp: Date.now() / 1000 + 3600}))

      expect(await makeAuth(proxyConfig).completeLogin()).toBe(false)
      expect(get).not.toHaveBeenCalled()
    })

    it('is not used unless the server has proxy auth on', async () => {
      expect(await makeAuth(config).completeLogin()).toBe(false)
      expect(get).not.toHaveBeenCalled()
    })

    it('falls back to the login page when the request did not come through the proxy', async () => {
      get.mockRejectedValue({response: {status: 401}})

      expect(await makeAuth(proxyConfig).completeLogin()).toBe(false)
      expect(window.localStorage.getItem('auth.token')).toBeNull()
    })

    it('reports other errors, such as an inactive user', async () => {
      const error = {response: {status: 403, data: {message: 'User jane not active'}}}
      get.mockRejectedValue(error)

      await expect(makeAuth(proxyConfig).completeLogin()).rejects.toBe(error)
    })
  })
})
