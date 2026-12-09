export interface OAuthScopeItem {
  name: string
  description: string
  value: boolean
}

export interface OAuthIntegrationBootstrapSettings {
  connected: boolean
  enableModule: boolean
  scopes: OAuthScopeItem[]
}
