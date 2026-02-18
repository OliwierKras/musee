
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  Cpu,
  Construction,
  Zap,
  Activity,
  Wind,
  Gauge,
  Layers,
  Timer,
  Battery,
  ChevronRight,
  Waves,
  Binary,
  AlertTriangle,
} from 'lucide-react';
import cintreImage from '../cintre.png';
import seguinImage from '../MARC SEGUIN.png';
import bowStringImage from '../bow-string.png';
import eiffelImage from '../Gustave Eiffel.png';
import trigerImage from '../CAISSON TRIGER.png';

const SCENES = {
  INTRO: 'INTRO',
  LV1_POPUP: 'LV1_POPUP',
  LV1_GAME: 'LV1_GAME',
  LV1_INTERLUDE: 'LV1_INTERLUDE',
  LV2_POPUP: 'LV2_POPUP',
  LV2_GAME: 'LV2_GAME',
  LV2_INTERLUDE: 'LV2_INTERLUDE',
  LV3_POPUP: 'LV3_POPUP',
  LV3_GAME: 'LV3_GAME',
  LV3_INTERLUDE: 'LV3_INTERLUDE',
  LV4_POPUP: 'LV4_POPUP',
  LV4_GAME: 'LV4_GAME',
  LV4_INTERLUDE: 'LV4_INTERLUDE',
  LV5_POPUP: 'LV5_POPUP',
  LV5_GAME: 'LV5_GAME',
  LV5_INTERLUDE: 'LV5_INTERLUDE',
  OUTRO: 'OUTRO',
};

const HUD = ({ label, value, color = 'text-cyan-400', icon: Icon }) => (
  <div className="bg-slate-900/90 border border-slate-700 px-3 py-1 rounded-xl flex flex-col items-center min-w-[100px] shadow-lg backdrop-blur-md relative overflow-hidden">
    <div className="absolute top-0 left-0 w-full h-0.5 bg-cyan-500 opacity-20" />
    <span className="text-[7px] text-slate-500 font-mono uppercase tracking-[0.2em] mb-0.5 flex items-center gap-1">
      {Icon && <Icon size={10} />} {label}
    </span>
    <span className={`text-sm font-black font-mono tracking-tighter ${color} leading-none uppercase`}>{value}</span>
  </div>
);

const ProgressBar = ({ currentScene, compact = false }) => {
  const steps = ['BOOT', 'CINTRE', 'SEGUIN', 'ARC', 'EIFFEL', 'CAISSON', 'FIN'];
  const getActiveIndex = () => {
    if (currentScene === SCENES.INTRO) return 0;
    if (currentScene.startsWith('LV1')) return 1;
    if (currentScene.startsWith('LV2')) return 2;
    if (currentScene.startsWith('LV3')) return 3;
    if (currentScene.startsWith('LV4')) return 4;
    if (currentScene.startsWith('LV5')) return 5;
    return 6;
  };

  const activeIndex = getActiveIndex();

  return (
    <div className={`w-full flex items-center gap-1 shrink-0 ${compact ? 'mb-2 px-1 max-w-[1200px]' : 'mb-4 px-4 max-w-4xl'}`}>
      {steps.map((step, i) => (
        <div key={step} className="flex-1">
          <div className={`h-1 rounded-full transition-all duration-1000 ${i <= activeIndex ? 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]' : 'bg-slate-800'}`} />
          <div className={`${compact ? 'text-[7px] mt-1' : 'text-[8px] mt-1.5'} font-mono uppercase tracking-widest text-center ${i === activeIndex ? 'text-cyan-400 font-bold animate-pulse' : 'text-slate-700'}`}>
            {step}
          </div>
        </div>
      ))}
    </div>
  );
};

const Modal = ({ title, type, children, onNext }) => (
  <div className="fixed inset-0 bg-[#020617]/95 flex items-center justify-center p-6 z-50 backdrop-blur-xl animate-in fade-in">
    <div className="bg-slate-900 border-2 border-cyan-500/30 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col max-h-[80vh]">
      <div className="bg-slate-800/30 px-8 py-4 border-b border-slate-800 flex justify-between items-center shrink-0">
        <h2 className="text-lg font-black text-white uppercase tracking-tight">{title}</h2>
        <span className="text-[9px] font-mono px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20 uppercase font-bold">{type}</span>
      </div>
      <div className="p-8 text-slate-300 leading-relaxed overflow-y-auto text-base text-justify pr-6">{children}</div>
      <div className="p-6 bg-slate-950/50 border-t border-slate-800 flex justify-end shrink-0">
        <button onClick={onNext} className="group bg-cyan-600 hover:bg-cyan-500 text-white px-10 py-3 rounded-2xl font-black flex items-center gap-4 transition-all active:scale-95 shadow-xl uppercase tracking-widest text-sm">
          SYNCHRONISER <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
        </button>
      </div>
    </div>
  </div>
);

const ImageReveal = ({ src, alt, caption }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-4">
      <button
        onClick={() => setOpen((v) => !v)}
        className="px-4 py-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-sm font-black uppercase tracking-wide hover:bg-cyan-500/20 transition-all"
      >
        {open ? "Masquer l'image" : "Voir l'image"}
      </button>
      {open && (
        <figure className="mt-3 bg-slate-950/60 border border-slate-700 rounded-2xl p-3">
          <img src={src} alt={alt} className="w-full max-h-[320px] object-contain rounded-xl mx-auto" loading="lazy" />
          {caption && <figcaption className="text-slate-400 text-xs mt-2 text-center">{caption}</figcaption>}
        </figure>
      )}
    </div>
  );
};

