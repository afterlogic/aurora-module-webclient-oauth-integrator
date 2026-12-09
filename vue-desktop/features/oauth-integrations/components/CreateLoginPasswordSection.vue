<script setup lang="ts">
import { computed, ref } from 'vue'

import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { getBoolSetting, getRawSetting } from '@/commons/utils/settings'
import { getUserPublicId } from '@/commons/utils/user'

function getFirstAccountWithPassLogin(): string {
  const raw = getRawSetting('Mail')

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return ''
  }

  const accounts = (raw as Record<string, unknown>).Accounts

  if (!Array.isArray(accounts)) {
    return ''
  }

  for (const entry of accounts) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const incomingLogin = (entry as Record<string, unknown>).IncomingLogin

    if (typeof incomingLogin === 'string' && incomingLogin.trim() !== '') {
      return incomingLogin
    }
  }

  return ''
}

const visible = computed(() => {
  if (!getBoolSetting('OAuthIntegratorWebclient.OnlyPasswordForAccountCreate', true)) {
    return false
  }

  return getFirstAccountWithPassLogin() === ''
})

const login = computed(() => getUserPublicId())
const password = ref('')
const confirmPassword = ref('')
const { showError } = useReportPanel()

function setPassword(): void {
  const trimmedPassword = password.value.trim()
  const trimmedConfirmPassword = confirmPassword.value.trim()

  if (trimmedPassword === '') {
    return
  }

  if (trimmedPassword !== trimmedConfirmPassword) {
    showError(t('COREWEBCLIENT/ERROR_PASSWORDS_DO_NOT_MATCH'))
    return
  }

  window.dispatchEvent(
    new CustomEvent('StandardAuth::CreateUserAuthAccount', {
      detail: {
        Login: login.value,
        Password: trimmedPassword,
      },
    }),
  )
}
</script>

<template>
  <div v-if="visible" class="fieldset">
    <div class="row hint">
      <span class="value">{{ t('OAUTHINTEGRATORWEBCLIENT/INFO_SET_PASSWORD') }}</span>
    </div>
    <div class="row">
      <span class="label">{{ t('COREWEBCLIENT/LABEL_PASSWORD') }}</span>
      <span class="value">
        <input v-model="password" class="input" type="password" autocomplete="new-password" />
      </span>
    </div>
    <div class="row">
      <span class="label">{{ t('COREWEBCLIENT/LABEL_CONFIRM_PASSWORD') }}</span>
      <span class="value">
        <input
          v-model="confirmPassword"
          class="input"
          type="password"
          autocomplete="new-password"
        />
      </span>
    </div>
    <div class="row buttons" style="text-align: left; margin-bottom: 0">
      <span class="button" @click="setPassword">
        <span>{{ t('OAUTHINTEGRATORWEBCLIENT/ACTION_SET_PASSWORD') }}</span>
      </span>
    </div>
  </div>
</template>
