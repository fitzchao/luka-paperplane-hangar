import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Volume2,
  VolumeX,
  Lock,
  Unlock,
  Lightbulb,
  ShieldAlert,
  Camera,
  Star,
  Sparkles,
  Box,
  Layers,
  Play,
  Pause,
  RotateCcw,
  Sun,
} from 'lucide-react';
import type { CompletionPartner, PlaneModel, PlaneRecord } from '../types/plane';
import { CreaseDiagram } from './CreaseDiagram';
import { Plane3DViewer } from './Plane3DViewer';
import {
  getActiveChineseVoice,
  getChineseVoiceOptions,
  getSavedSpeechRate,
  initSpeechVoices,
  isSpeechSupported,
  saveSpeechRate,
  saveVoiceURI,
  speakKidInstruction,
  stopSpeaking,
  type VoiceOption,
} from '../lib/speech';
import { compressImageFile, getVideoBlob } from '../lib/storage';

interface FoldingStudioProps {
  plane: PlaneModel;
  record?: PlaneRecord;
  colorId: string;
  onExit: () => void;
  onComplete: (payload: {
    partner: CompletionPartner;
    nickname?: string;
    rating: number;
    photo?: string;
  }) => Promise<void>;
}

type StudioPhase = 'prep' | 'folding' | 'celebrate';

