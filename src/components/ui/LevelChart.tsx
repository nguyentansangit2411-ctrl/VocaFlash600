import React from "react";

interface LevelChartProps {
  levels: {
    level1: number;
    level2: number;
    level3: number;
    level4: number;
  };
}

export function LevelChart({ levels }: LevelChartProps) {
  const max = Math.max(levels.level1, levels.level2, levels.level3, levels.level4, 10);
  
  const getHeight = (val: number) => `${Math.max((val / max) * 100, 5)}%`;

  return (
    <div className="w-full flex flex-col items-center">
      <h3 className="text-xl font-bold mb-6">Memory Levels</h3>
      <div className="flex items-end justify-center gap-3 sm:gap-6 h-48 w-full max-w-sm border-b border-border pb-2">
        <div className="flex flex-col items-center justify-end h-full group">
          <div className="text-sm font-semibold mb-1 opacity-0 group-hover:opacity-100 transition-opacity">{levels.level1}</div>
          <div className="w-10 sm:w-12 bg-level-1 rounded-t-md transition-all duration-500 hover:brightness-110 shadow-[0_0_10px_rgba(239,68,68,0.2)]" style={{ height: getHeight(levels.level1) }}></div>
          <span className="text-[10px] sm:text-xs font-medium mt-2 text-gray-500 uppercase tracking-wider">Forgot</span>
        </div>
        
        <div className="flex flex-col items-center justify-end h-full group">
          <div className="text-sm font-semibold mb-1 opacity-0 group-hover:opacity-100 transition-opacity">{levels.level2}</div>
          <div className="w-10 sm:w-12 bg-level-2 rounded-t-md transition-all duration-500 hover:brightness-110 shadow-[0_0_10px_rgba(249,115,22,0.2)]" style={{ height: getHeight(levels.level2) }}></div>
          <span className="text-[10px] sm:text-xs font-medium mt-2 text-gray-500 uppercase tracking-wider">Hard</span>
        </div>

        <div className="flex flex-col items-center justify-end h-full group">
          <div className="text-sm font-semibold mb-1 opacity-0 group-hover:opacity-100 transition-opacity">{levels.level3}</div>
          <div className="w-10 sm:w-12 bg-level-3 rounded-t-md transition-all duration-500 hover:brightness-110 shadow-[0_0_10px_rgba(59,130,246,0.2)]" style={{ height: getHeight(levels.level3) }}></div>
          <span className="text-[10px] sm:text-xs font-medium mt-2 text-gray-500 uppercase tracking-wider">Good</span>
        </div>

        <div className="flex flex-col items-center justify-end h-full group">
          <div className="text-sm font-semibold mb-1 opacity-0 group-hover:opacity-100 transition-opacity">{levels.level4}</div>
          <div className="w-10 sm:w-12 bg-level-4 rounded-t-md transition-all duration-500 hover:brightness-110 shadow-[0_0_10px_rgba(34,197,94,0.2)]" style={{ height: getHeight(levels.level4) }}></div>
          <span className="text-[10px] sm:text-xs font-medium mt-2 text-gray-500 uppercase tracking-wider">Easy</span>
        </div>
      </div>
    </div>
  );
}
