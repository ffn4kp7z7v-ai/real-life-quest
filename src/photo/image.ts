import type { Box } from '../domain/extract';
import type { PendingPhoto } from '../data/photos';

/** Max. Kantenlaenge fuer Bearbeitung/Texterkennung */
const WORK_EDGE = 2000;
/** Max. Kantenlaenge des gespeicherten Fotos */
const SAVE_EDGE = 1600;

/** Laedt ein Foto (richtig gedreht) und verkleinert es auf eine handliche Groesse. */
export async function loadImage(file: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, WORK_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Erzeugt die geschwaerzte Fassung. Das Original verlaesst diese Funktion nicht. */
export async function renderRedacted(source: HTMLCanvasElement, boxes: Box[]): Promise<PendingPhoto> {
  const scale = Math.min(1, SAVE_EDGE / Math.max(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  for (const b of boxes) {
    ctx.fillRect(b.x0 * scale, b.y0 * scale, (b.x1 - b.x0) * scale, (b.y1 - b.y0) * scale);
  }
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Bild konnte nicht gespeichert werden'))), 'image/jpeg', 0.82),
  );
  return { blob, width: canvas.width, height: canvas.height };
}
