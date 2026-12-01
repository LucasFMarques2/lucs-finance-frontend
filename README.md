# LucksFinance — Web

Frontend do LucksFinance em React + TypeScript, com Zustand, Tailwind CSS v4 e shadcn/ui.

## Como rodar

Pré-requisitos: Node 20+ e o backend Spring rodando em `http://localhost:8080`.

```bash
npm install
npm run dev
```

Acesse http://localhost:5173.

O Vite repassa tudo que começa com `/api` para `http://localhost:8080`
(veja `vite.config.ts`). Por isso não é preciso configurar CORS no backend
durante o desenvolvimento.

## Estrutura (por features)

```
src/
├── app/                  # App, rotas, store combinado, carga de dados
│   └── store.ts          # junta os slices de todas as features
├── components/
│   ├── ui/               # componentes do shadcn/ui
│   ├── layout/           # AppLayout (barra lateral), Logo
│   └── shared/           # ConfirmDialog, FormField, EmptyState...
├── lib/                  # http (axios), erros, datas e dinheiro
└── features/
    ├── auth/             # login, cadastro, rotas protegidas
    ├── user/             # modal "Minha conta" (dados e senha)
    ├── invoices/         # faturas
    ├── payments/         # pagamentos (entradas)
    ├── month/            # mês selecionado, resumo e saldo acumulado
    ├── periods/          # períodos do mês + arrastar e soltar
    └── dashboard/        # tela "Visão geral"
```

Cada feature tem `types.ts`, `api.ts` (chamadas HTTP e conversão de datas),
`slice.ts` (estado + ações do Zustand) e as pastas `components/` e `pages/`.

## Regras importantes

- **Datas:** o backend usa `dd/MM/yyyy`. No front tudo é `yyyy-MM-dd`. A conversão acontece só nos `api.ts`.
- **Saldo que passa para o próximo mês:** `features/month/lib/monthBalance.ts`.
  Para cada mês anterior, soma o que entrou e subtrai as faturas do mês (pagas ou não).
  Se sobrou, o mês seguinte começa positivo. Se faltou, começa negativo.
- **Arrastar fatura para outro período:** muda o vencimento para o primeiro dia
  do período de destino (`PATCH /fatura/{id}`). Se a API recusar, o card volta ao lugar.
- **Sessão expirada:** qualquer 401/403 numa rota protegida faz logout e volta para o login.

## Adicionar mais componentes do shadcn

```bash
npx shadcn@latest add dropdown-menu
```

O `components.json` já está configurado. Os componentes novos herdam o tema de `src/index.css`.
