import { useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { STAGES } from '../types';
import type { Project, ProjectStatus, Stage } from '../types';
import { statusLabel } from './Overview';

interface Props {
  projects: Project[];
  onOpen: (p: Project) => void;
  onAdd: (p: Project) => void;
  onUpdate: (p: Project) => void;
  onDelete: (id: string) => void;
  onReset: () => void;
}

const PALETTE = ['#123a6d', '#3a2418', '#12351f', '#2b1a3d', '#101d33', '#0f2e33', '#3d1a2b', '#33300f'];

/** Tampilan Plan: kanban per tahap + form tambah/edit. Semua CRUD ada di sini. */
export function Plan({ projects, onOpen, onAdd, onUpdate, onDelete, onReset }: Props) {
  const [editing, setEditing] = useState<Project | null>(null);
  const [title, setTitle] = useState('');
  const [series, setSeries] = useState('');
  const [stage, setStage] = useState<Stage>('Ide');
  const [status, setStatus] = useState<ProjectStatus>('antri');
  const [summary, setSummary] = useState('');

  function startEdit(p: Project) {
    setEditing(p);
    setTitle(p.title);
    setSeries(p.series);
    setStage(p.stage);
    setStatus(p.status);
    setSummary(p.summary);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) {
      onUpdate({ ...editing, title: title.trim(), series: series.trim() || editing.series, stage, status, summary: summary.trim() });
    } else {
      const color = PALETTE[projects.length % PALETTE.length];
      onAdd({
        id: `proyek-${Date.now()}`,
        title: title.trim(),
        displayTitle: title.trim().toUpperCase(),
        series: series.trim() || 'Original',
        status,
        stage,
        format: '16:9 · HD',
        durationLabel: '30–45 detik',
        color,
        accent: '#ffb454',
        summary: summary.trim() || 'Belum ada ringkasan.',
        notes: '',
        clips: [],
      });
    }
    setEditing(null);
    setTitle('');
    setSeries('');
    setSummary('');
    setStage('Ide');
    setStatus('antri');
  }

  return (
    <>
      <div className="kanban">
        {STAGES.map((s) => {
          const items = projects.filter((p) => p.stage === s);
          return (
            <div className="column" key={s}>
              <h3>
                {s} <span>{items.length}</span>
              </h3>
              {items.map((p) => (
                <article className="card" key={p.id} style={{ '--tile-color': p.color } as CSSProperties}>
                  <h4>{p.title}</h4>
                  <p>
                    {p.series} · {p.durationLabel} · {statusLabel[p.status]}
                  </p>
                  <div className="card-actions">
                    <button onClick={() => onOpen(p)}>Preview</button>
                    <button onClick={() => startEdit(p)}>Edit</button>
                    <button
                      onClick={() => {
                        if (confirm(`Hapus proyek "${p.title}"?`)) onDelete(p.id);
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </article>
              ))}
              {items.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>Kosong.</p>}
            </div>
          );
        })}
      </div>

      <form className="form-card" onSubmit={submit}>
        <h3 style={{ marginTop: 0 }}>{editing ? `Edit: ${editing.title}` : 'Tambah proyek baru'}</h3>
        <div className="form-grid">
          <label className="field">
            Judul
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="mis. Sukuna vs Mahoraga" required />
          </label>
          <label className="field">
            Seri
            <input value={series} onChange={(e) => setSeries(e.target.value)} placeholder="mis. Jujutsu Kaisen" />
          </label>
          <label className="field">
            Tahap
            <select value={stage} onChange={(e) => setStage(e.target.value as Stage)}>
              {STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
              {(Object.keys(statusLabel) as ProjectStatus[]).map((s) => (
                <option key={s} value={s}>
                  {statusLabel[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="field" style={{ gridColumn: '1 / -1' }}>
            Ringkasan
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Satu-dua kalimat tentang kontennya…" />
          </label>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          <button className="btn" type="submit">
            {editing ? 'Simpan perubahan' : 'Tambah proyek'}
          </button>
          {editing && (
            <button className="btn ghost" type="button" onClick={() => setEditing(null)}>
              Batal edit
            </button>
          )}
          <span style={{ flex: 1 }} />
          <button
            className="btn danger"
            type="button"
            onClick={() => {
              if (confirm('Reset semua data ke seed awal pipeline? Perubahan lokal akan hilang.')) onReset();
            }}
          >
            Reset data ke awal
          </button>
        </div>
      </form>
    </>
  );
}
