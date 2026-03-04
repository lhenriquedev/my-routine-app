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
  due_date?: string;
  estimated_minutes?: number;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface DailyLog {
  id: string;
  user_id: string;
  date: string;
  mood?: ScaleValue;
  anxiety?: ScaleValue;
  stress?: ScaleValue;
  energy_level?: ScaleValue;
  sleep_hours?: number;
  sleep_quality?: ScaleValue;
  sleep_time?: string;
  wake_time?: string;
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
