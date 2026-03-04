import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function MetricCardSkeleton() {
  return (
    <Card className="app-surface grid-glow rounded-2xl py-4">
      <CardHeader className="gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-20" />
        <Skeleton className="h-3.5 w-32" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-1.5 w-full rounded-full" />
      </CardContent>
    </Card>
  )
}
