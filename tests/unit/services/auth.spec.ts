jest.mock('@alerta/vue-authenticate', () => ({
  VueAuthenticate: jest.fn((_http: unknown, options: any) => ({options}))
}))

import {VueAuthenticate} from '@alerta/vue-authenticate'
import {vueAuth} from '@/services/auth'

const MockVueAuthenticate = VueAuthenticate as unknown as jest.Mock

function baseConfig(overrides: any = {}) {
  return {
    base_path: '/',
    client_id: 'alerta-client',
    azure_tenant: 'tenant',
    cognito_domain: 'auth',
    aws_region: 'us-east-1',
    github_url: 'https://github.com',
    gitlab_url: 'https://gitlab.example.com',
    keycloak_url: 'https://keycloak.example.com',
    keycloak_realm: 'alerta',
    oidc_auth_url: null,
    pingfederate_url: 'https://ping.example.com',
    ...overrides
  }
}

function providerOptions(config: any) {
  MockVueAuthenticate.mockClear()
  vueAuth(config)
  return MockVueAuthenticate.mock.calls[0][1].providers
}

describe('vueAuth', () => {
  it('uses oidc_auth_url for all OIDC providers when present', () => {
    const oidcAuthUrl = 'https://idp.example.com/realms/alerta/protocol/openid-connect/auth'
    const providers = providerOptions(baseConfig({oidc_auth_url: oidcAuthUrl}))

    for (const provider of ['keycloak', 'azure', 'cognito', 'gitlab', 'google', 'openid']) {
      expect(providers[provider].authorizationEndpoint).toBe(oidcAuthUrl)
    }
  })

  it('keeps provider-specific endpoints when oidc_auth_url is unset', () => {
    const providers = providerOptions(baseConfig())

    expect(providers.azure.authorizationEndpoint).toBe('https://login.microsoftonline.com/tenant/oauth2/v2.0/authorize')
    expect(providers.cognito.authorizationEndpoint).toBe('https://auth.auth.us-east-1.amazoncognito.com/login')
    expect(providers.gitlab.authorizationEndpoint).toBe('https://gitlab.example.com/oauth/authorize')
    expect(providers.keycloak.authorizationEndpoint).toBe(
      'https://keycloak.example.com/realms/alerta/protocol/openid-connect/auth'
    )
    expect(providers.openid.authorizationEndpoint).toBeNull()
    expect(providers.google).not.toHaveProperty('authorizationEndpoint')
  })
})
