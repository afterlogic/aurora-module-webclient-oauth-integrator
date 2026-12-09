import { computed, ref } from 'vue'

import { queryClient } from '@/api-client'
import { OAUTH_REDIRECT_COOKIE_KEY, OAUTH_SCOPES_COOKIE_KEY } from '@/commons/config/cookies'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { getErrorByCode } from '@/commons/utils/apiErrors'
import { t } from '@/commons/i18n/i18n'
import { buildOAuthConnectPopupUrl } from '@/commons/utils/oauthBackend'
import { cookieStorage } from '@/commons/utils/storages/storages'
import { useSettingsTabLifecycle } from '@/features/settings/composables/useSettingsTabLifecycle'

import { useDeleteOAuthAccountMutation } from '../queries/deleteOAuthAccount.mutation'
import { fetchOAuthIntegrationSettings } from '../queries/getOAuthIntegrationSettings.query'
import type { OAuthScopeItem } from '../types/oauthIntegration'
import {
  cloneOAuthScopes,
  parseOAuthIntegrationSettings,
} from '../utils/parseOAuthIntegrationSettings'
import { updateOAuthIntegrationBootstrap } from '../utils/updateOAuthIntegrationBootstrap'
import { FILES_STORAGES_QUERY_KEY } from '@/features/files/queries/getStorages.query'

export interface UseOAuthIntegrationSettingsFormOptions {
  moduleName: string
  serviceName: string
  tabName: string
}

export function useOAuthIntegrationSettingsForm(options: UseOAuthIntegrationSettingsFormOptions) {
  const bootstrapSettings = parseOAuthIntegrationSettings(options.moduleName)
  const deleteAccountMutation = useDeleteOAuthAccountMutation(options.moduleName)
  const { showReport, showError } = useReportPanel()

  const connected = ref(bootstrapSettings.connected)
  const scopes = ref<OAuthScopeItem[]>(cloneOAuthScopes(bootstrapSettings.scopes))
  const savedConnected = ref(bootstrapSettings.connected)
  const savedScopes = ref<OAuthScopeItem[]>(cloneOAuthScopes(bootstrapSettings.scopes))

  let oauthCallbackRan = false

  const isDisconnecting = computed(() => deleteAccountMutation.isPending.value)

  function revert(): void {
    connected.value = savedConnected.value
    scopes.value = cloneOAuthScopes(savedScopes.value)
  }

  function hasUnsavedChanges(): boolean {
    // Scope checkboxes are applied when the user clicks Connect, not via Save.
    return false
  }

  function syncSavedState(): void {
    savedConnected.value = connected.value
    savedScopes.value = cloneOAuthScopes(scopes.value)
  }

  function onShow(): void {
    const latest = parseOAuthIntegrationSettings(options.moduleName)
    connected.value = latest.connected
    scopes.value = cloneOAuthScopes(latest.scopes)
    savedConnected.value = latest.connected
    savedScopes.value = cloneOAuthScopes(latest.scopes)
  }

  function getSelectedScopeNames(): string[] {
    return scopes.value.filter((scope) => scope.value).map((scope) => scope.name)
  }

  function applyIntegrationSettings(
    settings: ReturnType<typeof parseOAuthIntegrationSettings>,
  ): void {
    connected.value = settings.connected
    scopes.value = cloneOAuthScopes(settings.scopes)
    syncSavedState()
    updateOAuthIntegrationBootstrap(
      options.moduleName,
      settings.connected,
      settings.scopes,
    )

    if (settings.connected) {
      void queryClient.invalidateQueries({ queryKey: FILES_STORAGES_QUERY_KEY })
    }
  }

  async function refreshIntegrationSettingsFromBackend(): Promise<void> {
    try {
      const settings = await fetchOAuthIntegrationSettings(options.moduleName)
      applyIntegrationSettings(settings)
    } catch {
      window.location.reload()
    }
  }

  function applySuccessfulOAuthConnect(): void {
    connected.value = true
    syncSavedState()
    updateOAuthIntegrationBootstrap(options.moduleName, connected.value, scopes.value)
    void queryClient.invalidateQueries({ queryKey: FILES_STORAGES_QUERY_KEY })
  }

  function openOAuthConnectPopup(): void {
    const selectedScopes = getSelectedScopeNames()
    const scopesValue = selectedScopes.join('|')

    cookieStorage.removeItem(OAUTH_SCOPES_COOKIE_KEY)
    cookieStorage.setItem(OAUTH_SCOPES_COOKIE_KEY, scopesValue)
    cookieStorage.setItem(OAUTH_REDIRECT_COOKIE_KEY, 'connect')
    oauthCallbackRan = false

    const popup = window.open(
      buildOAuthConnectPopupUrl(options.serviceName, selectedScopes),
      options.serviceName,
    )

    if (!popup) {
      return
    }

    const intervalId = window.setInterval(() => {
      if (!popup.closed) {
        return
      }

      clearInterval(intervalId)

      if (!oauthCallbackRan) {
        void refreshIntegrationSettingsFromBackend()
      }
    }, 1000)

    ;(window as unknown as Record<string, unknown>)[`${options.serviceName}ConnectCallback`] = (
      result: unknown,
      errorCode?: string | number,
      moduleName?: string,
    ) => {
      oauthCallbackRan = true

      if (!result) {
        const parsedErrorCode = Number.parseInt(String(errorCode ?? ''), 10)

        if (!Number.isNaN(parsedErrorCode) && parsedErrorCode !== 0) {
          const errorMessage = getErrorByCode({
            ErrorCode: parsedErrorCode,
            Module: typeof moduleName === 'string' ? moduleName : undefined,
          })

          if (errorMessage !== '') {
            showError(errorMessage)
            return
          }
        }

        showError(t('COREWEBCLIENT/ERROR_UNKNOWN_ERROR'))
        return
      }

      applySuccessfulOAuthConnect()
    }
  }

  function checkAndConnect(): void {
    openOAuthConnectPopup()
  }

  async function disconnect(): Promise<void> {
    try {
      const result = await deleteAccountMutation.mutateAsync()

      if (result === true) {
        connected.value = false
        scopes.value = scopes.value.map((scope) => ({ ...scope, value: false }))
        syncSavedState()
        updateOAuthIntegrationBootstrap(options.moduleName, false, scopes.value)
        showReport(t(`${options.moduleName.toUpperCase()}/REPORT_DISCONNECTED`))
        void queryClient.invalidateQueries({ queryKey: FILES_STORAGES_QUERY_KEY })
      }
    } catch {
      // handled by API wrapper
    }
  }

  function checkAndDisconnect(): void {
    void disconnect()
  }

  useSettingsTabLifecycle(options.tabName, {
    hasUnsavedChanges,
    revert,
    onShow,
  })

  return {
    connected,
    scopes,
    isDisconnecting,
    checkAndConnect,
    checkAndDisconnect,
  }
}

export function isOAuthIntegrationTabAvailable(moduleName: string): boolean {
  const settings = parseOAuthIntegrationSettings(moduleName)

  return settings.enableModule && settings.scopes.length > 0
}
