import { isAxiosError } from 'axios'

export type ApiError = {
  message: string
  fieldErrors: Record<string, string>
  status?: number
}

export function parseApiError(error: unknown): ApiError {
  if (isAxiosError(error)) {
    if (!error.response) {
      return {
        message: import.meta.env.DEV
          ? 'Não foi possível falar com a API. Ela está rodando em localhost:8080?'
          : 'Não foi possível falar com a API. Se ela estava parada, pode levar até 1 minuto para acordar. Tente de novo.',
        fieldErrors: {},
      }
    }

    const data = error.response.data as
      | { detail?: string; title?: string; message?: string; errors?: Record<string, string> }
      | undefined

    const fieldErrors = data?.errors ?? {}
    const firstFieldError = Object.values(fieldErrors)[0]

    const message =
      firstFieldError && data?.detail === 'Dados inválidos'
        ? firstFieldError
        : data?.detail ?? data?.message ?? data?.title ?? `Erro ${error.response.status}`

    return { message, fieldErrors, status: error.response.status }
  }

  if (error instanceof Error) {
    return { message: error.message, fieldErrors: {} }
  }

  return { message: 'Algo deu errado. Tente novamente.', fieldErrors: {} }
}
