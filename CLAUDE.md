# CLAUDE.md — Daily Hub

Você é o assistente de desenvolvimento do **Daily Hub**, uma aplicação web pessoal de produtividade e rotina diária. Leia este documento inteiro antes de qualquer ação. Todas as decisões aqui são fixas — não sugira alternativas de stack, não renomeie tabelas, não invente campos.

---

## 1. O que é o projeto

O Daily Hub centraliza duas coisas em um único sistema pessoal:

1. **Gestão de tarefas** via Kanban (backlog → hoje → em andamento → concluído)
2. **Registro de rotina diária** — saúde física, sono, humor, alimentação e hábitos

Com o acúmulo de dados, o sistema gera **insights automáticos** sobre padrões e correlações (ex: "nos dias em que você foi à academia, seu humor foi 40% melhor").

**Usuário:** uma única pessoa. Não há multi-tenant, não há compartilhamento. Cada dado é estritamente privado.

---

## 2. Stack — nunca sugira alternativas

| Camada           | Tecnologia                        |
| ---------------- | --------------------------------- |
| Framework        | Next.js 16 com App Router         |
| Linguagem        | TypeScript (strict mode)          |
| Estilização      | Tailwind CSS + shadcn/ui          |
| Estado global    | Zustand                           |
| Cache / servidor | React Query (TanStack Query v5)   |
| Drag and drop    | @dnd-kit/core + @dnd-kit/sortable |
| Gráficos         | Recharts                          |
| Banco de dados   | PostgreSQL via Supabase           |
| Autenticação     | Supabase Auth (email/senha)       |
| Hospedagem       | Vercel                            |

**Regras absolutas de stack:**

- Nunca use `useState` para dados que vêm do servidor — use React Query
- Nunca use Context API para estado global — use Zustand
- Nunca use `fetch` diretamente nos componentes — use hooks customizados em `/lib/hooks`
- Nunca use `any` em TypeScript — sempre tipar corretamente
- Nunca use estados para controlar os nossos formulários, sempre utilize react-hook-form e zod

---

## 3. Estrutura de pastas

```
/app
  /dashboard          → tela principal do dia (rota protegida)
  /kanban             → board de tarefas
  /routine            → formulário de registro diário
  /history            → calendário heatmap e insights
  /habits             → gerenciamento de hábitos customizáveis
  /login              → página pública de autenticação
  /api
    /tasks            → GET, POST, PATCH, DELETE de tarefas
    /daily-logs       → GET, POST/PATCH do log diário (upsert por data)
    /health           → GET, POST, PATCH de registros de saúde
    /habits           → GET, POST, PATCH, DELETE de hábitos
    /habit-logs       → GET, POST do check diário de hábitos
    /insights         → GET de correlações e análises

/components
  /ui                 → componentes base (re-exports do shadcn/ui)
  /kanban             → KanbanBoard, KanbanColumn, KanbanCard
  /routine            → PhysicalHealthForm, SleepForm, MentalHealthForm, NutritionForm
  /habits             → HabitChecklist, HabitCard, HabitForm
  /charts             → HeatmapCalendar, TrendChart, InsightCard, FrequencyBar
  /layout             → Sidebar, Header, PageWrapper

/lib
  /supabase.ts        → createClient (browser) e createServerClient (server)
  /types.ts           → todas as interfaces TypeScript do domínio
  /hooks
    useTask.ts
    useDailyLog.ts
    useHabits.ts
    useHabitLogs.ts
    useInsights.ts
    useHealth.ts
  /utils
    dates.ts          → helpers de data (sempre usar date-fns)
    scores.ts         → cálculo de pontuação do dia

/middleware.ts         → proteção de rotas com Supabase Auth
```

---

## 4. Modelo de dados — nunca altere nomes de tabelas ou colunas

### 4.1 `tasks`

