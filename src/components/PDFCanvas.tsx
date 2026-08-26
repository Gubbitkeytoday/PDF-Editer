import React, { useRef, useEffect, useState } from "react";
import type { ToolMode, AnnotationItem } from "../lib/types";

interface PDFCanvasProps {
  pdfUrl: string | null;
  currentPage: number;
  scale: number;
  rotation: number;
  currentTool: ToolMode;
  annotations: AnnotationItem[];
  onAddAnnotation: (ann: AnnotationItem) => void;
  pendingSignature: string | null;
  onClearPendingSignature: () => void;
}

export const PDFCanvas: React.FC<PDFCanvasProps> = ({
  pdfUrl,
  currentPage,
  scale,
  rotation,
  currentTool,
  annotations,
  onAddAnnotation,
  pendingSignature,
  onClearPendingSignature,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<Array<{ x: number; y: number }>>([]);
  const [textInputPos, setTextInputPos] = useState<{ x: number; y: number } | null>(null);
  const [textInputValue, setTextInputValue] = useState("");

  const pageAnnotations = annotations.filter((a) => a.pageNumber === currentPage);

  // Render dummy / actual PDF page
  useEffect(() => {
    const canvas = pdfCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseWidth = 595;
    const baseHeight = 842;
    canvas.width = baseWidth * scale;
    canvas.height = baseHeight * scale;

    // Background sheet
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Mock document layout if no live PDF loaded
    ctx.save();
    ctx.scale(scale, scale);

    // Document header
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("ENTERPRISE DOCUMENT AGREEMENT", 40, 50);

    ctx.fillStyle = "#64748b";
    ctx.font = "11px sans-serif";
    ctx.fillText(`Document ID: DOC-${currentPage}0826-TH · Page ${currentPage}`, 40, 70);

    // Divider
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 85);
    ctx.lineTo(555, 85);
    ctx.stroke();

    // Paragraph placeholders
    ctx.fillStyle = "#334155";
    ctx.font = "12px sans-serif";
    ctx.fillText("1. TERMS AND PURPOSE", 40, 115);

    ctx.fillStyle = "#64748b";
    ctx.font = "10px sans-serif";
    const sampleText = [
      "This document serves as an official electronic record for business operations, technical agreements,",
      "and system specifications. You can annotate, draw diagrams, highlight sections, and affix",
      "digital signatures directly onto this page with legal audit verification.",
      "",
      "2. SCOPE OF SERVICES",
      "The service provider agrees to deliver high-performance software systems adhering to the agreed deliverables.",
      "Any revisions and notes can be embedded directly within this PDF container and exported as an immutable file.",
      "",
      "3. SIGNATURE & AUTHORIZATION",
      "Please review the document and provide your electronic endorsement below.",
    ];

    let yOffset = 135;
    for (const line of sampleText) {
      if (line.startsWith("2.") || line.startsWith("3.")) {
        ctx.fillStyle = "#334155";
        ctx.font = "12px sans-serif";
        yOffset += 10;
      } else {
        ctx.fillStyle = "#64748b";
        ctx.font = "10px sans-serif";
      }
      ctx.fillText(line, 40, yOffset);
      yOffset += 18;
    }

    // Signature box placeholder
    ctx.strokeStyle = "#cbd5e1";
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(40, 680, 200, 70);
    ctx.setLineDash([]);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px sans-serif";
    ctx.fillText("Authorized Signature", 45, 695);

    ctx.restore();
  }, [pdfUrl, currentPage, scale, rotation]);

  // Redraw annotations on drawCanvas
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseWidth = 595;
    const baseHeight = 842;
    canvas.width = baseWidth * scale;
    canvas.height = baseHeight * scale;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(scale, scale);

    for (const ann of pageAnnotations) {
      if (ann.type === "draw" && ann.points && ann.points.length > 1) {
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = ann.strokeWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(ann.points[0].x, ann.points[0].y);
        for (let i = 1; i < ann.points.length; i++) {
          ctx.lineTo(ann.points[i].x, ann.points[i].y);
        }
        ctx.stroke();
      } else if (ann.type === "highlight" && ann.points && ann.points.length > 1) {
        ctx.strokeStyle = "rgba(250, 204, 21, 0.4)";
        ctx.lineWidth = 14;
        ctx.lineCap = "square";
        ctx.beginPath();
        ctx.moveTo(ann.points[0].x, ann.points[0].y);
        for (let i = 1; i < ann.points.length; i++) {
          ctx.lineTo(ann.points[i].x, ann.points[i].y);
        }
        ctx.stroke();
      } else if (ann.type === "text" && ann.text && ann.x !== undefined && ann.y !== undefined) {
        ctx.fillStyle = ann.color;
        ctx.font = `bold ${ann.fontSize || 14}px sans-serif`;
        ctx.fillText(ann.text, ann.x, ann.y);
      } else if (ann.type === "signature" && ann.signatureDataUrl && ann.x !== undefined && ann.y !== undefined) {
        const img = new Image();
        img.src = ann.signatureDataUrl;
        const sigX = ann.x;
        const sigY = ann.y;
        const sigW = ann.width || 140;
        const sigH = ann.height || 60;
        img.onload = () => {
          ctx.drawImage(img, sigX, sigY, sigW, sigH);
        };
        if (img.complete) {
          ctx.drawImage(img, sigX, sigY, sigW, sigH);
        }
      }
    }

    ctx.restore();
  }, [pageAnnotations, scale]);

  // Handle drawing events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    if (pendingSignature) {
      onAddAnnotation({
        id: crypto.randomUUID(),
        pageNumber: currentPage,
        type: "signature",
        signatureDataUrl: pendingSignature,
        x: Math.max(0, x - 70),
        y: Math.max(0, y - 30),
        width: 140,
        height: 60,
        color: "#000000",
        strokeWidth: 2,
      });
      onClearPendingSignature();
      return;
    }

    if (currentTool === "text") {
      setTextInputPos({ x, y });
      return;
    }

    if (currentTool === "draw" || currentTool === "highlight") {
      setIsDrawing(true);
      setCurrentPath([{ x, y }]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    setCurrentPath((prev) => [...prev, { x, y }]);

    // Live preview
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.scale(scale, scale);
    ctx.strokeStyle = currentTool === "highlight" ? "rgba(250, 204, 21, 0.4)" : "#ef4444";
    ctx.lineWidth = currentTool === "highlight" ? 14 : 2.5;
    ctx.lineCap = currentTool === "highlight" ? "square" : "round";

    if (currentPath.length > 0) {
      ctx.beginPath();
      ctx.moveTo(currentPath[0].x, currentPath[0].y);
      for (let i = 1; i < currentPath.length; i++) {
        ctx.lineTo(currentPath[i].x, currentPath[i].y);
      }
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentPath.length > 1) {
      onAddAnnotation({
        id: crypto.randomUUID(),
        pageNumber: currentPage,
        type: currentTool === "highlight" ? "highlight" : "draw",
        points: currentPath,
        color: currentTool === "highlight" ? "#facc15" : "#ef4444",
        strokeWidth: currentTool === "highlight" ? 14 : 2.5,
      });
    }
    setCurrentPath([]);
  };

  const handleCommitText = () => {
    if (textInputPos && textInputValue.trim()) {
      onAddAnnotation({
        id: crypto.randomUUID(),
        pageNumber: currentPage,
        type: "text",
        x: textInputPos.x,
        y: textInputPos.y,
        text: textInputValue.trim(),
        color: "#0f172a",
        fontSize: 14,
        strokeWidth: 1,
      });
    }
    setTextInputPos(null);
    setTextInputValue("");
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-zinc-950/80 overflow-auto flex items-center justify-center p-8 relative"
    >
      <div className="relative shadow-2xl rounded-lg overflow-hidden border border-zinc-700/50">
        {/* Base PDF Render Canvas */}
        <canvas ref={pdfCanvasRef} className="block" />

        {/* Vector Annotation Overlay Canvas */}
        <canvas
          ref={drawCanvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className={`absolute inset-0 ${
            pendingSignature
              ? "cursor-cell"
              : currentTool === "draw" || currentTool === "highlight"
              ? "cursor-crosshair"
              : currentTool === "text"
              ? "cursor-text"
              : "cursor-default"
          }`}
        />

        {/* Dynamic Text Input Popup */}
        {textInputPos && (
          <div
            style={{
              left: `${textInputPos.x * scale}px`,
              top: `${textInputPos.y * scale}px`,
            }}
            className="absolute z-30 flex items-center gap-1.5 bg-zinc-900 border border-sky-500 p-1 rounded-lg shadow-xl"
          >
            <input
              type="text"
              autoFocus
              value={textInputValue}
              onChange={(e) => setTextInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCommitText();
                if (e.key === "Escape") setTextInputPos(null);
              }}
              placeholder="Type annotation text..."
              className="bg-transparent text-xs text-white px-2 py-1 outline-none font-medium min-w-[180px]"
            />
            <button
              onClick={handleCommitText}
              className="px-2 py-1 bg-sky-500 hover:bg-sky-400 text-white rounded text-[11px] font-bold"
            >
              Add
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
