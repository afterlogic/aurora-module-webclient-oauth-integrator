import { markRaw } from 'vue'

import { registerSettingsTab } from '@/features/settings/utils/settingsTabsRegistry'

import DropboxSettingsForm from './components/settings/DropboxSettingsForm.vue'
import FacebookSettingsForm from './components/settings/FacebookSettingsForm.vue'
import GoogleSettingsForm from './components/settings/GoogleSettingsForm.vue'
import { isOAuthIntegrationTabAvailable } from './composables/useOAuthIntegrationSettingsForm'

// Order mirrors legacy's alphabetical-by-module-folder registration order
// (Dropbox, Facebook, Google) for settings-sidebar visual parity — see the
// comment in registerSettings.ts.
const OAUTH_INTEGRATIONS = [
  {
    moduleName: 'Dropbox',
    tabName: 'dropbox',
    titleKey: 'DROPBOX/LABEL_SETTINGS_TAB',
    component: DropboxSettingsForm,
  },
  {
    moduleName: 'Facebook',
    tabName: 'facebook',
    titleKey: 'FACEBOOK/LABEL_SETTINGS_TAB',
    component: FacebookSettingsForm,
  },
  {
    moduleName: 'Google',
    tabName: 'google',
    titleKey: 'GOOGLE/LABEL_SETTINGS_TAB',
    component: GoogleSettingsForm,
  },
] as const

export function registerOAuthIntegrationsSettingsTabs(): void {
  for (const integration of OAUTH_INTEGRATIONS) {
    if (!isOAuthIntegrationTabAvailable(integration.moduleName)) {
      continue
    }

    registerSettingsTab({
      name: integration.tabName,
      titleKey: integration.titleKey,
      component: markRaw(integration.component),
    })
  }
}
