import { useMutation } from '@tanstack/vue-query'

import { postOAuthIntegrationMethod } from '../utils/oauthIntegrationApi'

export function useDeleteOAuthAccountMutation(moduleName: string) {
  return useMutation({
    mutationFn: async () => {
      return postOAuthIntegrationMethod(moduleName, 'DeleteAccount', {})
    },
  })
}
