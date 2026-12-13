import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Plus,
  Search,
  Sparkles,
  CheckCircle2,
  Heart,
  Plane,
  SlidersHorizontal,
} from 'lucide-react';
import { BUILTIN_PLANES } from './data/planes';
import { CATEGORY_META } from './data/colors';
import { computePilotBadges, getPilotRank } from './data/badges';
import type {
  CompletionPartner,
  PlaneCategory,
  PlaneModel,
  PlaneRecord,
} from './types/plane';
import {
  deleteCustomPlane,
  getAllCustomPlanes,
  getAllRecords,
  saveCustomPlane,
  saveRecord,
} from './lib/storage';
import { PlaneCard } from './components/PlaneCard';
import { PlaneDetailView } from './components/PlaneDetailView';
import { FoldingStudio } from './components/FoldingStudio';
import { CustomPlaneModal } from './components/CustomPlaneModal';
import { BadgesAndBackupModal } from './components/BadgesAndBackupModal';

type FilterTab = 'all' | 'folded' | 'unfolded' | 'favorite';

function createEmptyRecord(planeId: string): PlaneRecord {
  return {
    planeId,
    folded: false,
    foldedCount: 0,
    favorite: false,
    photos: [],
  };
}

export function App() {
  const [customPlanes, setCustomPlanes] = useState<PlaneModel[]>([]);
  const [records, setRecords] = useState<Record<string, PlaneRecord>>({});
  const [loading, setLoading] = useState(true);

  const [selectedPlaneId, setSelectedPlaneId] = useState<string | null>(null);
  const [planeColorMap, setPlaneColorMap] = useState<Record<string, string>>({});
  const [isFolding, setIsFolding] = useState(false);

  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [categoryFilter, setCategoryFilter] = useState<PlaneCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showBadgesModal, setShowBadgesModal] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [recs, customs] = await Promise.all([getAllRecords(), getAllCustomPlanes()]);
      setRecords(recs);
      setCustomPlanes(customs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allPlanes = useMemo(
    () => [...customPlanes, ...BUILTIN_PLANES],
    [customPlanes]
  );

  const selectedPlane = useMemo(
    () => allPlanes.find((p) => p.id === selectedPlaneId) ?? null,
    [allPlanes, selectedPlaneId]
  );

  const foldedCount = useMemo(
    () => allPlanes.filter((p) => records[p.id]?.folded).length,
    [allPlanes, records]
  );

  const badges = useMemo(
    () => computePilotBadges(allPlanes, records),
    [allPlanes, records]
  );

  const unlockedBadgesCount = useMemo(
    () => badges.filter((b) => b.unlocked).length,
    [badges]
  );

  const rank = useMemo(() => getPilotRank(foldedCount), [foldedCount]);

  const updatePlaneRecord = useCallback(
    async (planeId: string, updater: (prev: PlaneRecord) => PlaneRecord) => {
      const prev = records[planeId] ?? createEmptyRecord(planeId);
      const next = updater(prev);
      setRecords((cur) => ({ ...cur, [planeId]: next }));
      await saveRecord(next);
    },
    [records]
  );

  const handleToggleFavorite = useCallback(
    async (planeId: string) => {
      await updatePlaneRecord(planeId, (prev) => ({
        ...prev,
        favorite: !prev.favorite,
      }));
    },
    [updatePlaneRecord]
  );

  const handleSaveCustomPlane = useCallback(
    async (plane: PlaneModel, videoBlob?: Blob) => {
      await saveCustomPlane(plane, videoBlob);
      await loadData();
      setSelectedPlaneId(plane.id);
    },
    [loadData]
  );

  const handleDeleteCustomPlane = useCallback(
    async (plane: PlaneModel) => {
      const ok = window.confirm(`确定要从机库中删除「${plane.name}」吗？`);
      if (!ok) return;
      await deleteCustomPlane(plane.id, plane.videoKey);
      setSelectedPlaneId(null);
      await loadData();
    },
    [loadData]
  );

  const handleCompleteFolding = useCallback(
    async (payload: {
      partner: CompletionPartner;
      nickname?: string;
      rating: number;
      photo?: string;
    }) => {
      if (!selectedPlane) return;
      await updatePlaneRecord(selectedPlane.id, (prev) => ({
        ...prev,
        folded: true,
        foldedCount: prev.foldedCount + 1,
        partner: payload.partner,
        nickname: payload.nickname ?? prev.nickname,
        rating: payload.rating,
        photos: payload.photo ? [payload.photo, ...prev.photos] : prev.photos,
        lastFoldedAt: Date.now(),
      }));
      setIsFolding(false);
    },
    [selectedPlane, updatePlaneRecord]
  );

  const filteredPlanes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPlanes.filter((p) => {
      const rec = records[p.id];
      if (filterTab === 'folded' && !rec?.folded) return false;
      if (filterTab === 'unfolded' && rec?.folded) return false;
      if (filterTab === 'favorite' && !rec?.favorite) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.englishName} ${p.tagline} ${rec?.nickname ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPlanes, records, filterTab, categoryFilter, difficultyFilter, searchQuery]);

  // 1) Active Folding Studio view
  if (selectedPlane && isFolding) {
    const chosenColor = planeColorMap[selectedPlane.id] ?? selectedPlane.defaultColorId;
    return (
      <FoldingStudio
        plane={selectedPlane}
        record={records[selectedPlane.id]}
        colorId={chosenColor}
        onExit={() => setIsFolding(false)}
        onComplete={handleCompleteFolding}
      />
    );
  }

  // 2) Selected Plane Detail Dossier view
  if (selectedPlane) {
    const chosenColor = planeColorMap[selectedPlane.id] ?? selectedPlane.defaultColorId;
    return (
      <div className="min-h-screen bg-craft-paper">
        <PlaneDetailView
          plane={selectedPlane}
          record={records[selectedPlane.id]}
          selectedColorId={chosenColor}
          onColorChange={(c) => setPlaneColorMap((m) => ({ ...m, [selectedPlane.id]: c }))}
          onBack={() => setSelectedPlaneId(null)}
          onStartFolding={() => setIsFolding(true)}
          onToggleFavorite={() => handleToggleFavorite(selectedPlane.id)}
          onUpdateRecord={(updater) => updatePlaneRecord(selectedPlane.id, updater)}
          onDeleteCustom={
            selectedPlane.isCustom ? () => handleDeleteCustomPlane(selectedPlane) : undefined
          }
        />
      </div>
    );
  }

  // 3) Main Hangar Home
  return (
    <div className="min-h-screen bg-craft-paper pb-16">
      {/* Hangar Sky Runway Banner */}
      <header className="bg-hangar-sky border-b-2 border-paper-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Brand & Pilot Greeting */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-3xl bg-skycraft-500 shadow-tactile-sky flex items-center justify-center text-white shrink-0">
                <Plane className="w-9 h-9 -rotate-12" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-paper-50/90 border border-paper-300 px-3 py-0.5 text-xs font-extrabold text-skycraft-600">
                  <span>{rank.emoji}</span>
                  <span>Luka 的飞行员等级：{rank.title}</span>
                </div>
                <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">
                  Luka 的纸飞机机库
                </h1>
                <p className="text-xs sm:text-sm font-bold text-ink-500 mt-0.5">
                  已折成 <strong className="text-meadow-600">{foldedCount}</strong> / {allPlanes.length} 架纸飞机 · 解锁{' '}
                  <strong className="text-sunny-600">{unlockedBadgesCount}</strong> 枚徽章
                </p>
              </div>
            </div>

            {/* Right action buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowBadgesModal(true)}
                className="tactile-btn-paper px-4 py-3 text-sm"
              >
                <Award className="w-4 h-4 text-sunny-500" />
                <span>徽章墙 & 备份</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCustomModal(true)}
                className="tactile-btn-sunny px-4 py-3 text-sm"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>导入爸爸收集的视频</span>
              </button>
            </div>
          </div>

          {/* Hangar collection progress bar */}
          <div className="mt-5 rounded-2xl bg-paper-50/85 border border-paper-300 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-ink-700">
              <Sparkles className="w-4 h-4 text-sunny-500 shrink-0" />
              <span>
                {foldedCount === 0
                  ? '今天先从 1 星「经典标枪号」起飞吧！点任意一架就能 360° 看 3D 模型哦'
                  : `太棒了 Luka！已经收集了 ${foldedCount} 架纸飞机，继续挑战新机型吧！`}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-36 sm:w-44 h-3 rounded-full bg-paper-200 overflow-hidden border border-paper-300">
                <div
                  className="h-full bg-gradient-to-r from-skycraft-500 to-meadow-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (foldedCount / Math.max(1, allPlanes.length)) * 100)}%`,
                  }}
                />
              </div>
              <span className="text-xs font-extrabold text-ink-700">
                {Math.round((foldedCount / Math.max(1, allPlanes.length)) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-6 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `全部机型 (${allPlanes.length})`, icon: null },
                { id: 'unfolded', label: '待挑战', icon: null },
                { id: 'folded', label: `已折过 (${foldedCount})`, icon: CheckCircle2 },
                { id: 'favorite', label: '最喜欢', icon: Heart },
              ] as const
            ).map((tab) => {
              const active = filterTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs sm:text-sm font-extrabold border-2 transition ${
                    active
                      ? 'bg-skycraft-500 text-white border-skycraft-600 shadow-sm'
                      : 'bg-paper-50 text-ink-700 border-paper-300 hover:bg-paper-200/70'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search box */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜飞机名字或昵称..."
              className="w-full rounded-2xl border-2 border-paper-300 bg-paper-50 pl-10 pr-4 py-2 text-sm font-bold text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-skycraft-500"
            />
          </div>
        </div>

        {/* Category + Difficulty sub-filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-extrabold text-ink-500 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> 分类：
          </span>
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`rounded-full px-3 py-1 font-extrabold border transition ${
              categoryFilter === 'all'
                ? 'bg-ink-900 text-white border-ink-900'
                : 'bg-paper-50 text-ink-700 border-paper-300'
            }`}
          >
            全部
          </button>
          {(Object.entries(CATEGORY_META) as [PlaneCategory, (typeof CATEGORY_META)[PlaneCategory]][]).map(
            ([key, meta]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key)}
                className={`rounded-full px-3 py-1 font-extrabold border transition ${
                  categoryFilter === key
                    ? 'bg-ink-900 text-white border-ink-900'
                    : 'bg-paper-50 text-ink-700 border-paper-300 hover:bg-paper-200'
                }`}
              >
                {meta.emoji} {meta.label}
              </button>
            )
          )}

          <span className="ml-2 font-extrabold text-ink-500">难度：</span>
          {(['all', 1, 2, 3, 4, 5] as const).map((lvl) => (
            <button
              key={String(lvl)}
              type="button"
              onClick={() => setDifficultyFilter(lvl)}
              className={`rounded-full px-2.5 py-1 font-extrabold border transition ${
                difficultyFilter === lvl
                  ? 'bg-sunny-500 text-white border-sunny-600'
                  : 'bg-paper-50 text-ink-700 border-paper-300'
              }`}
            >
              {lvl === 'all' ? '不限' : '⭐'.repeat(lvl)}
            </button>
          ))}
        </div>
      </section>

      {/* Hangar Plane Grid */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
        {loading ? (
          <div className="py-20 text-center text-ink-500 font-bold">正在打开 Luka 的机库大门...</div>
        ) : filteredPlanes.length === 0 ? (
          <div className="craft-card p-12 text-center space-y-3">
            <div className="text-4xl">🛩️</div>
            <div className="text-lg font-extrabold text-ink-900">这里还没有符合条件的纸飞机哦</div>
            <p className="text-sm text-ink-500">可以切换筛选条件，或者点右上角导入爸爸收集的视频！</p>
            <button
              type="button"
              onClick={() => {
                setFilterTab('all');
                setCategoryFilter('all');
                setDifficultyFilter('all');
                setSearchQuery('');
              }}
              className="tactile-btn-sky px-5 py-2.5 text-sm mt-2"
            >
              显示全部纸飞机
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPlanes.map((plane) => (
              <PlaneCard
                key={plane.id}
                plane={plane}
                record={records[plane.id]}
                colorId={planeColorMap[plane.id] ?? plane.defaultColorId}
                onSelect={(p) => setSelectedPlaneId(p.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      <CustomPlaneModal
        open={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        onSave={handleSaveCustomPlane}
      />

      <BadgesAndBackupModal
        open={showBadgesModal}
        onClose={() => setShowBadgesModal(false)}
        badges={badges}
        rank={rank}
        foldedCount={foldedCount}
        totalPlanes={allPlanes.length}
        onDataImported={loadData}
      />
    </div>
  );
}

export default App;
