import { z } from "zod"

export const createTaskSchema = z.object({
  title: z.string().min(1, "Título é obrigatório").max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(["backlog", "today", "doing", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  category: z
    .enum(["Trabalho", "Pessoal", "Saúde", "Estudo", "Outros"])
    .optional(),
  due_date: z.string().optional(),
  estimated_minutes: z.number().int().positive().optional(),
  tags: z.array(z.string()).optional(),
})

export type CreateTaskFormData = z.infer<typeof createTaskSchema>
