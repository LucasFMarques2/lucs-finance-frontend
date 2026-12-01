import { describe, expect, it } from 'vitest'

import { makeAxiosError } from '@/test/factories'
import { parseApiError } from './errors'

describe('parseApiError', () => {
  it('usa a mensagem do campo quando a validação falha', () => {
    const error = makeAxiosError(400, {
      title: 'Bad Request',
      detail: 'Dados inválidos',
      errors: { numberInstallments: 'Numero de parcelas não pode ser menor que 0' },
    })

    expect(parseApiError(error)).toEqual({
      status: 400,
      message: 'Numero de parcelas não pode ser menor que 0',
      fieldErrors: { numberInstallments: 'Numero de parcelas não pode ser menor que 0' },
    })
  })

  it('usa o detail do ProblemDetail em regras de negócio (409)', () => {
    const error = makeAxiosError(409, { title: 'Conflict', detail: 'Você já tem uma fatura com esse nome' })

    const parsed = parseApiError(error)
    expect(parsed.status).toBe(409)
    expect(parsed.message).toBe('Você já tem uma fatura com esse nome')
    expect(parsed.fieldErrors).toEqual({})
  })

  it('cai para o status quando a resposta não tem corpo', () => {
    expect(parseApiError(makeAxiosError(500, undefined)).message).toBe('Erro 500')
  })

  it('avisa quando a API não respondeu', () => {
    const error = Object.assign(new Error('Network Error'), { isAxiosError: true })
    expect(parseApiError(error).message).toContain('Não foi possível falar com a API')
  })

  it('aceita um Error comum', () => {
    expect(parseApiError(new Error('falhou')).message).toBe('falhou')
  })

  it('tem uma mensagem padrão para qualquer outra coisa', () => {
    expect(parseApiError('???').message).toBe('Algo deu errado. Tente novamente.')
  })
})
