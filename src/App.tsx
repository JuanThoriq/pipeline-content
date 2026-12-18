import { useEffect, useMemo, useState } from 'react';
import { seedProjects, seedReferences, seedStyleNotes } from './data/seed';
import type { Project, ReferenceItem, Stage, ViewMode } from './types';
import { Hero, TileWall } from './components/Overview';
import { Editor } from './components/Editor';
import { Plan } from './components/Plan';
import { References, StyleBible } from './components/Sections';

// Data disimpan di localStorage browser. Kunci diberi versi supaya
// perubahan skema di masa depan tidak bentrok dengan data lama.
const KEYS = {
  projects: 'pipeline-konten:projects:v1',
  references: 'pipeline-konten:references:v1',
  exportQueue: 'pipeline-konten:export-queue:v1',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => load(key, fallback));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Penyimpanan penuh/diblokir: aplikasi tetap jalan dari memori.
    }
  }, [key, value]);
  return [value, setValue] as const;
}

export default function App() {
  const [projects, setProjects] = useStored<Project[]>(KEYS.projects, seedProjects);
  const [references, setReferences] = useStored<ReferenceItem[]>(KEYS.references, seedReferences);
  const [exportQueue, setExportQueue] = useStored<string[]>(KEYS.exportQueue, []);
  const [view, setView] = useState<ViewMode>('overview');
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? '');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const selected = projects.find((p) => p.id === selectedId) ?? projects[0];
  const featured = projects.find((p) => p.id === 'gojo-vs-sukuna') ?? projects[0];

  const stats = useMemo(
    () => ({
      total: projects.length,
      selesai: projects.filter((p) => p.status === 'selesai').length,
      terblokir: projects.filter((p) => p.status === 'terblokir').length,
      antri: projects.filter((p) => p.status === 'antri').length,
      referensi: references.length,
    }),
    [projects, references],
  );

  function openInPreview(p: Project) {
    setSelectedId(p.id);
    setView('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateProject(next: Project) {
    setProjects((prev) => prev.map((p) => (p.id === next.id ? next : p)));
  }

  function changeStage(id: string, stage: Stage) {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, stage, status: stage === 'Selesai' ? 'selesai' : p.status === 'selesai' ? 'proses' : p.status }
          : p,
      ),
    );
  }

  function resetAll() {
    setProjects(seedProjects);
    setReferences(seedReferences);
    setExportQueue([]);
    setSelectedId(seedProjects[0].id);
  }

  const queuedProjects = exportQueue
    .map((id) => projects.find((p) => p.id === id))
    .filter((p): p is Project => Boolean(p));

  return (
    <div className="app">
      <header className="topbar">
        <div className="wordmark">
          PIPELINE<span>·</span>KONTEN
        </div>
        <span className="spacer" />
        <nav className="segmented" aria-label="Mode tampilan">
          {(
            [
              ['overview', 'Overview'],
              ['preview', 'Preview'],
              ['plan', 'Plan'],
            ] as [ViewMode, string][]
          ).map(([mode, label]) => (
            <button key={mode} className={view === mode ? 'active' : ''} onClick={() => setView(mode)}>
              {label}
            </button>
          ))}
        </nav>
        <button className="export-btn" onClick={() => setDrawerOpen(true)}>
          Antrean ekspor
          {exportQueue.length > 0 && <span className="badge">{exportQueue.length}</span>}
        </button>
      </header>

      {view === 'overview' && featured && (
        <>
          <Hero project={featured} onOpen={openInPreview} />
          <div className="stats">
            <div className="stat"><b>{stats.total}</b><span>proyek di pipeline</span></div>
            <div className="stat"><b>{stats.selesai}</b><span>selesai & terkirim</span></div>
            <div className="stat"><b>{stats.terblokir}</b><span>terblokir, menunggu jalur</span></div>
            <div className="stat"><b>{stats.antri}</b><span>antri produksi</span></div>
            <div className="stat"><b>{stats.referensi}</b><span>referensi gaya X</span></div>
          </div>

          <div className="section-head">
            <h2>Pustaka Konten</h2>
            <p>Klik tile untuk membuka split editor-nya</p>
          </div>
          <TileWall projects={projects} onOpen={openInPreview} />

          <References
            references={references}
            onToggleRead={(id) =>
              setReferences((prev) => prev.map((r) => (r.id === id ? { ...r, read: !r.read } : r)))
            }
          />
          <StyleBible notes={seedStyleNotes} />
        </>
      )}

      {view === 'preview' && selected && (
        <>
          <div className="section-head" style={{ marginTop: 18 }}>
            <h2>Split Editor</h2>
            <p>Log & storyboard di kiri, preview sinematik di kanan</p>
          </div>
          <Editor
            project={selected}
            projects={projects}
            onSelect={setSelectedId}
            onStageChange={changeStage}
            onQueueExport={(id) => setExportQueue((prev) => (prev.includes(id) ? prev : [...prev, id]))}
          />
        </>
      )}

      {view === 'plan' && (
        <>
          <div className="section-head" style={{ marginTop: 18 }}>
            <h2>Plan Produksi</h2>
            <p>Kanban per tahap — tambah, edit, dan hapus proyek dari sini</p>
          </div>
          <Plan
            projects={projects}
            onOpen={openInPreview}
            onAdd={(p) => setProjects((prev) => [...prev, p])}
            onUpdate={updateProject}
            onDelete={(id) => setProjects((prev) => prev.filter((p) => p.id !== id))}
            onReset={resetAll}
          />
        </>
      )}

      <footer>
        Pipeline Konten — versi repo dari web app Muse, buat dipelajari & di-deploy sendiri.
        Data tersimpan lokal di browser (localStorage), belum terhubung ke backend.
      </footer>

      {drawerOpen && (
        <>
          <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)} />
          <aside className="drawer" aria-label="Antrean ekspor">
            <h2>Antrean Ekspor</h2>
            <p className="muted">
              Proyek yang kamu tandai untuk diekspor/dikirim. Ini daftar penanda lokal —
              proses render & unggah tetap lewat pipeline generate-nya.
            </p>
            {queuedProjects.length === 0 && <p className="muted">Masih kosong. Buka Preview lalu klik “+ Antrean ekspor”.</p>}
            {queuedProjects.map((p) => (
              <div className="queue-item" key={p.id}>
                <div style={{ flex: 1 }}>
                  <b>{p.title}</b>
                  <small>{p.format} · {p.durationLabel}</small>
                </div>
                <button
                  className="btn ghost small"
                  onClick={() => setExportQueue((prev) => prev.filter((id) => id !== p.id))}
                >
                  Keluarkan
                </button>
              </div>
            ))}
            <div style={{ marginTop: 20 }}>
              <button className="btn ghost" onClick={() => setDrawerOpen(false)}>
                Tutup
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
