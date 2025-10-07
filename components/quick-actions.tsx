"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface QuickActionsProps {
  onMarkAllDone: () => void
  onDeleteCompleted: () => void
  onResetStatus: () => void
  onDeleteAll: () => void
}

export function QuickActions({ onMarkAllDone, onDeleteCompleted, onResetStatus, onDeleteAll }: QuickActionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button variant="outline" onClick={onMarkAllDone}>
            Tandai Semua Selesai
          </Button>
          <Button variant="outline" onClick={onDeleteCompleted}>
            Hapus yang Selesai
          </Button>
          <Button variant="outline" onClick={onResetStatus}>
            Reset Status
          </Button>
          <Button variant="destructive" onClick={onDeleteAll}>
            Hapus Semua
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