```sql
id                UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
title             TEXT NOT NULL
description       TEXT
status            TEXT NOT NULL CHECK (status IN ('backlog','today','doing','done'))
priority          TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high'))
category          TEXT CHECK (category IN ('Trabalho','Pessoal','Saúde','Estudo','Outros'))
due_date          DATE
estimated_minutes INTEGER
tags              TEXT[]
created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

### 4.2 `daily_logs`

```sql
id                UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
date              DATE NOT NULL
mood              SMALLINT CHECK (mood BETWEEN 1 AND 5)
anxiety           SMALLINT CHECK (anxiety BETWEEN 1 AND 5)
stress            SMALLINT CHECK (stress BETWEEN 1 AND 5)
energy_level      SMALLINT CHECK (energy_level BETWEEN 1 AND 5)
sleep_hours       NUMERIC(3,1)
sleep_quality     SMALLINT CHECK (sleep_quality BETWEEN 1 AND 5)
sleep_time        TIME
wake_time         TIME
water_glasses     SMALLINT
diet_quality      SMALLINT CHECK (diet_quality BETWEEN 1 AND 5)
meals_completed   TEXT[]
notes             TEXT
diet_notes        TEXT
mental_notes      TEXT
created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
UNIQUE(user_id, date)
```

### 4.3 `health_records`

```sql
id                UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
date              DATE NOT NULL
went_to_gym       BOOLEAN DEFAULT FALSE
workout_type      TEXT
weight_kg         NUMERIC(5,2)
pain_location     TEXT
pain_intensity    SMALLINT CHECK (pain_intensity BETWEEN 1 AND 5)
pain_notes        TEXT
body_notes        TEXT
created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

### 4.4 `habits`

```sql
id                UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
name              TEXT NOT NULL
icon              TEXT
type              TEXT NOT NULL CHECK (type IN ('boolean','number'))
unit              TEXT
goal              NUMERIC
category          TEXT
active            BOOLEAN NOT NULL DEFAULT TRUE
created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

### 4.5 `habit_logs`

```sql
id                UUID PRIMARY KEY DEFAULT gen_random_uuid()
habit_id          UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE
user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
date              DATE NOT NULL
value             NUMERIC
completed         BOOLEAN NOT NULL DEFAULT FALSE
created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
UNIQUE(habit_id, date)
```

### 4.6 Regras de segurança (RLS)

Todas as tabelas têm Row Level Security habilitado. A política padrão para todas é:

```sql
-- Leitura
USING (auth.uid() = user_id)
-- Escrita
WITH CHECK (auth.uid() = user_id)
```

Nunca faça queries sem o `user_id` no filtro. Nunca desabilite RLS.

---

## 5. Tipos TypeScript — use sempre estes, nunca redefina

```typescript
// /lib/types.ts

export type TaskStatus = "backlog" | "today" | "doing" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type TaskCategory =
  | "Trabalho"
  | "Pessoal"
  | "Saúde"
  | "Estudo"
  | "Outros";
