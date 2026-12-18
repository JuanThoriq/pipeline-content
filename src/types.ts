// Tipe data inti Pipeline Konten.
// Semua data disimpan lokal (localStorage), jadi tipe ini adalah "skema" kita.

/** Tahap produksi, urut dari awal sampai selesai. */
export const STAGES = ['Ide', 'Storyboard', 'Generate', 'QC', 'Selesai'] as const;
export type Stage = (typeof STAGES)[number];

/** Status ringkas sebuah proyek untuk chip di kartu. */
export type ProjectStatus = 'selesai' | 'proses' | 'antri' | 'terblokir';

export interface Clip {
  id: string;
  beat: string;
  durationSec: number;
  status: 'selesai' | 'pending' | 'terblokir';
  subtitle?: string;
}

export interface Project {
  id: string;
  title: string;
  /** Judul display raksasa di belakang subjek, mis. "GOJO / VS SUKUNA". */
  displayTitle: string;
  series: string;
  status: ProjectStatus;
  stage: Stage;
  format: string; // mis. "16:9 · 1280×720"
  durationLabel: string; // mis. "42 detik"
  /** Satu warna field dominan untuk kartu/hero proyek ini. */
  color: string;
  accent: string;
  summary: string;
  notes: string;
  subtitleLine?: string; // contoh baris subtitle untuk preview
  clips: Clip[];
}

export interface ReferenceItem {
  id: string;
  author: string;
  url: string;
  read: boolean;
  batch: string;
}

export interface StyleNote {
  id: string;
  title: string;
  body: string;
}

export type ViewMode = 'overview' | 'preview' | 'plan';
