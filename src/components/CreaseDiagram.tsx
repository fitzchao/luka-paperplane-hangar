import React from 'react';
import type { DiagramVisual } from '../types/plane';
import { getPaperColor } from '../data/colors';

interface CreaseDiagramProps {
  diagram: DiagramVisual;
  colorId: string;
  stepNumber: number;
}

export const CreaseDiagram: React.FC<CreaseDiagramProps> = ({
  diagram,
  colorId,
  stepNumber,
}) => {
  const color = getPaperColor(colorId);

  const sideFill = (side: 'front' | 'back' | 'shadow' | 'highlight') => {
    switch (side) {
      case 'front':
        return color.topHex;
      case 'back':
        return color.bottomHex;
      case 'highlight':
        return '#FFFDF9';
      case 'shadow':
        return '#D8CCB8';
    }
  };

  const hasCut = diagram.lines?.some((l) => l.kind === 'cut');
  const hasMountain = diagram.lines?.some((l) => l.kind === 'mountain');
  const hasValley = diagram.lines?.some((l) => l.kind === 'valley');

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full rounded-3xl bg-studio-mat border-2 border-paper-300 p-4 overflow-hidden">
      {/* Top step badge */}
      {diagram.badge && (
        <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-paper-50/95 px-3 py-1 text-xs font-extrabold text-ink-900 border border-paper-300 shadow-sm">
          <span className="inline-block w-2 h-2 rounded-full bg-sunny-500" />
          {diagram.badge}
        </div>
      )}

      {/* Main SVG folding stage */}
      <svg
        key={stepNumber}
        viewBox="0 0 240 300"
        className="w-full max-w-[340px] max-h-[340px] drop-shadow-md transition-all duration-300"
        aria-label={`第 ${stepNumber} 步折痕示意图`}
      >
        <defs>
          <marker
            id={`arrow-fold-${stepNumber}`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F58529" />
          </marker>
          <marker
            id={`arrow-flip-${stepNumber}`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#358CE0" />
          </marker>
          <filter id="paperShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#503E26" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Paper polygons */}
        <g filter="url(#paperShadow)">
          {diagram.polys.map((p, idx) => (
            <polygon
              key={idx}
              points={p.points}
              fill={sideFill(p.side)}
              fillOpacity={p.opacity ?? 1}
              stroke="#5A4B37"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Crease & cut lines */}
        {diagram.lines?.map((l, idx) => {
          let stroke = '#8A7B68';
          let dash = '3 4';
          let width = 1.6;
          if (l.kind === 'valley') {
            stroke = '#2171C2';
            dash = '7 5';
            width = 2.6;
          } else if (l.kind === 'mountain') {
            stroke = '#E06515';
            dash = '10 4 2 4';
            width = 2.8;
          } else if (l.kind === 'cut') {
            stroke = '#E05247';
            dash = '5 4';
            width = 3;
          }
          return (
            <line
              key={idx}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke={stroke}
              strokeWidth={width}
              strokeDasharray={dash}
              strokeLinecap="round"
            />
          );
        })}

        {/* Animated directional fold arrows */}
        {diagram.arrows?.map((a, idx) => {
          const isFlip = a.kind === 'flip';
          const stroke = isFlip ? '#358CE0' : '#F58529';
          const marker = isFlip
            ? `url(#arrow-flip-${stepNumber})`
            : `url(#arrow-fold-${stepNumber})`;
          return (
            <g key={idx} className="animate-fold-arrow">
              <path
                d={a.d}
                fill="none"
                stroke="#FFFDF9"
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d={a.d}
                fill="none"
                stroke={stroke}
                strokeWidth="3.2"
                strokeLinecap="round"
                markerEnd={marker}
              />
            </g>
          );
        })}
      </svg>

      {/* Bottom visual legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-ink-700">
        {hasValley && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-50 px-2.5 py-1 border border-paper-300">
            <span className="inline-block w-5 border-t-2 border-dashed border-skycraft-600" />
            谷折（向内折）
          </span>
        )}
        {hasMountain && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-50 px-2.5 py-1 border border-paper-300">
            <span className="inline-block w-5 border-t-2 border-dotted border-sunny-600" />
            山折（向外折）
          </span>
        )}
        {hasCut && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 border border-red-200 text-stamp-red">
            ✂️ 红色虚线请爸爸裁剪
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-50 px-2.5 py-1 border border-paper-300">
          <span
            className="inline-block w-3 h-3 rounded-sm border border-ink-500/40"
            style={{ backgroundColor: color.topHex }}
          />
          正面
          <span
            className="inline-block w-3 h-3 rounded-sm border border-ink-500/40 ml-1"
            style={{ backgroundColor: color.bottomHex }}
          />
          背面
        </span>
      </div>
    </div>
  );
};
