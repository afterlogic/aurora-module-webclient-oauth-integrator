import { postOAuthIntegrationMethod } from '../utils/oauthIntegrationApi'
import { parseOAuthIntegrationSettingsFromApi } from '../utils/parseOAuthIntegrationSettings'
import type { OAuthIntegrationBootstrapSettings } from '../types/oauthIntegration'

export function getOAuthIntegrationSettingsQueryKey(moduleName: string) {
  return [moduleName, 'GetSettings', {}] as const
}

export async function fetchOAuthIntegrationSettings(
  moduleName: string,
): Promise<OAuthIntegrationBootstrapSettings> {
  const result = await postOAuthIntegrationMethod(moduleName, 'GetSettings', {})
  return parseOAuthIntegrationSettingsFromApi(result)
}
