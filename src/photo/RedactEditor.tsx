import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { extractDraft, suggestRedactions, withoutRedacted, type Box, type Extraction, type OcrLine } from '../domain/extract';
import type { PendingPhoto } from '../data/photos';
import { loadImage, renderRedacted } from './image';
import { recognize } from './ocr';

export interface RedactResult {
  photo: PendingPhoto;
  /** undefined, wenn ohne Texterkennung weitergemacht wurde */
  extraction?: Extraction;
}

interface Props {
  file: File;
  /** Texterkennung nutzen, um das Formular vorzubefuellen */
  wantText: boolean;
  onDone: (r: RedactResult) => void;
  onCancel: () => void;
}

type OcrState =
  | { status: 'running'; progress: number }
  | { status: 'done'; lines: OcrLine[] }
  | { status: 'error' }
  | { status: 'off' };

type Mode = 'draw' | 'move';

const ZOOMS = [1, 1.5, 2, 3];

export function RedactEditor({ file, wantText, onDone, onCancel }: Props) {
  const [image, setImage] = useState<HTMLCanvasElement | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [autoCount, setAutoCount] = useState(0);
  const [drag, setDrag] = useState<Box | null>(null);
  const [mode, setMode] = useState<Mode>('draw');
  const [zoomIdx, setZoomIdx] = useState(0);
  const [ocr, setOcr] = useState<OcrState>({ status: wantText ? 'running' : 'off', progress: 0 } as OcrState);
  const [waiting, setWaiting] = useState(false);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const boxesRef = useRef<Box[]>([]);
  boxesRef.current = boxes;

  // Foto laden, dann (im Hintergrund) Text erkennen
  useEffect(() => {
    let alive = true;
    loadImage(file)
      .then((img) => {
        if (!alive) return;
        setImage(img);
        if (!wantText) return;
        recognize(img, (p) => alive && setOcr({ status: 'running', progress: p }))
          .then((lines) => {
            if (!alive) return;
            const suggested = suggestRedactions(lines);
            if (suggested.length) {
              setBoxes((b) => [...b, ...suggested]);
              setAutoCount(suggested.length);
            }
            setOcr({ status: 'done', lines });
          })
          .catch((e) => {
            console.error(e);
            if (alive) setOcr({ status: 'error' });
          });
      })
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, [file, wantText]);

  // Zeichnen
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !image) return;
    c.width = image.width;
    c.height = image.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    ctx.fillStyle = '#000';
    for (const b of boxes) ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    if (drag) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(drag.x0, drag.y0, drag.x1 - drag.x0, drag.y1 - drag.y0);
      ctx.strokeStyle = '#f4a52a';
      ctx.lineWidth = Math.max(2, image.width / 300);
      ctx.strokeRect(drag.x0, drag.y0, drag.x1 - drag.x0, drag.y1 - drag.y0);
    }
  }, [image, boxes, drag]);

  const toImage = (e: RPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const c = e.currentTarget;
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  };

  const onDown = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (mode !== 'draw') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = toImage(e);
  };
  const onMove = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!start.current) return;
    const p = toImage(e);
    setDrag({
      x0: Math.min(start.current.x, p.x),
      y0: Math.min(start.current.y, p.y),
      x1: Math.max(start.current.x, p.x),
      y1: Math.max(start.current.y, p.y),
    });
  };
  const onUp = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!start.current) return;
    const p = toImage(e);
    const s = start.current;
    start.current = null;
    setDrag(null);
    const box = { x0: Math.min(s.x, p.x), y0: Math.min(s.y, p.y), x1: Math.max(s.x, p.x), y1: Math.max(s.y, p.y) };
    const min = (image?.width ?? 1000) / 80;
    if (box.x1 - box.x0 < min && box.y1 - box.y0 < min) {
      // Antippen ohne Ziehen: Balken an dieser Stelle entfernen
      const hit = [...boxesRef.current].reverse().findIndex((b) => p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1);
      if (hit >= 0) setBoxes((bs) => bs.filter((_, i) => i !== bs.length - 1 - hit));
      return;
    }
    // Duenne Striche zu mindestens lesbar hohen Balken aufweiten
    const minH = (image?.height ?? 1000) / 60;
    if (box.y1 - box.y0 < minH) {
      const cy = (box.y0 + box.y1) / 2;
      box.y0 = cy - minH / 2;
      box.y1 = cy + minH / 2;
    }
    setBoxes((bs) => [...bs, box]);
  };

  const finish = useCallback(
    async (useText: boolean) => {
      if (!image) return;
      setBusy(true);
      const photo = await renderRedacted(image, boxesRef.current);
      let extraction: Extraction | undefined;
      if (useText && ocr.status === 'done') {
        // Nur Text, der NICHT geschwaerzt ist, wird ausgewertet
        extraction = extractDraft(withoutRedacted(ocr.lines, boxesRef.current), Date.now());
      }
      onDone({ photo, extraction });
    },
    [image, ocr, onDone],
  );

  // Wartet der Nutzer auf die Texterkennung, sobald fertig weitermachen
  useEffect(() => {
    if (waiting && (ocr.status === 'done' || ocr.status === 'error')) {
      setWaiting(false);
      finish(ocr.status === 'done');
    }
  }, [waiting, ocr, finish]);

  const next = () => {
    if (ocr.status === 'running') setWaiting(true);
    else finish(ocr.status === 'done');
  };

  const zoom = ZOOMS[zoomIdx];

  return (
    <div className="redact" role="dialog" aria-label="Foto schwärzen">
      <div className="redact-top">
        <button className="btn btn-small btn-ghost light" onClick={onCancel}>
          Abbrechen
        </button>
        <strong>Sensible Daten schwärzen</strong>
        <button className="btn btn-small btn-primary" onClick={next} disabled={!image || busy || waiting}>
          Weiter
        </button>
      </div>

      <div className={`redact-stage mode-${mode}`}>
        {loadError ? (
          <p className="redact-msg">Das Bild konnte nicht geöffnet werden.</p>
        ) : !image ? (
          <p className="redact-msg">Foto wird geladen…</p>
        ) : (
          <canvas
            ref={canvasRef}
            style={{ width: `${zoom * 100}%` }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={() => {
              start.current = null;
              setDrag(null);
            }}
          />
        )}
      </div>

      <div className="redact-bottom">
        <p className="redact-hint">
          {mode === 'draw'
            ? 'Mit dem Finger Balken über IBAN, Kundennummer, Adresse … ziehen. Antippen entfernt einen Balken.'
            : 'Bild verschieben. Zum Schwärzen wieder ✏️ wählen.'}
        </p>
        {autoCount > 0 && (
          <p className="redact-auto">
            🛡 {autoCount} {autoCount === 1 ? 'Stelle' : 'Stellen'} (z. B. IBAN) automatisch geschwärzt – bitte prüfen.
          </p>
        )}
        <div className="redact-tools">
          <div className="seg">
            <button className={mode === 'draw' ? 'on' : ''} onClick={() => setMode('draw')}>
              ✏️ Schwärzen
            </button>
            <button className={mode === 'move' ? 'on' : ''} onClick={() => setMode('move')}>
              ✋ Bewegen
            </button>
          </div>
          <button className="tool" onClick={() => setZoomIdx((z) => Math.max(0, z - 1))} disabled={zoomIdx === 0} aria-label="Verkleinern">
            −
          </button>
          <button
            className="tool"
            onClick={() => {
              setZoomIdx((z) => Math.min(ZOOMS.length - 1, z + 1));
              setMode('move');
            }}
            disabled={zoomIdx === ZOOMS.length - 1}
            aria-label="Vergrößern"
          >
            ＋
          </button>
          <button className="tool" onClick={() => setBoxes((b) => b.slice(0, -1))} disabled={!boxes.length} aria-label="Rückgängig">
            ↶
          </button>
        </div>
        <OcrStatus ocr={ocr} waiting={waiting} onSkip={() => {
          setWaiting(false);
          finish(false);
        }} />
      </div>
    </div>
  );
}

function OcrStatus({ ocr, waiting, onSkip }: { ocr: OcrState; waiting: boolean; onSkip: () => void }) {
  if (ocr.status === 'off') return null;
  if (ocr.status === 'error')
    return <p className="redact-status">Text konnte nicht gelesen werden – du kannst ihn danach eintippen.</p>;
  if (ocr.status === 'done') return <p className="redact-status ok">✓ Text gelesen – wird nach dem Schwärzen ins Formular übernommen.</p>;
  return (
    <div className="redact-status">
      <div className="ocr-bar">
        <div style={{ width: `${Math.round(ocr.progress * 100)}%` }} />
      </div>
      <span>
        {waiting ? 'Gleich fertig – Text wird noch gelesen…' : 'Text wird auf dem Handy gelesen…'} {Math.round(ocr.progress * 100)} %
      </span>
      {waiting && (
        <button className="btn btn-small btn-ghost light" onClick={onSkip}>
          Ohne Texterkennung weiter
        </button>
      )}
    </div>
  );
}
