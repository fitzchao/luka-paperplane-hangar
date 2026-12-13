import React, { useState } from 'react';
import {
  ArrowLeft,
  Play,
  Heart,
  Star,
  Scissors,
  FileText,
  Sparkles,
  Wind,
  Camera,
  CheckCircle2,
  Trash2,
  ShieldAlert,
  Award,
} from 'lucide-react';
import type { PlaneModel, PlaneRecord } from '../types/plane';
import { CATEGORY_META } from '../data/colors';
import { Plane3DViewer } from './Plane3DViewer';
import { RadarStats } from './RadarStats';
import { compressImageFile } from '../lib/storage';

interface PlaneDetailViewProps {
  plane: PlaneModel;
  record?: PlaneRecord;
  selectedColorId: string;
  onColorChange: (colorId: string) => void;
  onBack: () => void;
  onStartFolding: () => void;
  onToggleFavorite: () => void;
  onUpdateRecord: (updater: (prev: PlaneRecord) => PlaneRecord) => Promise<void>;
  onDeleteCustom?: () => void;
}

export const PlaneDetailView: React.FC<PlaneDetailViewProps> = ({
  plane,
  record,
  selectedColorId,
  onColorChange,
  onBack,
  onStartFolding,
  onToggleFavorite,
  onUpdateRecord,
  onDeleteCustom,
}) => {
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editingFlightLog, setEditingFlightLog] = useState(false);
  const [nicknameInput, setNicknameInput] = useState(record?.nickname ?? '');
  const [distanceInput, setDistanceInput] = useState(
    record?.bestDistanceMeters ? String(record.bestDistanceMeters) : ''
  );
  const [ratingInput, setRatingInput] = useState(record?.rating ?? 5);

  const cat = CATEGORY_META[plane.category];
  const folded = Boolean(record?.folded);
  const favorite = Boolean(record?.favorite);
  const photos = record?.photos ?? [];

  const handlePhotoAdd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageFile(file);
      await onUpdateRecord((prev) => ({
        ...prev,
        photos: [dataUrl, ...(prev.photos ?? [])],
      }));
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSaveFlightLog = async () => {
    const parsedDist = parseFloat(distanceInput);
    await onUpdateRecord((prev) => ({
      ...prev,
      nickname: nicknameInput.trim() || undefined,
      rating: ratingInput,
      bestDistanceMeters: Number.isFinite(parsedDist) && parsedDist > 0 ? parsedDist : undefined,
    }));
    setEditingFlightLog(false);
  };

  const handleQuickMarkFolded = async () => {
    await onUpdateRecord((prev) => ({
      ...prev,
      folded: !prev.folded,
      foldedCount: !prev.folded ? Math.max(1, prev.foldedCount + 1) : prev.foldedCount,
      partner: prev.partner ?? 'with-dad',
      lastFoldedAt: Date.now(),
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 pt-4">
      {/* Top action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <button type="button" onClick={onBack} className="tactile-btn-paper px-4 py-2.5 text-sm">
          <ArrowLeft className="w-4 h-4" />
          <span>返回机库</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleQuickMarkFolded}
            className={`tactile-btn px-4 py-2.5 text-sm border-2 ${
              folded
                ? 'bg-meadow-100 border-meadow-500 text-meadow-600'
                : 'bg-paper-50 border-paper-300 text-ink-700 hover:bg-paper-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{folded ? '已折过 ✓' : '标记已折过'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            className={`tactile-btn px-4 py-2.5 text-sm border-2 ${
              favorite
                ? 'bg-red-50 border-stamp-red text-stamp-red'
                : 'bg-paper-50 border-paper-300 text-ink-700'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
            <span>{favorite ? '已收藏' : '收藏'}</span>
          </button>

          {plane.isCustom && onDeleteCustom && (
            <button
              type="button"
              onClick={onDeleteCustom}
              className="tactile-btn px-3 py-2.5 text-sm bg-red-50 border-2 border-red-200 text-stamp-red hover:bg-red-100"
              title="删除自定义纸飞机"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main iPad 2-column hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 3D Interactive Stage + Big Start Folding Button */}
        <div className="lg:col-span-7 space-y-4">
          <Plane3DViewer
            archetype={plane.archetype}
            colorId={selectedColorId}
            onColorChange={onColorChange}
            className="h-[340px] sm:h-[420px] shadow-craft"
          />

          {/* Primary giant Launch Folding CTA */}
          <button
            type="button"
            onClick={onStartFolding}
            className="w-full tactile-btn-sunny py-5 px-6 text-xl sm:text-2xl tracking-wide"
          >
            <Play className="w-7 h-7 fill-current" />
            <span>
              开始一步步折「{plane.name}」（共 {plane.steps.length} 步）
            </span>
          </button>

          {/* Fun Story & Trivia Card */}
          <div className="craft-card p-5 bg-hangar-sky">
            <div className="flex items-center gap-2 text-sm font-extrabold text-skycraft-600 mb-1.5">
              <Sparkles className="w-4 h-4 text-sunny-500" />
              <span>讲给 Luka 听的小故事</span>
            </div>
            <p className="text-sm sm:text-base text-ink-900 leading-relaxed font-medium">
              {plane.story}
            </p>
          </div>

          {/* Flight Tuning & Throwing Secrets */}
          <div className="craft-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-base font-extrabold text-ink-900">
              <Wind className="w-5 h-5 text-skycraft-500" />
              <span>起飞与调校秘籍（试飞不踩坑！）</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-skycraft-50 border border-skycraft-100 p-3">
                <div className="text-xs font-extrabold text-skycraft-600 mb-1">✋ 怎么扔</div>
                <div className="font-bold text-ink-900 leading-snug">{plane.tuning.throwStyle}</div>
              </div>
              <div className="rounded-2xl bg-sunny-100/60 border border-sunny-400/30 p-3">
                <div className="text-xs font-extrabold text-sunny-600 mb-1">📐 发射角度</div>
                <div className="font-bold text-ink-900 leading-snug">{plane.tuning.throwAngle}</div>
              </div>
              <div className="rounded-2xl bg-meadow-100/70 border border-meadow-500/30 p-3">
                <div className="text-xs font-extrabold text-meadow-600 mb-1">🔧 飞偏微调</div>
                <div className="font-bold text-ink-900 leading-snug">{plane.tuning.trimTip}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Boarding-pass Dossier (Title, Materials, Radar Stats, Luka's Album) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Header Dossier Card */}
          <div className="craft-card p-5">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-xs font-extrabold ${cat.badgeClass}`}
              >
                {cat.emoji} {cat.label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-paper-200 px-3 py-0.5 text-xs font-extrabold text-ink-700">
                ⏱ 约 {plane.estimatedMinutes} 分钟
              </span>
              <span className="inline-flex items-center gap-0.5 ml-auto">
                {Array.from({ length: plane.difficulty }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-sunny-400 text-sunny-500" />
                ))}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">{plane.name}</h1>
            <p className="text-xs font-bold uppercase tracking-widest text-ink-400 mt-0.5">
              {plane.englishName}
            </p>
            <p className="mt-2.5 text-sm font-medium text-ink-700 leading-relaxed">{plane.tagline}</p>

            {/* Boarding pass divider */}
            <div className="my-4 h-1 boarding-divider" />

            {/* Paper Spec & Materials */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-ink-900">
                <FileText className="w-4 h-4 text-skycraft-500" />
                <span>准备纸张与工具</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-paper-100 border border-paper-300 p-2.5">
                  <div className="text-[11px] font-bold text-ink-500">纸张尺寸</div>
                  <div className="text-xs font-extrabold text-ink-900 mt-0.5">
                    {plane.paperSpec.sizeLabel}
                  </div>
                </div>
                <div className="rounded-2xl bg-paper-100 border border-paper-300 p-2.5">
                  <div className="text-[11px] font-bold text-ink-500">长宽比例</div>
                  <div className="text-xs font-extrabold text-ink-900 mt-0.5">
                    {plane.paperSpec.ratio}
                  </div>
                </div>
                <div className="rounded-2xl bg-paper-100 border border-paper-300 p-2.5">
                  <div className="text-[11px] font-bold text-ink-500">推荐纸厚</div>
                  <div className="text-xs font-extrabold text-ink-900 mt-0.5">
                    {plane.paperSpec.weightGsm}
                  </div>
                </div>
              </div>

              <ul className="space-y-2">
                {plane.materials.map((m) => (
                  <li
                    key={m.id}
                    className={`flex items-start gap-2.5 rounded-2xl border p-3 text-xs ${
                      m.needsDadHelp
                        ? 'bg-red-50/70 border-red-200'
                        : 'bg-paper-100/70 border-paper-200'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {m.needsDadHelp ? (
                        <Scissors className="w-4 h-4 text-stamp-red" />
                      ) : (
                        <FileText className="w-4 h-4 text-skycraft-500" />
                      )}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-extrabold text-ink-900">{m.label}</span>
                        {m.needsDadHelp && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-stamp-red text-white px-2 py-0.5 text-[10px] font-extrabold">
                            <ShieldAlert className="w-3 h-3" /> 请爸爸操作
                          </span>
                        )}
                      </div>
                      <p className="text-ink-500 mt-0.5">{m.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 5-Axis Flight Stats Card */}
          <div className="craft-card p-5">
            <h2 className="text-base font-extrabold text-ink-900 mb-3">飞行性能档案</h2>
            <RadarStats stats={plane.stats} />
          </div>

          {/* Luka's Personal Hangar Record & Real Photos */}
          <div className="craft-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-extrabold text-ink-900">
                <Award className="w-5 h-5 text-sunny-500" />
                <span>Luka 的试飞纪念册</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNicknameInput(record?.nickname ?? '');
                  setDistanceInput(record?.bestDistanceMeters ? String(record.bestDistanceMeters) : '');
                  setRatingInput(record?.rating ?? 5);
                  setEditingFlightLog((v) => !v);
                }}
                className="text-xs font-extrabold text-skycraft-600 hover:underline"
              >
                {editingFlightLog ? '收起' : '记录昵称/成绩'}
              </button>
            </div>

            {/* Flight log summary */}
            {folded ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="pilot-stamp bg-meadow-100 border-meadow-600 text-meadow-600 text-xs">
                  ✓ {record?.partner === 'solo' ? 'Luka 独立完成' : '和爸爸一起完成'}
                </span>
                {record?.nickname && (
                  <span className="rounded-full bg-sunny-100 text-sunny-600 px-3 py-1 text-xs font-extrabold">
                    昵称：{record.nickname}
                  </span>
                )}
                {record?.bestDistanceMeters && (
                  <span className="rounded-full bg-skycraft-100 text-skycraft-600 px-3 py-1 text-xs font-extrabold">
                    🏆 最远飞了 {record.bestDistanceMeters} 米
                  </span>
                )}
                {record?.rating && (
                  <span className="rounded-full bg-amber-100 text-amber-700 px-3 py-1 text-xs font-extrabold">
                    Luka 打分：{'⭐'.repeat(record.rating)}
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-ink-500">
                还没有折过这架飞机哦！点上面的橙色大按钮，和爸爸一起折完就能盖章和拍照留念啦。
              </p>
            )}

            {/* Inline flight log editor */}
            {editingFlightLog && (
              <div className="rounded-2xl bg-paper-100 border border-paper-300 p-3.5 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-ink-700 mb-1">
                      给这架飞机起个昵称
                    </label>
                    <input
                      type="text"
                      value={nicknameInput}
                      onChange={(e) => setNicknameInput(e.target.value)}
                      placeholder="比如：蓝闪电号"
                      className="w-full rounded-xl border border-paper-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-ink-700 mb-1">
                      最远飞行距离（米）
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={distanceInput}
                      onChange={(e) => setDistanceInput(e.target.value)}
                      placeholder="比如：8.5"
                      className="w-full rounded-xl border border-paper-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-ink-700 mb-1">
                    Luka 喜欢这架飞机吗？
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRatingInput(s)}
                        className="p-1"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            s <= ratingInput
                              ? 'fill-sunny-400 text-sunny-500'
                              : 'text-paper-400'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSaveFlightLog}
                  className="tactile-btn-sky w-full py-2 text-xs"
                >
                  保存试飞小记录
                </button>
              </div>
            )}

            {/* Real-life photos gallery */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-ink-700">
                  📸 实物作品照（{photos.length}）
                </span>
                <label className="inline-flex items-center gap-1 rounded-xl bg-skycraft-50 text-skycraft-600 border border-skycraft-400/40 px-3 py-1.5 text-xs font-extrabold cursor-pointer hover:bg-skycraft-100">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? '处理中...' : '拍照 / 选作品照'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoAdd}
                    className="hidden"
                  />
                </label>
              </div>

              {photos.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-2xl overflow-hidden border-2 border-paper-300 bg-paper-200"
                    >
                      <img src={src} alt="Luka 纸飞机作品照" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-paper-300 bg-paper-100/50 py-5 text-center text-xs text-ink-400 font-bold">
                  折好后用 iPad 拍下 Luka 和纸飞机的合照吧！
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
