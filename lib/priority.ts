import type { Task, TaskWithPriority } from "./types"

export function smartPriorityScore(task: Task): number {
  let score = 0

  // Deadline scoring
  if (task.deadline) {
    try {
      const deadlineDate = new Date(task.deadline)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      deadlineDate.setHours(0, 0, 0, 0)

      const days = Math.floor((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

      if (days < 0) {
        score += 5
      } else if (days <= 1) {
        score += 4
      } else if (days <= 3) {
        score += 3
      } else if (days <= 7) {
        score += 2
      } else if (days <= 14) {
        score += 1
      }
    } catch (e) {
      // Invalid date, skip deadline scoring
    }
  }

  // Task type scoring
  const taskType = task.jenisTugas || ""
  if (taskType.includes("Praktikum") || taskType.includes("Quiz") || taskType.includes("Test")) {
    score += 2
  } else if (taskType.includes("Tugas") || taskType.includes("Assignment") || taskType.includes("Project")) {
    score += 1.5
  } else if (taskType.includes("Forum") || taskType.includes("Presensi")) {
    score += 0.5
  }

  // Time estimate scoring
  if (task.estimasiMenit >= 90) {
    score += 0.5
  }

  return Math.round(score * 10) / 10
}

export function scoreToLevel(score: number): string {
  if (score >= 4) return "🔴 URGENT"
  if (score >= 2.5) return "🟠 HIGH"
  if (score >= 1) return "🟡 MEDIUM"
  return "🟢 LOW"
}

export function recommendTasks(
  tasks: TaskWithPriority[],
  availableMinutes = 240,
  energyLevel = 50,
  mood = "balanced",
): TaskWithPriority[] {
  let filteredTasks = tasks.filter((task) => task.status !== "Selesai")

  // Filter by energy level
  if (energyLevel < 30) {
    filteredTasks = filteredTasks.filter((task) => task.estimasiMenit <= 30)
  } else if (energyLevel > 70 && (mood === "focused" || mood === "motivated")) {
    filteredTasks = filteredTasks.filter((task) => task.estimasiMenit >= 45)
  }

  // Sort based on mood
  if (mood === "stressed") {
    filteredTasks.sort((a, b) => {
      if (b.skorPrioritas !== a.skorPrioritas) return b.skorPrioritas - a.skorPrioritas
      if (a.estimasiMenit !== b.estimasiMenit) return a.estimasiMenit - b.estimasiMenit
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })
  } else {
    filteredTasks.sort((a, b) => {
      if (b.skorPrioritas !== a.skorPrioritas) return b.skorPrioritas - a.skorPrioritas
      if (a.deadline && b.deadline) {
        const diff = new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
        if (diff !== 0) return diff
      }
      return a.estimasiMenit - b.estimasiMenit
    })
  }

  // Select tasks that fit in available time
  const selected: TaskWithPriority[] = []
  let minutesLeft = availableMinutes

  for (const task of filteredTasks) {
    if (task.estimasiMenit <= minutesLeft) {
      selected.push(task)
      minutesLeft -= task.estimasiMenit
      if (minutesLeft < 15) break
    }
  }

  return selected
}

export interface CourseRecommendation {
  mataKuliah: string
  totalTugas: number
  tugasUrgent: number
  totalWaktu: number
  deadlineTerdekat: string | null
  skorPrioritasMatkul: number
}

export function recommendCourses(
  tasks: TaskWithPriority[],
  availableMinutes = 240,
  energyLevel = 50,
): CourseRecommendation[] {
  const filteredTasks = tasks.filter((task) => task.status !== "Selesai")

  if (filteredTasks.length === 0) return []

  const courseMap = new Map<string, TaskWithPriority[]>()

  filteredTasks.forEach((task) => {
    const existing = courseMap.get(task.mataKuliah) || []
    courseMap.set(task.mataKuliah, [...existing, task])
  })

  const courseStats: CourseRecommendation[] = []

  courseMap.forEach((courseTasks, mataKuliah) => {
    const avgPriority = courseTasks.reduce((sum, t) => sum + t.skorPrioritas, 0) / courseTasks.length
    const totalTasks = courseTasks.length
    const totalWaktu = courseTasks.reduce((sum, t) => sum + t.estimasiMenit, 0)
    const urgentCount = courseTasks.filter(
      (t) => t.levelPrioritas.includes("URGENT") || t.levelPrioritas.includes("HIGH"),
    ).length

    const deadlines = courseTasks
      .map((t) => t.deadline)
      .filter((d) => d)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())

    const deadlineTerdekat = deadlines.length > 0 ? deadlines[0] : null

    let courseScore = avgPriority * 2 + urgentCount * 0.5

    if (energyLevel < 30 && totalWaktu > availableMinutes) {
      courseScore *= 0.7
    }

    courseStats.push({
      mataKuliah,
      totalTugas: totalTasks,
      tugasUrgent: urgentCount,
      totalWaktu,
      deadlineTerdekat,
      skorPrioritasMatkul: Math.round(courseScore * 10) / 10,
    })
  })

  return courseStats.sort((a, b) => b.skorPrioritasMatkul - a.skorPrioritasMatkul)
}
