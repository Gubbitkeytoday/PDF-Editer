import React, { useState } from "react";
import { Toolbar } from "./components/Toolbar";
import { ThumbnailSidebar } from "./components/ThumbnailSidebar";
import { PDFCanvas } from "./components/PDFCanvas";
import { SignatureModal } from "./components/SignatureModal";
import type { ToolMode, AnnotationItem } from "./lib/types";

export const App: React.FC = () => {
  const [currentTool, setCurrentTool] = useState<ToolMode>("cursor");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [numPages, setNumPages] = useState<number>(3);
  const [scale, setScale] = useState<number>(1.0);
  const [rotation, setRotation] = useState<number>(0);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  // Annotations state & Undo/Redo stack
  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);
  const [undoStack, setUndoStack] = useState<AnnotationItem[][]>([]);
  const [redoStack, setRedoStack] = useState<AnnotationItem[][]>([]);

  // Signature modal & pending signature stamp
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [pendingSignature, setPendingSignature] = useState<string | null>(null);

  const handleAddAnnotation = (ann: AnnotationItem) => {
    setUndoStack((prev) => [...prev, annotations]);
    setRedoStack([]);
    setAnnotations((prev) => [...prev, ann]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, annotations]);
    setAnnotations(previous);
    setUndoStack((prev) => prev.slice(0, -1));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, annotations]);
    setAnnotations(next);
    setRedoStack((prev) => prev.slice(0, -1));
  };

  const handleFileUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setPdfUrl(url);
    setCurrentPage(1);
    setNumPages(4);
  };

  const handleExport = () => {
    alert("Exporting modified PDF with embedded annotations and electronic signature...");
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      {/* Header & Main Tool Controls */}
      <Toolbar
        currentTool={currentTool}
        onSelectTool={setCurrentTool}
        scale={scale}
        onZoomIn={() => setScale((s) => Math.min(2.5, s + 0.15))}
        onZoomOut={() => setScale((s) => Math.max(0.5, s - 0.15))}
        onRotate={() => setRotation((r) => (r + 90) % 360)}
        onExport={handleExport}
        onFileUpload={handleFileUpload}
        onOpenSignatureModal={() => setIsSignatureModalOpen(true)}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Page Thumbnails */}
        <ThumbnailSidebar
          numPages={numPages}
          currentPage={currentPage}
          onSelectPage={setCurrentPage}
        />

        {/* PDF Interactive Canvas Layer */}
        <PDFCanvas
          pdfUrl={pdfUrl}
          currentPage={currentPage}
          scale={scale}
          rotation={rotation}
          currentTool={currentTool}
          annotations={annotations}
          onAddAnnotation={handleAddAnnotation}
          pendingSignature={pendingSignature}
          onClearPendingSignature={() => setPendingSignature(null)}
        />
      </div>

      {/* E-Signature Drawing Modal */}
      <SignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        onSaveSignature={(dataUrl) => {
          setPendingSignature(dataUrl);
          setCurrentTool("signature");
        }}
      />
    </div>
  );
};
