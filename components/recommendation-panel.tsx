"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Calendar } from "lucide-react";
import type { TaskWithPriority, MoodType } from "@/lib/types";
import { recommendTasks, recommendCourses } from "@/lib/priority";

interface RecommendationPanelProps {
  tasks: TaskWithPriority[];
}

export function RecommendationPanel({ tasks }: RecommendationPanelProps) {
  const [mood, setMood] = useState<MoodType>("balanced");
  const [energy, setEnergy] = useState(50);
  const [availableHours, setAvailableHours] = useState(4);
  const [showRecommendations, setShowRecommendations] = useState(false);

  const handleRecommend = () => {
    setShowRecommendations(true);
  };

  const availableMinutes = availableHours * 60;
  const recommendedTasks = recommendTasks(
    tasks,
    availableMinutes,
    energy,
    mood
  );
  const recommendedCourses = recommendCourses(tasks, availableMinutes, energy);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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
    <Card>
      <CardHeader>
        <CardTitle>Rekomendasi Hari Ini</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="mood">Mood</Label>
            <Select value={mood} onValueChange={(v) => setMood(v as MoodType)}>
              <SelectTrigger id="mood">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="focused">Focused</SelectItem>
                <SelectItem value="balanced">Balanced</SelectItem>
                <SelectItem value="stressed">Stressed</SelectItem>
                <SelectItem value="tired">Tired</SelectItem>
                <SelectItem value="motivated">Motivated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="energy">Energy: {energy}</Label>
            <Slider
              id="energy"
              min={0}
              max={100}
              step={5}
              value={[energy]}
              onValueChange={(v) => setEnergy(v[0])}
              className="mt-2"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="available-hours">
            Waktu Tersedia: {availableHours} jam
          </Label>
          <Slider
            id="available-hours"
            min={0.5}
            max={8}
            step={0.5}
            value={[availableHours]}
            onValueChange={(v) => setAvailableHours(v[0])}
            className="mt-2"
          />
        </div>

        <Button onClick={handleRecommend} className="w-full">
          Rekomendasikan
        </Button>

        {showRecommendations && (
          <Tabs defaultValue="tasks" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="tasks">By Tugas</TabsTrigger>
              <TabsTrigger value="courses">By Mata Kuliah</TabsTrigger>
            </TabsList>

            <TabsContent value="tasks" className="space-y-3 mt-4">
              {recommendedTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Tidak ada tugas yang cocok saat ini
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-muted-foreground bg-accent/50 px-3 py-2 rounded-md">
                    <span>
                      {recommendedTasks.length} tugas direkomendasikan
                    </span>
                    <span>
                      {recommendedTasks.reduce(
                        (sum, t) => sum + t.estimasiMenit,
                        0
                      )}
                      m total
                    </span>
                  </div>
                  <div className="space-y-0 border rounded-lg overflow-hidden">
                    {recommendedTasks.map((task, idx) => (
                      <div
                        key={task.id}
                        className="p-3 hover:bg-accent/30 transition-colors border-b last:border-b-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-muted-foreground">
                              {task.levelPrioritas} • {task.mataKuliah}
                            </span>
                          </div>

                          <div className="flex items-start gap-2 flex-wrap">
                            <span className="font-medium text-sm leading-relaxed">
                              {task.deskripsiTugas}
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${getTaskTypeColor(
                                task.jenisTugas
                              )}`}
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
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="courses" className="space-y-3 mt-4">
              {recommendedCourses.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Semua tugas selesai
                </p>
              ) : (
                recommendedCourses.map((course, idx) => {
                  const hours = Math.floor(course.totalWaktu / 60);
                  const mins = course.totalWaktu % 60;

                  let priorityEmoji = "🟢";
                  if (course.skorPrioritasMatkul >= 8) priorityEmoji = "🔴";
                  else if (course.skorPrioritasMatkul >= 5)
                    priorityEmoji = "🟠";
                  else if (course.skorPrioritasMatkul >= 3)
                    priorityEmoji = "🟡";

                  return (
                    <div key={course.mataKuliah}>
                      <div className="space-y-1">
                        <div className="font-semibold text-sm">
                          {priorityEmoji} {course.mataKuliah}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {course.totalTugas} tugas • {course.tugasUrgent}{" "}
                          urgent • {hours}h {mins}m •{" "}
                          {formatDate(course.deadlineTerdekat)}
                        </div>
                      </div>
                      {idx < recommendedCourses.length - 1 && (
                        <div className="h-px bg-border my-3" />
                      )}
                    </div>
                  );
                })
              )}
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
