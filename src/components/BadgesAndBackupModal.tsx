import React, { useState } from 'react';
import { X, Download, Upload, Tablet, Award, CheckCircle2 } from 'lucide-react';
import type { PilotBadge } from '../types/plane';
import { exportBackup, importBackup } from '../lib/storage';

interface BadgesAndBackupModalProps {
  open: boolean;
  onClose: () => void;
  badges: PilotBadge[];
  rank: { title: string; emoji: string; nextAt: number };
  foldedCount: number;
  totalPlanes: number;
  onDataImported: () => Promise<void>;
}

export const BadgesAndBackupModal: React.FC<BadgesAndBackupModalProps> = ({
  open,
  onClose,
  badges,
  rank,
  foldedCount,
  totalPlanes,
  onDataImported,
}) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!open) return null;

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const handleExport = async () => {
    try {
      const json = await exportBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `luka-paperplane-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg('备份文件已导出！建议存到 iCloud 云盘里以防清理缓存丢失。');
    } catch {
      setStatusMsg('导出失败，请稍后重试。');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importBackup(text);
      await onDataImported();
      setStatusMsg(`恢复成功！已恢复 ${res.recordsCount} 条打卡与照片记录、${res.customCount} 架自定义飞机。`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : '导入失败，请检查文件格式。');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 backdrop-blur-sm p-3 sm:p-6">
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto craft-card bg-paper-50 p-5 sm:p-7">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 boarding-divider">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sunny-100 border-2 border-sunny-400 flex items-center justify-center text-2xl">
              {rank.emoji}
            </div>
            <div>
              <div className="text-xs font-extrabold text-skycraft-600 uppercase tracking-wider">
                Luka 的专属飞行员执照
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-ink-900">
                {rank.title} · 已解锁 {unlockedCount}/{badges.length} 枚徽章
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="w-10 h-10 rounded-full bg-paper-200 hover:bg-paper-300 flex items-center justify-center text-ink-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress overview */}
        <div className="mt-4 rounded-2xl bg-hangar-sky border-2 border-skycraft-100 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-ink-900">
            <Award className="w-5 h-5 text-sunny-500" />
            <span>
              机库收集进度：{foldedCount} / {totalPlanes} 架纸飞机
            </span>
          </div>
          <div className="w-full sm:w-56 h-3 rounded-full bg-white border border-paper-300 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-skycraft-500 to-meadow-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (foldedCount / Math.max(1, totalPlanes)) * 100)}%` }}
            />
          </div>
        </div>

        {/* Badges grid */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border-2 p-3.5 text-center transition ${
                b.unlocked
                  ? `bg-gradient-to-b ${b.color} shadow-sm`
                  : 'bg-paper-100/70 border-paper-200 opacity-60 grayscale'
              }`}
            >
              <div className="text-3xl mb-1.5">{b.emoji}</div>
              <div className="text-sm font-extrabold text-ink-900">{b.title}</div>
              <div className="text-[11px] text-ink-500 mt-0.5 leading-snug">{b.subtitle}</div>
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-extrabold text-ink-700 border border-paper-300">
                {b.unlocked && <CheckCircle2 className="w-3 h-3 text-meadow-600" />}
                <span>{b.unlocked ? '已解锁' : b.progressText}</span>
              </div>
            </div>
          ))}
        </div>

        {/* iPad PWA install tip + Backup / Restore */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-paper-100 border-2 border-paper-300 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-ink-900">
              <Tablet className="w-4 h-4 text-skycraft-500" />
              <span>如何安装成 iPad 桌面 App？</span>
            </div>
            <ol className="text-xs text-ink-700 space-y-1 list-decimal list-inside leading-relaxed">
              <li>用 iPad 的 <strong>Safari 浏览器</strong>打开本应用网址（部署到 Vercel 等 HTTPS 后离线体验最佳）。</li>
              <li>点击右上角的 <strong>分享图标 ⬆️</strong>。</li>
              <li>往下滑，轻点 <strong>「添加到主屏幕」</strong> 即可像原生 App 一样全屏离线玩！</li>
            </ol>
          </div>

          <div className="rounded-2xl bg-paper-100 border-2 border-paper-300 p-4 space-y-3">
            <div className="text-sm font-extrabold text-ink-900">
              💾 本地成长记录备份与恢复
            </div>
            <p className="text-xs text-ink-500 leading-relaxed">
              所有打卡记录、Luka 的作品照片都保存在当前设备本地，建议每隔一阵子导出备份。
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="tactile-btn-sky px-3.5 py-2 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出备份 JSON</span>
              </button>
              <label className="tactile-btn-paper px-3.5 py-2 text-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>导入恢复</span>
                <input type="file" accept=".json,application/json" onChange={handleImport} className="hidden" />
              </label>
            </div>
            {statusMsg && (
              <div className="text-xs font-bold text-meadow-600 bg-meadow-100/80 rounded-xl px-3 py-2">
                {statusMsg}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
