"use client"

import { useState, useEffect } from "react"
import { TaskForm } from "@/components/task-form"
import { TaskList } from "@/components/task-list"
import { QuickStats } from "@/components/quick-stats"
import { RecommendationPanel } from "@/components/recommendation-panel"
import { QuickActions } from "@/components/quick-actions"
import { DataManagement } from "@/components/data-management"
import type { Task } from "@/lib/types"
import { smartPriorityScore, scoreToLevel } from "@/lib/priority"

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Load tasks from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("smart-tasks")
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setTasks(parsed)
      } catch (e) {
        console.error("Failed to load tasks:", e)
      }
    } else {
      // Initialize with sample task
      const sampleTask: Task = {
        id: Date.now().toString(),
        mataKuliah: "Struktur Data",
        deskripsiTugas: "Praktikum Week 2 - Tugas Pendahuluan",
        jenisTugas: "Praktikum - Pendahuluan",
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimasiMenit: 60,
        status: "Belum",
      }
      setTasks([sampleTask])
    }
    setIsLoaded(true)
  }, [])

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("smart-tasks", JSON.stringify(tasks))
    }
  }, [tasks, isLoaded])

  // Calculate priority scores for all tasks
  const tasksWithPriority = tasks.map((task) => ({
    ...task,
    skorPrioritas: smartPriorityScore(task),
    levelPrioritas: scoreToLevel(smartPriorityScore(task)),
  }))

  const addTask = (task: Omit<Task, "id">) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
    }
    setTasks([...tasks, newTask])
  }

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, ...updates } : task)))
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  const markAllDone = () => {
    setTasks(tasks.map((task) => ({ ...task, status: "Selesai" })))
  }

  const deleteCompleted = () => {
    setTasks(tasks.filter((task) => task.status !== "Selesai"))
  }

  const resetStatus = () => {
    setTasks(tasks.map((task) => ({ ...task, status: "Belum" })))
  }

  const deleteAll = () => {
    setTasks([])
  }

  const replaceTasks = (newTasks: Task[]) => {
    setTasks(newTasks)
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <h1 className="text-4xl font-bold mb-8 text-balance">Smart Task Manager</h1>

        <QuickStats tasks={tasksWithPriority} />

        <div className="h-px bg-border my-8" />

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <TaskForm onAddTask={addTask} />
          <RecommendationPanel tasks={tasksWithPriority} />
        </div>

        <div className="h-px bg-border my-8" />

        <TaskList tasks={tasksWithPriority} onUpdateTask={updateTask} onDeleteTask={deleteTask} />

        <div className="h-px bg-border my-8" />

        <QuickActions
          onMarkAllDone={markAllDone}
          onDeleteCompleted={deleteCompleted}
          onResetStatus={resetStatus}
          onDeleteAll={deleteAll}
        />

        <div className="h-px bg-border my-8" />

        <DataManagement tasks={tasks} onReplaceTasks={replaceTasks} />
      </div>
    </div>
  )
}
