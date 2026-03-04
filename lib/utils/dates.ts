import { format } from "date-fns";

export function getTodayISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatDateDisplay(date: Date | string) {
  return format(new Date(date), "dd/MM/yyyy");
}