export const FoldingStudio: React.FC<FoldingStudioProps> = ({
  plane,
  record,
  colorId,
  onExit,
  onComplete,
}) => {
  const [phase, setPhase] = useState<StudioPhase>('prep');
  const [checkedMaterials, setCheckedMaterials] = useState<Record<string, boolean>>({});
  const [stepIdx, setStepIdx] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [voiceOptions, setVoiceOptions] = useState<VoiceOption[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [speechRate, setSpeechRate] = useState<number>(() => getSavedSpeechRate());
  const [kidLock, setKidLock] = useState(true);
  const [showDadTip, setShowDadTip] = useState(true);
  const [peek3D, setPeek3D] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  // Video playback state for custom video planes
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [videoPaused, setVideoPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Celebration form state
  const [partner, setPartner] = useState<CompletionPartner>('with-dad');
  const [nickname, setNickname] = useState(record?.nickname ?? '');
  const [rating, setRating] = useState(record?.rating ?? 5);
  const [capturedPhoto, setCapturedPhoto] = useState<string | undefined>(undefined);
  const [savingDone, setSavingDone] = useState(false);

  const currentStep = plane.steps[stepIdx];
  const isLastStep = stepIdx === plane.steps.length - 1;

  // Load available Chinese voices (handles async voiceschanged on Safari/Chrome)
  useEffect(() => {
    const syncVoices = () => {
      const opts = getChineseVoiceOptions();
      setVoiceOptions(opts);
      const active = getActiveChineseVoice();
      if (active) setSelectedVoiceURI(active.voiceURI);
    };
    syncVoices();
    const cleanup = initSpeechVoices(syncVoices);
    return cleanup;
  }, []);

  // Request iPad/browser Screen Wake Lock while in folding studio
  useEffect(() => {
    let wakeLock: { release: () => Promise<void> } | null = null;
    const req = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        if (nav.wakeLock) {
          wakeLock = await nav.wakeLock.request('screen');
          setWakeLockActive(true);
        }
      } catch {
        setWakeLockActive(false);
      }
    };
    req();
    return () => {
      stopSpeaking();
      wakeLock?.release().catch(() => {});
    };
  }, []);

  // Load local video Blob from IndexedDB if this is a video plane
  useEffect(() => {
    if (plane.mode !== 'video' || !plane.videoKey) return;
    let revokedUrl: string | null = null;
    getVideoBlob(plane.videoKey).then((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        revokedUrl = url;
        setVideoUrl(url);
      }
    });
    return () => {
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [plane.mode, plane.videoKey]);

  // Auto-speak kid instruction on step change
  useEffect(() => {
    if (phase === 'folding' && voiceOn && currentStep?.kidVoice) {
      speakKidInstruction(`第${stepIdx + 1}步。${currentStep.kidVoice}`);
    }
    if (phase === 'celebrate' && voiceOn) {
      speakKidInstruction(`太棒啦 Luka！你成功折好了${plane.name}，快去试飞吧！`);
    }
  }, [phase, stepIdx, voiceOn, currentStep?.kidVoice, plane.name]);

  // Sync video segment start & playback rate on step change
  useEffect(() => {
    if (phase !== 'folding' || plane.mode !== 'video') return;
    const v = videoRef.current;
    if (!v || !currentStep) return;
    const start = currentStep.startTime ?? 0;
    v.currentTime = start;
    v.playbackRate = playbackRate;
    v.play().then(() => setVideoPaused(false)).catch(() => setVideoPaused(true));
  }, [phase, stepIdx, videoUrl, plane.mode, currentStep, playbackRate]);

  // A-B segment auto-loop handler for video steps
  const handleVideoTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !currentStep) return;
    const start = currentStep.startTime ?? 0;
    const end = currentStep.endTime ?? v.duration;
    if (end > start && v.currentTime >= end) {
      v.currentTime = start;
      if (!v.paused) {
        v.play().catch(() => {});
      }
    }
  };

  const handleReplaySegment = () => {
    const v = videoRef.current;
    if (!v || !currentStep) return;
    v.currentTime = currentStep.startTime ?? 0;
    v.playbackRate = playbackRate;
    v.play().then(() => setVideoPaused(false)).catch(() => {});
  };

  const toggleVideoPlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setVideoPaused(false)).catch(() => {});
    } else {
      v.pause();
      setVideoPaused(true);
    }
  };

  const handleNextStep = () => {
    stopSpeaking();
    if (!isLastStep) {
      setStepIdx((i) => i + 1);
      setPeek3D(false);
    } else {
      setPhase('celebrate');
      try {
        confetti({
          particleCount: 95,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#358CE0', '#FFA94D', '#38B27A', '#FF8A80', '#FFE066'],
        });
      } catch {
        // ignore if canvas-confetti unavailable
      }
    }
  };

  const handlePrevStep = () => {
    stopSpeaking();
    if (stepIdx > 0) {
      setStepIdx((i) => i - 1);
      setPeek3D(false);
    }
  };

  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file);
    setCapturedPhoto(dataUrl);
  };

  const handleFinishSave = async () => {
    setSavingDone(true);
    try {
      await onComplete({
        partner,
        nickname: nickname.trim() || undefined,
        rating,
        photo: capturedPhoto,
      });
    } finally {
      setSavingDone(false);
    }
  };

  // ==================== PHASE 1: PRE-FOLD TOOL CHECKLIST ====================
  if (phase === 'prep') {
    const allChecked = plane.materials.every((m) => checkedMaterials[m.id]);

    return (
      <div className="min-h-screen bg-craft-paper flex flex-col justify-between p-4 sm:p-8">
        <div className="max-w-3xl w-full mx-auto">
          <div className="flex items-center justify-between mb-6">
            <button type="button" onClick={onExit} className="tactile-btn-paper px-4 py-2.5 text-sm">
              <ArrowLeft className="w-4 h-4" />
              <span>返回</span>
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sunny-100 border border-sunny-400/50 px-3.5 py-1 text-xs font-extrabold text-sunny-600">
              🛫 起飞前检查 · 准备材料
            </span>
          </div>

          <div className="craft-card p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="text-4xl">🧰</div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
                准备折「{plane.name}」啦！
              </h1>
              <p className="text-sm sm:text-base font-bold text-ink-500">
                请 Luka 和爸爸一起点齐下面的纸张和工具，就可以正式起飞！
              </p>
            </div>

            {/* Paper specification highlight */}
            <div className="rounded-2xl bg-skycraft-50 border-2 border-skycraft-100 p-4 flex flex-wrap items-center justify-around gap-3 text-center">
              <div>
                <div className="text-xs font-bold text-ink-500">纸张尺寸</div>
                <div className="text-base font-extrabold text-skycraft-600">{plane.paperSpec.sizeLabel}</div>
              </div>
              <div className="h-8 w-px bg-skycraft-100 hidden sm:block" />
              <div>
                <div className="text-xs font-bold text-ink-500">比例</div>
                <div className="text-base font-extrabold text-ink-900">{plane.paperSpec.ratio}</div>
              </div>
              <div className="h-8 w-px bg-skycraft-100 hidden sm:block" />
              <div>
                <div className="text-xs font-bold text-ink-500">推荐纸厚</div>
                <div className="text-base font-extrabold text-ink-900">{plane.paperSpec.weightGsm}</div>
              </div>
            </div>

            {/* Interactive tap-to-check items */}
            <div className="space-y-3">
              {plane.materials.map((m) => {
                const checked = Boolean(checkedMaterials[m.id]);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setCheckedMaterials((prev) => ({ ...prev, [m.id]: !prev[m.id] }))
                    }
                    className={`w-full flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${
                      checked
                        ? 'bg-meadow-100/80 border-meadow-500'
                        : m.needsDadHelp
                        ? 'bg-red-50/70 border-red-200 hover:border-red-300'
                        : 'bg-white border-paper-300 hover:border-skycraft-400'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border-2 shrink-0 transition ${
                        checked
                          ? 'bg-meadow-500 border-meadow-600 text-white'
                          : 'bg-paper-100 border-paper-400 text-transparent'
                      }`}
                    >
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-ink-900">{m.label}</span>
                        {m.needsDadHelp && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-stamp-red text-white px-2.5 py-0.5 text-xs font-extrabold">
                            <ShieldAlert className="w-3.5 h-3.5" /> 请爸爸帮忙操作
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-ink-500 mt-0.5">{m.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setPhase('folding')}
              className={`w-full py-5 text-xl ${
                allChecked ? 'tactile-btn-meadow' : 'tactile-btn-sunny'
              }`}
            >
              <Sparkles className="w-6 h-6" />
              <span>{allChecked ? '材料全部就绪！开始第 1 步 🚀' : '准备好了，直接开始第 1 步 →'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== PHASE 3: CELEBRATION & STAMP ====================
  if (phase === 'celebrate') {
    return (
      <div className="min-h-screen bg-craft-paper flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-2xl w-full craft-card p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="text-5xl animate-bounce">🎉✈️🏆</div>
            <h1 className="text-3xl font-extrabold text-ink-900">
              太棒啦 Luka！「{plane.name}」完工！
            </h1>
            <p className="text-sm font-bold text-ink-500">
              盖上今天的飞行员印章，还可以拍张实物照片存进机库纪念册哦！
            </p>
          </div>

          {/* Partner stamp choice */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPartner('with-dad')}
              className={`rounded-2xl border-2 p-4 text-center font-extrabold transition ${
                partner === 'with-dad'
                  ? 'bg-skycraft-100 border-skycraft-500 text-skycraft-600 shadow-sm'
                  : 'bg-paper-50 border-paper-300 text-ink-700'
              }`}
            >
              <div className="text-3xl mb-1">👨‍👦</div>
              <div>和爸爸一起折成</div>
            </button>
            <button
              type="button"
              onClick={() => setPartner('solo')}
              className={`rounded-2xl border-2 p-4 text-center font-extrabold transition ${
                partner === 'solo'
                  ? 'bg-sunny-100 border-sunny-500 text-sunny-600 shadow-sm'
                  : 'bg-paper-50 border-paper-300 text-ink-700'
              }`}
            >
              <div className="text-3xl mb-1">🌟</div>
              <div>Luka 独立完成！</div>
            </button>
          </div>

          {/* Real photo + nickname + stars */}
          <div className="rounded-2xl bg-paper-100 border-2 border-paper-300 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-extrabold text-ink-900">📸 给折好的纸飞机拍张照</div>
                <div className="text-xs text-ink-500">留下 Luka 和作品的珍贵回忆</div>
              </div>
              <label className="tactile-btn-sky px-4 py-2.5 text-xs cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>{capturedPhoto ? '重拍一张' : '打开相机 / 选照片'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoCapture}
                  className="hidden"
                />
              </label>
            </div>

            {capturedPhoto && (
              <img
                src={capturedPhoto}
                alt="Luka 的纸飞机"
                className="w-full max-h-52 object-cover rounded-2xl border-2 border-paper-300"
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-ink-700 mb-1">
                  给这架飞机起个专属昵称（可选）
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="比如：超级蓝闪电"
                  className="w-full rounded-xl border-2 border-paper-300 bg-white px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-ink-700 mb-1">
                  Luka 给它打几颗星？
                </label>
                <div className="flex items-center gap-1 pt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} type="button" onClick={() => setRating(s)} className="p-0.5">
                      <Star
                        className={`w-7 h-7 ${
                          s <= rating ? 'fill-sunny-400 text-sunny-500' : 'text-paper-400'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick launch tip reminder */}
          <div className="rounded-2xl bg-meadow-100/70 border border-meadow-500/40 p-4 text-sm">
            <div className="font-extrabold text-meadow-600 mb-1">🚀 马上试飞小口诀：</div>
            <div className="font-bold text-ink-900">
              {plane.tuning.throwStyle}（{plane.tuning.throwAngle}）。{plane.tuning.trimTip}
            </div>
          </div>

          <button
            type="button"
            disabled={savingDone}
            onClick={handleFinishSave}
            className="w-full tactile-btn-meadow py-4 text-xl"
          >
            <CheckCircle2 className="w-6 h-6" />
            <span>{savingDone ? '正在盖章存档...' : '盖章存入 Luka 的机库！'}</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== PHASE 2: IMMERSIVE STEP-BY-STEP FOLDING STUDIO ====================
  return (
    <div className="min-h-screen bg-craft-paper flex flex-col justify-between">
      {/* Compact top bar with Kid-Lock & Wake-Lock indicator */}
      <header className="px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-2 border-b-2 border-paper-200 bg-paper-50/90 backdrop-blur">
        <div className="flex items-center gap-2">
          {kidLock ? (
            <button
              type="button"
              onClick={() => setKidLock(false)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-paper-200 px-3.5 py-2 text-xs font-extrabold text-ink-700"
              title="当前防误触锁定中，点一下解锁才可退出"
            >
              <Lock className="w-3.5 h-3.5 text-sunny-600" />
              <span>防误触已锁（点击解锁退出）</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onExit();
                }}
                className="tactile-btn-paper px-3.5 py-2 text-xs"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>退出折纸</span>
              </button>
              <button
                type="button"
                onClick={() => setKidLock(true)}
                className="inline-flex items-center gap-1 rounded-2xl bg-skycraft-50 text-skycraft-600 px-3 py-2 text-xs font-bold border border-skycraft-100"
              >
                <Unlock className="w-3.5 h-3.5" /> 重新锁定
              </button>
            </div>
          )}
        </div>

        <div className="hidden md:flex items-center gap-2 text-sm font-extrabold text-ink-900">
          <span>✈️ {plane.name}</span>
          <span className="rounded-full bg-skycraft-100 text-skycraft-600 px-2.5 py-0.5 text-xs">
            第 {stepIdx + 1} / {plane.steps.length} 步
          </span>
        </div>

        <div className="flex items-center gap-2">
          {wakeLockActive && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-sunny-100 text-sunny-600 px-2.5 py-1 text-[11px] font-extrabold">
              <Sun className="w-3.5 h-3.5" /> 屏幕常亮
            </span>
          )}
          {isSpeechSupported() && (
            <div className="relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (voiceOn) stopSpeaking();
                  setVoiceOn((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold border-2 transition ${
                  voiceOn
                    ? 'bg-skycraft-500 text-white border-skycraft-600'
                    : 'bg-paper-100 text-ink-500 border-paper-300'
                }`}
              >
                {voiceOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{voiceOn ? '语音开' : '静音'}</span>
              </button>

              <button
                type="button"
                onClick={() => setVoiceMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-2xl px-3 py-2 text-xs font-extrabold bg-paper-100 text-ink-700 border-2 border-paper-300 hover:bg-paper-200 transition"
              >
                <span>🎙️ 换声音</span>
              </button>

              {voiceMenuOpen && (
                <div className="absolute right-0 top-12 z-40 w-80 rounded-3xl bg-paper-50 border-2 border-paper-300 shadow-craft-lg p-4 space-y-3 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-ink-900">选择语音老师（点击试听）</span>
                    <button
                      type="button"
                      onClick={() => setVoiceMenuOpen(false)}
                      className="text-xs font-bold text-ink-400 hover:text-ink-700"
                    >
                      收起
                    </button>
                  </div>

                  {/* Speed selector */}
                  <div className="flex items-center justify-between gap-2 rounded-2xl bg-paper-100 p-2">
                    <span className="text-xs font-extrabold text-ink-700 pl-1">语速</span>
                    <div className="flex items-center gap-1">
                      {[
                        { label: '慢一点', val: 0.86 },
                        { label: '自然', val: 0.96 },
                        { label: '轻快', val: 1.08 },
                      ].map((spd) => (
                        <button
                          key={spd.val}
                          type="button"
                          onClick={() => {
                            setSpeechRate(spd.val);
                            saveSpeechRate(spd.val);
                            speakKidInstruction(
                              'Luka，这个语速听起来舒服吗？',
                              selectedVoiceURI || undefined,
                              spd.val
                            );
                          }}
                          className={`rounded-xl px-2.5 py-1 text-xs font-extrabold transition ${
                            Math.abs(speechRate - spd.val) < 0.02
                              ? 'bg-skycraft-500 text-white'
                              : 'bg-white text-ink-700 border border-paper-300'
                          }`}
                        >
                          {spd.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Voice list */}
                  <div className="max-h-52 overflow-y-auto space-y-1.5 pr-0.5">
                    {voiceOptions.length === 0 ? (
                      <div className="text-xs text-ink-500 py-2">
                        当前浏览器正在加载系统中文语音，稍后再点试听即可。
                      </div>
                    ) : (
                      voiceOptions.map((opt) => {
                        const active = opt.voiceURI === selectedVoiceURI;
                        return (
                          <button
                            key={opt.voiceURI}
                            type="button"
                            onClick={() => {
                              setSelectedVoiceURI(opt.voiceURI);
                              saveVoiceURI(opt.voiceURI);
                              setVoiceOn(true);
                              speakKidInstruction(
                                '你好呀 Luka！今天我们一起折一架超级帅气的纸飞机吧！',
                                opt.voiceURI,
                                speechRate
                              );
                            }}
                            className={`w-full flex items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left text-xs font-bold border transition ${
                              active
                                ? 'bg-skycraft-50 border-skycraft-500 text-skycraft-600'
                                : 'bg-white border-paper-200 text-ink-700 hover:bg-paper-100'
                            }`}
                          >
                            <span className="truncate">{opt.label}</span>
                            <span className="shrink-0 text-[10px] font-extrabold">
                              {opt.tier === 'natural'
                                ? '🌟 自然'
                                : opt.tier === 'warm'
                                ? '💛 温柔'
                                : '标准'}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <p className="text-[11px] text-ink-500 leading-relaxed bg-sunny-100/60 rounded-xl p-2.5">
                    💡 <strong>iPad / Mac 更甜美音色小贴士</strong>：在系统「设置 → 辅助功能 → 朗读内容 → 声音 → 中文」里免费下载 <strong>增强版 / 优质版</strong> 语音，或者用 Edge 浏览器打开（自带晓伊/晓晓自然女声），声音会像真人讲故事一样好听！
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main iPad landscape-optimized 2-pane workbench */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-3 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left pane: Crease Diagram OR Looping Video OR 3D Peek */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Toggle Diagram vs 3D Finished Reference */}
          <div className="flex items-center justify-between">
            <div className="inline-flex rounded-2xl bg-paper-200 p-1">
              <button
                type="button"
                onClick={() => setPeek3D(false)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                  !peek3D ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-skycraft-500" />
                <span>{plane.mode === 'video' ? '当前步骤视频循环' : '本步折痕示意图'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPeek3D(true)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                  peek3D ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500'
                }`}
              >
                <Box className="w-3.5 h-3.5 text-sunny-500" />
                <span>对照 3D 成品</span>
              </button>
            </div>

            {plane.mode === 'video' && !peek3D && (
              <div className="flex items-center gap-1.5">
                {[0.5, 0.75, 1].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    className={`rounded-xl px-2.5 py-1 text-xs font-extrabold border transition ${
                      playbackRate === rate
                        ? 'bg-sunny-500 text-white border-sunny-600'
                        : 'bg-paper-50 text-ink-700 border-paper-300'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Visual Canvas Area */}
          <div className="flex-1 min-h-[300px] sm:min-h-[380px]">
            {peek3D ? (
              <Plane3DViewer
                archetype={plane.archetype}
                colorId={colorId}
                className="h-full min-h-[320px]"
              />
            ) : plane.mode === 'video' ? (
              <div className="h-full flex flex-col rounded-3xl overflow-hidden border-2 border-paper-300 bg-ink-900 shadow-craft">
                {videoUrl ? (
                  <>
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      playsInline
                      onTimeUpdate={handleVideoTimeUpdate}
                      className="w-full flex-1 max-h-[360px] object-contain bg-black"
                    />
                    <div className="bg-paper-100 px-4 py-2.5 flex items-center justify-between text-xs font-extrabold">
                      <span className="text-skycraft-600">
                        🔁 正在自动循环本步片段（{currentStep?.startTime ?? 0}s → {currentStep?.endTime ?? '结束'}s）
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={toggleVideoPlay}
                          className="inline-flex items-center gap-1 rounded-xl bg-skycraft-500 text-white px-3 py-1.5"
                        >
                          {videoPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                          <span>{videoPaused ? '继续' : '暂停'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleReplaySegment}
                          className="inline-flex items-center gap-1 rounded-xl bg-paper-50 border border-paper-300 px-3 py-1.5 text-ink-700"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> 重播本步
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-paper-200 text-sm font-bold p-6">
                    未找到本机保存的视频文件（可能已被清理，建议重新导入）
                  </div>
                )}
              </div>
            ) : (
              currentStep?.diagram && (
                <CreaseDiagram
                  diagram={currentStep.diagram}
                  colorId={colorId}
                  stepNumber={stepIdx + 1}
                />
              )
            )}
          </div>
        </div>

        {/* Right pane: Kid Voice Instruction + Dad Precision Tip */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="craft-card p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-center">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-skycraft-100 text-skycraft-600 px-3.5 py-1 text-sm font-extrabold">
                第 {stepIdx + 1} 步 / 共 {plane.steps.length} 步
              </span>
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() => speakKidInstruction(currentStep.kidVoice)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sunny-100 text-sunny-600 hover:bg-sunny-400/30 px-3.5 py-1.5 text-xs font-extrabold transition"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>再念一遍给 Luka 听</span>
                </button>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-900 leading-snug">
              {currentStep.title}
            </h2>

            {/* Kid-friendly big readable bubble */}
            <div className="rounded-3xl bg-hangar-sky border-2 border-skycraft-100 p-4 sm:p-5">
              <div className="text-xs font-extrabold text-skycraft-600 mb-1">🗣️ 给 Luka 的小口令</div>
              <p className="text-lg sm:text-xl font-extrabold text-ink-900 leading-relaxed">
                “{currentStep.kidVoice}”
              </p>
            </div>

            {/* Dad precision hint */}
            <div className="rounded-2xl bg-sunny-100/60 border-2 border-sunny-400/40 p-4">
              <button
                type="button"
                onClick={() => setShowDadTip((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-extrabold text-sunny-600"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4" /> 爸爸微调小贴士（易错提醒）
                </span>
                <span>{showDadTip ? '收起' : '展开'}</span>
              </button>
              {showDadTip && (
                <p className="mt-2 text-sm font-bold text-ink-700 leading-relaxed">
                  {currentStep.dadTip}
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Giant Bottom Hands-Free Step Control Dock */}
      <footer className="sticky bottom-0 bg-paper-50/95 backdrop-blur border-t-2 border-paper-300 px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex flex-col gap-3">
          {/* Progress dots */}
          <div className="flex items-center gap-1.5">
            {plane.steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setStepIdx(idx);
                }}
                aria-label={`跳到第 ${idx + 1} 步`}
                className={`h-2.5 flex-1 rounded-full transition-all ${
                  idx < stepIdx
                    ? 'bg-meadow-500'
                    : idx === stepIdx
                    ? 'bg-sunny-500'
                    : 'bg-paper-300'
                }`}
              />
            ))}
          </div>

          {/* Giant touch buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={handlePrevStep}
              className="tactile-btn-paper px-5 sm:px-7 py-4 text-base sm:text-lg disabled:opacity-40"
            >
              ← 上一步
            </button>

            <button
              type="button"
              onClick={handleNextStep}
              className={`flex-1 py-4 sm:py-5 px-6 text-xl sm:text-2xl ${
                isLastStep ? 'tactile-btn-sunny' : 'tactile-btn-meadow'
              }`}
            >
              <CheckCircle2 className="w-7 h-7" />
              <span>
                {isLastStep ? '全部折好啦！起飞庆祝 🎉' : '这一步折好啦 ✓ · 下一步'}
              </span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
