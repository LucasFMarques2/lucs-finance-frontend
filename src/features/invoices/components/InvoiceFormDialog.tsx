import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FormField } from '@/components/shared/FormField'
import { parseApiError } from '@/lib/errors'
import { todayIso } from '@/lib/format'
import { diffInvoice } from '../lib/recurring'
import type { Invoice } from '../types'

type InvoiceFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Se vier, o formulário edita essa fatura. Se não, cria uma nova. */
  invoice?: Invoice | null
  defaultDueDate?: string
}

export function InvoiceFormDialog({ open, onOpenChange, invoice, defaultDueDate }: InvoiceFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{invoice ? 'Editar fatura' : 'Nova fatura'}</DialogTitle>
          <DialogDescription className="sr-only">
            {invoice ? 'Altere os dados da fatura.' : 'Cadastre uma conta a pagar.'}
          </DialogDescription>
        </DialogHeader>
        <InvoiceForm invoice={invoice} defaultDueDate={defaultDueDate} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function InvoiceForm({
  invoice,
  defaultDueDate,
  onDone,
}: {
  invoice?: Invoice | null
  defaultDueDate?: string
  onDone: () => void
}) {
  const createInvoice = useAppStore((s) => s.createInvoice)
  const patchInvoice = useAppStore((s) => s.patchInvoice)
  const confirmProjected = useAppStore((s) => s.confirmProjected)

  const [name, setName] = useState(invoice?.name ?? '')
  const [value, setValue] = useState(invoice ? String(invoice.value) : '')
  const [dueDate, setDueDate] = useState(invoice?.dueDate ?? defaultDueDate ?? todayIso())
  const [installments, setInstallments] = useState(String(invoice?.numberInstallments ?? 0))
  const [fixedInvoice, setFixedInvoice] = useState(invoice?.fixedInvoice ?? false)
  const [isPaid, setIsPaid] = useState(invoice?.isPaid ?? false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErrors({})
    setLoading(true)

    const input = {
      name: name.trim(),
      value: Number(value),
      dueDate,
      numberInstallments: Number(installments) || 0,
      fixedInvoice,
      isPaid,
    }

    try {
      if (invoice?.projected) {
        await confirmProjected(invoice, input)
        toast.success('Fatura salva')
      } else if (invoice) {
        // PATCH só com o que mudou: campos que não foram tocados não passam pela validação de novo
        const changes = diffInvoice(invoice, input)
        if (Object.keys(changes).length > 0) {
          await patchInvoice(invoice.id, changes)
          toast.success('Fatura atualizada')
        }
      } else {
        await createInvoice(input)
        toast.success('Fatura criada')
      }
      onDone()
    } catch (error) {
      const parsed = parseApiError(error)
      setErrors(parsed.fieldErrors)
      toast.error(parsed.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Nome" htmlFor="invoice-name" error={errors.name}>
        <Input
          id="invoice-name"
          placeholder="Ex.: Internet, Aluguel, Cartão"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus
        />
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Valor (R$)" htmlFor="invoice-value" error={errors.value}>
          <Input
            id="invoice-value"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            placeholder="0,00"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Vencimento" htmlFor="invoice-due" error={errors.dueDate}>
          <Input id="invoice-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
        </FormField>
      </div>

      <FormField
        label="Número de parcelas"
        htmlFor="invoice-installments"
        error={errors.numberInstallments}
        hint="Deixe 0 se não for parcelada"
      >
        <Input
          id="invoice-installments"
          type="number"
          min="0"
          step="1"
          value={installments}
          onChange={(e) => setInstallments(e.target.value)}
        />
      </FormField>

      <div className="flex flex-wrap gap-6 pt-1">
        <div className="flex items-center gap-2">
          <Checkbox id="invoice-fixed" checked={fixedInvoice} onCheckedChange={(v) => setFixedInvoice(v === true)} />
          <Label htmlFor="invoice-fixed" className="font-normal">
            Fatura fixa (todo mês)
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="invoice-paid" checked={isPaid} onCheckedChange={(v) => setIsPaid(v === true)} />
          <Label htmlFor="invoice-paid" className="font-normal">
            Já está paga
          </Label>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onDone} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <LoaderCircle className="animate-spin" />}
          {invoice ? 'Salvar' : 'Criar fatura'}
        </Button>
      </DialogFooter>
    </form>
  )
}
