"use client"

import type React from "react"

import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Task } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import * as XLSX from "xlsx"

interface DataManagementProps {
  tasks: Task[]
  onReplaceTasks: (tasks: Task[]) => void
}

export function DataManagement({ tasks, onReplaceTasks }: DataManagementProps) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const downloadCSV = () => {
    const headers = ["Mata Kuliah", "Deskripsi Tugas", "Jenis Tugas", "Deadline", "Estimasi (menit)", "Status"]
    const rows = tasks.map((t) => [
      t.mataKuliah,
      t.deskripsiTugas,
      t.jenisTugas,
      t.deadline,
      t.estimasiMenit.toString(),
      t.status,
    ])

    const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "tasks.csv"
    link.click()
  }

  const downloadExcel = () => {
    const data = tasks.map((t) => ({
      "Mata Kuliah": t.mataKuliah,
      "Deskripsi Tugas": t.deskripsiTugas,
      "Jenis Tugas": t.jenisTugas,
      Deadline: t.deadline,
      "Estimasi (menit)": t.estimasiMenit,
      Status: t.status,
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Tasks")
    XLSX.writeFile(wb, "tasks.xlsx")
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const data = event.target?.result
        let parsedTasks: any[] = []

        if (file.name.endsWith(".csv")) {
          const text = data as string
          const lines = text.split("\n").filter((line) => line.trim())
          const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim())

          parsedTasks = lines.slice(1).map((line) => {
            const values = line.split(",").map((v) => v.replace(/"/g, "").trim())
            const obj: any = {}
            headers.forEach((header, idx) => {
              obj[header] = values[idx]
            })
            return obj
          })
        } else {
          const workbook = XLSX.read(data, { type: "binary" })
          const sheetName = workbook.SheetNames[0]
          const sheet = workbook.Sheets[sheetName]
          parsedTasks = XLSX.utils.sheet_to_json(sheet)
        }

        const newTasks: Task[] = parsedTasks.map((t, idx) => ({
          id: Date.now().toString() + idx,
          mataKuliah: t["Mata Kuliah"] || "",
          deskripsiTugas: t["Deskripsi Tugas"] || "",
          jenisTugas: t["Jenis Tugas"] || "",
          deadline: t["Deadline"] || "",
          estimasiMenit: Number(t["Estimasi (menit)"]) || 30,
          status: (t["Status"] as any) || "Belum",
        }))

        onReplaceTasks(newTasks)
        toast({
          title: "Berhasil",
          description: "Data berhasil dimuat",
        })
      } catch (error) {
        toast({
          title: "Error",
          description: "Gagal memuat file",
          variant: "destructive",
        })
      }
    }

    if (file.name.endsWith(".csv")) {
      reader.readAsText(file)
    } else {
      reader.readAsBinaryString(file)
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Data Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Download Data</h3>
            <div className="flex gap-3">
              <Button variant="outline" onClick={downloadCSV} className="flex-1 bg-transparent">
                CSV
              </Button>
              <Button variant="outline" onClick={downloadExcel} className="flex-1 bg-transparent">
                Excel
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium">Upload Data</h3>
            <div className="flex gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="flex-1">
                Upload CSV/Excel
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Upload akan mengganti semua data yang ada</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
