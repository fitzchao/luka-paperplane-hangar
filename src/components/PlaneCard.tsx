import React from 'react';
import { Heart, Star, Clock, Film, CheckCircle2, Camera } from 'lucide-react';
import type { PlaneModel, PlaneRecord } from '../types/plane';
import { CATEGORY_META } from '../data/colors';
import { PlaneIllustration } from './PlaneIllustration';

interface PlaneCardProps {
  plane: PlaneModel;
  record?: PlaneRecord;
  colorId?: string;
  onSelect: (plane: PlaneModel) => void;
  onToggleFavorite: (planeId: string) => void;
}

export const PlaneCard: React.FC<PlaneCardProps> = ({
  plane,
  record,
  colorId,
  onSelect,
  onToggleFavorite,
}) => {
  const cat = CATEGORY_META[plane.category];
  const folded = Boolean(record?.folded);
  const favorite = Boolean(record?.favorite);
  const photoCount = record?.photos?.length ?? 0;

  return (
    <div
      onClick={() => onSelect(plane)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(plane);
        }
      }}
      className="group relative craft-card craft-card-hover overflow-hidden cursor-pointer flex flex-col text-left focus:outline-none focus:ring-4 focus:ring-skycraft-400/40"
    >
      {/* Visual showcase header */}
      <div className="relative h-44 bg-studio-mat border-b-2 border-paper-200 flex items-center justify-center p-3 overflow-hidden">
        {plane.coverImage ? (
          <img
            src={plane.coverImage}
            alt={plane.name}
            className="w-full h-full object-cover rounded-2xl"
          />
        ) : (
          <PlaneIllustration
            archetype={plane.archetype}
            colorId={colorId ?? plane.defaultColorId}
            className="w-full h-36 transition-transform duration-300 group-hover:scale-105"
          />
        )}

        {/* Top-left category & video tag */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${cat.badgeClass}`}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </span>
          {plane.mode === 'video' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink-900/80 text-white px-2 py-0.5 text-[11px] font-bold">
              <Film className="w-3 h-3" /> 视频
            </span>
          )}
        </div>

        {/* Favorite button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(plane.id);
          }}
          aria-label="收藏纸飞机"
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border-2 transition ${
            favorite
              ? 'bg-red-50 border-stamp-red text-stamp-red scale-105'
              : 'bg-paper-50/90 border-paper-300 text-ink-400 hover:text-stamp-red'
          }`}
        >
          <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
        </button>

        {/* Folded pilot stamp */}
        {folded && (
          <div className="absolute bottom-2.5 right-3 pilot-stamp bg-meadow-100/95 border-meadow-600 text-meadow-600 text-[11px] shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{record?.partner === 'solo' ? 'Luka 独立完成' : '和爸爸折成啦'}</span>
          </div>
        )}

        {/* Real photo count pill */}
        {photoCount > 0 && (
          <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-paper-50/95 border border-paper-300 px-2 py-0.5 text-[11px] font-bold text-ink-700">
            <Camera className="w-3 h-3 text-sunny-500" />
            <span>{photoCount}张作品照</span>
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-ink-900 group-hover:text-skycraft-600 transition-colors">
                {plane.name}
              </h3>
              {record?.nickname && (
                <p className="text-xs font-extrabold text-sunny-600">
                  ✨ Luka 命名：「{record.nickname}」
                </p>
              )}
            </div>
            {/* Difficulty stars */}
            <div className="flex items-center gap-0.5 shrink-0 pt-1" title={`难度 ${plane.difficulty} 星`}>
              {Array.from({ length: plane.difficulty }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-sunny-400 text-sunny-500" />
              ))}
            </div>
          </div>

          <p className="mt-1.5 text-xs text-ink-500 line-clamp-2 leading-relaxed">
            {plane.tagline}
          </p>
        </div>

        {/* Boarding-pass footer meta */}
        <div className="pt-2.5 border-t border-dashed border-paper-300 flex items-center justify-between text-[11px] font-bold text-ink-500">
          <span className="inline-flex items-center gap-1">
            📄 {plane.paperSpec.sizeLabel.split(' ')[0]} · {plane.steps.length}步
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-skycraft-500" />
            约 {plane.estimatedMinutes} 分钟
          </span>
        </div>
      </div>
    </div>
  );
};