const Interlude = ({ speaker, text, bullets, onNext }) => (
  <div className="w-full flex-1 min-h-0 flex flex-col items-center justify-start gap-3 pt-4 md:pt-6 pb-3 animate-in fade-in slide-in-from-bottom-6 duration-700 overflow-y-auto">
    <div className="max-w-3xl w-full bg-slate-900/40 border-2 border-slate-800/60 p-4 md:p-6 rounded-[2rem] md:rounded-[2.5rem] relative shadow-2xl backdrop-blur-md">
      <div className="absolute -top-4 md:-top-5 left-1/2 -translate-x-1/2 w-14 h-14 md:w-16 md:h-16 bg-cyan-600 rounded-full flex items-center justify-center border-4 border-slate-950 shadow-xl animate-pulse">
        <Cpu className="text-white" size={30} />
      </div>
      <div className="mt-5 md:mt-6 text-center">
        <h3 className="text-cyan-400 font-mono text-[9px] md:text-[10px] mb-2 md:mb-3 tracking-[0.4em] uppercase font-black">{speaker}</h3>
        <p className="text-lg md:text-2xl text-slate-100 leading-snug mb-5 md:mb-7 px-1 md:px-4 font-serif">"{text}"</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 border-t border-slate-800/50 pt-4 md:pt-6 text-left">
          {bullets.map((b, i) => (
            <div key={i} className="bg-slate-950/60 p-3 md:p-4 rounded-2xl border border-slate-800 transition-all hover:border-cyan-500/30">
              <div className="text-cyan-500 font-black mb-1 flex items-center gap-2 text-[9px] md:text-[10px] tracking-tighter uppercase">
                <Activity size={12} /> RESTAURATION_{i + 1}
              </div>
              <div className="text-slate-400 text-[10px] md:text-[11px] leading-snug font-mono uppercase tracking-widest font-black opacity-80">{b}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
    <button onClick={onNext} className="bg-cyan-900/10 hover:bg-cyan-900/30 text-cyan-400 px-8 md:px-14 py-2.5 md:py-4 rounded-full font-black border-2 border-cyan-500/20 transition-all flex items-center gap-3 md:gap-5 uppercase tracking-[0.16em] md:tracking-[0.25em] shadow-2xl hover:scale-105 active:scale-95 text-xs md:text-sm">
      FRAGMENT SUIVANT <ChevronRight size={22} />
    </button>
  </div>
);

const GameGuide = ({ title, steps }) => (
  <div className="w-full max-w-[1200px] bg-slate-900/45 border border-slate-800 rounded-2xl px-4 py-3 shrink-0">
    <p className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.2em] text-cyan-400 mb-2 font-black">{title}</p>
    <div className="grid md:grid-cols-3 gap-2">
      {steps.map((step, i) => (
        <p key={step} className="text-[10px] md:text-[11px] text-slate-300 leading-snug">
          <span className="text-cyan-400 font-black mr-1">{i + 1}.</span>
          {step}
        </p>
      ))}
    </div>
  </div>
);

const Level1Engine = ({ onComplete }) => {
  const canvasRef = useRef(null);
  const [step, setStep] = useState(1);
  const [sector, setSector] = useState(0);
  const scrollX = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frame;
    let hudTick = 0;

    const player = { x: 100, y: 300, w: 26, h: 26, vx: 0, vy: 0, grounded: false };
    const worldWidth = 3600;
    const gravity = 0.8;
    const platforms = [
      { x: 0, y: 550, w: 700, h: 60 },
      { x: 800, y: 480, w: 250, h: 25, wood: true, visible: step >= 1 },
      { x: 1100, y: 400, w: 250, h: 25, wood: true, moving: true, range: 250, initialX: 1100, speed: 0.002, vx: 0, visible: step >= 1 },
      { x: 1450, y: 460, w: 300, h: 25, wood: true, visible: step >= 2 },
      { x: 1850, y: 380, w: 250, h: 25, wood: true, visible: step >= 2 },
      { x: 2350, y: 320, w: 250, h: 25, wood: true, visible: step >= 3 },
      { x: 2750, y: 420, w: 250, h: 25, wood: true, moving: true, range: 350, initialX: 2750, speed: 0.0025, vx: 0, visible: step >= 3 },
      { x: 3400, y: 260, w: 150, h: 25, finish: true },
    ];
    const fragments = [
      { x: 1250, y: 220, type: 1, collected: false },
      { x: 2050, y: 240, type: 2, collected: false },
      { x: 2850, y: 240, type: 3, collected: false },
    ];

    const keys = {};
    const onKey = (e) => { keys[e.key.toLowerCase()] = e.type === 'keydown'; };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    const loop = (time) => {
      const activePlatforms = platforms.filter((p) => p.visible !== false);
      if (keys.arrowleft || keys.q || keys.a) player.vx = -8;
      else if (keys.arrowright || keys.d) player.vx = 8;
      else player.vx *= 0.82;

      if ((keys.arrowup || keys.z || keys.w || keys[' ']) && player.grounded) { player.vy = -16; player.grounded = false; }

      player.vy += gravity;
      player.x += player.vx;
      player.y += player.vy;

      activePlatforms.forEach((p) => {
        if (p.moving) {
          const oldX = p.x;
          p.x = p.initialX + Math.sin(time * p.speed) * p.range;
          p.vx = p.x - oldX;
        }
      });

      let wasGrounded = false;
      activePlatforms.forEach((p) => {
        if (player.x + player.w > p.x && player.x < p.x + p.w && player.y + player.h > p.y && player.y + player.h < p.y + player.vy + 12 && player.vy >= 0) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.grounded = true;
          wasGrounded = true;
          if (p.moving) player.x += p.vx || 0;
          if (p.finish && step >= 4) onComplete();
        }
      });

      if (!wasGrounded) player.grounded = false;

      fragments.forEach((f) => {
        if (!f.collected && f.type === step && Math.hypot(player.x - f.x, player.y - f.y) < 60) {
          f.collected = true;
          setStep((s) => s + 1);
        }
      });

      if (player.y > 650) { player.x = 100; player.y = 300; player.vx = 0; player.vy = 0; }
      if (player.x < 0) player.x = 0;
      if (player.x > worldWidth - player.w) player.x = worldWidth - player.w;

      scrollX.current += (Math.max(0, Math.min(worldWidth - 800, player.x - 400)) - scrollX.current) * 0.1;
      hudTick = (hudTick + 1) % 6;
      if (hudTick === 0) {
        setSector(Math.max(0, Math.min(100, Math.round((scrollX.current / 2800) * 100))));
      }

      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, 800, 600);
      ctx.save();
      ctx.translate(-scrollX.current, 0);

      activePlatforms.forEach((p) => {
        if (p.finish) ctx.fillStyle = step >= 4 ? '#10b981' : '#1e293b';
        else if (p.wood) { ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5; }
        else ctx.fillStyle = '#334155';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        if (p.wood) ctx.strokeRect(p.x, p.y, p.w, p.h);
      });

      fragments.forEach((f) => {
        if (!f.collected && f.type === step) {
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(f.x, f.y, 18, 0, 6.28);
          ctx.fill();
        }
      });

      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.restore();
      frame = requestAnimationFrame(loop);
    };

    loop(0);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    };
  }, [step, onComplete]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 overflow-hidden shrink-0">
      <div className="flex gap-6 shrink-0">
        <HUD label="Secteur" value={`${sector}%`} icon={Layers} />
        <HUD label="Chantier" value={step === 1 ? 'CINTRES' : step === 2 ? 'ARC' : 'CLÉ'} color="text-yellow-500" icon={Construction} />
      </div>
      <div className="relative border-4 border-slate-800 rounded-3xl overflow-hidden aspect-[4/3] w-full max-w-[1200px] max-h-[70vh] bg-slate-950 shadow-2xl shrink min-h-0">
        <canvas ref={canvasRef} width={800} height={600} className="w-full h-full block" />
      </div>
      <GameGuide
        title="Niveau 1 - Restaurer le cintre"
        steps={[
          'Déplace-toi avec Flèches ou QD, saute avec Haut/Z/W/Espace.',
          "Récupère les 3 fragments orange dans l'ordre pour débloquer la plateforme finale.",
          "Atterris sur la plateforme verte d'arrivée après les 3 fragments pour valider.",
        ]}
      />
    </div>
  );
};

