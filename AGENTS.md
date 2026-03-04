# AGENTS.md - Daily Hub
Guia operacional para agentes de codigo neste repositorio.
Base principal: `CLAUDE.md`.

## 1) Projeto e stack (obrigatorio)
- Produto: Daily Hub (rotina diaria + produtividade pessoal)
- Framework: Next.js 16 com App Router (`app/`)
- Linguagem: TypeScript com `strict: true`
- UI: Tailwind CSS v4 + shadcn/ui
- Estado global: Zustand
- Estado de servidor/cache: React Query (TanStack Query v5)
- Banco: PostgreSQL via Supabase
- Auth: Supabase Auth (email/senha)
- DnD: `@dnd-kit/core` + `@dnd-kit/sortable`
- Graficos: Recharts
- Deploy alvo: Vercel
- Nao proponha troca de stack sem pedido explicito

## 2) Regras Cursor/Copilot encontradas
Checagem feita no repo:
- `.cursorrules`: inexistente
- `.cursor/rules/`: inexistente
- `.github/copilot-instructions.md`: inexistente
Hoje, as fontes de regra sao `CLAUDE.md` + este `AGENTS.md`.

## 3) Comandos de build/lint/test
Use a raiz: `/home/kazama/Documents/me/my-routine-app`.
Gerenciador preferido: `bun` (existe `bun.lock`).

```bash
# install
bun install
# dev
bun run dev
# build
bun run build
# start (build ja gerado)
bun run start
# lint
bun run lint
# type-check (nao ha script dedicado)
bunx tsc --noEmit
```

## 4) Testes e single test
Estado atual detectado:
- Nao ha script `test` no `package.json`
- Nao ha arquivos `*.test.*`/`*.spec.*`
- Nao ha runner de testes instalado
Conclusao: ainda nao existe comando real de teste no projeto.
Quando testes forem adicionados, manter suporte explicito a teste unico.

```bash
# Vitest (single file / single case)
bunx vitest run path/to/file.test.ts
bunx vitest run path/to/file.test.ts -t "nome do caso"
# Jest (single file / single case)
bunx jest path/to/file.test.ts
bunx jest path/to/file.test.ts -t "nome do caso"
# Playwright (single spec / grep)
bunx playwright test tests/example.spec.ts
bunx playwright test -g "nome do teste"
```

## 5) Estrutura esperada
- `app/`: paginas e rotas API (`app/api/**/route.ts`)
- `components/`: UI e componentes de dominio
- `lib/`: hooks, utils, tipos e cliente Supabase
- Nao usar `pages/` router
- Preferir alias `@/*` (configurado em `tsconfig.json`)

## 6) Estilo de codigo

### 6.1 Imports
Ordem padrao:
1. `react`/`next`
2. libs externas
3. imports internos com `@/`
4. imports relativos
Regras:
- Remover imports nao usados
- Evitar caminhos relativos longos quando `@/` resolver
- Nao criar dependencia ciclica

### 6.2 Formatacao
- Siga o estilo local do arquivo alterado
- Nao reformate arquivo inteiro sem necessidade
- Quebre linhas longas de JSX
- Prefira funcoes pequenas e coesas
- Comentarios apenas quando agregarem contexto nao obvio
- O repo mistura uso de `;` e sem `;`; mantenha consistencia local

### 6.3 Tipos
- Proibido introduzir `any`
- Use `type`/`interface` nomeados para dominio
- Prefira unioes literais para estados finitos
- Tipar payloads de mutacao e retorno de hooks
- Reaproveitar tipos centrais de `lib/types.ts` quando existirem

### 6.4 Nomenclatura
- Componentes: `PascalCase`
- Hooks: `useXxx` em camelCase
- Funcoes/variaveis: camelCase
- Constantes: `UPPER_SNAKE_CASE`
- Rotas API: kebab-case
- Tabelas/colunas SQL: snake_case

## 7) Regras de arquitetura (CLAUDE.md)
- Nao use `useState` para dados de servidor; use React Query
- Nao use Context API para estado global novo; use Zustand
- Nao use `fetch` direto em componentes; use hooks em `lib/hooks`
- Nao alterar nomes de tabelas/colunas definidos no documento base
- Nao criar schema novo sem atualizar documentacao do projeto

## 8) API, auth e erros
Para cada rota API:
- Obter usuario com `supabase.auth.getUser()` no inicio
- Retornar `401` para nao autenticado
- Retornar `500` para erro interno com mensagem segura
- Sempre filtrar query por `user_id`
- Nunca hardcodar `user_id`
Seguranca e logs:
- Nunca desabilitar RLS
- Nunca consultar dados sem `eq('user_id', user.id)`
- Evitar `console.log` em producao
- Usar `console.error` apenas para falhas relevantes

## 9) UI e componentes
- Reutilize `components/ui/*` antes de criar componente base novo
- Use `cn` (`lib/utils.ts`) para combinar classes
- Use `"use client"` somente quando necessario
- Manter acessibilidade minima (label, foco, aria)

## 10) Fluxo recomendado de trabalho do agente
1. Entender contexto em `CLAUDE.md`
2. Fazer mudanca minima e focada
3. Rodar: lint + type-check + build
4. Reportar riscos pendentes de forma objetiva
Checklist final:
- `bun run lint`
- `bunx tsc --noEmit`
- `bun run build`
- Nenhum `any` novo
- Regras de `user_id` e auth respeitadas

## 11) Fonte de verdade
Em caso de conflito, seguir esta ordem:
1. `CLAUDE.md`
2. `AGENTS.md`
3. Convencoes locais do modulo editado
