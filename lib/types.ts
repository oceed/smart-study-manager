export interface Task {
  id: string
  mataKuliah: string
  deskripsiTugas: string
  jenisTugas: string
  deadline: string
  estimasiMenit: number
  status: "Belum" | "Proses" | "Selesai"
}

export interface TaskWithPriority extends Task {
  skorPrioritas: number
  levelPrioritas: string
}

export const MATA_KULIAH_OPTIONS = [
  "Struktur Data",
  "APPL (Analisis Perancangan Perangkat Lunak)",
  "AKA (Analisis Kompleksitas Algoritma)",
  "Teori Bahasa & Automata",
  "Etika dalam AI",
  "Pancasila",
  "Lainnya",
]

export const TASK_TIME_ESTIMATES: Record<string, number> = {
  "Praktikum - TP Modul": 60,
  "Praktikum - Jurnal Modul": 100,
  "Memahami Materi (Mudah)": 60,
  "Memahami Materi (Sedang)": 120,
  "Memahami Materi (Berat)": 180,
  "Video Pembelajaran (per video)": 10,
  "Tutorial Video (per video)": 10,
  "Forum Diskusi": 20,
  "Quiz/Test": 30,
  "Tugas/Assignment": 60,
  Presensi: 5,
  "Reading/Link": 20,
  "Project/Research": 60,
  "Review Materi": 45,
  Lainnya: 30,
}

export type MoodType = "focused" | "balanced" | "stressed" | "tired" | "motivated"
