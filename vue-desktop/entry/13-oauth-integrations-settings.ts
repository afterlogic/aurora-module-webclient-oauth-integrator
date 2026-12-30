import type { DesktopModule } from '@/commons/desktopModules'
import { registerOAuthIntegrationsSettingsTabs } from '@/features/oauth-integrations/registerSettingsTabs'

export default {
  settingsTabs: { order: 110, register: registerOAuthIntegrationsSettingsTabs },
} satisfies DesktopModule
