// Texterkennung direkt auf dem Geraet (Tesseract, deutsch).
// Die Dateien liegen in /ocr/ der App selbst – das Foto verlaesst das Handy nicht.
//
// Spaeter (Variante B) kommt eine zweite Erkennung per KI dazu. Sie bekommt nur
// das bereits geschwaerzte Bild und liefert ebenfalls eine Extraction.
import type { Worker } from 'tesseract.js';
import type { OcrLine } from '../domain/extract';

let workerPromise: Promise<Worker> | null = null;
let progressListener: ((p: number) => void) | null = null;

function assetUrl(path: string): string {
  return new URL(`${import.meta.env.BASE_URL}ocr/${path}`, window.location.href).href;
}

async function getWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker, OEM } = await import('tesseract.js');
      return createWorker('deu', OEM.LSTM_ONLY, {
        workerPath: assetUrl('worker.min.js'),
        corePath: assetUrl(''),
        langPath: assetUrl('').replace(/\/$/, ''),
        gzip: true,
        logger: (m) => {
          if (m.status === 'recognizing text') progressListener?.(0.3 + 0.7 * m.progress);
          else if (m.status.startsWith('loading')) progressListener?.(0.3 * m.progress);
        },
      });
    })();
    workerPromise.catch(() => {
      workerPromise = null;
    });
  }
  return workerPromise;
}

/** Erkennt Text inkl. Position jedes Wortes. onProgress: 0..1 */
export async function recognize(canvas: HTMLCanvasElement, onProgress?: (p: number) => void): Promise<OcrLine[]> {
  progressListener = onProgress ?? null;
  onProgress?.(0.02);
  const worker = await getWorker();
  const { data } = await worker.recognize(canvas, {}, { blocks: true, text: false });
  progressListener = null;
  const lines: OcrLine[] = [];
  for (const block of data.blocks ?? []) {
    for (const para of block.paragraphs) {
      for (const line of para.lines) {
        const words = line.words
          .filter((w) => w.text.trim() && w.confidence > 30)
          .map((w) => ({ text: w.text.trim(), bbox: w.bbox }));
        if (words.length) lines.push({ text: words.map((w) => w.text).join(' '), bbox: line.bbox, words });
      }
    }
  }
  return lines;
}
