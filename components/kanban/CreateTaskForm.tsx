"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"

import TagsInput from "@/components/kanban/TagsInput"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useCreateTask } from "@/lib/hooks/useTask"
import type { TaskStatus } from "@/lib/types"
import { createTaskSchema, type CreateTaskFormData } from "@/lib/validations/task"

interface CreateTaskFormProps {
  defaultStatus?: TaskStatus
  onSuccess: () => void
}

export default function CreateTaskForm({
  defaultStatus = "backlog",
  onSuccess,
}: CreateTaskFormProps) {
  const createTask = useCreateTask()
  const {
    register, handleSubmit, control, reset,
    formState: { errors },
  } = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: defaultStatus,
      priority: "medium",
      tags: [],
    },
  })

  function onSubmit(data: CreateTaskFormData) {
    createTask.mutate(
      {
        ...data,
        description: data.description || undefined,
        due_date: data.due_date || undefined,
        estimated_minutes: data.estimated_minutes ?? undefined,
        tags: data.tags?.length ? data.tags : undefined,
      },
      {
        onSuccess: () => {
          toast.success("Tarefa criada com sucesso")
          reset()
          onSuccess()
        },
        onError: (err) => toast.error(err.message || "Erro ao criar tarefa"),
      },
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 overflow-y-auto px-4 pb-4">
      <div className="space-y-1.5">
        <Label htmlFor="title">Título *</Label>
        <Input id="title" placeholder="Ex: Estudar TypeScript" {...register("title")} aria-invalid={!!errors.title} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Descrição</Label>
        <Textarea id="description" placeholder="Detalhes da tarefa..." rows={3} {...register("description")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Controller name="status" control={control} render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="backlog">Backlog</SelectItem>
                <SelectItem value="today">Hoje</SelectItem>
                <SelectItem value="doing">Em andamento</SelectItem>
                <SelectItem value="done">Concluído</SelectItem>
              </SelectContent>
            </Select>
          )} />
        </div>
        <div className="space-y-1.5">
          <Label>Prioridade</Label>
          <Controller name="priority" control={control} render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Baixa</SelectItem>
                <SelectItem value="medium">Média</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
              </SelectContent>
            </Select>
          )} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Categoria</Label>
        <Controller name="category" control={control} render={({ field }) => (
          <Select value={field.value ?? null} onValueChange={(val) => field.onChange(val)}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Selecione uma categoria" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Trabalho">Trabalho</SelectItem>
              <SelectItem value="Pessoal">Pessoal</SelectItem>
              <SelectItem value="Saúde">Saúde</SelectItem>
              <SelectItem value="Estudo">Estudo</SelectItem>
              <SelectItem value="Outros">Outros</SelectItem>
            </SelectContent>
          </Select>
        )} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="due_date">Data limite</Label>
          <Input id="due_date" type="date" {...register("due_date")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="estimated_minutes">Tempo est. (min)</Label>
          <Input
            id="estimated_minutes" type="number" min={1} placeholder="30"
            {...register("estimated_minutes", { setValueAs: (v: string) => (v === "" ? undefined : Number(v)) })}
          />
          {errors.estimated_minutes && <p className="text-sm text-destructive">{errors.estimated_minutes.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Tags</Label>
        <Controller name="tags" control={control} render={({ field }) => (
          <TagsInput value={field.value ?? []} onChange={field.onChange} />
        )} />
      </div>

      <Button type="submit" className="mt-2 w-full" disabled={createTask.isPending}>
        {createTask.isPending && <Loader2 className="size-4 animate-spin" />}
        Criar Tarefa
      </Button>
    </form>
  )
}
