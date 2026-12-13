import type { PaperColorOption, PlaneCategory } from '../types/plane';

export const PAPER_COLORS: PaperColorOption[] = [
  {
    id: 'cream',
    name: '经典白纸',
    topHex: '#FFFDF7',
    bottomHex: '#E9DFCC',
    accentHex: '#358CE0',
  },
  {
    id: 'sky',
    name: '晴空蓝',
    topHex: '#7BC3FF',
    bottomHex: '#F3F9FF',
    accentHex: '#1E73C7',
  },
  {
    id: 'sunny',
    name: '阳光橙',
    topHex: '#FFB55E',
    bottomHex: '#FFF5E8',
    accentHex: '#D86A11',
  },
  {
    id: 'meadow',
    name: '草坪绿',
    topHex: '#74D9A6',
    bottomHex: '#EEFCF4',
    accentHex: '#1D8A57',
  },
  {
    id: 'coral',
    name: '草莓红',
    topHex: '#FF8A80',
    bottomHex: '#FFF2F0',
    accentHex: '#D64238',
  },
  {
    id: 'lemon',
    name: '柠檬黄',
    topHex: '#FFE066',
    bottomHex: '#FFFBE6',
    accentHex: '#C78A0A',
  },
  {
    id: 'lavender',
    name: '梦幻紫',
    topHex: '#BCA4FF',
    bottomHex: '#F6F2FF',
    accentHex: '#6F4FD1',
  },
];

export function getPaperColor(id?: string): PaperColorOption {
  return PAPER_COLORS.find((c) => c.id === id) ?? PAPER_COLORS[0];
}

export const CATEGORY_META: Record<
  PlaneCategory,
  { label: string; emoji: string; badgeClass: string; desc: string }
> = {
  dart: {
    label: '极速标枪',
    emoji: '🚀',
    badgeClass: 'bg-skycraft-100 text-skycraft-600 border-skycraft-400/40',
    desc: '飞得笔直又迅速',
  },
  glider: {
    label: '优雅滑翔',
    emoji: '🕊️',
    badgeClass: 'bg-meadow-100 text-meadow-600 border-meadow-500/40',
    desc: '稳稳滑翔滞空久',
  },
  stunt: {
    label: '特技好玩',
    emoji: '🌀',
    badgeClass: 'bg-sunny-100 text-sunny-600 border-sunny-400/50',
    desc: '会回旋或翻跟头',
  },
  cool: {
    label: '酷炫战机',
    emoji: '✈️',
    badgeClass: 'bg-purple-100 text-purple-700 border-purple-300',
    desc: '造型拉风超帅气',
  },
};
