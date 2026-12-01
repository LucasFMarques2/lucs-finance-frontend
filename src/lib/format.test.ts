import { describe, expect, it } from 'vitest'

import {
  apiDateToIso,
  daysInMonth,
  formatMoney,
  formatMonthLabel,
  isInMonth,
  isoToApiDate,
  monthKey,
  monthKeyOfIso,
  roundMoney,
  shiftMonth,
  toIso,
} from './format'

describe('datas', () => {
  it('converte a data do backend (dd/MM/yyyy) para ISO', () => {
    expect(apiDateToIso('06/12/2026')).toBe('2026-12-06')
  })

  it('não mexe em uma data que já está em ISO', () => {
    expect(apiDateToIso('2026-12-06')).toBe('2026-12-06')
  })

  it('converte ISO para o formato do backend', () => {
    expect(isoToApiDate('2026-12-06')).toBe('06/12/2026')
  })

  it('ida e volta não altera a data', () => {
    expect(isoToApiDate(apiDateToIso('31/01/2027'))).toBe('31/01/2027')
  })

  it('monta uma data ISO com zeros à esquerda', () => {
    expect(toIso(2026, 3, 7)).toBe('2026-03-07')
  })

  it('sabe se uma data está no mês', () => {
    expect(isInMonth('2026-11-30', { year: 2026, month: 11 })).toBe(true)
    expect(isInMonth('2026-12-01', { year: 2026, month: 11 })).toBe(false)
    expect(isInMonth('2025-11-10', { year: 2026, month: 11 })).toBe(false)
  })
})

describe('meses', () => {
  it('avança e volta de mês atravessando o ano', () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 })
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 })
  })

  it('conta os dias do mês, incluindo ano bissexto', () => {
    expect(daysInMonth({ year: 2026, month: 11 })).toBe(30)
    expect(daysInMonth({ year: 2027, month: 2 })).toBe(28)
    expect(daysInMonth({ year: 2028, month: 2 })).toBe(29)
  })

  it('gera chaves de mês que podem ser comparadas como texto', () => {
    expect(monthKey({ year: 2026, month: 3 })).toBe('2026-03')
    expect(monthKeyOfIso('2026-03-15')).toBe('2026-03')
    expect('2026-09' < '2026-10').toBe(true)
  })

  it('escreve o nome do mês com letra maiúscula', () => {
    expect(formatMonthLabel({ year: 2026, month: 12 })).toBe('Dezembro de 2026')
  })
})

describe('dinheiro', () => {
  it('formata em reais', () => {
    expect(formatMoney(1234.5)).toMatch(/R\$\s1\.234,50/)
  })

  it('arredonda para centavos sem erro de ponto flutuante', () => {
    expect(0.1 + 0.2).not.toBe(0.3)
    expect(roundMoney(0.1 + 0.2)).toBe(0.3)
    expect(roundMoney(1899.9 + 99.9 - 0.01)).toBe(1999.79)
  })
})
