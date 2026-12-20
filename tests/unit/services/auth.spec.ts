jest.mock('@alerta/vue-authenticate', () => ({
  VueAuthenticate: jest.fn((http, options) => options)
}))

import {vueAuth} from '@/services/auth'

const config = {
  client_id: 'alerta',
  azure_tenant: 'contoso',
  cognito_domain: 'alerta',
  aws_region: 'eu-west-1',
  gitlab_url: 'https://gitlab.example.com',
  keycloak_url: 'https://keycloak.example.com',
  keycloak_realm: 'ops',
  oidc_auth_url: null
}

function endpoints(overrides = {}) {
  const options: any = vueAuth({...config, ...overrides})
  return Object.fromEntries(
    Object.entries(options.providers).map(([name, p]: [string, any]) => [name, p.authorizationEndpoint])
  )
}

describe('vueAuth', () => {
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
})
