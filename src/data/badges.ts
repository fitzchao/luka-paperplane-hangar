import type { PilotBadge, PlaneModel, PlaneRecord } from '../types/plane';

export function computePilotBadges(
  planes: PlaneModel[],
  records: Record<string, PlaneRecord>
): PilotBadge[] {
  const foldedPlanes = planes.filter((p) => records[p.id]?.folded);
  const foldedCount = foldedPlanes.length;
  const soloCount = foldedPlanes.filter((p) => records[p.id]?.partner === 'solo').length;
  const gliderCount = foldedPlanes.filter((p) => p.category === 'glider').length;
  const stuntCount = foldedPlanes.filter((p) => p.category === 'stunt').length;
  const coolCount = foldedPlanes.filter((p) => p.category === 'cool').length;
  const photoCount = Object.values(records).reduce((sum, r) => sum + (r.photos?.length ?? 0), 0);
  const customCount = planes.filter((p) => p.isCustom).length;

  return [
    {
      id: 'first-flight',
      title: '蓝天见习生',
      subtitle: '折完第 1 架纸飞机',
      emoji: '🐣',
      color: 'from-sky-100 to-blue-50 border-sky-300',
      unlocked: foldedCount >= 1,
      progressText: `${Math.min(foldedCount, 1)} / 1 架`,
    },
    {
      id: 'solo-hero',
      title: '小小独立机长',
      subtitle: 'Luka 独立完成 1 架纸飞机',
      emoji: '🌟',
      color: 'from-amber-100 to-yellow-50 border-amber-300',
      unlocked: soloCount >= 1,
      progressText: `${Math.min(soloCount, 1)} / 1 架`,
    },
    {
      id: 'glider-champ',
      title: '滑翔小冠军',
      subtitle: '完成 2 架滑翔型纸飞机',
      emoji: '🕊️',
      color: 'from-emerald-100 to-green-50 border-emerald-300',
      unlocked: gliderCount >= 2,
      progressText: `${Math.min(gliderCount, 2)} / 2 架`,
    },
    {
      id: 'stunt-master',
      title: '特技飞行员',
      subtitle: '完成 2 架特技纸飞机',
      emoji: '🌀',
      color: 'from-orange-100 to-amber-50 border-orange-300',
      unlocked: stuntCount >= 2,
      progressText: `${Math.min(stuntCount, 2)} / 2 架`,
    },
    {
      id: 'ace-fighter',
      title: '酷炫战机王牌',
      subtitle: '挑战成功 2 架酷炫战机',
      emoji: '🚀',
      color: 'from-purple-100 to-indigo-50 border-purple-300',
      unlocked: coolCount >= 2,
      progressText: `${Math.min(coolCount, 2)} / 2 架`,
    },
    {
      id: 'photo-album',
      title: '机库摄影师',
      subtitle: '给折好的纸飞机拍下 3 张照片',
      emoji: '📸',
      color: 'from-rose-100 to-pink-50 border-rose-300',
      unlocked: photoCount >= 3,
      progressText: `${Math.min(photoCount, 3)} / 3 张`,
    },
    {
      id: 'hangar-collector',
      title: '半壁机库收藏家',
      subtitle: '累计折完 6 架不同纸飞机',
      emoji: '🏅',
      color: 'from-cyan-100 to-sky-50 border-cyan-300',
      unlocked: foldedCount >= 6,
      progressText: `${Math.min(foldedCount, 6)} / 6 架`,
    },
    {
      id: 'grand-captain',
      title: 'Luka 王牌总机长',
      subtitle: '累计折完 12 架纸飞机或导入自定义飞机',
      emoji: '👑',
      color: 'from-yellow-100 to-orange-50 border-yellow-400',
      unlocked: foldedCount >= 12 || (foldedCount >= 10 && customCount >= 1),
      progressText: `${Math.min(foldedCount, 12)} / 12 架`,
    },
  ];
}

export function getPilotRank(foldedCount: number): { title: string; emoji: string; nextAt: number } {
  if (foldedCount >= 12) return { title: '王牌总机长', emoji: '👑', nextAt: 12 };
  if (foldedCount >= 8) return { title: '特级飞行员', emoji: '🎖️', nextAt: 12 };
  if (foldedCount >= 4) return { title: '蓝天小机长', emoji: '✈️', nextAt: 8 };
  if (foldedCount >= 1) return { title: '见习小飞手', emoji: '🛫', nextAt: 4 };
  return { title: '准备起飞的小机长', emoji: '🐣', nextAt: 1 };
}
