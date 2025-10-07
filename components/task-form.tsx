"use client";

import type React from "react";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type Task,
  MATA_KULIAH_OPTIONS,
  TASK_TIME_ESTIMATES,
} from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

interface TaskFormProps {
  onAddTask: (task: Omit<Task, "id">) => void;
}

export function TaskForm({ onAddTask }: TaskFormProps) {
  const { toast } = useToast();
  const [mataKuliah, setMataKuliah] = useState(MATA_KULIAH_OPTIONS[0]);
  const [jenisTugas, setJenisTugas] = useState(
    Object.keys(TASK_TIME_ESTIMATES)[0]
  );
  const [deskripsi, setDeskripsi] = useState("");
  const [deadline, setDeadline] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split("T")[0];
  });
  const [estimasi, setEstimasi] = useState(
    TASK_TIME_ESTIMATES[Object.keys(TASK_TIME_ESTIMATES)[0]]
  );

  const handleJenisTugasChange = (value: string) => {
    setJenisTugas(value);
    setEstimasi(TASK_TIME_ESTIMATES[value] || 30);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!deskripsi.trim()) {
      toast({
        title: "Error",
        description: "Isi deskripsi tugas",
        variant: "destructive",
      });
      return;
    }

    onAddTask({
      mataKuliah,
      deskripsiTugas: deskripsi,
      jenisTugas,
      deadline,
      estimasiMenit: estimasi,
      status: "Belum",
    });

    setDeskripsi("");
    toast({
      title: "Berhasil",
      description: "Tugas ditambahkan",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tambah Tugas Baru</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mata-kuliah">Mata Kuliah</Label>
            <Select value={mataKuliah} onValueChange={setMataKuliah}>
              <SelectTrigger id="mata-kuliah" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MATA_KULIAH_OPTIONS.map((mk) => (
                  <SelectItem key={mk} value={mk}>
                    {mk}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="jenis-tugas">Jenis Tugas</Label>
            <Select value={jenisTugas} onValueChange={handleJenisTugasChange}>
              <SelectTrigger id="jenis-tugas" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(TASK_TIME_ESTIMATES).map((jenis) => (
                  <SelectItem key={jenis} value={jenis}>
                    {jenis}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deskripsi">Deskripsi</Label>
            <Input
              id="deskripsi"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Week 3 - Single Linked List"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input
                id="deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimasi">Estimasi (menit)</Label>
              <Input
                id="estimasi"
                type="number"
                min={5}
                max={300}
                step={5}
                value={estimasi}
                onChange={(e) => setEstimasi(Number(e.target.value))}
              />
            </div>
          </div>

          <Button type="submit" className="w-full">
            Tambah Tugas
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
