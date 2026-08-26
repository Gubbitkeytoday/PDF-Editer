import React from "react";
import type { ToolMode } from "../lib/types";
import {
  MousePointer,
  PenTool,
  Highlighter,
  Type,
  Eraser,
  FileSignature,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Upload,
  Undo2,
  Redo2,
} from "lucide-react";

interface ToolbarProps {
  currentTool: ToolMode;
  onSelectTool: (tool: ToolMode) => void;
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRotate: () => void;
  onExport: () => void;
  onFileUpload: (file: File) => void;
  onOpenSignatureModal: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  currentTool,
  onSelectTool,
  scale,
  onZoomIn,
  onZoomOut,
  onRotate,
  onExport,
  onFileUpload,
  onOpenSignatureModal,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const toolButtons: Array<{ mode: ToolMode; label: string; icon: React.ReactNode }> = [
    { mode: "cursor", label: "Select / Scroll", icon: <MousePointer className="w-4 h-4" /> },
    { mode: "draw", label: "Pen Draw", icon: <PenTool className="w-4 h-4" /> },
    { mode: "highlight", label: "Highlighter", icon: <Highlighter className="w-4 h-4" /> },
    { mode: "text", label: "Add Text", icon: <Type className="w-4 h-4" /> },
    { mode: "eraser", label: "Eraser", icon: <Eraser className="w-4 h-4" /> },
  ];

  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800 text-zinc-200">
      {/* File Upload & Brand */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 font-bold text-sm tracking-tight text-white mr-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-black">
            P
          </div>
          Web PDF Editor
        </div>

        <input
          type="file"
          accept="application/pdf"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 transition border border-zinc-700"
        >
          <Upload className="w-3.5 h-3.5" /> Open PDF
        </button>
      </div>

      {/* Primary Annotation Tools */}
      <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
        {toolButtons.map((t) => (
          <button
            key={t.mode}
            title={t.label}
            onClick={() => onSelectTool(t.mode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              currentTool === t.mode
                ? "bg-sky-500 text-white shadow"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            }`}
          >
            {t.icon}
            <span className="hidden md:inline">{t.label}</span>
          </button>
        ))}

        <div className="h-4 w-px bg-zinc-800 mx-1" />

        <button
          title="Electronic Signature"
          onClick={onOpenSignatureModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition"
        >
          <FileSignature className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Sign</span>
        </button>
      </div>

      {/* Viewport & Export Controls */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-zinc-800/60 p-1 rounded-lg border border-zinc-800 text-xs">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            className="p-1 rounded hover:bg-zinc-700 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            className="p-1 rounded hover:bg-zinc-700 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <div className="h-3 w-px bg-zinc-700 mx-1" />
          <button
            onClick={onZoomOut}
            title="Zoom Out"
            className="p-1 rounded hover:bg-zinc-700"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="px-1.5 font-mono text-[11px] text-zinc-300">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={onZoomIn}
            title="Zoom In"
            className="p-1 rounded hover:bg-zinc-700"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRotate}
            title="Rotate Page"
            className="p-1 rounded hover:bg-zinc-700"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={onExport}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-sky-500 hover:bg-sky-400 text-white transition shadow shadow-sky-500/20"
        >
          <Download className="w-3.5 h-3.5" /> Export PDF
        </button>
      </div>
    </div>
  );
};
