import { PDFDocument, rgb } from "pdf-lib";
import type { AnnotationItem } from "./types";

export async function exportModifiedPDF(
  originalPdfBytes: ArrayBuffer,
  annotations: AnnotationItem[]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(originalPdfBytes);
  const pages = pdfDoc.getPages();

  for (const ann of annotations) {
    const pageIndex = ann.pageNumber - 1;
    if (pageIndex < 0 || pageIndex >= pages.length) continue;
    const page = pages[pageIndex];
    const { width, height } = page.getSize();

    if (ann.type === "text" && ann.text && ann.x !== undefined && ann.y !== undefined) {
      page.drawText(ann.text, {
        x: ann.x,
        y: height - ann.y - (ann.fontSize || 14),
        size: ann.fontSize || 14,
        color: rgb(0.1, 0.1, 0.1),
      });
    } else if (ann.type === "draw" && ann.points && ann.points.length > 1) {
      for (let i = 0; i < ann.points.length - 1; i++) {
        const p1 = ann.points[i];
        const p2 = ann.points[i + 1];
        page.drawLine({
          start: { x: p1.x, y: height - p1.y },
          end: { x: p2.x, y: height - p2.y },
          thickness: ann.strokeWidth,
          color: rgb(0.9, 0.2, 0.2),
        });
      }
    } else if (ann.type === "signature" && ann.signatureDataUrl && ann.x !== undefined && ann.y !== undefined) {
      try {
        const signatureImage = await pdfDoc.embedPng(ann.signatureDataUrl);
        const sigWidth = ann.width || 150;
        const sigHeight = ann.height || 60;
        page.drawImage(signatureImage, {
          x: ann.x,
          y: height - ann.y - sigHeight,
          width: sigWidth,
          height: sigHeight,
        });
      } catch (err) {
        console.error("Failed to embed signature into PDF:", err);
      }
    }
  }

  return await pdfDoc.save();
}
