"use client"

import DashboardDayNote from "@/components/dashboard/DashboardDayNote"
import DashboardHabitGrid from "@/components/dashboard/DashboardHabitGrid"
import DashboardMetrics from "@/components/dashboard/DashboardMetrics"
import DashboardTaskList from "@/components/dashboard/DashboardTaskList"

export default function DashboardContent() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 pb-6 md:px-6 md:pb-8">
      <DashboardMetrics />

      <section className="grid gap-4 lg:grid-cols-5">
        <DashboardTaskList />
        <DashboardHabitGrid />
      </section>

      <DashboardDayNote />
    </main>
  )
}
