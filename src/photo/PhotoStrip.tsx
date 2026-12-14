import { useEffect, useState } from 'react';

export interface PhotoItem {
  key: string;
  blob: Blob;
}

/** Erzeugt eine Bild-URL fuer einen Blob und raeumt sie wieder auf. */
function useObjectUrl(blob: Blob | undefined): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
}

function Thumb({ blob, onClick, label }: { blob: Blob; onClick: () => void; label: string }) {
  const url = useObjectUrl(blob);
  return (
    <button className="thumb" onClick={onClick} type="button" aria-label={label}>
      {url && <img src={url} alt="" />}
    </button>
  );
}

interface Props {
  photos: PhotoItem[];
  onDelete?: (key: string) => void;
}

/** Vorschaubilder + Grossansicht */
export function PhotoStrip({ photos, onDelete }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const current = open !== null ? photos[open] : undefined;
  const url = useObjectUrl(current?.blob);

  if (!photos.length) return null;
  return (
    <>
      <div className="thumbs">
        {photos.map((p, i) => (
          <Thumb key={p.key} blob={p.blob} onClick={() => setOpen(i)} label={`Foto ${i + 1} ansehen`} />
        ))}
      </div>
      {current && (
        <div className="viewer" onClick={() => setOpen(null)}>
          <div className="viewer-top" onClick={(e) => e.stopPropagation()}>
            <span>
              Foto {open! + 1} von {photos.length}
            </span>
            <div className="row">
              {onDelete && (
                <button
                  className="btn btn-small btn-danger"
                  onClick={() => {
                    onDelete(current.key);
                    setOpen(null);
                  }}
                >
                  🗑 Foto löschen
                </button>
              )}
              <button className="btn btn-small" onClick={() => setOpen(null)}>
                ✕
              </button>
            </div>
          </div>
          <div className="viewer-img" onClick={(e) => e.stopPropagation()}>
            {url && <img src={url} alt={`Foto ${open! + 1}`} />}
          </div>
        </div>
      )}
    </>
  );
}

/** Zwei Knoepfe: Kamera und Fotomediathek. Liefert die gewaehlte Datei. */
export function PhotoPicker({ onPick, compact }: { onPick: (f: File) => void; compact?: boolean }) {
  return (
    <div className="picker">
      <label className="btn btn-small">
        📷 {compact ? 'Foto' : 'Foto aufnehmen'}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) onPick(f);
          }}
        />
      </label>
      <label className="btn btn-small">
        🖼 Aus Fotos
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) onPick(f);
          }}
        />
      </label>
    </div>
  );
}
