import { patchAppDataSection } from '@/commons/utils/storages/storages'

import type { OAuthScopeItem } from '../types/oauthIntegration'

export function updateOAuthIntegrationBootstrap(
  moduleName: string,
  connected: boolean,
  scopes: OAuthScopeItem[],
): void {
  patchAppDataSection(moduleName, {
    Connected: connected,
    Scopes: scopes.map((scope) => ({
      Name: scope.name,
      Description: scope.description,
      Value: scope.value,
    })),
  })
}
