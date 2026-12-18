import type { CSSProperties } from 'react';
import type { Project } from '../types';
import { usePauseOffscreen, useTilt } from '../hooks/useTilt';

export const statusLabel: Record<Project['status'], string> = {
  selesai: 'Selesai',
  proses: 'Proses',
  antri: 'Antri',
  terblokir: 'Terblokir',
};

/** Hero showcase sinematik: tipografi raksasa, chip kaca, tilt 3D mengikuti mouse. */
export function Hero({ project, onOpen }: { project: Project; onOpen: (p: Project) => void }) {
  const tiltRef = useTilt<HTMLDivElement>(3.5);
  const sectionRef = usePauseOffscreen<HTMLElement>();

  return (
    <section
      ref={sectionRef}
      className="hero"
      style={{ '--hero-color': project.color, '--hero-accent': project.accent } as CSSProperties}
    >
      <div className="hero-bg" />
      <div className="hero-orb" />
      <div className="hero-tilt" ref={tiltRef}>
        <p className="hero-kicker">Showcase · {project.series}</p>
        <h1 className="hero-title">{project.displayTitle}</h1>
        <p className="hero-sub">{project.summary}</p>
        <div className="chip-row">
          <span className="chip solid">{statusLabel[project.status]}</span>
          <span className="chip">{project.durationLabel}</span>
          <span className="chip">{project.format}</span>
          <button className="chip" onClick={() => onOpen(project)}>
            Buka di Preview →
          </button>
        </div>
      </div>
    </section>
  );
}

/** Dinding tile pustaka: tiap konten satu warna field + judul display besar. */
export function TileWall({
  projects,
  onOpen,
}: {
  projects: Project[];
  onOpen: (p: Project) => void;
}) {
  return (
    <div className="tile-wall">
      {projects.map((p) => (
        <button
          key={p.id}
          className="tile"
          style={{ '--tile-color': p.color, '--tile-accent': p.accent } as CSSProperties}
          onClick={() => onOpen(p)}
        >
          <span className="tile-display">{p.displayTitle}</span>
          <span className="tile-body">
            <h3>{p.title}</h3>
            <p>{p.series} · {p.durationLabel}</p>
            <span className="tile-meta">
              <span className={`status status-${p.status}`}>{statusLabel[p.status]}</span>
              <span className="chip">{p.stage}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