const Level2Engine = ({ onComplete }) => {
  const canvasRef = useRef(null);
  const [cables, setCables] = useState([]);
  const [trainX, setTrainX] = useState(-500);
  const [stress, setStress] = useState(0);
  const [phase, setPhase] = useState('build');
  const [imbalanceScore, setImbalanceScore] = useState(0);
  const [status, setStatus] = useState("Configure les câbles puis lance la simulation.");
  const [breakFx, setBreakFx] = useState(null);
  const [breakTick, setBreakTick] = useState(0);
  const resetTimeoutRef = useRef(null);
  const points = useMemo(() => {
    const anchors = [];
    for (let x = 120; x <= 680; x += 40) anchors.push({ x, y: 450 });
    return anchors;
  }, []);
  const minCables = 10;
  const maxCables = 15;
  const minPerZone = 2;
  const failureThreshold = 78;
  const recommendedPattern = useMemo(() => [0, 2, 4, 5, 6, 8, 9, 11, 12, 13], []);

  const zoneStats = useMemo(() => {
    const left = cables.filter((idx) => points[idx].x < 300).length;
    const center = cables.filter((idx) => points[idx].x >= 300 && points[idx].x <= 500).length;
    const right = cables.filter((idx) => points[idx].x > 500).length;
    return { left, center, right };
  }, [cables, points]);

  const launchReady =
    cables.length >= minCables &&
    cables.length <= maxCables &&
    zoneStats.left >= minPerZone &&
    zoneStats.center >= minPerZone &&
    zoneStats.right >= minPerZone;

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!breakFx) return;
    let raf = 0;
    let lastTick = 0;
    const step = (t) => {
      if (t - lastTick > 33) {
        setBreakTick(t);
        lastTick = t;
      }
      if (t - breakFx.start < 720) {
        raf = requestAnimationFrame(step);
      } else {
        setBreakFx(null);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [breakFx]);

  useEffect(() => {
    if (phase !== 'sim') return;
    let frame;
    let x = -120;
    let peakStress = 0;

    const failRun = (currentX) => {
      const near = cables.filter((idx) => Math.abs(points[idx].x - currentX) < 120);
      const fallback = cables.length ? cables[Math.floor(cables.length / 2)] : null;
      const snapped = near.length ? near[Math.floor(Math.random() * near.length)] : fallback;
      if (snapped !== null) {
        setBreakFx({ idx: snapped, x: points[snapped].x, y: points[snapped].y, start: performance.now() });
      }
      setPhase('failed');
      setStatus('Échec: câble rompu sous surcharge. Recompose les câbles.');
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = setTimeout(() => {
        setPhase('build');
        setStress(0);
        setTrainX(-500);
        setImbalanceScore(0);
        setStatus("Configure les câbles puis lance la simulation.");
      }, 760);
    };

    const loop = (time = 0) => {
      const baseSpeed = 3.6;
      const jitter = Math.sin((time + x * 4) * 0.012) * 1.15;
      x += baseSpeed + jitter;
      setTrainX(x);

      const leftLoad = cables.filter((idx) => points[idx].x < 400).length;
      const rightLoad = cables.filter((idx) => points[idx].x > 400).length;
      const imbalance = Math.abs(leftLoad - rightLoad);
      setImbalanceScore(imbalance);

      const nearbyDemand = points.filter((point) => x > point.x - 130 && x < point.x + 130).length * 17;
      const supportNearTrain = cables.filter((idx) => points[idx].x > x - 130 && points[idx].x < x + 130).length * 22;
      const gust = 6 + Math.abs(Math.sin(time * 0.006 + x * 0.04)) * 14;
      const resonance = x > 430 && x < 730 ? 12 : 0;
      const spreadPenalty =
        (zoneStats.left < minPerZone ? 12 : 0) +
        (zoneStats.center < minPerZone ? 16 : 0) +
        (zoneStats.right < minPerZone ? 12 : 0);

      const sorted = [...cables].sort((a, b) => a - b);
      let adjacentPairs = 0;
      for (let i = 1; i < sorted.length; i += 1) {
        if (sorted[i] - sorted[i - 1] === 1) adjacentPairs += 1;
      }
      const clusteringPenalty = adjacentPairs * 2;
      const nextStress = Math.min(
        100,
        Math.max(0, nearbyDemand + gust + resonance + imbalance * 9 + spreadPenalty + clusteringPenalty - supportNearTrain)
      );

      peakStress = Math.max(peakStress, nextStress);
      setStress(peakStress);

      if (peakStress >= failureThreshold) {
        failRun(x);
        return;
      }

      if (x > 930) {
        setStatus('Succès: franchissement validé.');
        onComplete();
        return;
      }

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [phase, cables, onComplete, points, zoneStats.left, zoneStats.center, zoneStats.right]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, 800, 600);
    ctx.fillStyle = 'rgba(244,63,94,0.12)';
    ctx.fillRect(330, 340, 140, 180);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(40, 450, 720, 30);

    cables.forEach((idx) => {
      const isSnapped = breakFx && breakFx.idx === idx;
      if (isSnapped) return;
      ctx.strokeStyle = phase === 'sim' && Math.abs(points[idx].x - trainX) < 120 ? '#f43f5e' : '#06b6d4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(points[idx].x < 400 ? 100 : 700, 120);
      ctx.lineTo(points[idx].x, points[idx].y);
      ctx.stroke();
    });

    if (phase === 'sim') {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(trainX, 425, 90, 25);
    }

    points.forEach((point, i) => {
      ctx.fillStyle = cables.includes(i) ? '#06b6d4' : '#1e293b';
      ctx.beginPath();
      ctx.arc(point.x, point.y, 6, 0, 6.28);
      ctx.fill();
    });

    if (breakFx) {
      const age = Math.max(0, Math.min(1, (breakTick - breakFx.start) / 720));
      const alpha = 1 - age;
      for (let i = 0; i < 18; i += 1) {
        const angle = (i / 18) * Math.PI * 2 + i * 0.25;
        const dist = (22 + (i % 5) * 8) * age;
        const px = breakFx.x + Math.cos(angle) * dist;
        const py = breakFx.y + Math.sin(angle) * dist - age * 24;
        ctx.fillStyle = `rgba(244,63,94,${alpha})`;
        ctx.fillRect(px, py, 3, 3);
      }
      ctx.fillStyle = `rgba(248,113,113,${alpha})`;
      ctx.font = 'bold 16px monospace';
      ctx.fillText('CABLE ROMPU', breakFx.x - 52, breakFx.y - 18);
    }
  }, [cables, trainX, phase, points, breakFx, breakTick]);

  return (
    <div className="w-full flex flex-col items-center justify-center gap-2 md:gap-3 shrink-0 overflow-hidden">
      <div className="flex gap-3 md:gap-6 flex-wrap justify-center">
        <HUD label="Tension" value={`${Math.round(stress)}%`} color={stress > failureThreshold ? 'text-red-500' : 'text-cyan-400'} icon={Waves} />
        <HUD label="Câbles" value={`${cables.length}/${maxCables}`} icon={Battery} />
        <HUD label="Asymétrie" value={`${imbalanceScore}`} color={imbalanceScore > 2 ? 'text-red-500' : 'text-cyan-400'} icon={Binary} />
        <HUD label="Objectif" value="1 PASSAGE" color="text-cyan-400" icon={Layers} />
      </div>
      <div className="relative border-4 border-slate-800 rounded-3xl overflow-hidden aspect-[4/3] w-full max-w-[1200px] max-h-[52vh] bg-slate-950 shrink min-h-0 shadow-2xl">
        <canvas ref={canvasRef} width={800} height={600} className="w-full h-full block" />
      </div>
      <div className="flex gap-1 justify-center flex-wrap shrink-0 px-2 md:px-8">
        {points.map((_, i) => (
          <button
            key={i}
            onClick={() =>
              setCables((prev) => (prev.includes(i) ? prev.filter((c) => c !== i) : prev.length < maxCables ? [...prev, i] : prev))
            }
            className={`w-9 h-9 rounded-xl font-mono text-[10px] border-2 transition-all ${cables.includes(i) ? 'bg-cyan-600 border-cyan-400 text-white shadow-lg scale-110' : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-cyan-500'}`}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-slate-400 text-center">
        Conditions de lancement: {minCables} à {maxCables} câbles et au moins {minPerZone} par zone (G/C/D).
      </p>
      <button
        disabled={!launchReady || phase !== 'build'}
        onClick={() => {
          setStatus("Simulation en cours...");
          setPhase('sim');
        }}
        className={`w-full max-w-[1200px] py-3 md:py-4 rounded-[1.5rem] font-black uppercase transition-all text-xs shrink-0 ${launchReady && phase === 'build' ? 'bg-green-600 text-white shadow-xl' : 'bg-slate-800 text-slate-600'}`}
      >
        {phase === 'sim' ? 'SIMULATION EN COURS...' : phase === 'failed' ? 'CÂBLE ROMPU...' : 'LANCER LA SIMULATION CRITIQUE'}
      </button>
      <p className="text-[10px] text-slate-300 text-center">{status}</p>
      <button
        onClick={() => setCables(recommendedPattern)}
        disabled={phase !== 'build'}
        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wide border transition-all ${
          phase === 'build'
            ? 'border-cyan-500/40 text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20'
            : 'border-slate-700 text-slate-500 bg-slate-900/40'
        }`}
      >
        APPLIQUER CONFIG CONSEILLÉE
      </button>
      <div className="hidden xl:block w-full">
        <GameGuide
          title="Niveau 2 - Équilibrer la suspension"
          steps={[
            `Place entre ${minCables} et ${maxCables} câbles, avec minimum ${minPerZone} à gauche, ${minPerZone} au centre et ${minPerZone} à droite.`,
            'Évite les câbles trop regroupés: la tension monte vite quand le train passe sur une zone dense.',
            `Réussite = le train traverse une fois sans dépasser ${failureThreshold}% de tension.`,
          ]}
        />
      </div>
    </div>
  );
};

const Level3Engine = ({ onComplete }) => {
  const [balance, setBalance] = useState(50);
  const [target, setTarget] = useState(50);
  const [time, setTime] = useState(25);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (success) return;

    const itv = setInterval(() => {
      setTarget((prev) => Math.max(15, Math.min(85, prev + (Math.random() - 0.5) * 25)));
    }, 1000);

    const timerItv = setInterval(() => {
      if (Math.abs(balance - target) < 6) {
        setTime((prev) => (prev <= 0 ? (setSuccess(true), setTimeout(onComplete, 2000), 0) : prev - 1));
      } else {
        setTime(25);
      }
    }, 1000);

    return () => {
      clearInterval(itv);
      clearInterval(timerItv);
    };
  }, [balance, target, success, onComplete]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-8 overflow-hidden shrink-0">
      <div className="flex gap-10 shrink-0">
        <HUD label="Stable" value={time > 0 ? `${time}s` : 'VERROUILLÉ'} color={time < 10 ? 'text-red-500 animate-pulse' : 'text-green-500'} icon={Timer} />
      </div>
      <div className="relative w-full max-w-[600px] h-[220px] flex items-end justify-center shrink-0 drop-shadow-[0_0_50px_rgba(6,182,212,0.3)]">
        <svg width="500" height="250" viewBox="0 0 500 250">
          <path d={`M 0 200 Q 250 ${200 - target * 2.8} 500 200`} stroke="#1e293b" fill="none" strokeWidth="18" strokeDasharray="20,10" />
          <path d={`M 0 200 Q 250 ${200 - balance * 2.8} 500 200`} stroke="#06b6d4" fill="none" strokeWidth="14" className="transition-all duration-300" />
          <line x1="0" y1="200" x2="500" y2="200" stroke="#f43f5e" strokeWidth="12" />
        </svg>
      </div>
      <div className="w-full max-w-xl space-y-6 px-12 z-10 shrink-0 text-center">
        <div className="flex justify-between text-[11px] font-mono text-cyan-500 uppercase font-black">
          <span>Compression : {Math.round(balance)}%</span>
          <span>Vibration : {Math.round(target)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={balance}
          onChange={(e) => setBalance(parseInt(e.target.value, 10))}
          className="w-full h-8 bg-slate-800 rounded-full appearance-none accent-cyan-500 cursor-pointer shadow-inner border-4 border-slate-700"
        />
      </div>
      <GameGuide
        title="Niveau 3 - Stabiliser l'arc Bow-String"
        steps={[
          "Ajuste le curseur pour aligner Compression sur Vibration en continu.",
          "Tu dois rester dans la zone de précision (écart inférieur à 6) pendant 25 secondes.",
          "Si l'écart devient trop grand, le compteur repart à 25 secondes.",
        ]}
      />
    </div>
  );
};

const Level4Engine = ({ onComplete }) => {
  const [grid, setGrid] = useState(Array(12).fill(false));
  const [stress, setStress] = useState(0);
  const [hold, setHold] = useState(0);
  const [breaches, setBreaches] = useState(0);
  const [success, setSuccess] = useState(false);
  const [criticalNodes, setCriticalNodes] = useState([1, 10]);
  const holdTarget = 6;

  const pickCriticalPair = useCallback((exclude = []) => {
    const available = Array.from({ length: 12 }, (_, idx) => idx).filter((idx) => !exclude.includes(idx));
    const first = available[Math.floor(Math.random() * available.length)];
    const secondPool = available.filter((idx) => idx !== first);
    const second = secondPool[Math.floor(Math.random() * secondPool.length)];
    return [first, second];
  }, []);

  useEffect(() => {
    if (success) return;
    const itv = setInterval(() => {
      setCriticalNodes((prev) => pickCriticalPair(prev));
    }, 2400);
    return () => clearInterval(itv);
  }, [success, pickCriticalPair]);

  useEffect(() => {
    if (success) return;
    const itv = setInterval(() => {
      const activeCount = grid.filter(Boolean).length;
      const rows = [
        grid.slice(0, 4).filter(Boolean).length,
        grid.slice(4, 8).filter(Boolean).length,
        grid.slice(8, 12).filter(Boolean).length,
      ];
      const rowBalance = Math.abs(rows[0] - rows[1]) + Math.abs(rows[1] - rows[2]);
      const criticalOnline = criticalNodes.every((idx) => grid[idx]);
      const criticalPenalty = criticalOnline ? 0 : 7.8;
      const gust = Math.random() < 0.24 ? 3.2 : 0;
      const nextStress = Math.min(100, Math.max(0, stress + 3.4 - activeCount / 2.7 + rowBalance * 0.9 + criticalPenalty + gust));

      setStress(nextStress);

      if (activeCount === 12 && criticalOnline && nextStress < 80) {
        const nextHold = Math.min(holdTarget, hold + 0.35);
        setHold(nextHold);
        if (nextHold >= holdTarget) {
          setSuccess(true);
          setTimeout(onComplete, 1800);
          return;
        }
      } else {
        setHold((prev) => Math.max(0, prev - (criticalOnline ? 0.5 : 0.8)));
      }

      if (activeCount > 0 && Math.random() < (criticalOnline ? 0.12 : 0.2)) {
        const activeIdx = grid.map((isOn, idx) => (isOn ? idx : -1)).filter((idx) => idx >= 0);
        const rupture = activeIdx[Math.floor(Math.random() * activeIdx.length)];
        setGrid((prev) => {
          const next = [...prev];
          next[rupture] = false;
          return next;
        });
        setBreaches((prev) => prev + 1);
      }

      if (nextStress >= 100) {
        setStress(0);
        setGrid(Array(12).fill(false));
        setHold(0);
        setBreaches(0);
        setCriticalNodes(pickCriticalPair());
      }
    }, 400);
    return () => clearInterval(itv);
  }, [grid, stress, hold, success, criticalNodes, onComplete, pickCriticalPair]);

  const toggle = (i) => {
    if (success || stress >= 100) return;
    const newGrid = [...grid];
    newGrid[i] = !newGrid[i];
    setGrid(newGrid);
  };

  return (
    <div className="w-full flex flex-col items-center justify-center gap-8 shrink-0 overflow-hidden">
      <div className="flex gap-10 shrink-0">
        <HUD label="Stress Eiffel" value={`${Math.round(stress)}%`} color={stress > 75 ? 'text-red-500' : 'text-cyan-400'} icon={Wind} />
        <HUD label="Nœuds" value={`${grid.filter(Boolean).length}/12`} icon={Binary} />
        <HUD label="Verrouillage" value={`${Math.round((hold / holdTarget) * 100)}%`} color={hold > holdTarget * 0.6 ? 'text-green-500' : 'text-yellow-500'} icon={Timer} />
        <HUD
          label="Critiques"
          value={criticalNodes.filter((idx) => grid[idx]).length === 2 ? 'OK' : `${criticalNodes.filter((idx) => grid[idx]).length}/2`}
          color={criticalNodes.every((idx) => grid[idx]) ? 'text-green-500' : 'text-yellow-400'}
          icon={Construction}
        />
        <HUD label="Brèches" value={`${breaches}`} color={breaches > 5 ? 'text-red-500' : 'text-cyan-400'} icon={AlertTriangle} />
      </div>
      <div className="grid grid-cols-4 gap-6 p-10 bg-slate-900/60 rounded-[3rem] border-4 border-slate-800 shadow-2xl">
        {grid.map((active, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            className={`w-20 h-20 rounded-2xl border-4 transition-all flex items-center justify-center ${
              active ? 'bg-cyan-600 border-white shadow-[0_0_30px_#06b6d4]' : 'bg-slate-950 border-slate-800 animate-pulse hover:border-cyan-800'
            } ${criticalNodes.includes(i) ? (active ? 'ring-2 ring-amber-300' : 'border-amber-500') : ''}`}
          >
            {active ? <ShieldCheck className="text-white" size={32} /> : <Construction className="text-slate-700" size={28} />}
          </button>
        ))}
      </div>
      <GameGuide
        title="Niveau 4 - Treillis Eiffel sous contraintes"
        steps={[
          'Active les 12 nœuds pour former une structure complète.',
          "Maintiens en permanence les 2 nœuds critiques (bord ambre), sinon le stress explose.",
          'Conserve la stabilité pendant 6 secondes malgré les ruptures aléatoires.',
        ]}
      />
    </div>
  );
};

const Level5Engine = ({ onComplete }) => {
  const canvasRef = useRef(null);
  const [ox, setOx] = useState(100);
  const [pressure, setPressure] = useState(0);
  const [impacts, setImpacts] = useState(0);
  const [dockProgress, setDockProgress] = useState(0);
  const [valvesOpen, setValvesOpen] = useState(0);
  const [stability, setStability] = useState(0);
  const WORLD_W = 1100;
  const WORLD_H = 820;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frame;
    let oxygen = 100;
    let hudTick = 0;
    let done = false;
    let impactCount = 0;
    let dock = 0;
    let stableZone = 0;
    const pointer = { x: 60, y: 60 };
    const player = { x: 60, y: 60, r: 20, vx: 0, vy: 0 };
    const goal = { x: 1030, y: 740, r: 62 };
    const valves = [
      { x: 190, y: 150, r: 24, opened: false },
      { x: 430, y: 300, r: 24, opened: false },
      { x: 720, y: 500, r: 24, opened: false },
      { x: 930, y: 220, r: 24, opened: false },
    ];
    const currentBands = [
      { baseY: 160, amp: 70, speed: 0.002, force: 0.35 },
      { baseY: 330, amp: 62, speed: 0.0016, force: -0.32 },
      { baseY: 530, amp: 58, speed: 0.0013, force: 0.29 },
      { baseY: 700, amp: 52, speed: 0.001, force: -0.28 },
    ];
    const mines = Array.from({ length: 10 }, (_, idx) => ({
      x: 120 + idx * 96,
      y: 100 + (idx % 5) * 136,
      r: 18 + (idx % 2) * 4,
      vx: (idx % 2 === 0 ? 1 : -1) * (1.5 + idx * 0.25),
      vy: (idx % 3 === 0 ? 1.05 : -0.9) * (1 + idx * 0.08),
      lastHitAt: -9999,
    }));

    const syncPointer = (clientX, clientY) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = (clientX - r.left) * (WORLD_W / r.width);
      pointer.y = (clientY - r.top) * (WORLD_H / r.height);
    };

    const onMouseMove = (e) => syncPointer(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      syncPointer(touch.clientX, touch.clientY);
      e.preventDefault();
    };

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('touchstart', onTouchMove, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });

    const loop = (time = 0) => {
      let currentDriftX = 0;
      const surge = 1 + Math.max(0, Math.sin(time * 0.0013 + player.x * 0.003)) * 0.45;
      currentBands.forEach((band, idx) => {
        const centerY = band.baseY + Math.sin(time * band.speed + idx * 0.8) * band.amp;
        const distY = Math.abs(player.y - centerY);
        if (distY < 85) {
          const influence = (85 - distY) / 85;
          currentDriftX += influence * band.force * (1 + Math.sin(time * 0.004 + idx) * 0.35) * surge;
        }
      });

      const pullX = Math.sin(time * 0.0014 + player.y * 0.012) * 0.12;
      const pullY = 0.07 + Math.cos(time * 0.001 + player.x * 0.01) * 0.05;

      player.vx += (pointer.x - player.x) * 0.022 + pullX + currentDriftX;
      player.vy += (pointer.y - player.y) * 0.022 + pullY;
      player.vx *= 0.88;
      player.vy *= 0.88;
      player.x += player.vx;
      player.y += player.vy;

      if (player.x < player.r) { player.x = player.r; player.vx *= -0.2; }
      if (player.x > WORLD_W - player.r) { player.x = WORLD_W - player.r; player.vx *= -0.2; }
      if (player.y < player.r) { player.y = player.r; player.vy *= -0.2; }
      if (player.y > WORLD_H - player.r) { player.y = WORLD_H - player.r; player.vy *= -0.2; }

      let openedCount = 0;
      valves.forEach((valve) => {
        if (!valve.opened && Math.hypot(player.x - valve.x, player.y - valve.y) < player.r + valve.r + 6) {
          valve.opened = true;
          oxygen = Math.min(100, oxygen + 4);
        }
        if (valve.opened) openedCount += 1;
      });

      oxygen -= 0.24 + (player.y / WORLD_H) * 0.08 + Math.abs(currentDriftX) * 0.32 + (surge - 1) * 0.12;
      if (openedCount < valves.length && Math.hypot(player.x - goal.x, player.y - goal.y) < 130) {
        oxygen -= 0.26;
      }

      mines.forEach((mine) => {
        mine.x += mine.vx;
        mine.y += mine.vy;
        if (mine.x < mine.r || mine.x > WORLD_W - mine.r) mine.vx *= -1;
        if (mine.y < mine.r || mine.y > WORLD_H - mine.r) mine.vy *= -1;

        const d = Math.hypot(player.x - mine.x, player.y - mine.y);
        if (d < player.r + mine.r && time - mine.lastHitAt > 220) {
          mine.lastHitAt = time;
          oxygen = Math.max(0, oxygen - (16 + player.y / 68));
          impactCount += 1;
          player.vx += (player.x - mine.x) * 0.06;
          player.vy += (player.y - mine.y) * 0.06;
        }
      });

      if (oxygen <= 0 || impactCount >= 6) {
        oxygen = 100;
        player.x = 60;
        player.y = 60;
        player.vx = 0;
        player.vy = 0;
        dock = 0;
        stableZone = 0;
        impactCount = Math.max(0, impactCount - 1);
        valves.forEach((valve) => {
          valve.opened = false;
        });
        openedCount = 0;
      }

      const goalDist = Math.hypot(player.x - goal.x, player.y - goal.y);
      if (openedCount === valves.length && goalDist < 84 && oxygen > 20) {
        dock = Math.min(1, dock + 0.014);
        stableZone = Math.min(1, stableZone + 0.011);
      } else {
        dock = Math.max(0, dock - 0.03);
        stableZone = Math.max(0, stableZone - 0.03);
      }

      if (!done && dock >= 1 && stableZone >= 1) {
        done = true;
        onComplete();
        return;
      }

      hudTick = (hudTick + 1) % 4;
      if (hudTick === 0) {
        setOx(oxygen);
        setPressure(Math.round(player.y / 7));
        setImpacts(impactCount);
        setDockProgress(Math.round(dock * 100));
        setValvesOpen(openedCount);
        setStability(Math.round(stableZone * 100));
      }

      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      currentBands.forEach((band, idx) => {
        const centerY = band.baseY + Math.sin(time * band.speed + idx * 0.8) * band.amp;
        ctx.strokeStyle = idx === 0 ? 'rgba(34,211,238,0.2)' : 'rgba(59,130,246,0.2)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.bezierCurveTo(260, centerY - 28, 680, centerY + 28, WORLD_W, centerY);
        ctx.stroke();
      });

      ctx.strokeStyle = 'rgba(6,182,212,0.12)';
      ctx.lineWidth = 2;
      for (let y = 80; y < WORLD_H; y += 105) {
        ctx.beginPath();
        ctx.moveTo(0, y + Math.sin(time * 0.002 + y * 0.02) * 8);
        ctx.bezierCurveTo(280, y - 14, 660, y + 14, WORLD_W, y);
        ctx.stroke();
      }

      ctx.strokeStyle = openedCount === valves.length ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.r, 0, 6.28);
      ctx.stroke();

      ctx.strokeStyle = openedCount === valves.length ? '#22d3ee' : '#f59e0b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.r + 13, -Math.PI / 2, -Math.PI / 2 + dock * Math.PI * 2);
      ctx.stroke();

      valves.forEach((valve) => {
        ctx.fillStyle = valve.opened ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.22)';
        ctx.beginPath();
        ctx.arc(valve.x, valve.y, valve.r, 0, 6.28);
        ctx.fill();
        ctx.strokeStyle = valve.opened ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(valve.x, valve.y, valve.r + 3, 0, 6.28);
        ctx.stroke();
      });

      mines.forEach((mine) => {
        ctx.fillStyle = 'rgba(244,63,94,0.22)';
        ctx.beginPath();
        ctx.arc(mine.x, mine.y, mine.r, 0, 6.28);
        ctx.fill();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mine.x, mine.y, mine.r + 2, 0, 6.28);
        ctx.stroke();
      });

      ctx.fillStyle = '#06b6d4';
      ctx.shadowBlur = 40;
      ctx.shadowColor = '#06b6d4';
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r, 0, 6.28);
      ctx.fill();
      ctx.shadowBlur = 0;
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('touchstart', onTouchMove);
      canvas.removeEventListener('touchmove', onTouchMove);
    };
  }, [onComplete]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-6 shrink-0 overflow-hidden">
      <div className="flex gap-4 md:gap-8 shrink-0 flex-wrap justify-center">
        <HUD label="Réserve O2" value={`${Math.round(ox)}%`} color={ox < 25 ? 'text-red-500 animate-pulse' : 'text-cyan-400'} icon={Battery} />
        <HUD label="Pression" value={`${pressure} ATM`} icon={Gauge} />
        <HUD label="Vannes" value={`${valvesOpen}/4`} color={valvesOpen === 4 ? 'text-green-500' : 'text-yellow-400'} icon={Construction} />
        <HUD label="Impacts" value={`${impacts}`} color={impacts > 4 ? 'text-red-500' : 'text-cyan-400'} icon={AlertTriangle} />
        <HUD label="Dock" value={`${dockProgress}%`} color={dockProgress > 70 ? 'text-green-500' : 'text-cyan-400'} icon={Layers} />
        <HUD label="Stabilité" value={`${stability}%`} color={stability > 70 ? 'text-green-500' : 'text-yellow-400'} icon={Timer} />
      </div>
      <div className="relative border-8 border-slate-800 rounded-[4rem] overflow-hidden aspect-[4/3] w-full max-w-[980px] max-h-[62vh] bg-[#01040f] shrink min-h-0 shadow-[0_0_150px_rgba(0,0,0,0.9)] cursor-none">
        <canvas ref={canvasRef} width={1100} height={820} className="w-full h-full block" />
      </div>
      <GameGuide
        title="Niveau 5 - Mission caisson sous pression"
        steps={[
          'Passe sur les 4 vannes orange pour ouvrir tout le système avant de tenter le sas final.',
          "Évite les mines et les sur-courants: chaque impact coûte plus d'O2, et 6 impacts déclenchent l'échec.",
          "Tiens dans le sas jusqu'à Dock 100% ET Stabilité 100% pour valider la mission.",
        ]}
      />
    </div>
  );
};

export default function App() {
  const [scene, setScene] = useState(SCENES.INTRO);
  const [authors, setAuthors] = useState('');
  const [terminalLines, setTerminalLines] = useState([]);
  const isGameScene = scene.includes('_GAME');
  const isInterludeScene = scene.includes('_INTERLUDE');
  const isCompactScene = isGameScene || isInterludeScene;

  const next = useCallback(() => {
    const seq = Object.values(SCENES);
    const idx = seq.indexOf(scene);
    if (idx < seq.length - 1) setScene(seq[idx + 1]);
  }, [scene]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() === 'p') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next]);

  useEffect(() => {
    if (scene === SCENES.INTRO) {
      const msg = [
        '> SYSTEM_BOOT: CNAM_CORE_1794...',
        '> ACCESS ARCHIVES: PONTS_FRANCE_XIX',
        '> FRAGMENT_STATUS: DÉGRADÉ',
        '> MODE: RESTAURATION PÉDAGOGIQUE',
        '',
        "> ABBÉ GRÉGOIRE: Citoyen archiviste, tu ne répares pas seulement un pont.",
        '> Tu reconstruis une méthode: observer, modéliser, puis stabiliser.',
        '',
        '> MISSION: 5 innovations à restaurer',
        '> 1 CINTRE | 2 SUSPENSION | 3 BOW-STRING | 4 TREILLIS | 5 CAISSON',
        '> Chaque simulation te montre un principe de génie civil réutilisable en dev.',
        '',
        "> ENTRE LE NOM DE L'ÉQUIPE ET LANCE LA SYNCHRONISATION.",
      ];
      const reset = setTimeout(() => {
        setTerminalLines([]);
      }, 0);
      let i = 0;
      const t = setInterval(() => {
        setTerminalLines((prev) => [...prev, msg[i]]);
        i += 1;
        if (i >= msg.length) clearInterval(t);
      }, 450);
      return () => {
        clearTimeout(reset);
        clearInterval(t);
      };
    }
  }, [scene]);

  return (
    <div className="h-screen bg-[#020617] text-slate-200 font-sans overflow-hidden relative flex flex-col selection:bg-cyan-500/30">
      <header className={`bg-slate-900/98 border-b-2 border-slate-800 flex justify-between items-center z-40 shadow-2xl shrink-0 ${isCompactScene ? 'px-3 py-1.5 md:px-4 md:py-2' : 'p-4'}`}>
        <div className="flex items-center gap-6">
          <div className="p-3 bg-cyan-600 rounded-2xl shadow-2xl relative animate-pulse shrink-0"><Activity className="text-white w-6 h-6" /></div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-white uppercase">PROTOCOLE GRÉGOIRE</h1>
            <p className="text-[10px] font-mono text-cyan-600 mt-2 uppercase font-black tracking-[0.4em]">SIMULATOR_v4.5</p>
          </div>
        </div>
        <div className="hidden 2xl:flex items-center gap-10 font-mono shrink-0">
          <span className="text-slate-200 text-2xl font-black tracking-tighter">{authors}</span>
          <div className="bg-slate-800/80 px-6 py-4 rounded-[2rem] border-2 border-slate-700 flex items-center gap-4 shadow-inner">
            <span className="w-4 h-4 bg-green-500 rounded-full animate-ping" />
            <span className="text-green-500 font-black uppercase text-xs tracking-tighter">ONLINE</span>
          </div>
        </div>
      </header>

      <main className={`flex-1 max-w-[150rem] mx-auto w-full relative flex flex-col items-center overflow-hidden h-full ${isCompactScene ? 'justify-start p-1 pt-5 md:p-2 md:pt-6 2xl:pr-4' : 'justify-center p-4 md:p-6 2xl:px-6'}`}>
        <ProgressBar currentScene={scene} compact={isCompactScene} />

        {scene === SCENES.INTRO && (
          <div className="w-full max-w-4xl overflow-hidden flex flex-col justify-center">
            <div className="bg-black/98 p-10 md:p-12 rounded-[4rem] border-4 border-cyan-500/20 font-mono text-cyan-400 shadow-[0_0_150px_rgba(0,0,0,1)] relative overflow-hidden group text-left">
                <div className="space-y-2 mb-8 min-h-[220px] md:min-h-[280px] border-l-[12px] border-cyan-900 pl-12 font-black uppercase">
                  {terminalLines.map((line, idx) => (
                    <p key={idx} className="text-[11px] md:text-sm leading-snug opacity-95 tracking-wide">{line}</p>
                  ))}
                  <span className="inline-block w-3 h-5 bg-cyan-400 animate-pulse align-middle" />
                </div>
              <div className="flex flex-col xl:flex-row items-center gap-8 border-t-4 border-slate-900 pt-10 shrink-0">
                <input value={authors} onChange={(e) => setAuthors(e.target.value)} className="flex-1 bg-slate-900/50 border-4 border-slate-800 px-12 py-5 rounded-[2.5rem] text-2xl focus:border-cyan-500/50 outline-none transition-all uppercase font-black text-white shadow-2xl text-center" />
                <button onClick={next} className="bg-cyan-600 hover:bg-cyan-500 text-white px-16 py-5 rounded-[2.5rem] font-black uppercase tracking-[0.4em] transition-all hover:scale-110 active:scale-90 flex items-center justify-center gap-6 group text-xl">
                  SYNCHRONISER <ArrowRight className="group-hover:translate-x-4 transition-transform w-10 h-10" />
                </button>
              </div>
            </div>
          </div>
        )}

        {scene === SCENES.LV1_POPUP && (
          <Modal title="ZOOM : LE CINTRE" type="Maçonnerie" onNext={next}>
            <div className="space-y-5">
              <p className="text-lg leading-relaxed">
                Le <strong>cintre</strong> est un support provisoire en bois qui permet de construire un arc en pierre sans effondrement
                pendant le chantier. Avant le béton armé, c'était un élément incontournable: on posait chaque claveau sur le cintre
                jusqu'à la mise en place de la clé de voûte, qui verrouille la géométrie.
              </p>
              <p className="text-lg leading-relaxed">
                Sur les grands ponts du XIXe siècle, le cintre représentait parfois des mois de préparation: choix des essences de bois,
                réglage des hauteurs, calage millimétrique. Si la courbure était mal réglée, les efforts de compression se répartissaient
                mal, ce qui fragilisait l'ouvrage dès la mise en charge.
              </p>
              <div className="bg-cyan-950/20 border border-cyan-700/30 rounded-2xl p-4 space-y-2">
                <p className="text-cyan-300 font-black uppercase text-sm">Repères historiques</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Les bâtisseurs connaissaient déjà une règle essentielle: la géométrie commande la stabilité. Sur un arc, la ligne de
                  pression doit rester dans l'épaisseur de la maçonnerie. Si elle sort de cette zone, des fissures apparaissent.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  C'est pourquoi le cintre était vérifié plusieurs fois avant la pose des claveaux: on ne corrige pas facilement un arc
                  une fois fermé.
                </p>
              </div>
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4 space-y-3">
                <p className="text-cyan-400 font-black uppercase text-sm">Ce qu'il faut retenir (objet: cintre)</p>
                <ul className="list-disc pl-5 text-slate-300 text-sm leading-relaxed space-y-1">
                  <li>Le cintre tient l'arc tant que la clé de voûte n'est pas posée.</li>
                  <li>Il sert aussi de gabarit: forme, rayon, alignement des claveaux.</li>
                  <li>Le retrait du cintre doit être progressif pour éviter un choc de charge.</li>
                  <li>Principe d'ingénierie: une structure provisoire fiable évite des défauts irréversibles.</li>
                </ul>
                <p className="text-slate-300 text-sm leading-relaxed">
                  En développement, c'est le même réflexe que le scaffolding: on prépare l'ossature, on valide étape par étape, puis on
                  retire le provisoire quand le système final tient seul.
                </p>
              </div>
              <ImageReveal
                src={cintreImage}
                alt="Schéma d'un cintre et des claveaux d'un arc"
                caption="Le cintre soutient l'arc pendant la construction, jusqu'à la pose de la clé."
              />
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4">
                <p className="text-cyan-400 font-black uppercase text-sm mb-2">Mission du niveau</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Récupère les 3 fragments dans l'ordre: cela simule les phases réelles d'un chantier d'arc. Ensuite, rejoins la
                  plateforme finale. Tu n'avances pas par vitesse pure, mais par séquence contrôlée, exactement comme un montage de
                  cintre puis d'arc.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">
                  Astuce d'analyse: observe les plateformes mobiles avant de sauter. Comme sur chantier, anticiper la position future
                  est plus important que réagir au dernier moment.
                </p>
              </div>
            </div>
          </Modal>
        )}
        {scene === SCENES.LV1_GAME && <Level1Engine onComplete={next} />}
        {scene === SCENES.LV1_INTERLUDE && (
          <Interlude
            speaker="ABBÉ GRÉGOIRE"
            text="Un bon système commence par une base provisoire mais fiable. Le cintre des maçons et le scaffold des devs ont la même mission: permettre la construction sans rupture."
            bullets={["Construire avant d'optimiser", 'Valider étape par étape', 'Retirer le provisoire proprement']}
            onNext={next}
          />
        )}

        {scene === SCENES.LV2_POPUP && (
          <Modal title="ZOOM : MARC SEGUIN" type="Suspension" onNext={next}>
            <div className="space-y-5">
              <p className="text-lg leading-relaxed">
                <strong>Marc Seguin (1786-1875)</strong> transforme la suspension en France en remplaçant les lourdes chaînes par des
                faisceaux de fils de fer. Son pont de Tournon-Tain (années 1820) montre qu'une multitude d'éléments plus petits peut
                être plus fiable qu'une pièce unique très massive.
              </p>
              <p className="text-lg leading-relaxed">
                Son approche est moderne: essais, mesures, itérations. Il raisonne en termes de redondance et de maintenance. Si un
                fil fatigue, le système continue de fonctionner car la charge est partagée. Cette logique réduit les ruptures brutales.
              </p>
              <div className="bg-cyan-950/20 border border-cyan-700/30 rounded-2xl p-4 space-y-2">
                <p className="text-cyan-300 font-black uppercase text-sm">Repères historiques</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Seguin ne se contente pas d'inventer un câble: il développe une méthode d'ingénieur, avec observations sur site,
                  comparaison de solutions et adaptation aux contraintes locales (vent, portée, qualité des matériaux).
                </p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  C'est une transition majeure: on passe de l'ouvrage empirique à l'ouvrage instrumenté et mesurable.
                </p>
              </div>
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4 space-y-3">
                <p className="text-cyan-400 font-black uppercase text-sm">Ce qu'il faut retenir (inventeur: Marc Seguin)</p>
                <ul className="list-disc pl-5 text-slate-300 text-sm leading-relaxed space-y-1">
                  <li>La robustesse vient de la répartition de charge, pas de la masse brute.</li>
                  <li>Trop concentrer les câbles crée des points chauds et de la torsion.</li>
                  <li>Un pont bien réparti absorbe mieux les charges mobiles (comme un train).</li>
                  <li>La redondance permet de tolérer une défaillance locale sans panne totale.</li>
                </ul>
                <p className="text-slate-300 text-sm leading-relaxed">
                  En architecture logicielle, c'est la logique d'un système distribué: équilibrage de charge, réplication, et tolérance
                  aux pannes partielles.
                </p>
              </div>
              <ImageReveal
                src={seguinImage}
                alt="Portrait de Marc Seguin"
                caption="Marc Seguin a popularisé l'usage de faisceaux de fils pour améliorer la suspension."
              />
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4">
                <p className="text-cyan-400 font-black uppercase text-sm mb-2">Mission du niveau</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Place tes câbles de façon équilibrée sur toute la portée, puis lance la simulation. Le train doit traverser le pont
                  sans faire monter la tension au-delà de la zone critique. Ici, tu apprends qu'une bonne distribution vaut mieux qu'une
                  simple accumulation de câbles d'un seul côté.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">
                  Méthode conseillée: pose d'abord une base symétrique, puis ajuste les zones où la charge mobile passe le plus
                  longtemps. C'est une logique de calibration progressive.
                </p>
              </div>
            </div>
          </Modal>
        )}
        {scene === SCENES.LV2_GAME && <Level2Engine onComplete={next} />}
        {scene === SCENES.LV2_INTERLUDE && (
          <Interlude
            speaker="ABBÉ GRÉGOIRE"
            text="La redondance n'est pas du gaspillage: c'est une assurance contre l'imprévu. Quand la charge bouge, seuls les systèmes bien répartis restent stables."
            bullets={['Répartir la charge utile', 'Éviter les points chauds', 'Designer pour la panne']}
            onNext={next}
          />
        )}

        {scene === SCENES.LV3_POPUP && (
          <Modal title="ZOOM : BOW-STRING" type="Auto-Équilibre" onNext={next}>
            <div className="space-y-6">
              <div className="bg-red-950/20 p-8 rounded-[2rem] border-2 border-red-500/20 shadow-inner">
                <Wind size={52} className="text-red-500 mb-4" />
                <p className="text-lg leading-relaxed">
                  Dans un pont Bow-String, l'arc travaille en compression pendant que le tablier agit comme un tirant en traction. Les
                  efforts se ferment dans la structure elle-même: c'est une boucle d'équilibre interne.
                </p>
              </div>
              <p className="text-lg leading-relaxed">
                Ce principe est particulièrement utile quand les appuis ne peuvent pas reprendre de fortes poussées horizontales. L'arc,
                le tirant et les suspentes doivent rester cohérents en permanence: dès qu'un élément dérive, toute la réponse dynamique
                se dégrade.
              </p>
              <div className="bg-cyan-950/20 border border-cyan-700/30 rounded-2xl p-4 space-y-2">
                <p className="text-cyan-300 font-black uppercase text-sm">Repères techniques</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Le Bow-String a un grand intérêt sur des sols sensibles: il limite les efforts horizontaux transmis aux fondations.
                  Le contrôle de la déformation est alors une question de confort, de durabilité et de sécurité.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Le principe général est universel: toute structure performante combine des éléments qui résistent différemment, mais de
                  façon complémentaire.
                </p>
              </div>
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4 space-y-3">
                <p className="text-cyan-400 font-black uppercase text-sm">Ce qu'il faut retenir (objet: Bow-String)</p>
                <ul className="list-disc pl-5 text-slate-300 text-sm leading-relaxed space-y-1">
                  <li>Compression (arc) et traction (tirant) sont indissociables.</li>
                  <li>L'objectif n'est pas l'immobilité, mais la maîtrise des écarts.</li>
                  <li>Un système stable se pilote en continu, pas par corrections brutales.</li>
                </ul>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Côté numérique, c'est comme réguler une API en charge variable: on vise une plage de stabilité, on corrige en douceur,
                  et on évite les oscillations violentes.
                </p>
              </div>
              <ImageReveal
                src={bowStringImage}
                alt="Schéma d'un pont de type Bow-String"
                caption="L'arc en compression et le tirant en traction forment une boucle d'équilibre."
              />
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4">
                <p className="text-cyan-400 font-black uppercase text-sm mb-2">Mission du niveau</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Ajuste le curseur pour garder Compression proche de Vibration en continu. Tu dois rester dans la zone de précision
                  pendant tout le compte à rebours. Si tu sur-corriges, l'écart repart et la stabilité est perdue.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">
                  Cible pédagogique: apprendre un pilotage fin. Une bonne stratégie est de faire de petites corrections fréquentes au lieu
                  de grandes corrections tardives.
                </p>
              </div>
            </div>
          </Modal>
        )}
        {scene === SCENES.LV3_GAME && <Level3Engine onComplete={next} />}
        {scene === SCENES.LV3_INTERLUDE && (
          <Interlude
            speaker="ABBÉ GRÉGOIRE"
            text="Un système élégant est un système où chaque partie compense l'autre. Comme l'arc et le tirant, frontend et backend doivent rester synchronisés sous charge."
            bullets={['Pilotage par cible', 'Contrat entre modules', 'Stabilité dans la durée']}
            onNext={next}
          />
        )}

        {scene === SCENES.LV4_POPUP && (
          <Modal title="ZOOM : GUSTAVE EIFFEL" type="Triangle" onNext={next}>
            <div className="space-y-5">
              <h4 className="text-4xl font-black text-white tracking-tight uppercase">Dompter le vide par le treillis</h4>
              <p className="text-lg leading-relaxed">
                <strong>Gustave Eiffel (1832-1923)</strong> pousse à un niveau industriel la logique du treillis métallique. Sur le
                viaduc de Garabit (1880-1884), les triangles répartissent les efforts et limitent les déformations sous vent et charges
                variables.
              </p>
              <p className="text-lg leading-relaxed">
                Sa méthode est complète: calcul précis, préfabrication en atelier, repérage des pièces, puis montage séquencé sur site.
                Le résultat n'est pas seulement esthétique: c'est surtout une performance de contrôle qualité et de fiabilité.
              </p>
              <div className="bg-cyan-950/20 border border-cyan-700/30 rounded-2xl p-4 space-y-2">
                <p className="text-cyan-300 font-black uppercase text-sm">Repères historiques</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Le viaduc de Garabit est emblématique d'une ingénierie qui industrialise la précision: numérotation des pièces,
                  tolérances de fabrication, montage logique, inspection continue. Ce n'est pas seulement "faire grand", c'est "faire
                  contrôlable".
                </p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Cette philosophie annonce les méthodes modernes de systèmes complexes: modularité, traçabilité et maintenance prévue dès
                  la conception.
                </p>
              </div>
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4 space-y-3">
                <p className="text-cyan-400 font-black uppercase text-sm">Ce qu'il faut retenir (inventeur: Gustave Eiffel)</p>
                <ul className="list-disc pl-5 text-slate-300 text-sm leading-relaxed space-y-1">
                  <li>Le triangle est la cellule de base la plus stable en structure plane.</li>
                  <li>La modularité simplifie inspection, maintenance et remplacement de pièces.</li>
                  <li>La fiabilité naît d'un réseau bien connecté, pas d'un bloc unique.</li>
                  <li>Le séquencement de chantier est aussi important que le calcul théorique.</li>
                </ul>
                <p className="text-slate-300 text-sm leading-relaxed">
                  En logiciel, c'est l'équivalent d'une architecture modulaire: composants isolables, interfaces claires, tests
                  unitaires, puis intégration progressive.
                </p>
              </div>
              <ImageReveal
                src={eiffelImage}
                alt="Portrait de Gustave Eiffel"
                caption="Eiffel applique des principes de treillis pour contrôler les charges et la déformation."
              />
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4">
                <p className="text-cyan-400 font-black uppercase text-sm mb-2">Mission du niveau</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Active tous les nœuds, garde les nœuds critiques allumés même quand ils changent, et maintiens la structure stable
                  pendant 6 secondes malgré les ruptures aléatoires. Tu simules un treillis soumis à des contraintes réelles et évolutives.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">
                  Lecture du niveau: priorise la stabilité globale avant l'esthétique locale. Une grille parfaitement complète mais mal
                  maintenue sur les nœuds critiques finit par céder.
                </p>
              </div>
            </div>
          </Modal>
        )}
        {scene === SCENES.LV4_GAME && <Level4Engine onComplete={next} />}
        {scene === SCENES.LV4_INTERLUDE && (
          <Interlude
            speaker="ABBÉ GRÉGOIRE"
            text="Un grand ouvrage n'est pas un bloc unique: c'est un assemblage de modules stables et compréhensibles. Plus la structure est lisible, plus elle se maintient dans le temps."
            bullets={['Modules faiblement couplés', 'État critique surveillé', 'Robustesse maintenable']}
            onNext={next}
          />
        )}

        {scene === SCENES.LV5_POPUP && (
          <Modal title="ZOOM : LE CAISSON TRIGER" type="Fondations" onNext={next}>
            <div className="space-y-5">
              <p className="text-3xl font-serif text-slate-200 leading-snug font-black">
                Jacques Triger industrialise le caisson à air comprimé pour travailler sous l'eau et sécuriser les fondations profondes.
              </p>
              <p className="text-lg leading-relaxed">
                Le principe du caisson est de créer une chambre de travail sèche sous l'eau grâce à une surpression d'air. Les ouvriers
                peuvent ainsi excaver et poser des appuis là où c'était auparavant impossible. C'est une révolution des infrastructures
                lourdes du XIXe siècle.
              </p>
              <p className="text-lg leading-relaxed">
                Cette avancée a aussi révélé une réalité souvent oubliée: la performance technique ne suffit pas sans protocole humain.
                Les transitions de pression, la fatigue, la visibilité réduite et la gestion de l'air imposent une discipline stricte.
                Le moindre écart transforme un incident en accident grave.
              </p>
              <div className="bg-cyan-950/20 border border-cyan-700/30 rounded-2xl p-4 space-y-2">
                <p className="text-cyan-300 font-black uppercase text-sm">Repères techniques</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Un système profond est un système multi-contraintes: mécanique, fluide, humain, opérationnel. Une vraie mission ne se
                  gagne pas en ligne droite, mais en maintenant des marges de sécurité dynamiques.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  En ingénierie moderne, cette logique est la base de la sûreté de fonctionnement: surveiller, anticiper, corriger avant
                  le point de rupture.
                </p>
              </div>
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4 space-y-3">
                <p className="text-cyan-400 font-black uppercase text-sm">Ce qu'il faut retenir (objet: caisson Triger)</p>
                <ul className="list-disc pl-5 text-slate-300 text-sm leading-relaxed space-y-1">
                  <li>La surpression empêche l'eau d'envahir la zone de travail.</li>
                  <li>Les risques majeurs sont mécaniques et humains: pression, oxygène, fatigue, trajectoires.</li>
                  <li>La sécurité repose sur des protocoles stricts et des marges de repli.</li>
                  <li>Plus on travaille profond, plus la discipline opérationnelle devient critique.</li>
                </ul>
                <p className="text-slate-300 text-sm leading-relaxed">
                  En numérique, c'est l'équivalent d'une production critique: supervision, gestion d'incidents, plans de secours, et
                  procédures claires avant toute mise en charge.
                </p>
              </div>
              <ImageReveal
                src={trigerImage}
                alt="Illustration d'un caisson Triger à air comprimé"
                caption="Le caisson permet de travailler en profondeur dans un espace maintenu sous pression."
              />
              <div className="bg-red-600/10 p-5 rounded-2xl border-2 border-red-600/30">
                <p className="text-slate-300 text-sm leading-relaxed">
                  Le parallèle moderne est clair: infrastructure, fiabilité et sécurité ont un coût initial, mais c'est ce coût qui
                  évite les incidents majeurs en production.
                </p>
              </div>
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4">
                <p className="text-cyan-400 font-black uppercase text-sm mb-2">Mission du niveau</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Ouvre les 4 vannes, gère les sur-courants, évite les mines, puis stabilise le dock dans le sas final. Tu dois maintenant
                  valider deux conditions à la fois: Dock 100% et Stabilité 100% sans épuiser l'oxygène.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">
                  Ce design simule une vraie mission critique: atteindre la cible ne suffit pas, il faut aussi tenir la cible sous
                  contrainte pendant la durée requise.
                </p>
              </div>
            </div>
          </Modal>
        )}
        {scene === SCENES.LV5_GAME && <Level5Engine onComplete={next} />}
        {scene === SCENES.LV5_INTERLUDE && (
          <Interlude
            speaker="ABBÉ GRÉGOIRE"
            text="Ce qui ne se voit pas décide de tout: fondations d'un pont, observabilité d'un système, qualité d'une base de données. L'invisible bien pensé rend le visible durable."
            bullets={['Infrastructure avant vitrine', 'Coût maîtrisé du risque', 'Fiabilité long terme']}
            onNext={next}
          />
        )}

        {scene === SCENES.OUTRO && (
          <div className="animate-in fade-in duration-1000 py-6 max-w-[70rem] mx-auto px-4 h-full flex items-center overflow-hidden w-full">
            <div className="bg-slate-900/98 border-[6px] border-green-500/40 rounded-[3rem] p-10 shadow-2xl text-center relative overflow-hidden w-full max-h-[85vh] flex flex-col justify-center gap-8">
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase">RESTORED</h2>
              <div className="flex justify-center gap-8 items-center">
                <button onClick={() => window.location.reload()} className="px-10 py-4 bg-slate-800 hover:bg-slate-700 rounded-full text-lg font-mono uppercase tracking-[0.2em] border-4 border-slate-700 active:scale-90 shadow-2xl">
                  REBOOT
                </button>
                <button className="px-10 py-4 bg-green-600 hover:bg-green-500 text-white rounded-full font-black uppercase tracking-[0.2em] shadow-[0_20px_60px_rgba(34,197,94,0.5)] flex items-center justify-center gap-4 text-xl active:scale-90 transition-all">
                  FIN <ChevronRight size={28} />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className={`bg-slate-900/98 border-t-4 border-slate-800 z-40 shadow-[0_-40px_100px_rgba(0,0,0,0.9)] shrink-0 ${isCompactScene ? 'py-1 px-2 md:py-1.5 md:px-4' : 'p-4'}`}>
        <div className="max-w-[160rem] mx-auto flex justify-between items-center text-xs font-mono text-slate-500 tracking-[0.3em] uppercase font-black gap-6">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-3 text-cyan-500"><Zap size={16} /> GRAND_ARCH_v4.5</span>
            <span className="flex items-center gap-3"><Activity size={16} className="text-green-500 animate-pulse" /> SYNC_COMPLETE</span>
          </div>
          <div className="text-right truncate font-black">ARCHIVISTES : <span className="text-slate-200">{authors}</span></div>
        </div>
      </footer>

      <div className="fixed inset-0 pointer-events-none z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.08)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.03),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] opacity-40" />
    </div>
  );
}
