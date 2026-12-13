export type PlaneCategory = 'glider' | 'dart' | 'stunt' | 'cool';

export type PlaneArchetype =
  | 'classic-dart'
  | 'swallow-glider'
  | 'chubby-wing'
  | 'suzanne-record'
  | 'sky-wing'
  | 'airliner'
  | 'boomerang'
  | 'acrobat-roll'
  | 'twin-tail-fox'
  | 'f15-stealth'
  | 'manta-ray'
  | 'soaring-eagle'
  | 'baby-rocket'
  | 'ring-glider'
  | 'butterfly-glider'
  | 'nakamura-lock'
  | 'harrier-jet'
  | 'bat-wing'
  | 'tumble-wing'
  | 'sky-king'
  | 'space-shuttle'
  | 'concorde'
  | 'b2-stealth'
  | 'star-interceptor'
  | 'avenger'
  | 'dc03'
  | 'paperang'
  | 'helicopter'
  | 'bulldog-dart'
  | 'canard-glider'
  | 'biplane'
  | 'x-wing'
  | 'flat-nose-90s'
  | 'twin-swallow'
  | 'triangle-dart'
  | 'kite-glider'
  | 'courtyard-swallow'
  | 'j20-dragon';

export type FoldingMode = 'diagram' | 'video';

export type CompletionPartner = 'with-dad' | 'solo';

export interface PaperColorOption {
  id: string;
  name: string;
  topHex: string;
  bottomHex: string;
  accentHex: string;
}

export interface PlaneStats {
  distance: number; // 1-5 飞行距离
  hangTime: number; // 1-5 滞空时间
  stunt: number; // 1-5 特技趣味
  durability: number; // 1-5 抗摔耐玩
  difficulty: number; // 1-5 制作难度
}

export interface MaterialItem {
  id: string;
  label: string;
  detail: string;
  needsDadHelp?: boolean; // 剪刀/美工刀/回形针等需要爸爸操作
  icon: 'paper' | 'scissors' | 'tape' | 'clip' | 'ruler' | 'pencil';
}

export interface FlightTuningTip {
  throwStyle: string; // 怎么扔
  throwAngle: string; // 投掷角度
  trimTip: string; // 飞歪/栽跟头怎么微调
}

// Diagram step geometry primitives (coordinate space 0..240 x 0..300)
export interface DiagramPoly {
  points: string; // SVG polygon points
  side: 'front' | 'back' | 'shadow' | 'highlight';
  opacity?: number;
}

export interface DiagramLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: 'valley' | 'mountain' | 'crease' | 'cut';
}

export interface DiagramArrow {
  d: string; // SVG path
  kind?: 'fold' | 'flip' | 'unfold';
  label?: string;
}

export interface DiagramVisual {
  aspect?: 'a4' | 'square' | 'landscape';
  polys: DiagramPoly[];
  lines?: DiagramLine[];
  arrows?: DiagramArrow[];
  badge?: string; // e.g., "翻到背面" / "展开折痕"
}

export interface FoldStep {
  id: string;
  title: string;
  kidVoice: string; // 给 5 岁 Luka 听的童趣口令
  dadTip: string; // 给爸爸看的精准微调/易错提示
  diagram?: DiagramVisual;
  // For custom video planes:
  startTime?: number; // seconds
  endTime?: number; // seconds
}

export interface PlaneModel {
  id: string;
  name: string;
  englishName: string;
  tagline: string;
  story: string; // 纸飞机背后的小故事/趣味科普
  category: PlaneCategory;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  archetype: PlaneArchetype;
  defaultColorId: string;
  paperSpec: {
    sizeLabel: string; // e.g., "A4 纸 (210×297mm)"
    ratio: string; // e.g., "1 : 1.414"
    weightGsm: string; // e.g., "70-80g 普通打印纸"
  };
  materials: MaterialItem[];
  stats: PlaneStats;
  tuning: FlightTuningTip;
  mode: FoldingMode;
  steps: FoldStep[];
  isCustom?: boolean;
  videoKey?: string; // key in IndexedDB videos store
  coverImage?: string; // optional dataURL thumbnail captured from video
  createdAt?: number;
}

export interface PlaneRecord {
  planeId: string;
  folded: boolean;
  foldedCount: number;
  favorite: boolean;
  partner?: CompletionPartner;
  nickname?: string;
  rating?: number; // 1-5 stars from Luka
  bestDistanceMeters?: number;
  photos: string[]; // compressed dataURLs of Luka's real paper planes
  lastFoldedAt?: number;
}

export interface PilotBadge {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  unlocked: boolean;
  progressText: string;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  records: PlaneRecord[];
  customPlanes: PlaneModel[];
}
