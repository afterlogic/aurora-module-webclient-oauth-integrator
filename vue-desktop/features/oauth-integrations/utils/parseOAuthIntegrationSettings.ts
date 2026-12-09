import { getRawSetting } from '@/commons/utils/settings'

import type { OAuthIntegrationBootstrapSettings, OAuthScopeItem } from '../types/oauthIntegration'

function readSection(moduleName: string): Record<string, unknown> {
  const raw = getRawSetting(moduleName)

  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>
  }

  return {}
}

function readBool(value: unknown, defaultValue: boolean): boolean {
  if (value === true || value === 'true' || value === 'True') {
    return true
  }

  if (value === false || value === 'false' || value === 'False') {
    return false
  }

  return defaultValue
}

function parseScopes(raw: unknown): OAuthScopeItem[] {
  if (!Array.isArray(raw)) {
    return []
  }

  return raw
    .map((entry): OAuthScopeItem | null => {
      if (!entry || typeof entry !== 'object') {
        return null
      }

      const record = entry as Record<string, unknown>
      const name = typeof record.Name === 'string' ? record.Name : ''

      if (name === '') {
        return null
      }

      return {
        name,
        description: typeof record.Description === 'string' ? record.Description : name,
        value: readBool(record.Value, false),
      }
    })
    .filter((entry): entry is OAuthScopeItem => entry != null)
}

function parseOAuthIntegrationSettingsRecord(
  section: Record<string, unknown>,
): OAuthIntegrationBootstrapSettings {
  return {
    connected: readBool(section.Connected, false),
    enableModule: readBool(section.EnableModule, false),
    scopes: parseScopes(section.Scopes),
  }
}

export function parseOAuthIntegrationSettings(
  moduleName: string,
): OAuthIntegrationBootstrapSettings {
  return parseOAuthIntegrationSettingsRecord(readSection(moduleName))
}

export function parseOAuthIntegrationSettingsFromApi(
  payload: unknown,
): OAuthIntegrationBootstrapSettings {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      connected: false,
      enableModule: false,
      scopes: [],
    }
  }

  return parseOAuthIntegrationSettingsRecord(payload as Record<string, unknown>)
}

export function cloneOAuthScopes(scopes: OAuthScopeItem[]): OAuthScopeItem[] {
  return scopes.map((scope) => ({ ...scope }))
}
