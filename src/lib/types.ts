export type ToolMode =
  | "cursor"
  | "draw"
  | "highlight"
  | "text"
  | "eraser"
  | "signature"
  | "rectangle"
  | "circle";

export interface AnnotationItem {
  id: string;
  pageNumber: number;
  type: "draw" | "highlight" | "text" | "signature" | "rectangle" | "circle";
  points?: Array<{ x: number; y: number }>;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  text?: string;
  fontSize?: number;
  color: string;
  strokeWidth: number;
  opacity?: number;
  signatureDataUrl?: string;
}

export interface PDFDocumentState {
  file: File | null;
  name: string;
  numPages: number;
  currentPage: number;
  scale: number;
  rotation: number;
}
