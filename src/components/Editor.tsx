import { Fragment, useState } from 'react';
import type { CSSProperties } from 'react';
import { STAGES } from '../types';
import type { Project, Stage } from '../types';
import { statusLabel } from './Overview';
import { usePauseOffscreen } from '../hooks/useTilt';

interface Props {
  project: Project;
  projects: Project[];
  onSelect: (id: string) => void;
  onStageChange: (id: string, stage: Stage) => void;
  onQueueExport: (id: string) => void;
}

/**
 * Split editor ala referensi sundyme/viktoroddy:
 * kiri = log produksi + storyboard, kanan = preview sinematik besar
 * dengan toggle lapisan, pill tahap, dan minimap progres.
 */
export function Editor({ project, projects, onSelect, onStageChange, onQueueExport }: Props) {
  const [subtitle, setSubtitle] = useState(true);
  const [bgm, setBgm] = useState(true);
  const [grade, setGrade] = useState(true);
  const stageIndex = STAGES.indexOf(project.stage);
  const stageRef = usePauseOffscreen<HTMLDivElement>();

  return (
    <div className="editor">
      <aside className="editor-left">
        <label className="field">
          Proyek aktif
          <select value={project.id} onChange={(e) => onSelect(e.target.value)}>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>

        <div className="log-card">
          <b>{project.title}</b>
          <p>{project.summary}</p>
        </div>
        <div className="log-card">
          <b>Catatan produksi</b>
          <p>{project.notes}</p>
        </div>

        <div className="log-card">
          <b>Storyboard ({project.clips.length} klip)</b>
          {project.clips.length === 0 && <p>Belum ada storyboard. Tambahkan lewat data proyek di tampilan Plan.</p>}
          {project.clips.map((clip, i) => (
            <div className="clip-row" key={clip.id}>
              <span className="clip-num">{i + 1}</span>
              <p>
                {clip.beat}
                <br />
                <small>
                  {clip.durationSec} detik · {clip.status}
                  {clip.subtitle ? ` · Sub: “${clip.subtitle}”` : ''}
                </small>
              </p>
              <span className={`dot dot-${clip.status}`} />
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn small" onClick={() => onQueueExport(project.id)}>
            + Antrean ekspor
          </button>
        </div>
      </aside>

      <section className="editor-right">
        <div ref={stageRef} className={`preview-stage${grade ? ' graded' : ''}`}>
          <div
            className="preview-bg"
            style={
              {
                background: `radial-gradient(65% 75% at 80% 18%, ${project.accent}66, transparent 70%), linear-gradient(150deg, ${project.color}, #0b0e14 85%)`,
              } as CSSProperties
            }
          />
          <div className="preview-title">{project.displayTitle}</div>
          <div className="hotspot" style={{ right: '12%', top: '34%' }}>
            <i /> Subjek
          </div>
          <div className="hotspot" style={{ left: '8%', top: '58%' }}>
            <i /> Beat kunci
          </div>
          <div className="chip-row" style={{ position: 'absolute', top: 22, right: 22, marginTop: 0, zIndex: 3 }}>
            <span className={`status status-${project.status}`}>{statusLabel[project.status]}</span>
            <span className="chip">{project.format}</span>
          </div>
          {subtitle && project.subtitleLine && <div className="subtitle-bar">{project.subtitleLine}</div>}
          {bgm && (
            <div className="bgm-eq" aria-label="BGM aktif">
              <i /><i /><i /><i /><i />
            </div>
          )}
        </div>

        <div className="preview-controls">
          <div className="toggle-row">
            <label className="toggle">
              <input type="checkbox" checked={subtitle} onChange={(e) => setSubtitle(e.target.checked)} />
              Subtitle
            </label>
            <label className="toggle">
              <input type="checkbox" checked={bgm} onChange={(e) => setBgm(e.target.checked)} />
              BGM
            </label>
            <label className="toggle">
              <input type="checkbox" checked={grade} onChange={(e) => setGrade(e.target.checked)} />
              Color grade
            </label>
          </div>

          <div className="stage-pills" role="tablist" aria-label="Tahap pipeline">
            {STAGES.map((stage, i) => (
              <button
                key={stage}
                className={i === stageIndex ? 'active' : i < stageIndex ? 'done' : ''}
                onClick={() => onStageChange(project.id, stage)}
              >
                {stage}
              </button>
            ))}
          </div>

          <div className="minimap" aria-hidden="true">
            {STAGES.map((stage, i) => (
              <Fragment key={stage}>
                {i > 0 && <span className={`link${i <= stageIndex ? ' on' : ''}`} />}
                <span className={`node${i <= stageIndex ? ' on' : ''}`} />
              </Fragment>
            ))}
          </div>
          <p className="minimap-label">
            Posisi pipeline: {project.stage} ({stageIndex + 1}/{STAGES.length})
          </p>
        </div>
      </section>
    </div>
  );
}
