import { isAxiosError } from 'axios'

export type ApiError = {
  message: string
  fieldErrors: Record<string, string>
  status?: number
}

const SERVER_STARTING = 'O servidor está ligando. Isso pode levar até 1 minuto, tente de novo em instantes.'

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Confira os dados enviados.',
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Você não tem permissão para fazer isso.',
  404: 'Não encontramos o que você procurou.',
  405: 'Essa ação não é permitida.',
  409: 'Esses dados conflitam com um registro que já existe.',
  413: 'Os dados enviados são grandes demais.',
  415: 'Formato de dados não suportado.',
  429: 'Muitas tentativas seguidas. Aguarde um pouco e tente de novo.',
  500: 'Erro interno no servidor. Tente novamente em instantes.',
  502: SERVER_STARTING,
  503: SERVER_STARTING,
  504: SERVER_STARTING,
}

const OFFLINE_MESSAGE = import.meta.env.DEV
  ? 'Não foi possível falar com a API. Ela está rodando em localhost:8080?'
  : 'Não foi possível falar com a API. Confira sua conexão e tente de novo.'

const TIMEOUT_MESSAGE = 'O servidor demorou para responder. Se ele estava parado, pode levar até 1 minuto para ligar.'

type ErrorBody = {
  detail?: string
  title?: string
  message?: string
  error?: string
  errors?: Record<string, string>
}

export function statusMessage(status: number) {
  return STATUS_MESSAGES[status] ?? (status >= 500 ? STATUS_MESSAGES[500] : `Algo deu errado (erro ${status}).`)
}

/**
 * Transforma qualquer erro em uma mensagem para mostrar na tela.
 * Usa o "detail" do ProblemDetail do backend; se ele não vier (ou for só "Forbidden",
 * "Unauthorized"...), usa uma mensagem padrão para o status.
 */
export function parseApiError(error: unknown): ApiError {
  if (isAxiosError(error)) {
    // requisição cancelada porque o token venceu: o logout já foi feito
    if (error.code === 'ERR_CANCELED') {
      return { message: STATUS_MESSAGES[401], fieldErrors: {}, status: 401 }
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return { message: TIMEOUT_MESSAGE, fieldErrors: {} }
    }

    if (!error.response) {
      return { message: OFFLINE_MESSAGE, fieldErrors: {} }
    }

    const { status } = error.response
    const body: ErrorBody | undefined =
      typeof error.response.data === 'object' && error.response.data !== null
        ? (error.response.data as ErrorBody)
        : undefined

    const fieldErrors = body?.errors ?? {}
    const firstFieldError = Object.values(fieldErrors)[0]
    const detail = body?.detail ?? body?.message

    // "Forbidden", "Unauthorized"... não ajudam ninguém
    const detailIsUseful = !!detail && detail !== body?.title && detail !== body?.error

    const message =
      detail === 'Dados inválidos' && firstFieldError
        ? firstFieldError
        : detailIsUseful
          ? detail
          : statusMessage(status)

    return { message, fieldErrors, status }
  }

  if (error instanceof Error) {
    return { message: error.message, fieldErrors: {} }
  }

  return { message: 'Algo deu errado. Tente novamente.', fieldErrors: {} }
}
