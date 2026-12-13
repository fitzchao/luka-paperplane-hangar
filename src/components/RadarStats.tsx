import React from 'react';
import type { PlaneStats } from '../types/plane';

interface RadarStatsProps {
  stats: PlaneStats;
}

const AXES: { key: keyof PlaneStats; label: string; emoji: string; color: string }[] = [
  { key: 'distance', label: '飞行距离', emoji: '🚀', color: '#358CE0' },
  { key: 'hangTime', label: '滞空时间', emoji: '☁️', color: '#38B27A' },
  { key: 'stunt', label: '特技趣味', emoji: '🌀', color: '#F58529' },
  { key: 'durability', label: '抗摔耐玩', emoji: '🛡️', color: '#8B5CF6' },
  { key: 'difficulty', label: '制作难度', emoji: '⭐', color: '#E05247' },
];

export const RadarStats: React.FC<RadarStatsProps> = ({ stats }) => {
  const cx = 110;
  const cy = 108;
  const maxR = 68;

  const getPoint = (index: number, value: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / AXES.length;
    const r = (value / 5) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const dataPoints = AXES.map((a, i) => getPoint(i, stats[a.key]));
  const polygonStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
      {/* SVG 5-axis radar */}
      <div className="flex justify-center">
        <svg viewBox="0 0 220 216" className="w-52 h-52">
          {/* Concentric pentagon rings */}
          {[1, 2, 3, 4, 5].map((level) => {
            const pts = AXES.map((_, i) => getPoint(i, level))
              .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
              .join(' ');
            return (
              <polygon
                key={level}
                points={pts}
                fill={level % 2 === 0 ? '#FBF7EE' : '#F3EBDC'}
                fillOpacity={0.55}
                stroke="#D4C2A3"
                strokeWidth="1"
              />
            );
          })}

          {/* Spokes */}
          {AXES.map((axis, i) => {
            const end = getPoint(i, 5);
            const labelPt = getPoint(i, 6.2);
            return (
              <g key={axis.key}>
                <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#D4C2A3" strokeWidth="1" />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-ink-700 text-[10px] font-bold"
                >
                  {axis.emoji} {axis.label}
                </text>
              </g>
            );
          })}

          {/* Filled radar polygon */}
          <polygon
            points={polygonStr}
            fill="#358CE0"
            fillOpacity="0.24"
            stroke="#2171C2"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Data dots */}
          {dataPoints.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="4.2"
              fill={AXES[i].color}
              stroke="#FFFDF9"
              strokeWidth="1.8"
            />
          ))}
        </svg>
      </div>

      {/* Kid-readable horizontal stat bars */}
      <div className="space-y-2.5">
        {AXES.map((axis) => {
          const val = stats[axis.key];
          return (
            <div key={axis.key} className="flex items-center gap-2.5">
              <span className="w-24 text-xs font-bold text-ink-700 flex items-center gap-1 shrink-0">
                <span>{axis.emoji}</span>
                <span>{axis.label}</span>
              </span>
              <div className="flex-1 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className="h-2.5 flex-1 rounded-full transition-all"
                    style={{
                      backgroundColor: n <= val ? axis.color : '#E7DAC3',
                    }}
                  />
                ))}
              </div>
              <span className="w-7 text-right text-xs font-extrabold text-ink-900">{val}/5</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
