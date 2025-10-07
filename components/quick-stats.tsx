import { Card } from "@/components/ui/card";
import type { TaskWithPriority } from "@/lib/types";
import { Progress } from "@/components/ui/progress";

interface QuickStatsProps {
  tasks: TaskWithPriority[];
}

export function QuickStats({ tasks }: QuickStatsProps) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "Selesai").length;
  const inProgress = tasks.filter((t) => t.status === "Proses").length;
  const notStarted = tasks.filter((t) => t.status === "Belum").length;
  const urgent = tasks.filter(
    (t) =>
      t.status !== "Selesai" &&
      (t.levelPrioritas.includes("URGENT") || t.levelPrioritas.includes("HIGH"))
  ).length;
  const totalTime = tasks
    .filter((t) => t.status !== "Selesai")
    .reduce((sum, t) => sum + t.estimasiMenit, 0);

  const hours = Math.floor(totalTime / 60);
  const mins = totalTime % 60;
  const progressPct = total > 0 ? Math.round((done / total) * 100) : 0;

  // Determine progress color based on percentage
  const getProgressColor = () => {
    if (progressPct >= 75) return "bg-green-500";
    if (progressPct >= 50) return "bg-blue-500";
    if (progressPct >= 25) return "bg-yellow-500";
    return "bg-orange-500";
  };

  const getProgressBgColor = () => {
    if (progressPct >= 75) return "bg-green-500/10";
    if (progressPct >= 50) return "bg-blue-500/10";
    if (progressPct >= 25) return "bg-yellow-500/10";
    return "bg-orange-500/10";
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card className="p-4 border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-500/5 to-transparent">
          <div className="text-xs font-medium text-muted-foreground mb-1">
            Total Tugas
          </div>
          <div className="text-3xl font-bold tracking-tight">{total}</div>
          <div className="text-xs text-muted-foreground mt-2 flex items-center justify-between">
            <span>{done} selesai</span>
            {notStarted > 0 && (
              <span className="text-orange-600 dark:text-orange-400">
                • {notStarted} belum
              </span>
            )}
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-l-red-500 bg-gradient-to-br from-red-500/5 to-transparent">
          <div className="text-xs font-medium text-muted-foreground mb-1">
            Prioritas Tinggi
          </div>
          <div className="text-3xl font-bold tracking-tight">{urgent}</div>
          <div className="text-xs text-muted-foreground mt-2">
            {urgent === 0 ? "Santai dulu! 🎉" : "Perlu perhatian segera"}
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-500/5 to-transparent">
          <div className="text-xs font-medium text-muted-foreground mb-1">
            Sisa Waktu
          </div>
          <div className="text-3xl font-bold tracking-tight">
            {hours}h {mins}m
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {inProgress > 0
              ? `${inProgress} sedang dikerjakan`
              : "Total estimasi"}
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-l-green-500 bg-gradient-to-br from-green-500/5 to-transparent">
          <div className="text-xs font-medium text-muted-foreground mb-1">
            Progress
          </div>
          <div className="text-3xl font-bold tracking-tight">
            {progressPct}%
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {progressPct === 100
              ? "Semua selesai! 🎊"
              : progressPct >= 75
              ? "Hampir selesai! 💪"
              : progressPct >= 50
              ? "Setengah jalan!"
              : progressPct >= 25
              ? "Terus semangat!"
              : "Ayo mulai!"}
          </div>
        </Card>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">
            Progress Keseluruhan
          </span>
          <span className="font-semibold">
            {done} dari {total} tugas
          </span>
        </div>
        <div
          className={`relative h-3 rounded-full overflow-hidden ${getProgressBgColor()}`}
        >
          <div
            className={`h-full ${getProgressColor()} transition-all duration-500 ease-out rounded-full`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
