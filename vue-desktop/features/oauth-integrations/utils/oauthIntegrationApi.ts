import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

export async function postOAuthIntegrationMethod<Params extends Record<string, unknown>>(
  module: string,
  method: string,
  parameters: Params,
): Promise<unknown> {
  const response = await getAjax().post({
    module,
    method,
    parameters,
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error(`${module} API request failed`)
  }

  return response.Result
}
