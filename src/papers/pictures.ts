import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { canvasBlob } from '../pages/tools/desk/ui';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

// Each page of the finished PDF as a sharp picture, for a WhatsApp chat or a phone gallery.
export async function pdfPictures(pdf: Blob): Promise<Blob[]> {
  const doc = await pdfjsLib.getDocument({ data: await pdf.arrayBuffer() }).promise;
  const out: Blob[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const viewport = page.getViewport({ scale: 1588 / page.getViewport({ scale: 1 }).width });
    const c = document.createElement('canvas');
    c.width = Math.round(viewport.width);
    c.height = Math.round(viewport.height);
    await page.render({ canvas: c, canvasContext: c.getContext('2d')!, viewport }).promise;
    out.push(await canvasBlob(c));
  }
  return out;
}
