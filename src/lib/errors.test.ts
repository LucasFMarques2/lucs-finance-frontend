import { describe, expect, it } from 'vitest'

import { makeAxiosError } from '@/test/factories'
import { parseApiError, statusMessage } from './errors'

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

  it('usa o detail do backend em regras de negócio (409)', () => {
    const error = makeAxiosError(409, { title: 'Conflict', detail: 'Este email já está cadastrado' })

    const parsed = parseApiError(error)
    expect(parsed.status).toBe(409)
    expect(parsed.message).toBe('Este email já está cadastrado')
    expect(parsed.fieldErrors).toEqual({})
  })

  it('usa o detail do backend no login errado (401)', () => {
    const error = makeAxiosError(401, { title: 'Unauthorized', detail: 'Email ou senha inválidos' })
    expect(parseApiError(error).message).toBe('Email ou senha inválidos')
  })

  it('401 sem corpo vira "sessão expirou"', () => {
    expect(parseApiError(makeAxiosError(401, undefined)).message).toBe('Sua sessão expirou. Entre novamente.')
  })

  it('ignora mensagens genéricas como "Forbidden" do Spring', () => {
    const error = makeAxiosError(403, {
      status: 403,
      error: 'Forbidden',
      message: 'Forbidden',
      path: '/fatura',
    })
    expect(parseApiError(error).message).toBe('Você não tem permissão para fazer isso.')
  })

  it('corpo em texto (ex.: "Invalid CORS request") usa a mensagem do status', () => {
    expect(parseApiError(makeAxiosError(403, 'Invalid CORS request')).message).toBe(
      'Você não tem permissão para fazer isso.',
    )
  })

  it('500 sem corpo usa a mensagem padrão', () => {
    expect(parseApiError(makeAxiosError(500, undefined)).message).toBe(
      'Erro interno no servidor. Tente novamente em instantes.',
    )
  })

  it('502/503 avisam que o servidor está ligando (Render)', () => {
    expect(parseApiError(makeAxiosError(503, undefined)).message).toContain('servidor está ligando')
    expect(parseApiError(makeAxiosError(502, undefined)).message).toContain('servidor está ligando')
  })

  it('timeout tem mensagem própria', () => {
    const error = Object.assign(new Error('timeout of 70000ms exceeded'), { isAxiosError: true, code: 'ECONNABORTED' })
    expect(parseApiError(error).message).toContain('demorou para responder')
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

describe('statusMessage', () => {
  it('nunca devolve só o número do erro para status conhecidos', () => {
    for (const status of [400, 401, 403, 404, 405, 409, 413, 415, 429, 500, 502, 503, 504]) {
      expect(statusMessage(status)).not.toMatch(/^Erro \d+$/)
    }
  })

  it('status 5xx desconhecido usa a mensagem de erro interno', () => {
    expect(statusMessage(599)).toBe('Erro interno no servidor. Tente novamente em instantes.')
  })

  it('status desconhecido mostra o código junto de uma frase', () => {
    expect(statusMessage(418)).toBe('Algo deu errado (erro 418).')
  })
})
