<script setup lang="ts">
import { computed } from 'vue'

import { t } from '@/commons/i18n/i18n'

import { useOAuthIntegrationSettingsForm } from '../../composables/useOAuthIntegrationSettingsForm'

const props = defineProps<{
  moduleName: string
  serviceName: string
  tabName: string
  titleKey: string
}>()

const i18nModuleName = computed(() => props.moduleName.toUpperCase())

const { connected, scopes, checkAndConnect, checkAndDisconnect } = useOAuthIntegrationSettingsForm({
  moduleName: props.moduleName,
  serviceName: props.serviceName,
  tabName: props.tabName,
})
</script>

<template>
  <div class="oauth-integration-settings">
    <div class="panel_top">
      <h2 class="settings_heading">{{ t(titleKey) }}</h2>
    </div>

    <div class="panel_center">
      <div class="fields">
        <div class="fieldset">
          <div class="hint row">
            <span v-if="connected" class="value">{{ t(`${i18nModuleName}/INFO_CONNECTED`) }}</span>
            <span v-else class="value">{{ t(`${i18nModuleName}/INFO_NOT_CONNECTED`) }}</span>
          </div>
          <div v-for="scope in scopes" :key="scope.name" class="row">
            <span class="value">
              <label class="custom_checkbox" :class="{ checked: scope.value }">
                <span class="icon"></span>
                <input :id="`${tabName}-${scope.name}`" v-model="scope.value" type="checkbox" />
              </label>{{ ' ' }}<label :for="`${tabName}-${scope.name}`">{{ scope.description }}</label>
            </span>
          </div>
        </div>
        <div class="buttons" style="text-align: left">
          <span class="button" @click="checkAndConnect">
            <span>{{ t(`${i18nModuleName}/BUTTON_APPLY`) }}</span>
          </span>{{ ' ' }}<span v-show="connected" class="button" @click="checkAndDisconnect">
            <span>{{ t(`${i18nModuleName}/BUTTON_DISCONNECT`) }}</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
