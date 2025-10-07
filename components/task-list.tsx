"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TaskWithPriority } from "@/lib/types";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, Clock, Calendar } from "lucide-react";

interface TaskListProps {
  tasks: TaskWithPriority[];
  onUpdateTask: (id: string, updates: Partial<TaskWithPriority>) => void;
  onDeleteTask: (id: string) => void;
}

export function TaskList({ tasks, onUpdateTask, onDeleteTask }: TaskListProps) {
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterLevel, setFilterLevel] = useState("Semua");
  const [filterCourse, setFilterCourse] = useState("Semua");

  const uniqueCourses = Array.from(
    new Set(tasks.map((t) => t.mataKuliah))
  ).sort();

  let filteredTasks = [...tasks];
  if (filterStatus !== "Semua") {
    filteredTasks = filteredTasks.filter((t) => t.status === filterStatus);
  }
  if (filterLevel !== "Semua") {
    filteredTasks = filteredTasks.filter(
      (t) => t.levelPrioritas === filterLevel
    );
  }
  if (filterCourse !== "Semua") {
    filteredTasks = filteredTasks.filter((t) => t.mataKuliah === filterCourse);
  }

  filteredTasks.sort((a, b) => {
    if (b.skorPrioritas !== a.skorPrioritas)
      return b.skorPrioritas - a.skorPrioritas;
    if (a.deadline && b.deadline) {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    return 0;
  });

  const tasksByCourse = new Map<string, TaskWithPriority[]>();
  filteredTasks.forEach((task) => {
    const existing = tasksByCourse.get(task.mataKuliah) || [];
    tasksByCourse.set(task.mataKuliah, [...existing, task]);
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleCheckboxChange = (task: TaskWithPriority, checked: boolean) => {
    onUpdateTask(task.id, { status: checked ? "Selesai" : "Belum" });
  };

  const getTaskTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      Tugas: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
      Quiz: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
      Ujian: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
      Praktikum:
        "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
      Presentasi:
        "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
    };
    return (
      colors[type] ||
      "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
    );
  };

  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-2xl font-bold">Daftar Tugas</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Semua">Semua Status</SelectItem>
            <SelectItem value="Belum">Belum</SelectItem>
            <SelectItem value="Proses">Proses</SelectItem>
            <SelectItem value="Selesai">Selesai</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterLevel} onValueChange={setFilterLevel}>
          <SelectTrigger>
            <SelectValue placeholder="Prioritas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Semua">Semua Prioritas</SelectItem>
            <SelectItem value="🔴 URGENT">🔴 URGENT</SelectItem>
            <SelectItem value="🟠 HIGH">🟠 HIGH</SelectItem>
            <SelectItem value="🟡 MEDIUM">🟡 MEDIUM</SelectItem>
            <SelectItem value="🟢 LOW">🟢 LOW</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterCourse} onValueChange={setFilterCourse}>
          <SelectTrigger>
            <SelectValue placeholder="Mata Kuliah" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Semua">Semua Mata Kuliah</SelectItem>
            {uniqueCourses.map((course) => (
              <SelectItem key={course} value={course}>
                {course}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {tasksByCourse.size === 0 ? (
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">
              Tidak ada tugas ditemukan
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {Array.from(tasksByCourse.entries()).map(([course, courseTasks]) => (
            <Collapsible key={course} defaultOpen>
              <Card className="overflow-hidden !py-2 !gap-1">
                <CollapsibleTrigger className="w-full hover:bg-accent/50 transition-colors">
                  <CardHeader className="py-1 px-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold">
                        {course}
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                          ({courseTasks.length})
                        </span>
                      </CardTitle>
                      <ChevronDown className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-180" />
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="p-0">
                    <div className="divide-y">
                      {courseTasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-start gap-3 p-4 hover:bg-accent/30 transition-colors group"
                        >
                          <div className="pt-0.5">
                            <Checkbox
                              checked={task.status === "Selesai"}
                              onCheckedChange={(checked) =>
                                handleCheckboxChange(task, checked as boolean)
                              }
                              className="mt-0.5"
                            />
                          </div>

                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex items-start gap-2 flex-wrap">
                              <span
                                className={`font-medium text-sm leading-relaxed ${
                                  task.status === "Selesai"
                                    ? "line-through opacity-60"
                                    : ""
                                }`}
                              >
                                {task.deskripsiTugas}
                              </span>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${getTaskTypeColor(
                                  task.jenisTugas
                                )} ${
                                  task.status === "Selesai" ? "opacity-50" : ""
                                }`}
                              >
                                {task.jenisTugas}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{task.estimasiMenit}m</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{formatDate(task.deadline)}</span>
                              </div>
                              <span className="text-xs">
                                {task.levelPrioritas}
                              </span>
                            </div>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDeleteTask(task.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 flex-shrink-0"
                          >
                            <span className="text-lg leading-none">×</span>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))}
        </div>
      )}
    </div>
  );
}
