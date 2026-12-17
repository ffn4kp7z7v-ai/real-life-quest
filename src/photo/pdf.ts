// PDF auf dem Geraet lesen: Text direkt, bei gescannten PDFs Seite als Bild fuer die Texterkennung.
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

async function open(file: Blob) {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
}

/** Textzeilen aller Seiten (nach Hoehe gruppiert) */
export async function pdfLines(file: Blob, maxPages = 6): Promise<string[]> {
  const doc = await open(file);
  const out: string[] = [];
  for (let p = 1; p <= Math.min(doc.numPages, maxPages); p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const rows = new Map<number, { x: number; s: string }[]>();
    for (const it of content.items) {
      if (!('str' in it) || !it.str.trim()) continue;
      const y = Math.round(it.transform[5] / 3);
      rows.set(y, [...(rows.get(y) ?? []), { x: it.transform[4], s: it.str }]);
    }
    for (const y of [...rows.keys()].sort((a, b) => b - a)) {
      out.push(rows.get(y)!.sort((a, b) => a.x - b.x).map((r) => r.s).join(' '));
    }
  }
  return out;
}

/** Seite als Bild (fuer gescannte PDFs) */
export async function pdfPageCanvas(file: Blob, pageNo = 1): Promise<HTMLCanvasElement> {
  const doc = await open(file);
  const page = await doc.getPage(pageNo);
  const vp = page.getViewport({ scale: 2 });
  const canvas = document.createElement('canvas');
  canvas.width = vp.width;
  canvas.height = vp.height;
  await page.render({ canvasContext: canvas.getContext('2d')!, viewport: vp }).promise;
  return canvas;
}

/** Text aus einer beliebigen Datei: PDF, Bild (Texterkennung), ICS/EML/TXT */
export async function fileText(file: File, onProgress?: (p: number) => void): Promise<{ lines: string[]; raw: string }> {
  const name = file.name.toLowerCase();
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) {
    let lines = await pdfLines(file);
    if (lines.join('').length < 40) {
      const { recognize } = await import('./ocr');
      lines = (await recognize(await pdfPageCanvas(file), onProgress)).map((l) => l.text);
    }
    return { lines, raw: lines.join('\n') };
  }
  if (file.type.startsWith('image/')) {
    const [{ loadImage }, { recognize }] = await Promise.all([import('./image'), import('./ocr')]);
    const lines = (await recognize(await loadImage(file), onProgress)).map((l) => l.text);
    return { lines, raw: lines.join('\n') };
  }
  const raw = await file.text();
  return { lines: raw.split(/\r?\n/), raw };
}
