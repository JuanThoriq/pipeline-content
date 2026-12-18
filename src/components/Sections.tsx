import type { ReferenceItem, StyleNote } from '../types';

/** Daftar 28 referensi gaya X, dengan toggle sudah/belum dibaca. */
export function References({
  references,
  onToggleRead,
}: {
  references: ReferenceItem[];
  onToggleRead: (id: string) => void;
}) {
  const readCount = references.filter((r) => r.read).length;
  return (
    <>
      <div className="section-head">
        <h2>Referensi Gaya</h2>
        <p>
          {readCount}/{references.length} sudah dibaca · pola bersamanya masuk style bible
        </p>
      </div>
      <div className="ref-grid">
        {references.map((r, i) => (
          <div className="ref" key={r.id}>
            <div>
              <a href={r.url} target="_blank" rel="noreferrer">
                {i + 1}. @{r.author}
              </a>
              <small>{r.batch} · X</small>
            </div>
            <span className="spacer" />
            <button className={`read-toggle${r.read ? ' on' : ''}`} onClick={() => onToggleRead(r.id)}>
              {r.read ? 'Sudah dibaca' : 'Belum terbaca'}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

/** Ringkasan style bible: resep visual yang dipakai semua batch. */
export function StyleBible({ notes }: { notes: StyleNote[] }) {
  return (
    <>
      <div className="section-head">
        <h2>Style Bible</h2>
        <p>Resep visual tetap biar semua batch terasa satu seri</p>
      </div>
      <div className="notes-grid">
        {notes.map((n) => (
          <article className="note" key={n.id}>
            <h3>{n.title}</h3>
            <p>{n.body}</p>
          </article>
        ))}
      </div>
    </>
  );
}