export type HabitType = "boolean" | "number";
export type ScaleValue = 1 | 2 | 3 | 4 | 5;

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  category?: TaskCategory;
  due_date?: string; // ISO date string 'YYYY-MM-DD'
  estimated_minutes?: number;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface DailyLog {
  id: string;
  user_id: string;
  date: string; // 'YYYY-MM-DD'
  mood?: ScaleValue;
  anxiety?: ScaleValue;
  stress?: ScaleValue;
  energy_level?: ScaleValue;
  sleep_hours?: number;
  sleep_quality?: ScaleValue;
  sleep_time?: string; // 'HH:MM'
  wake_time?: string; // 'HH:MM'
  water_glasses?: number;
  diet_quality?: ScaleValue;
  meals_completed?: string[];
  notes?: string;
  diet_notes?: string;
  mental_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface HealthRecord {
  id: string;
  user_id: string;
  date: string;
  went_to_gym: boolean;
  workout_type?: string;
  weight_kg?: number;
  pain_location?: string;
  pain_intensity?: ScaleValue;
  pain_notes?: string;
  body_notes?: string;
  created_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  icon?: string;
  type: HabitType;
  unit?: string;
  goal?: number;
  category?: string;
  active: boolean;
  created_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  date: string;
  value?: number;
  completed: boolean;
  created_at: string;
}

// DTOs para criação (sem id, user_id, created_at)
export type CreateTask = Omit<
  Task,
  "id" | "user_id" | "created_at" | "updated_at"
>;
export type UpdateTask = Partial<CreateTask>;
export type UpsertDailyLog = Omit<
  DailyLog,
  "id" | "user_id" | "created_at" | "updated_at"
>;
export type CreateHabit = Omit<Habit, "id" | "user_id" | "created_at">;
export type UpsertHabitLog = Omit<HabitLog, "id" | "user_id" | "created_at">;
```

---

## 6. Convenções de código

### Nomenclatura

- **Componentes:** PascalCase — `KanbanCard.tsx`, `HabitChecklist.tsx`
- **Hooks:** camelCase com prefixo `use` — `useTask.ts`, `useDailyLog.ts`
- **Funções utilitárias:** camelCase — `formatDate`, `calculateDayScore`
- **Constantes:** UPPER_SNAKE_CASE — `MAX_BACKLOG_ITEMS`, `DEFAULT_WATER_GOAL`
- **Variáveis e props:** camelCase
- **Tabelas e colunas do banco:** snake_case (sempre)
- **Rotas de API:** kebab-case — `/api/daily-logs`, `/api/habit-logs`

### Padrão de componente

```typescript
// Sempre assim — props tipadas, export default, sem props opcionais sem default
interface KanbanCardProps {
  task: Task;
  onUpdate: (id: string, data: UpdateTask) => void;
  isDragging?: boolean;
}

export default function KanbanCard({
  task,
  onUpdate,
  isDragging = false,
}: KanbanCardProps) {
  // ...
}
```

### Padrão de hook com React Query

```typescript
// Sempre use queryKey consistente: [entidade, filtro]
export function useTasks(status?: TaskStatus) {
  return useQuery({
    queryKey: ["tasks", status ?? "all"],
    queryFn: () => fetchTasks(status),
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTask }) =>
      updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}
```

### Padrão de rota de API (Next.js App Router)

```typescript
// /app/api/tasks/route.ts
import { createServerClient } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
```

### Datas

- Sempre use `date-fns` para manipulação de datas — nunca `new Date()` direto na lógica
- Formato interno: `'yyyy-MM-dd'` (ISO) via `format(date, 'yyyy-MM-dd')`
- Formato de exibição: `'dd/MM/yyyy'` via `format(date, 'dd/MM/yyyy')`
- "Hoje" sempre via `format(new Date(), 'yyyy-MM-dd')` — nunca hardcode

---

## 7. Fluxo de implementação por módulo

### Módulo: Autenticação

1. Criar `/app/login/page.tsx` com formulário de email/senha
2. Usar `supabase.auth.signInWithPassword()` no submit
3. Criar `middleware.ts` na raiz que redireciona `/` → `/dashboard` se autenticado, e redireciona para `/login` se não autenticado em rotas protegidas
4. Criar `/lib/supabase.ts` com dois clientes: `createBrowserClient` (para Client Components) e `createServerClient` (para Server Components e API Routes)

### Módulo: Kanban

1. Buscar tarefas com `useTasks()` separadas por status
2. Renderizar 4 colunas (`backlog`, `today`, `doing`, `done`) com `KanbanColumn`
3. Implementar drag and drop com `DndContext` e `SortableContext` do @dnd-kit
4. No `onDragEnd`, chamar `useUpdateTask()` com o novo `status`
5. Lógica de "puxar para hoje": mover card do `backlog` para `today` atualiza só o `status`
6. Cards vencidos (`due_date < hoje`) recebem classe visual de alerta — nunca bloquear a ação

### Módulo: Rotina Diária

1. Ao abrir `/routine`, buscar o log do dia com `useDailyLog(today)` — retorna `null` se não existe ainda
2. Formulário dividido em 4 blocos com tabs ou accordion: Saúde Física, Sono, Mental, Alimentação
3. Cada bloco salva independentemente via `useUpsertDailyLog()` — não esperar o formulário inteiro
4. `health_records` é uma tabela separada de `daily_logs` — salvar com `useUpsertHealthRecord()`
5. Campos de escala 1-5: usar componente `ScaleInput` com botões visuais, nunca `<input type="range">`

### Módulo: Hábitos

1. Hábitos do usuário vivem em `habits` — buscar apenas `active = true` para o checklist diário
2. Check diário salva em `habit_logs` com upsert `(habit_id, date)` — `UNIQUE(habit_id, date)`
3. Para hábitos `type = 'boolean'`: toggle de `completed`
4. Para hábitos `type = 'number'`: input numérico + calcular `completed = (value >= goal)`
5. Hábitos arquivados (`active = false`) somem do checklist mas mantêm histórico em `habit_logs`

### Módulo: Dashboard

1. Compor dados de 3 fontes em paralelo: `useTasks({ status: 'today' })`, `useDailyLog(today)`, `useHabitLogs(today)`
2. Calcular `dayScore`: média ponderada dos campos preenchidos (ver `/lib/utils/scores.ts`)
3. Progresso de hábitos: `(completed_habits / total_active_habits) * 100`
4. Nunca bloquear a tela se alguma query falhar — exibir estado parcial com skeleton

### Módulo: Histórico e Insights

1. Buscar `daily_logs` dos últimos 90 dias para o heatmap
2. Calcular cor do heatmap por `dayScore` (0-100) em 5 intensidades
3. Gráficos de tendência: passar array de `{ date, value }` para o `TrendChart`
4. Insights: chamar `/api/insights` que executa queries SQL específicas no Supabase
5. Query de correlação principal:

```sql
-- Correlação academia x humor
SELECT
  AVG(dl.mood) FILTER (WHERE hr.went_to_gym = true) AS mood_with_gym,
  AVG(dl.mood) FILTER (WHERE hr.went_to_gym = false) AS mood_without_gym,
  COUNT(*) FILTER (WHERE hr.went_to_gym = true) AS gym_days
FROM daily_logs dl
JOIN health_records hr ON dl.date = hr.date AND dl.user_id = hr.user_id
WHERE dl.user_id = auth.uid()
  AND dl.date >= NOW() - INTERVAL '90 days'
```

---

## 8. O que nunca fazer

- **Nunca** criar tabelas, colunas ou tipos novos sem atualizar este CLAUDE.md
- **Nunca** usar `localStorage` ou `sessionStorage` — todos os dados persistem no Supabase
- **Nunca** fazer queries Supabase sem o filtro `eq('user_id', user.id)` — mesmo com RLS, seja explícito
- **Nunca** usar `console.log` em produção — use `console.error` apenas em catch de erros críticos
- **Nunca** hardcodar o `user_id` — sempre pegar de `supabase.auth.getUser()`
- **Nunca** usar `pages/` router — o projeto usa exclusivamente o `app/` router do Next.js 14
- **Nunca** instalar bibliotecas de UI além do shadcn/ui sem justificativa explícita

---

## 9. Comandos úteis

```bash
# Desenvolvimento
npm run dev

# Gerar tipos TypeScript a partir do schema do Supabase
npx supabase gen types typescript --project-id <PROJECT_ID> > lib/database.types.ts

# Rodar migrations locais
npx supabase db push

# Deploy (automático via push no GitHub, mas manual se necessário)
vercel --prod
```

---

## 10. Referência rápida de queryKeys do React Query

```
['tasks']                     → todas as tarefas
['tasks', 'backlog']          → tarefas por status
['daily-log', '2026-03-04']   → log de um dia específico
['health', '2026-03-04']      → registro de saúde de um dia
['habits']                    → todos os hábitos ativos
['habit-logs', '2026-03-04']  → logs de hábitos de um dia
['insights']                  → insights calculados (cache longo: 1h)
```

Invalidar sempre pelo prefixo mais amplo possível após mutações:

```typescript
queryClient.invalidateQueries({ queryKey: ["tasks"] }); // invalida tudo de tasks
queryClient.invalidateQueries({ queryKey: ["daily-log"] }); // invalida todos os logs
```
