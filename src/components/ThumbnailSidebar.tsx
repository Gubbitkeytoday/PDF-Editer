import React from "react";
import { FileText } from "lucide-react";

interface ThumbnailSidebarProps {
  numPages: number;
  currentPage: number;
  onSelectPage: (page: number) => void;
}

export const ThumbnailSidebar: React.FC<ThumbnailSidebarProps> = ({
  numPages,
  currentPage,
  onSelectPage,
}) => {
  return (
    <div className="w-48 bg-zinc-900/90 border-r border-zinc-800 flex flex-col h-full overflow-y-auto p-3 gap-3">
      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-1">
        Pages ({numPages})
      </div>

      <div className="flex flex-col gap-2.5">
        {Array.from({ length: numPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => onSelectPage(page)}
            className={`flex flex-col items-center p-2 rounded-xl border transition group text-left ${
              currentPage === page
                ? "border-sky-500 bg-sky-500/10 shadow-sm"
                : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-800/40"
            }`}
          >
            <div className="w-full aspect-[1/1.4] bg-white rounded-lg flex items-center justify-center text-zinc-800 shadow-inner relative overflow-hidden">
              <FileText className="w-6 h-6 text-zinc-400 group-hover:text-zinc-600 transition" />
              <div className="absolute bottom-1 right-1.5 text-[9px] font-mono font-bold text-zinc-500">
                P.{page}
              </div>
            </div>
            <span className="text-[11px] font-semibold text-zinc-400 group-hover:text-zinc-200 mt-1.5">
              Page {page}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
