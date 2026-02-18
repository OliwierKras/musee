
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

const clampValue = (value, min, max) => Math.min(max, Math.max(min, value));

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
  <div className="fixed inset-0 bg-[#020617]/95 flex items-center justify-center p-4 md:p-6 z-50 backdrop-blur-xl animate-in fade-in">
    <div className="bg-slate-900 border-2 border-cyan-500/30 w-full max-w-[min(96vw,1100px)] rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col max-h-[88vh]">
      <div className="bg-slate-800/30 px-8 py-4 border-b border-slate-800 flex justify-between items-center shrink-0">
        <h2 className="text-lg font-black text-white uppercase tracking-tight">{title}</h2>
        <span className="text-[9px] font-mono px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20 uppercase font-bold">{type}</span>
      </div>
      <div className="flex-1 p-6 md:p-9 text-slate-300 leading-relaxed md:leading-loose overflow-y-auto text-base md:text-[1.06rem] text-justify pr-5 md:pr-7">{children}</div>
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

const Interlude = ({ speaker, text, onNext, quiz }) => {
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [isChecked, setIsChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const canProceed = !quiz || isCorrect;

  const validateAnswer = () => {
    if (!quiz || selectedChoice === null) return;
    const ok = selectedChoice === quiz.correctIndex;
    setIsCorrect(ok);
    setIsChecked(true);
  };

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col items-center justify-start gap-3 pt-4 md:pt-6 pb-3 animate-in fade-in slide-in-from-bottom-6 duration-700 overflow-y-auto">
      <div className="max-w-3xl w-full bg-slate-900/40 border-2 border-slate-800/60 p-4 md:p-6 rounded-[2rem] md:rounded-[2.5rem] relative shadow-2xl backdrop-blur-md">
        <div className="absolute -top-4 md:-top-5 left-1/2 -translate-x-1/2 w-14 h-14 md:w-16 md:h-16 bg-cyan-600 rounded-full flex items-center justify-center border-4 border-slate-950 shadow-xl animate-pulse">
          <Cpu className="text-white" size={30} />
        </div>
        <div className="mt-5 md:mt-6 text-center">
          <h3 className="text-cyan-400 font-mono text-[9px] md:text-[10px] mb-2 md:mb-3 tracking-[0.4em] uppercase font-black">{speaker}</h3>
          <p className="text-lg md:text-2xl text-slate-100 leading-snug mb-5 md:mb-7 px-1 md:px-4 font-serif">"{text}"</p>
          

          {quiz && (
            <div className="mt-4 md:mt-5 border-t border-slate-800/50 pt-4 text-left">
              <p className="text-cyan-300 font-black uppercase text-[10px] tracking-widest mb-2">QCM de validation</p>
              <p className="text-slate-100 text-sm md:text-base leading-relaxed mb-3">{quiz.question}</p>
              <div className="grid grid-cols-1 gap-2">
                {quiz.options.map((option, idx) => (
                  <button
                    key={option}
                    onClick={() => {
                      setSelectedChoice(idx);
                      setIsChecked(false);
                      setIsCorrect(false);
                    }}
                    className={`text-left px-3 py-2 rounded-xl border transition-all text-sm ${
                      selectedChoice === idx
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100'
                        : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-cyan-700'
                    }`}
                  >
                    {idx + 1}. {option}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <button
                  onClick={validateAnswer}
                  disabled={selectedChoice === null}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wide border transition-all ${
                    selectedChoice !== null
                      ? 'border-cyan-500/40 text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20'
                      : 'border-slate-700 text-slate-500 bg-slate-900/40'
                  }`}
                >
                  Valider la réponse
                </button>
                {isChecked && (
                  <span className={`text-xs font-black uppercase tracking-wide ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                    {isCorrect ? 'Correct: passage validé' : 'Incorrect: réessaie'}
                  </span>
                )}
              </div>
              {isChecked && quiz.explanation && (
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed mt-2">{quiz.explanation}</p>
              )}
            </div>
          )}
        </div>
      </div>
      <button
        onClick={onNext}
        disabled={!canProceed}
        className={`px-8 md:px-14 py-2.5 md:py-4 rounded-full font-black border-2 transition-all flex items-center gap-3 md:gap-5 uppercase tracking-[0.16em] md:tracking-[0.25em] shadow-2xl text-xs md:text-sm ${
          canProceed
            ? 'bg-cyan-900/10 hover:bg-cyan-900/30 text-cyan-400 border-cyan-500/20 hover:scale-105 active:scale-95'
            : 'bg-slate-900/40 text-slate-600 border-slate-700 cursor-not-allowed'
        }`}
      >
        {canProceed ? 'FRAGMENT SUIVANT' : 'RÉPONDS AU QCM'} <ChevronRight size={22} />
      </button>
    </div>
  );
};

const CinematicIntro = ({ onEnter }) => {
  const sequence = useMemo(
    () => [
      {
        chapter: 'CHAPITRE I',
        title: '1794, Mémoire en péril',
        subtitle: "L'abbé Grégoire lance l'idée d'un conservatoire des techniques.",
        body: "La Révolution transforme la France, mais des savoirs disparaissent. Les métiers d'art, les méthodes de construction et les innovations d'ingénieurs risquent l'oubli.",
      },
      {
        chapter: 'CHAPITRE II',
        title: 'Les ponts comme langage',
        subtitle: 'Du cintre aux caissons, chaque solution répond à un problème réel.',
        body: "Construire un pont, c'est négocier avec la matière, le vent, l'eau et le temps. Chaque choix technique est une décision sur la sécurité, le coût et la durée de vie.",
      },
      {
        chapter: 'CHAPITRE III',
        title: 'Ta mission',
        subtitle: 'Restaurer 5 innovations pour reconstruire une méthode.',
        body: "Observer, expérimenter, stabiliser. Tu vas traverser 5 simulations inspirées du génie civil du XIXe siècle et relier ces principes à la logique des systèmes modernes.",
      },
    ],
    []
  );

  const [phase, setPhase] = useState(0);
  const [typedBody, setTypedBody] = useState('');
  const ready = phase >= sequence.length - 1;

  useEffect(() => {
    const full = sequence[phase].body;
    let i = 0;
    const reset = setTimeout(() => setTypedBody(''), 0);
    const t = setInterval(() => {
      i += 1;
      setTypedBody(full.slice(0, i));
      if (i >= full.length) clearInterval(t);
    }, 18);
    return () => {
      clearTimeout(reset);
      clearInterval(t);
    };
  }, [phase, sequence]);

  useEffect(() => {
    if (ready) return;
    const minReadMs = 7800;
    const perCharMs = 35;
    const typingOffsetMs = 1200;
    const chapterDuration = Math.max(
      minReadMs,
      typingOffsetMs + sequence[phase].body.length * perCharMs
    );

    const t = setTimeout(() => {
      setPhase((prev) => Math.min(prev + 1, sequence.length - 1));
    }, chapterDuration);

    return () => clearTimeout(t);
  }, [phase, ready, sequence]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEnter]);

  const current = sequence[phase];

  return (
    <div className="w-full max-w-5xl overflow-hidden flex flex-col justify-center">
      <div className="relative bg-gradient-to-br from-slate-950 via-[#031131] to-slate-950 p-7 md:p-10 rounded-[3rem] border-2 border-cyan-500/25 shadow-[0_0_120px_rgba(2,132,199,0.22)] overflow-hidden">
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.25),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(59,130,246,0.2),transparent_45%)]" />
        <div className="absolute top-0 left-0 w-full h-[1px] bg-cyan-400/40" />

        <div className="relative flex items-center justify-between mb-5">
          <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.3em] text-cyan-300">{current.chapter}</p>
          <button
            onClick={onEnter}
            className="px-3 py-1.5 rounded-xl border border-slate-600 bg-slate-900/70 text-slate-300 text-[10px] font-black uppercase tracking-wider hover:border-cyan-500 hover:text-cyan-300 transition-all"
          >
            Passer
          </button>
        </div>

        <div className="relative space-y-5">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white leading-tight">{current.title}</h2>
          <p className="text-cyan-300 text-sm md:text-lg font-semibold tracking-wide">{current.subtitle}</p>
          <p className="text-slate-200 text-sm md:text-base leading-relaxed min-h-[82px] md:min-h-[96px]">{typedBody}</p>
        </div>

        <div className="relative mt-7 flex items-center gap-2">
          {sequence.map((step, idx) => (
            <div key={step.chapter} className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  idx < phase ? 'w-full bg-cyan-400'
                    : idx === phase ? 'w-full bg-cyan-500/70 animate-pulse'
                      : 'w-0 bg-cyan-400'
                }`}
              />
            </div>
          ))}
        </div>

        <div className="relative mt-7 flex items-center justify-between gap-3">
          <p className="text-[10px] md:text-xs text-slate-400 font-mono uppercase tracking-[0.22em]">
            {ready ? "Séquence terminée - accès disponible" : 'Transmission en cours...'}
          </p>
          <button
            onClick={onEnter}
            className="group bg-cyan-600 hover:bg-cyan-500 text-white px-7 py-3 rounded-2xl font-black uppercase tracking-[0.24em] transition-all hover:scale-105 active:scale-95 flex items-center gap-3 text-xs md:text-sm"
          >
            Entrer <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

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

const ActionHintPanel = ({ title, items }) => (
  <div className="w-full max-w-[1200px] bg-slate-900/30 border border-slate-800 rounded-2xl px-3 py-3 shrink-0">
    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-300 mb-2 font-black">{title}</p>
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
      {items.map((item) => (
        <div key={item.action} className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2">
          <p className="text-[10px] text-cyan-300 font-black uppercase tracking-wide">{item.action}</p>
          <p className="text-[10px] text-slate-300 leading-snug mt-1">{item.effect}</p>
        </div>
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
          const bob = Math.sin(time * 0.008 + f.type) * 3;
          const tilt = Math.sin(time * 0.003 + f.type) * 0.12;
          ctx.save();
          ctx.translate(f.x, f.y + bob);
          ctx.rotate(tilt);

          // Mini "morceau de cintre": arc + deux montants en bois
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 8, 16, Math.PI * 1.08, Math.PI * 1.92);
          ctx.stroke();

          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 8, 13, Math.PI * 1.08, Math.PI * 1.92);
          ctx.stroke();

          ctx.fillStyle = '#92400e';
          ctx.fillRect(-11, 7, 4, 14);
          ctx.fillRect(7, 7, 4, 14);

          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, -6, 2.6, 0, 6.28);
          ctx.fill();
          ctx.restore();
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
          "Récupère les 3 morceaux de cintre dans l'ordre pour débloquer la plateforme finale.",
          "Atterris sur la plateforme verte d'arrivée après les 3 fragments pour valider.",
        ]}
      />
    </div>
  );
};

const Level2Engine = ({ onComplete }) => {
  const canvasRef = useRef(null);
  const assistPulseRef = useRef(0);
  const [cables, setCables] = useState([]);
  const [trainX, setTrainX] = useState(-200);
  const [stress, setStress] = useState(0);
  const [phase, setPhase] = useState('build');
  const [imbalanceScore, setImbalanceScore] = useState(0);
  const [status, setStatus] = useState("Commande unique: clique les points pour poser/enlever des câbles, puis lance.");
  const [wind, setWind] = useState(0);
  const [integrity, setIntegrity] = useState(100);
  const [runScore, setRunScore] = useState(0);
  const [assistCharges, setAssistCharges] = useState(4);
  const [assistLevel, setAssistLevel] = useState(0);
  const [breakFx, setBreakFx] = useState(null);
  const [breakTick, setBreakTick] = useState(0);
  const resetTimeoutRef = useRef(null);

  const points = useMemo(() => {
    const anchors = [];
    for (let x = 120; x <= 680; x += 40) anchors.push({ x, y: 450 });
    return anchors;
  }, []);
  const minCables = 9;
  const maxCables = 15;
  const minPerZone = 3;
  const failureThreshold = 88;
  const passScoreThreshold = 76;
  const standardCost = 8;
  const autoReinforcedLimit = 3;
  const braceCost = 12;
  const initialBudget = 150;

  const zoneStats = useMemo(() => {
    const left = cables.filter((idx) => points[idx].x < 320).length;
    const center = cables.filter((idx) => points[idx].x >= 320 && points[idx].x <= 500).length;
    const right = cables.filter((idx) => points[idx].x > 500).length;
    return { left, center, right };
  }, [cables, points]);

  const reinforcedCables = useMemo(
    () => cables.filter((idx) => points[idx].x >= 320 && points[idx].x <= 500).slice(0, autoReinforcedLimit),
    [cables, points, autoReinforcedLimit]
  );
  const reinforcedSet = useMemo(() => new Set(reinforcedCables), [reinforcedCables]);
  const centerBrace = useMemo(() => zoneStats.center >= 4 && cables.length >= 11, [zoneStats.center, cables.length]);

  const spentBudget = useMemo(
    () => cables.length * standardCost + (centerBrace ? braceCost : 0),
    [cables.length, centerBrace, standardCost, braceCost]
  );
  const budgetLeft = initialBudget - spentBudget;

  const cableProfile = useMemo(() => {
    const sorted = [...cables].sort((a, b) => a - b);
    let maxGap = 0;
    let adjacentPairs = 0;
    for (let i = 1; i < sorted.length; i += 1) {
      const gap = sorted[i] - sorted[i - 1];
      if (gap > maxGap) maxGap = gap;
      if (gap === 1) adjacentPairs += 1;
    }
    return { maxGap, adjacentPairs };
  }, [cables]);

  const launchReady =
    cables.length >= minCables &&
    cables.length <= maxCables &&
    zoneStats.left >= minPerZone &&
    zoneStats.center >= minPerZone &&
    zoneStats.right >= minPerZone &&
    budgetLeft >= 0;

  const toggleCable = useCallback((idx) => {
    if (phase !== 'build') return;

    if (cables.includes(idx)) {
      setCables((prev) => prev.filter((c) => c !== idx));
      setStatus('Câble retiré.');
      return;
    }

    if (cables.length >= maxCables) {
      setStatus(`Maximum ${maxCables} haubans atteint.`);
      return;
    }

    if (budgetLeft < standardCost) {
      setStatus("Budget insuffisant.");
      return;
    }

    setCables((prev) => [...prev, idx].sort((a, b) => a - b));
    setStatus('Câble ajouté.');
  }, [phase, cables, maxCables, budgetLeft, standardCost]);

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
    let x = -180;
    let peakStress = 0;
    let frameCount = 0;
    let qualityAccumulator = 0;

    const failRun = (currentX) => {
      const near = cables.filter((idx) => Math.abs(points[idx].x - currentX) < 120);
      const fallback = cables.length ? cables[Math.floor(cables.length / 2)] : null;
      const snapped = near.length ? near[Math.floor(Math.random() * near.length)] : fallback;
      if (snapped !== null) {
        setBreakFx({ idx: snapped, x: points[snapped].x, y: points[snapped].y, start: performance.now() });
      }
      assistPulseRef.current = 0;
      setAssistLevel(0);
      setPhase('failed');
      setStatus('Rupture locale: ajuste la répartition et relance.');
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = setTimeout(() => {
        setPhase('build');
        setStress(0);
        setTrainX(-200);
        setImbalanceScore(0);
        setWind(0);
        setIntegrity(100);
        setAssistCharges(4);
        setStatus("Analyse terminée. Repars sur une config simple puis relance.");
      }, 950);
    };

    const loop = (time = 0) => {
      const gust = Math.sin(time * 0.0022) + Math.sin(time * 0.0008 + x * 0.03) * 0.92;
      const windForce = clampValue(gust, -2, 2);
      const baseSpeed = 2.65 + Math.max(0, windForce) * 0.7;
      const jitter = Math.sin((time + x * 3.7) * 0.011) * 0.32;
      x += baseSpeed + jitter;
      frameCount += 1;

      const leftLoad = cables.filter((idx) => points[idx].x < 400).length;
      const rightLoad = cables.filter((idx) => points[idx].x > 400).length;
      const imbalance = Math.abs(leftLoad - rightLoad);
      const centerCount = cables.filter((idx) => points[idx].x >= 340 && points[idx].x <= 480).length;
      const nearIndices = cables.filter((idx) => Math.abs(points[idx].x - (x + 45)) < 125);
      const wideIndices = cables.filter((idx) => Math.abs(points[idx].x - (x + 45)) < 195);
      const supportNearTrain = nearIndices.reduce((sum, idx) => sum + (reinforcedSet.has(idx) ? 22 : 14), 0);
      const supportWide = wideIndices.reduce((sum, idx) => sum + (reinforcedSet.has(idx) ? 10 : 5), 0);
      const spanGapPenalty = cableProfile.maxGap > 3 ? (cableProfile.maxGap - 3) * 5.3 : 0;
      const clusteringPenalty = cableProfile.adjacentPairs * 1.4;
      const centerPenalty = x > 320 && x < 520 ? Math.max(0, 3 - centerCount) * 7 : 0;

      const windPenalty = 8 + Math.abs(windForce) * 10;
      const resonance = x > 350 && x < 560 ? 8 : 0;
      const convoyOscillation = (Math.sin(time * 0.019 + x * 0.08) + 1) * 2.8;
      const spreadPenalty =
        (zoneStats.left < minPerZone ? 10 : 0) +
        (zoneStats.center < minPerZone ? 14 : 0) +
        (zoneStats.right < minPerZone ? 10 : 0);

      const reinforcedBonus = reinforcedCables.length * 3;
      const braceRelief = centerBrace ? (x > 300 && x < 540 ? 22 : 8) : 0;
      const pulseRelief = assistPulseRef.current > 0 ? 30 + Math.sin(time * 0.018) * 3 : 0;
      if (assistPulseRef.current > 0) assistPulseRef.current = Math.max(0, assistPulseRef.current - 13);

      const demand = 50 + windPenalty + resonance + convoyOscillation;
      const supportRelief = supportNearTrain + supportWide + reinforcedBonus + braceRelief + pulseRelief;
      const nextStress = clampValue(
        demand + imbalance * 4.8 + spreadPenalty + spanGapPenalty * 0.8 + centerPenalty * 0.9 + clusteringPenalty * 0.85 - supportRelief,
        0,
        100
      );

      if (nextStress > 84 && assistCharges > 0 && assistPulseRef.current <= 0) {
        assistPulseRef.current = 260;
        setAssistCharges((prev) => Math.max(0, prev - 1));
        setStatus('Auto-correction anti-vent activée.');
      }

      peakStress = Math.max(peakStress, nextStress);
      qualityAccumulator += Math.max(0, 100 - nextStress);

      if (frameCount % 2 === 0) {
        setTrainX(x);
        setStress(peakStress);
        setImbalanceScore(imbalance);
        setWind(windForce);
        setIntegrity(Math.max(0, Math.round(100 - peakStress)));
        setAssistLevel(Math.round((assistPulseRef.current / 280) * 100));
      }

      if (peakStress >= failureThreshold) {
        failRun(x);
        return;
      }

      if (x > 880) {
        const avgQuality = qualityAccumulator / Math.max(1, frameCount);
        const economyBonus = Math.max(0, budgetLeft) * 0.12;
        const techBonus = reinforcedCables.length * 2 + (centerBrace ? 6 : 0);
        const stabilityBonus = Math.max(0, 100 - peakStress) * 0.25;
        const gapPenalty = cableProfile.maxGap > 3 ? (cableProfile.maxGap - 3) * 6 : 0;
        const finalScore = Math.round(
          clampValue(
            avgQuality * 0.78 + economyBonus + techBonus + stabilityBonus - imbalance * 4.5 - gapPenalty,
            0,
            100
          )
        );
        assistPulseRef.current = 0;
        setAssistLevel(0);
        setRunScore(finalScore);
        if (finalScore < passScoreThreshold) {
          setPhase('failed');
          setStatus(`Passage insuffisant (${finalScore}/${passScoreThreshold}) : améliore la répartition et relance.`);
          if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
          resetTimeoutRef.current = setTimeout(() => {
            setPhase('build');
            setStress(0);
            setTrainX(-200);
            setImbalanceScore(0);
            setWind(0);
            setIntegrity(100);
            setAssistCharges(4);
            setStatus("Analyse terminée. Repars sur une config simple puis relance.");
          }, 1050);
          return;
        }

        setPhase('success');
        setStatus(finalScore >= 85 ? 'Passage validé: ingénierie maîtrisée.' : 'Passage validé: structure sûre, optimisation possible.');
        if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
        resetTimeoutRef.current = setTimeout(() => onComplete(), 1200);
        return;
      }

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [
    phase,
    cables,
    onComplete,
    points,
    zoneStats.left,
    zoneStats.center,
    zoneStats.right,
    cableProfile.maxGap,
    cableProfile.adjacentPairs,
    reinforcedSet,
    reinforcedCables.length,
    centerBrace,
    budgetLeft,
    minPerZone,
    passScoreThreshold,
    assistCharges,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const now = performance.now();
    const deckY = 450;
    const leftTowerX = 100;
    const rightTowerX = 700;

    const cableYAt = (x) => {
      const t = clampValue((x - leftTowerX) / (rightTowerX - leftTowerX), 0, 1);
      const sag = 72 + Math.sin(now * 0.0013) * 2.5;
      return 120 + (1 - (2 * t - 1) ** 2) * sag;
    };

    const sky = ctx.createLinearGradient(0, 0, 0, 600);
    sky.addColorStop(0, '#030b1e');
    sky.addColorStop(1, '#071028');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 800, 600);

    ctx.fillStyle = 'rgba(30,41,59,0.45)';
    ctx.fillRect(0, 470, 800, 130);
    for (let y = 480; y < 600; y += 22) {
      const alpha = 0.05 + ((y - 480) / 120) * 0.08;
      ctx.strokeStyle = `rgba(34,211,238,${alpha})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, y + Math.sin(now * 0.004 + y * 0.04) * 3);
      ctx.bezierCurveTo(230, y - 4, 560, y + 4, 800, y + Math.cos(now * 0.004 + y * 0.03) * 3);
      ctx.stroke();
    }

    const dangerPulse = 0.12 + Math.sin(now * 0.006) * 0.03;
    ctx.fillStyle = `rgba(244,63,94,${dangerPulse})`;
    ctx.fillRect(332, 332, 136, 168);

    const drawTower = (x) => {
      ctx.fillStyle = '#273449';
      ctx.fillRect(x - 18, 120, 36, 330);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 12, 130, 24, 310);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      for (let y = 150; y < 430; y += 34) {
        ctx.beginPath();
        ctx.moveTo(x - 12, y);
        ctx.lineTo(x + 12, y + 24);
        ctx.moveTo(x + 12, y);
        ctx.lineTo(x - 12, y + 24);
        ctx.stroke();
      }
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 24, 445, 48, 10);
    };

    drawTower(leftTowerX);
    drawTower(rightTowerX);

    ctx.strokeStyle = '#4fd1ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = leftTowerX; x <= rightTowerX; x += 10) {
      const y = cableYAt(x);
      if (x === leftTowerX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    points.forEach((point) => {
      ctx.beginPath();
      ctx.moveTo(point.x, cableYAt(point.x));
      ctx.lineTo(point.x, deckY);
      ctx.stroke();
    });

    cables.forEach((idx) => {
      const isSnapped = breakFx && breakFx.idx === idx;
      if (isSnapped) return;
      const point = points[idx];
      const isReinforced = reinforcedSet.has(idx);
      const localLoad = phase === 'sim' && Math.abs(point.x - (trainX + 45)) < 120;
      ctx.strokeStyle = isReinforced ? (localLoad ? '#fb923c' : '#fbbf24') : localLoad ? '#f43f5e' : '#22d3ee';
      ctx.lineWidth = isReinforced ? (localLoad ? 6 : 4.8) : localLoad ? 4.8 : 3.4;
      ctx.beginPath();
      ctx.moveTo(point.x, cableYAt(point.x));
      ctx.lineTo(point.x, deckY);
      ctx.stroke();

      ctx.fillStyle = isReinforced ? '#fbbf24' : localLoad ? '#fb7185' : '#67e8f9';
      ctx.beginPath();
      ctx.arc(point.x, deckY, 6.5, 0, 6.28);
      ctx.fill();
      if (isReinforced) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(point.x, deckY, 9.2, 0, 6.28);
        ctx.stroke();
      }
    });

    if (centerBrace) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(332, deckY + 1);
      ctx.lineTo(400, 420);
      ctx.lineTo(468, deckY + 1);
      ctx.moveTo(332, 420);
      ctx.lineTo(468, 420);
      ctx.moveTo(332, deckY + 1);
      ctx.lineTo(468, 420);
      ctx.moveTo(468, deckY + 1);
      ctx.lineTo(332, 420);
      ctx.stroke();
    }

    ctx.fillStyle = '#263446';
    ctx.fillRect(40, deckY, 720, 30);
    ctx.fillStyle = '#475569';
    ctx.fillRect(40, deckY, 720, 6);

    ctx.strokeStyle = 'rgba(15,23,42,0.75)';
    ctx.lineWidth = 1;
    for (let x = 50; x < 760; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, deckY + 8);
      ctx.lineTo(x + 12, deckY + 26);
      ctx.stroke();
    }

    if (phase === 'sim' || phase === 'failed' || phase === 'success') {
      const wheelAngle = (trainX * 0.085) % (Math.PI * 2);
      const carX = trainX;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(carX + 8, 447, 98, 8);

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(carX + 12, 414, 86, 20);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(carX + 56, 400, 30, 14);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(carX + 62, 403, 10, 8);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(carX + 90, 405, 6, 10);

      const wheelX = [carX + 28, carX + 52, carX + 82];
      wheelX.forEach((wx) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(wx, 438, 8, 0, 6.28);
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx, 438);
        ctx.lineTo(wx + Math.cos(wheelAngle) * 7, 438 + Math.sin(wheelAngle) * 7);
        ctx.moveTo(wx, 438);
        ctx.lineTo(wx + Math.cos(wheelAngle + Math.PI / 2) * 7, 438 + Math.sin(wheelAngle + Math.PI / 2) * 7);
        ctx.stroke();
      });

      if (phase === 'sim') {
        for (let i = 0; i < 4; i += 1) {
          const puffX = carX + 94 + i * 10 + Math.sin(now * 0.004 + i) * 2;
          const puffY = 396 - i * 11 - ((now * 0.05) % 8);
          ctx.fillStyle = `rgba(148,163,184,${0.35 - i * 0.06})`;
          ctx.beginPath();
          ctx.arc(puffX, puffY, 5 + i, 0, 6.28);
          ctx.fill();
        }
      }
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
      const topY = cableYAt(breakFx.x);
      ctx.strokeStyle = `rgba(248,113,113,${alpha})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(breakFx.x, topY);
      ctx.lineTo(breakFx.x - 7 - age * 12, topY + 22 + age * 16);
      ctx.moveTo(breakFx.x, 450);
      ctx.lineTo(breakFx.x + 7 + age * 10, 438 - age * 18);
      ctx.stroke();

      for (let i = 0; i < 18; i += 1) {
        const angle = (i / 18) * Math.PI * 2 + i * 0.25;
        const dist = (22 + (i % 5) * 8) * age;
        const px = breakFx.x + Math.cos(angle) * dist;
        const py = breakFx.y + Math.sin(angle) * dist - age * 24;
        ctx.fillStyle = `rgba(244,63,94,${alpha})`;
        ctx.fillRect(px, py, 3, 3);
      }
      ctx.fillStyle = `rgba(248,113,113,${alpha})`;
      ctx.font = 'bold 14px monospace';
      ctx.fillText('HAUBAN ROMPU', breakFx.x - 58, breakFx.y - 18);
    }

    if (assistLevel > 0 && phase === 'sim') {
      const pulseAlpha = 0.08 + (assistLevel / 100) * 0.18;
      ctx.strokeStyle = `rgba(34,211,238,${pulseAlpha})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(278, 348, 244, 136);
    }

    ctx.fillStyle = 'rgba(15,23,42,0.75)';
    ctx.fillRect(12, 12, 210, 74);
    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`VENT: ${wind >= 0 ? '+' : ''}${wind.toFixed(2)}`, 24, 33);
    ctx.fillText(`INTEGRITE: ${Math.round(integrity)}%`, 24, 51);
    ctx.fillText(`BUDGET: ${budgetLeft} PTS`, 24, 69);
  }, [cables, reinforcedSet, centerBrace, trainX, phase, points, breakFx, breakTick, wind, integrity, assistLevel, budgetLeft]);

  return (
    <div className="w-full flex flex-col items-center justify-center gap-1.5 md:gap-2 shrink-0 overflow-hidden">
      <div className="flex gap-3 md:gap-5 flex-wrap justify-center">
        <HUD label="Tension" value={`${Math.round(stress)}%`} color={stress > failureThreshold ? 'text-red-500' : 'text-cyan-400'} icon={Waves} />
        <HUD label="Câbles" value={`${cables.length}/${maxCables}`} icon={Battery} />
        <HUD label="Budget" value={`${budgetLeft} pts`} color={budgetLeft < 20 ? 'text-red-500' : 'text-cyan-400'} icon={Layers} />
        <HUD label="Intégrité" value={`${integrity}%`} color={integrity < 40 ? 'text-red-500' : 'text-cyan-400'} icon={ShieldCheck} />
      </div>

      <p className="text-[10px] text-slate-400 text-center">
        Vent {wind >= 0 ? '+' : ''}{wind.toFixed(2)} | Asymétrie {imbalanceScore} | Impulsions {assistCharges} | Score {runScore}
      </p>

      <div className="relative border-4 border-slate-800 rounded-3xl overflow-hidden aspect-[4/3] w-full max-w-[1200px] max-h-[52vh] bg-slate-950 shrink min-h-0 shadow-2xl">
        <canvas ref={canvasRef} width={800} height={600} className="w-full h-full block" />
      </div>

      <p className="text-[10px] text-slate-300 text-center">
        Commande unique: clique un numéro pour poser/enlever un hauban.
      </p>

      <div className="flex gap-1.5 justify-center flex-wrap shrink-0 px-2 md:px-8">
        {points.map((_, i) => (
          <button
            key={i}
            onClick={() => toggleCable(i)}
            className={`w-9 h-9 rounded-full font-mono text-[10px] border-2 transition-all ${
              cables.includes(i)
                ? reinforcedSet.has(i)
                  ? 'bg-amber-500 border-amber-200 text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.55)] scale-110'
                  : 'bg-cyan-500 border-cyan-200 text-white shadow-[0_0_18px_rgba(34,211,238,0.55)] scale-110'
                : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-cyan-500'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <button
        disabled={!launchReady || phase !== 'build'}
        onClick={() => {
          assistPulseRef.current = 0;
          setAssistLevel(0);
          setRunScore(0);
          setStress(0);
          setWind(0);
          setIntegrity(100);
          setAssistCharges(4);
          setStatus('Simulation en cours...');
          setPhase('sim');
        }}
        className={`w-full max-w-[1200px] py-3.5 md:py-4 rounded-[1.3rem] border-2 font-black uppercase transition-all text-xs shrink-0 ${
          launchReady && phase === 'build'
            ? 'bg-green-600 text-white border-green-300 shadow-[0_0_28px_rgba(34,197,94,0.45)]'
            : 'bg-slate-800 text-slate-600 border-slate-700'
        }`}
      >
        {phase === 'sim' ? 'SIMULATION EN COURS...' : phase === 'failed' ? 'HAUBAN ROMPU...' : 'LANCER LE TEST DE CHARGE'}
      </button>

      <p className="text-[10px] text-slate-400 text-center">
        Lancement: {minCables}-{maxCables} haubans, min {minPerZone}/zone, budget {'>='} 0, score requis {passScoreThreshold}+.
      </p>
      <p className="text-[10px] text-slate-400 text-center">
        Renforts centraux et correction anti-vent gérés automatiquement.
      </p>
      <p className="text-[10px] text-slate-300 text-center">{status}</p>
    </div>
  );
};

const Level3Engine = ({ onComplete }) => {
  const [compression, setCompression] = useState(50);
  const [target, setTarget] = useState(50);
  const [stabilization, setStabilization] = useState(0);
  const [risk, setRisk] = useState(0);
  const [assistCharges, setAssistCharges] = useState(3);
  const [success, setSuccess] = useState(false);

  const compressionRef = useRef(compression);
  const targetRef = useRef(target);
  const successRef = useRef(success);

  useEffect(() => { compressionRef.current = compression; }, [compression]);
  useEffect(() => { targetRef.current = target; }, [target]);
  useEffect(() => { successRef.current = success; }, [success]);

  useEffect(() => {
    if (success) return;

    const targetItv = setInterval(() => {
      setTarget((prev) => clampValue(prev + (Math.random() - 0.5) * 12, 22, 78));
    }, 1700);

    const simItv = setInterval(() => {
      const error = Math.abs(compressionRef.current - targetRef.current);
      const inWindow = error <= 7;

      setRisk((prev) => {
        const nextRisk = clampValue(prev + (inWindow ? -2.2 : error * 0.24), 0, 100);
        if (nextRisk >= 100) {
          setStabilization((prevStab) => Math.max(0, prevStab - 12));
          setTarget((prevTarget) => clampValue(prevTarget + (Math.random() > 0.5 ? 8 : -8), 22, 78));
          return 45;
        }
        return nextRisk;
      });
      setStabilization((prev) => {
        const next = clampValue(prev + (inWindow ? 2.1 : -1.4), 0, 100);
        if (next >= 100 && !successRef.current) {
          setSuccess(true);
          setTimeout(onComplete, 1400);
        }
        return next;
      });
    }, 220);

    return () => {
      clearInterval(targetItv);
      clearInterval(simItv);
    };
  }, [success, onComplete]);

  const useAssist = () => {
    if (success || assistCharges <= 0) return;
    setAssistCharges((prev) => Math.max(0, prev - 1));
    setCompression((prev) => Math.round(prev + (target - prev) * 0.55));
    setRisk((prev) => Math.max(0, prev - 10));
  };

  const targetY = 210 - target * 1.45;
  const compressionY = 210 - compression * 1.45;
  const error = Math.abs(compression - target);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-6 overflow-hidden shrink-0">
      <div className="flex gap-4 md:gap-8 shrink-0 flex-wrap justify-center">
        <HUD label="Stabilisation" value={`${Math.round(stabilization)}%`} color={stabilization > 70 ? 'text-green-500' : 'text-cyan-400'} icon={Timer} />
        <HUD label="Écart" value={`${Math.round(error)}%`} color={error <= 8 ? 'text-green-500' : 'text-yellow-400'} icon={Gauge} />
        <HUD label="Risque" value={`${Math.round(risk)}%`} color={risk > 65 ? 'text-red-500' : 'text-cyan-400'} icon={AlertTriangle} />
        <HUD label="Aide" value={`${assistCharges}`} color={assistCharges === 0 ? 'text-red-500' : 'text-cyan-400'} icon={Zap} />
      </div>

      <div className="relative w-full max-w-[760px] h-[280px] flex items-end justify-center shrink-0 drop-shadow-[0_0_60px_rgba(6,182,212,0.28)]">
        <svg width="700" height="280" viewBox="0 0 700 280">
          <rect x="0" y="0" width="700" height="280" fill="rgba(2,6,23,0.4)" rx="18" />
          <line x1="35" y1="210" x2="665" y2="210" stroke="#f43f5e" strokeWidth="10" />
          <path d={`M 35 210 Q 350 ${targetY - 12} 665 210`} stroke="rgba(248,113,113,0.35)" fill="none" strokeWidth="7" strokeDasharray="10,8" />
          <path d={`M 35 210 Q 350 ${targetY + 12} 665 210`} stroke="rgba(248,113,113,0.35)" fill="none" strokeWidth="7" strokeDasharray="10,8" />
          <path d={`M 35 210 Q 350 ${targetY} 665 210`} stroke="#f43f5e" fill="none" strokeWidth="6" />
          <path d={`M 35 210 Q 350 ${compressionY} 665 210`} stroke="#22d3ee" fill="none" strokeWidth="10" className="transition-all duration-200" />
          <circle cx="580" cy={targetY} r="8" fill="#f43f5e" opacity="0.9" />
        </svg>
      </div>

      <div className="w-full max-w-3xl space-y-4 px-6 md:px-10 z-10 shrink-0 text-center">
        <div className="bg-slate-900/45 border border-slate-700 rounded-2xl p-4">
          <div className="flex justify-between text-[11px] font-mono text-cyan-400 uppercase font-black mb-2">
            <span>Compression</span>
            <span>{Math.round(compression)}% / cible {Math.round(target)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={compression}
            onChange={(e) => setCompression(parseInt(e.target.value, 10))}
            className="w-full h-8 bg-slate-800 rounded-full appearance-none accent-cyan-500 cursor-pointer shadow-inner border-4 border-slate-700"
          />
        </div>
        <button
          onClick={useAssist}
          disabled={assistCharges <= 0 || success}
          className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wide border transition-all ${
            assistCharges > 0 && !success
              ? 'border-cyan-500/40 text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20'
              : 'border-slate-700 text-slate-500 bg-slate-900/40'
          }`}
        >
          Ajustement assisté ({assistCharges})
        </button>
      </div>

      <GameGuide
        title="Niveau 3 - Bow-String simplifié"
        steps={[
          "Ajuste le curseur pour rapprocher la courbe cyan de la courbe rouge.",
          "Reste dans la zone de tolérance (écart faible) pour remplir la stabilisation.",
          "Si ça dérive, utilise l'ajustement assisté pour te recaler rapidement.",
        ]}
      />
    </div>
  );
};

const Level4Engine = ({ onComplete }) => {
  const nodePositions = useMemo(
    () => [
      { x: 130, y: 115 }, { x: 330, y: 105 }, { x: 530, y: 105 }, { x: 730, y: 115 },
      { x: 130, y: 240 }, { x: 330, y: 235 }, { x: 530, y: 235 }, { x: 730, y: 240 },
      { x: 130, y: 365 }, { x: 330, y: 375 }, { x: 530, y: 375 }, { x: 730, y: 365 },
    ],
    []
  );
  const edges = useMemo(
    () => [
      [0, 1], [1, 2], [2, 3],
      [4, 5], [5, 6], [6, 7],
      [8, 9], [9, 10], [10, 11],
      [0, 4], [4, 8], [1, 5], [5, 9], [2, 6], [6, 10], [3, 7], [7, 11],
      [0, 5], [1, 4], [1, 6], [2, 5], [2, 7], [3, 6], [4, 9], [5, 8], [5, 10], [6, 9], [6, 11], [7, 10],
    ],
    []
  );

  const [grid, setGrid] = useState(Array(12).fill(false));
  const [stress, setStress] = useState(20);
  const [stabilization, setStabilization] = useState(0);
  const [criticalNodes, setCriticalNodes] = useState([1, 10]);
  const [breaches, setBreaches] = useState(0);
  const [shockFx, setShockFx] = useState(null);
  const [status, setStatus] = useState("Active les nœuds et garde les deux nœuds critiques allumés.");
  const [success, setSuccess] = useState(false);

  const activeCount = grid.filter(Boolean).length;
  const criticalOnlineCount = criticalNodes.filter((idx) => grid[idx]).length;

  const pickNodes = useCallback((count, exclude = []) => {
    const available = Array.from({ length: 12 }, (_, idx) => idx).filter((idx) => !exclude.includes(idx));
    const picked = [];
    while (picked.length < count && available.length > 0) {
      const pos = Math.floor(Math.random() * available.length);
      picked.push(available.splice(pos, 1)[0]);
    }
    return picked;
  }, []);

  useEffect(() => {
    if (!shockFx) return;
    const t = setTimeout(() => setShockFx(null), 760);
    return () => clearTimeout(t);
  }, [shockFx]);

  useEffect(() => {
    if (success) return;
    const itv = setInterval(() => {
      setCriticalNodes((prev) => pickNodes(2, prev));
      setStatus('Les nœuds critiques ont changé, garde-les allumés.');
    }, 4200);
    return () => clearInterval(itv);
  }, [success, pickNodes]);

  useEffect(() => {
    if (success) return;
    const itv = setInterval(() => {
      const nextActiveCount = grid.filter(Boolean).length;
      const nextCriticalOnline = criticalNodes.filter((idx) => grid[idx]).length;
      const passiveLoad = 2.4 + Math.random() * 0.8;
      const missingCriticalPenalty = (2 - nextCriticalOnline) * 7;
      const inactivePenalty = Math.max(0, 8 - nextActiveCount) * 2;
      const supportGain = nextActiveCount * 0.8 + nextCriticalOnline * 4;

      const nextStress = clampValue(
        stress + passiveLoad + missingCriticalPenalty + inactivePenalty - supportGain * 0.45,
        0,
        100
      );

      if (nextStress >= 100) {
        setGrid(Array(12).fill(false));
        setStress(30);
        setStabilization((prev) => Math.max(0, prev - 22));
        setBreaches((prev) => prev + 1);
        setCriticalNodes(pickNodes(2));
        setShockFx({ idx: -1, type: 'global' });
        setStatus('Surcharge: la structure redémarre, réactive les nœuds.');
        return;
      }

      setStress(nextStress);

      if (nextActiveCount >= 9 && nextCriticalOnline === 2 && nextStress < 72) {
        setStabilization((prev) => {
          const next = Math.min(100, prev + 6);
          if (next >= 100) {
            setSuccess(true);
            setStatus('Structure stabilisée.');
            setTimeout(onComplete, 1200);
          }
          return next;
        });
      } else {
        setStabilization((prev) => Math.max(0, prev - 3));
      }

      if (nextStress > 84 && nextActiveCount > 0 && Math.random() < 0.14) {
        const activeCandidates = grid
          .map((isOn, idx) => (isOn ? idx : -1))
          .filter((idx) => idx >= 0 && !criticalNodes.includes(idx));
        if (activeCandidates.length > 0) {
          const rupture = activeCandidates[Math.floor(Math.random() * activeCandidates.length)];
          setGrid((prev) => {
            const next = [...prev];
            next[rupture] = false;
            return next;
          });
          setBreaches((prev) => prev + 1);
          setShockFx({ idx: rupture, type: 'rupture' });
          setStatus('Une pièce a cédé: rallume le nœud qui vient de tomber.');
        }
      }
    }, 500);
    return () => clearInterval(itv);
  }, [grid, stress, success, criticalNodes, onComplete, pickNodes]);

  const handleNodeClick = (idx) => {
    if (success) return;
    setGrid((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      return next;
    });
    setStatus(grid[idx] ? 'Nœud désactivé.' : 'Nœud activé.');
  };

  return (
    <div className="w-full flex flex-col items-center justify-center gap-4 shrink-0 overflow-hidden">
      <div className="flex gap-3 md:gap-6 shrink-0 flex-wrap justify-center">
        <HUD label="Stress" value={`${Math.round(stress)}%`} color={stress > 75 ? 'text-red-500' : 'text-cyan-400'} icon={Wind} />
        <HUD label="Stabilisation" value={`${Math.round(stabilization)}%`} color={stabilization > 70 ? 'text-green-500' : 'text-cyan-400'} icon={Timer} />
        <HUD label="Nœuds actifs" value={`${activeCount}/12`} color={activeCount >= 9 ? 'text-green-500' : 'text-cyan-400'} icon={Layers} />
        <HUD label="Critiques" value={`${criticalOnlineCount}/2`} color={criticalOnlineCount === 2 ? 'text-green-500' : 'text-yellow-400'} icon={Construction} />
      </div>

      <div className="relative w-full max-w-[1040px] aspect-[16/8] bg-slate-950/65 border-4 border-slate-800 rounded-[2.2rem] overflow-hidden shadow-2xl">
        <svg viewBox="0 0 860 480" className="w-full h-full">
          <defs>
            <linearGradient id="trussBgLite" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0b1226" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="860" height="480" fill="url(#trussBgLite)" />
          {shockFx && shockFx.type === 'global' && (
            <rect x="0" y="0" width="860" height="480" fill="rgba(244,63,94,0.2)">
              <animate attributeName="opacity" from="0.8" to="0" dur="0.7s" fill="freeze" />
            </rect>
          )}

          {edges.map(([a, b]) => {
            const aPos = nodePositions[a];
            const bPos = nodePositions[b];
            const activeEdge = grid[a] && grid[b];
            const criticalEdge = criticalNodes.includes(a) || criticalNodes.includes(b);

            return (
              <line
                key={`${a}-${b}`}
                x1={aPos.x}
                y1={aPos.y}
                x2={bPos.x}
                y2={bPos.y}
                stroke={activeEdge ? (criticalEdge ? '#fbbf24' : '#22d3ee') : '#1f2937'}
                strokeWidth={activeEdge ? 4.2 : 2.2}
                opacity={activeEdge ? 0.95 : 0.62}
              />
            );
          })}

          {nodePositions.map((point, idx) => {
            const active = grid[idx];
            const isCritical = criticalNodes.includes(idx);
            const isShockTarget = shockFx && shockFx.idx === idx;

            return (
              <g key={`node-${idx}`} onClick={() => handleNodeClick(idx)} className="cursor-pointer">
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isCritical ? 34 : 30}
                  fill="transparent"
                  stroke={isCritical ? '#fbbf24' : 'rgba(71,85,105,0.5)'}
                  strokeWidth={isCritical ? 3.5 : 1.8}
                  opacity={0.86}
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={23}
                  fill={active ? '#0891b2' : '#0f172a'}
                  stroke={active ? '#e2e8f0' : '#334155'}
                  strokeWidth={3}
                />
                {isShockTarget && (
                  <circle cx={point.x} cy={point.y} r={35} fill="none" stroke="#f43f5e" strokeWidth={4}>
                    <animate attributeName="r" values="35;50;62" dur="0.65s" fill="freeze" />
                    <animate attributeName="opacity" values="0.8;0.3;0" dur="0.65s" fill="freeze" />
                  </circle>
                )}
                <text
                  x={point.x}
                  y={point.y + 5}
                  textAnchor="middle"
                  fill={active ? '#f8fafc' : '#64748b'}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="text-[10px] text-slate-300 text-center">
        Clique pour activer ou désactiver les nœuds. Les anneaux ambre sont les deux nœuds critiques à garder allumés.
      </p>
      <p className="text-[10px] text-slate-300 text-center">{status}</p>

      <GameGuide
        title="Niveau 4 - Treillis simplifié"
        steps={[
          'Active au moins 9 nœuds pour créer une structure solide.',
          'Garde en permanence les 2 nœuds critiques (anneaux ambre) actifs.',
          "Tiens jusqu'à 100% de stabilisation sans laisser le stress atteindre 100%.",
        ]}
      />

      <p className="text-[10px] text-slate-400 text-center">
        Brèches détectées: {breaches}
      </p>
    </div>
  );
};

const Level5Engine = ({ onComplete }) => {
  const canvasRef = useRef(null);
  const shieldTriggerRef = useRef(0);
  const sonarTriggerRef = useRef(0);
  const [ox, setOx] = useState(100);
  const [pressure, setPressure] = useState(0);
  const [impacts, setImpacts] = useState(0);
  const [dockProgress, setDockProgress] = useState(0);
  const [valvesOpen, setValvesOpen] = useState(0);
  const [stability, setStability] = useState(0);
  const [shieldPct, setShieldPct] = useState(100);
  const [sonarCharges, setSonarCharges] = useState(4);
  const [currentForce, setCurrentForce] = useState(0);
  const [status, setStatus] = useState('Ouvre les vannes, évite les mines, puis verrouille le sas.');
  const WORLD_W = 1120;
  const WORLD_H = 840;

  const triggerShield = useCallback(() => {
    shieldTriggerRef.current += 1;
  }, []);

  const triggerSonar = useCallback(() => {
    sonarTriggerRef.current += 1;
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerShield();
      }
      if (e.code === 'KeyE') {
        e.preventDefault();
        triggerSonar();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerShield, triggerSonar]);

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
    let shieldEnergy = 100;
    let shieldTimer = 0;
    let shieldCooldown = 0;
    let sonarLeft = 4;
    let sonarTimer = 0;
    let statusLabel = "Ouvre les vannes, évite les mines, puis verrouille le sas.";
    const pointer = { x: 60, y: 60 };
    const player = { x: 60, y: 60, r: 20, vx: 0, vy: 0 };
    const goal = { x: 1045, y: 742, r: 66 };
    const vortices = [
      { x: 280, y: 640, r: 118, strength: 0.18 },
      { x: 826, y: 258, r: 108, strength: -0.16 },
    ];
    const valves = [
      { x: 185, y: 142, r: 24, opened: false },
      { x: 420, y: 304, r: 24, opened: false },
      { x: 720, y: 516, r: 24, opened: false },
      { x: 940, y: 230, r: 24, opened: false },
    ];
    const currentBands = [
      { baseY: 150, amp: 70, speed: 0.002, force: 0.3 },
      { baseY: 332, amp: 58, speed: 0.0016, force: -0.28 },
      { baseY: 540, amp: 56, speed: 0.0012, force: 0.25 },
      { baseY: 720, amp: 48, speed: 0.001, force: -0.24 },
    ];
    const mines = Array.from({ length: 8 }, (_, idx) => ({
      x: 120 + idx * 92,
      y: 100 + (idx % 5) * 136,
      r: 17 + (idx % 3 === 0 ? 4 : 2),
      vx: (idx % 2 === 0 ? 1 : -1) * (1.05 + idx * 0.16),
      vy: (idx % 3 === 0 ? 0.8 : -0.68) * (1 + idx * 0.05),
      stealth: idx % 2 === 0,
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

    const resetRun = () => {
      oxygen = 100;
      player.x = 60;
      player.y = 60;
      player.vx = 0;
      player.vy = 0;
      dock = 0;
      stableZone = 0;
      shieldEnergy = 100;
      shieldTimer = 0;
      shieldCooldown = 0;
      sonarLeft = 4;
      sonarTimer = 0;
      impactCount = Math.max(0, impactCount - 1);
      valves.forEach((valve) => {
        valve.opened = false;
      });
      statusLabel = 'Échec de mission: recompose la trajectoire.';
    };

    const loop = (time = 0) => {
      if (shieldTriggerRef.current > 0) {
        shieldTriggerRef.current = 0;
        if (shieldEnergy >= 18 && shieldCooldown <= 0) {
          shieldTimer = 850;
          shieldCooldown = 1100;
          shieldEnergy = Math.max(0, shieldEnergy - 16);
          statusLabel = 'Bouclier cinétique actif.';
        } else {
          statusLabel = 'Bouclier indisponible.';
        }
      }

      if (sonarTriggerRef.current > 0) {
        sonarTriggerRef.current = 0;
        if (sonarLeft > 0) {
          sonarLeft -= 1;
          sonarTimer = 2600;
          statusLabel = 'Sonar tactique diffusé.';
        } else {
          statusLabel = 'Sonar épuisé.';
        }
      }

      let currentDriftX = 0;
      const surge = 1 + Math.max(0, Math.sin(time * 0.0012 + player.x * 0.003)) * 0.5;
      currentBands.forEach((band, idx) => {
        const centerY = band.baseY + Math.sin(time * band.speed + idx * 0.8) * band.amp;
        const distY = Math.abs(player.y - centerY);
        if (distY < 92) {
          const influence = (92 - distY) / 92;
          currentDriftX += influence * band.force * (1 + Math.sin(time * 0.004 + idx) * 0.35) * surge;
        }
      });

      let vortexPullX = 0;
      let vortexPullY = 0;
      vortices.forEach((vortex) => {
        const dx = vortex.x - player.x;
        const dy = vortex.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist < vortex.r) {
          const f = ((vortex.r - dist) / vortex.r) * vortex.strength;
          vortexPullX += (dx / Math.max(20, dist)) * f;
          vortexPullY += (dy / Math.max(20, dist)) * f;
        }
      });

      const pullX = Math.sin(time * 0.0014 + player.y * 0.012) * 0.12;
      const pullY = 0.08 + Math.cos(time * 0.001 + player.x * 0.01) * 0.05;
      const drag = shieldTimer > 0 ? 0.83 : 0.89;

      player.vx += (pointer.x - player.x) * 0.022 + pullX + currentDriftX + vortexPullX;
      player.vy += (pointer.y - player.y) * 0.022 + pullY + vortexPullY;
      player.vx *= drag;
      player.vy *= drag;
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
          oxygen = Math.min(100, oxygen + 8);
          shieldEnergy = Math.min(100, shieldEnergy + 12);
          statusLabel = 'Vanne activée.';
        }
        if (valve.opened) openedCount += 1;
      });

      const currentMagnitude = Math.abs(currentDriftX + vortexPullX * 5);
      oxygen -= 0.18 + (player.y / WORLD_H) * 0.06 + currentMagnitude * 0.2 + (surge - 1) * 0.08 + (shieldTimer > 0 ? 0.04 : 0);
      if (openedCount < valves.length && Math.hypot(player.x - goal.x, player.y - goal.y) < 130) {
        oxygen -= 0.12;
      }

      mines.forEach((mine) => {
        mine.x += mine.vx;
        mine.y += mine.vy;
        if (mine.x < mine.r || mine.x > WORLD_W - mine.r) mine.vx *= -1;
        if (mine.y < mine.r || mine.y > WORLD_H - mine.r) mine.vy *= -1;

        const d = Math.hypot(player.x - mine.x, player.y - mine.y);
        if (d < player.r + mine.r && time - mine.lastHitAt > 240) {
          mine.lastHitAt = time;
          const damage = 15 + player.y / 70;
          if (shieldTimer > 0) {
            shieldEnergy = Math.max(0, shieldEnergy - 14);
            oxygen = Math.max(0, oxygen - damage * 0.35);
            statusLabel = 'Impact absorbé partiellement.';
          } else {
            oxygen = Math.max(0, oxygen - damage);
            impactCount += 1;
            statusLabel = 'Collision mine.';
          }
          player.vx += (player.x - mine.x) * 0.06;
          player.vy += (player.y - mine.y) * 0.06;
        }
      });

      shieldEnergy = clampValue(shieldEnergy + (shieldTimer <= 0 && shieldCooldown <= 0 ? 0.35 : -0.08), 0, 100);
      shieldTimer = Math.max(0, shieldTimer - 16);
      shieldCooldown = Math.max(0, shieldCooldown - 16);
      sonarTimer = Math.max(0, sonarTimer - 16);

      if (oxygen <= 0 || impactCount >= 9) resetRun();

      const goalDist = Math.hypot(player.x - goal.x, player.y - goal.y);
      if (openedCount === valves.length && goalDist < 88 && oxygen > 14 && currentMagnitude < 3.6) {
        dock = Math.min(1, dock + 0.02);
        stableZone = Math.min(1, stableZone + 0.015);
      } else {
        dock = Math.max(0, dock - 0.02);
        stableZone = Math.max(0, stableZone - 0.018);
      }

      if (!done && dock >= 1 && stableZone >= 1) {
        done = true;
        onComplete();
        return;
      }

      hudTick = (hudTick + 1) % 3;
      if (hudTick === 0) {
        setOx(oxygen);
        setPressure(Math.round(player.y / 7));
        setImpacts(impactCount);
        setDockProgress(Math.round(dock * 100));
        setValvesOpen(openedCount);
        setStability(Math.round(stableZone * 100));
        setShieldPct(Math.round(shieldEnergy));
        setSonarCharges(sonarLeft);
        setCurrentForce(Math.round(currentMagnitude * 10));
        setStatus(statusLabel);
      }

      const bg = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      bg.addColorStop(0, '#020617');
      bg.addColorStop(0.55, '#05122c');
      bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      currentBands.forEach((band, idx) => {
        const centerY = band.baseY + Math.sin(time * band.speed + idx * 0.8) * band.amp;
        ctx.strokeStyle = idx % 2 === 0 ? 'rgba(34,211,238,0.22)' : 'rgba(59,130,246,0.2)';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.bezierCurveTo(280, centerY - 28, 700, centerY + 28, WORLD_W, centerY);
        ctx.stroke();
      });

      vortices.forEach((vortex) => {
        ctx.strokeStyle = 'rgba(14,165,233,0.22)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(vortex.x, vortex.y, vortex.r, 0, 6.28);
        ctx.stroke();
      });

      ctx.strokeStyle = openedCount === valves.length ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.r, 0, 6.28);
      ctx.stroke();

      ctx.strokeStyle = openedCount === valves.length ? '#22d3ee' : '#f59e0b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.r + 14, -Math.PI / 2, -Math.PI / 2 + dock * Math.PI * 2);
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
        const nearPlayer = Math.hypot(player.x - mine.x, player.y - mine.y) < 140;
        const revealed = sonarTimer > 0 || nearPlayer || !mine.stealth;
        ctx.fillStyle = revealed ? 'rgba(244,63,94,0.24)' : 'rgba(148,163,184,0.08)';
        ctx.beginPath();
        ctx.arc(mine.x, mine.y, mine.r, 0, 6.28);
        ctx.fill();
        ctx.strokeStyle = revealed ? '#f43f5e' : 'rgba(148,163,184,0.2)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mine.x, mine.y, mine.r + 2, 0, 6.28);
        ctx.stroke();
      });

      if (sonarTimer > 0) {
        ctx.strokeStyle = 'rgba(34,211,238,0.45)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(player.x, player.y, 70 + Math.sin(time * 0.03) * 15, 0, 6.28);
        ctx.stroke();
      }

      ctx.fillStyle = '#06b6d4';
      ctx.shadowBlur = 40;
      ctx.shadowColor = '#06b6d4';
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r, 0, 6.28);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (shieldTimer > 0) {
        ctx.strokeStyle = 'rgba(125,211,252,0.7)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.r + 10 + Math.sin(time * 0.03) * 2, 0, 6.28);
        ctx.stroke();
      }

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
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 shrink-0 overflow-hidden">
      <div className="flex gap-4 md:gap-8 shrink-0 flex-wrap justify-center">
        <HUD label="Réserve O2" value={`${Math.round(ox)}%`} color={ox < 25 ? 'text-red-500 animate-pulse' : 'text-cyan-400'} icon={Battery} />
        <HUD label="Pression" value={`${pressure} ATM`} icon={Gauge} />
        <HUD label="Bouclier" value={`${shieldPct}%`} color={shieldPct < 30 ? 'text-red-500' : 'text-cyan-400'} icon={ShieldCheck} />
        <HUD label="Sonar" value={`${sonarCharges}`} color={sonarCharges === 0 ? 'text-red-500' : 'text-cyan-400'} icon={Waves} />
        <HUD label="Courant" value={`${currentForce}`} color={currentForce > 20 ? 'text-red-500' : 'text-cyan-400'} icon={Wind} />
        <HUD label="Vannes" value={`${valvesOpen}/4`} color={valvesOpen === 4 ? 'text-green-500' : 'text-yellow-400'} icon={Construction} />
        <HUD label="Impacts" value={`${impacts}`} color={impacts > 4 ? 'text-red-500' : 'text-cyan-400'} icon={AlertTriangle} />
        <HUD label="Dock" value={`${dockProgress}%`} color={dockProgress > 70 ? 'text-green-500' : 'text-cyan-400'} icon={Layers} />
        <HUD label="Stabilité" value={`${stability}%`} color={stability > 70 ? 'text-green-500' : 'text-yellow-400'} icon={Timer} />
      </div>
      <div className="relative border-8 border-slate-800 rounded-[4rem] overflow-hidden aspect-[4/3] w-full max-w-[1020px] max-h-[62vh] bg-[#01040f] shrink min-h-0 shadow-[0_0_150px_rgba(0,0,0,0.9)] cursor-none">
        <canvas ref={canvasRef} width={1120} height={840} className="w-full h-full block" />
      </div>

      <div className="flex gap-2 items-center justify-center flex-wrap">
        <button
          onClick={triggerShield}
          className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wide border border-cyan-300 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30 transition-all"
        >
          Bouclier (Espace)
        </button>
        <button
          onClick={triggerSonar}
          className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wide border border-blue-300 bg-blue-500/20 text-blue-100 hover:bg-blue-500/30 transition-all"
        >
          Sonar (E)
        </button>
      </div>

      <p className="text-[10px] text-slate-300 text-center">{status}</p>
      <ActionHintPanel
        title="Commandes rapides du niveau 5"
        items={[
          { action: 'Souris / doigt', effect: 'Déplace la capsule dans l’eau et évite les mines.' },
          { action: 'Bouclier (Espace)', effect: 'Absorbe une partie des dégâts pendant quelques instants.' },
          { action: 'Sonar (E)', effect: 'Révèle les mines furtives autour de toi temporairement.' },
          { action: 'Objectif', effect: 'Ouvrir 4 vannes puis tenir le sas jusqu’à Dock + Stabilité 100%.' },
        ]}
      />

      <GameGuide
        title="Niveau 5 - Mission caisson sous pression"
        steps={[
          "Active les 4 vannes pour sécuriser la chambre, puis rejoins le sas final.",
          "Utilise le bouclier au moment des impacts et le sonar pour révéler les mines furtives.",
          "Maintiens Dock + Stabilité à 100% sans tomber à 0% d'O2 ni dépasser 9 impacts.",
        ]}
      />
    </div>
  );
};

export default function App() {
  const [scene, setScene] = useState(SCENES.INTRO);
  const [authors, setAuthors] = useState('');
  const [terminalLines, setTerminalLines] = useState([]);
  const [introStage, setIntroStage] = useState('cinematic');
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

  const enterTerminalIntro = useCallback(() => {
    setTerminalLines([]);
    setIntroStage('terminal');
  }, []);

  useEffect(() => {
    if (scene === SCENES.INTRO && introStage === 'terminal') {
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
  }, [scene, introStage]);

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
          <>
            {introStage === 'cinematic' && <CinematicIntro onEnter={enterTerminalIntro} />}
            {introStage === 'terminal' && (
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
          </>
        )}

        {scene === SCENES.LV1_POPUP && (
          <Modal title="ZOOM : LE CINTRE" type="Maçonnerie" onNext={next}>
            <div className="space-y-5">
              <div className="bg-rose-600/10 border border-rose-500/30 rounded-2xl p-4">
                <p className="text-rose-300 font-black uppercase text-sm mb-1">Alerte archives</p>
                <p className="text-slate-200 text-sm leading-relaxed">
                  Le dossier <strong>CINTRE_1822</strong> est partiellement corrompu. Pour restaurer le fragment, tu dois comprendre le rôle du cintre
                  puis le reconstituer en simulation.
                </p>
              </div>
              <ImageReveal
                src={cintreImage}
                alt="Schéma d'un cintre et des claveaux d'un arc"
                caption="Le cintre soutient l'arc pendant la construction, jusqu'à la pose de la clé."
              />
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
              <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-2xl p-4">
                <p className="text-emerald-300 font-black uppercase text-sm mb-2">Lien direct avec le gameplay</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Dans ce niveau, chaque morceau récupéré correspond à une étape de chantier. Tu ne peux pas “rush” la fin: il faut
                  respecter l'ordre, comme un vrai montage d'arc sur cintre.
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
            quiz={{
              question: "Dans le niveau du cintre, quel est le rôle principal du cintre avant la clé de voûte ?",
              options: [
                "Maintenir provisoirement les pierres et imposer la bonne géométrie de l'arc",
                "Décorer l'ouvrage pendant le chantier",
                "Remplacer définitivement l'arc en pierre",
              ],
              correctIndex: 0,
              explanation: "Le cintre est un support temporaire de construction: sans lui, l'arc n'est pas stable avant sa fermeture.",
            }}
            onNext={next}
          />
        )}

        {scene === SCENES.LV2_POPUP && (
          <Modal title="ZOOM : MARC SEGUIN" type="Suspension" onNext={next}>
            <div className="space-y-5">
              <div className="bg-rose-600/10 border border-rose-500/30 rounded-2xl p-4">
                <p className="text-rose-300 font-black uppercase text-sm mb-1">Alerte archives</p>
                <p className="text-slate-200 text-sm leading-relaxed">
                  Le dossier <strong>MARC_SEGUIN</strong> a été corrompu. Apprends son principe clé pour réussir l'épreuve: la force
                  vient de la répartition, pas de l'accumulation.
                </p>
              </div>
              <ImageReveal
                src={seguinImage}
                alt="Portrait de Marc Seguin"
                caption="Marc Seguin a popularisé l'usage de faisceaux de fils pour améliorer la suspension."
              />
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
              <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-2xl p-4">
                <p className="text-emerald-300 font-black uppercase text-sm mb-2">Lien direct avec le gameplay</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Pour gagner: utilise une seule commande, <strong>cliquer les points</strong>. Répartis les haubans sur toute la
                  portée, évite les trous, puis lance le test. Les renforts centraux et la correction anti-vent se déclenchent
                  automatiquement.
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
            quiz={{
              question: "Pourquoi répartir les câbles sur toute la portée améliore la stabilité ?",
              options: [
                "Parce que la charge mobile est distribuée et les points chauds diminuent",
                "Parce que le train roule plus vite sur un pont rempli de câbles",
                "Parce que la symétrie visuelle suffit à garantir la sécurité",
              ],
              correctIndex: 0,
              explanation: "La distribution des efforts limite les surcharges locales et réduit le risque de rupture par concentration de contrainte.",
            }}
            onNext={next}
          />
        )}

        {scene === SCENES.LV3_POPUP && (
          <Modal title="ZOOM : BOW-STRING" type="Auto-Équilibre" onNext={next}>
            <div className="space-y-6">
              <div className="bg-rose-600/10 border border-rose-500/30 rounded-2xl p-4">
                <p className="text-rose-300 font-black uppercase text-sm mb-1">Alerte archives</p>
                <p className="text-slate-200 text-sm leading-relaxed">
                  Le dossier <strong>BOW_STRING</strong> est incomplet. Tu dois restaurer la logique d'équilibre interne pour débloquer
                  la simulation.
                </p>
              </div>
              <ImageReveal
                src={bowStringImage}
                alt="Schéma d'un pont de type Bow-String"
                caption="L'arc en compression et le tirant en traction forment une boucle d'équilibre."
              />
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
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4">
                <p className="text-cyan-400 font-black uppercase text-sm mb-2">Mission du niveau</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Ajuste le curseur de compression pour coller à la cible qui bouge. Dès que l'écart devient faible, la stabilisation
                  monte; si l'écart grandit trop longtemps, le risque augmente et te fait perdre du progrès.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">
                  Cible pédagogique: apprendre un pilotage fin. Une bonne stratégie est de faire de petites corrections fréquentes au lieu
                  de grandes corrections tardives.
                </p>
              </div>
              <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-2xl p-4">
                <p className="text-emerald-300 font-black uppercase text-sm mb-2">Lien direct avec le gameplay</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Pour réussir: vise une correction douce et continue avec le seul curseur de <strong>Compression</strong>. Quand la
                  cible part loin, utilise l'<strong>Ajustement assisté</strong> pour revenir vite dans la zone stable.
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
            quiz={{
              question: "Dans un Bow-String, quelle paire d'efforts doit rester équilibrée ?",
              options: [
                "Compression de l'arc et traction du tirant",
                "Poids de la peinture et intensité lumineuse",
                "Hauteur des piles et longueur des garde-corps uniquement",
              ],
              correctIndex: 0,
              explanation: "Le principe Bow-String repose sur une boucle interne: l'arc pousse en compression, le tirant reprend en traction.",
            }}
            onNext={next}
          />
        )}

        {scene === SCENES.LV4_POPUP && (
          <Modal title="ZOOM : GUSTAVE EIFFEL" type="Triangle" onNext={next}>
            <div className="space-y-5">
              <div className="bg-rose-600/10 border border-rose-500/30 rounded-2xl p-4">
                <p className="text-rose-300 font-black uppercase text-sm mb-1">Alerte archives</p>
                <p className="text-slate-200 text-sm leading-relaxed">
                  Le dossier <strong>EIFFEL_TREILLIS</strong> est endommagé. Reconstitue la méthode de treillis pour stabiliser la
                  structure dynamique du niveau.
                </p>
              </div>
              <ImageReveal
                src={eiffelImage}
                alt="Portrait de Gustave Eiffel"
                caption="Eiffel applique des principes de treillis pour contrôler les charges et la déformation."
              />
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
              <div className="bg-slate-950/60 border border-slate-700 rounded-2xl p-4">
                <p className="text-cyan-400 font-black uppercase text-sm mb-2">Mission du niveau</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Active un maximum de nœuds pour former un treillis solide, puis garde en priorité les deux nœuds critiques (anneaux
                  ambre) allumés quand ils changent. La stabilisation monte tant que la structure reste dense et contrôlée.
                </p>
                <p className="text-slate-300 text-sm leading-relaxed mt-2">
                  Lecture du niveau: priorise la stabilité globale avant l'esthétique locale. Une grille parfaitement complète mais mal
                  maintenue sur les nœuds critiques finit par céder.
                </p>
              </div>
              <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-2xl p-4">
                <p className="text-emerald-300 font-black uppercase text-sm mb-2">Lien direct avec le gameplay</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Pour gagner: commence par allumer largement le réseau (9 nœuds ou plus), puis surveille en continu les deux nœuds
                  critiques. Si une pièce casse, rallume-la vite pour éviter l'emballement du stress.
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
            quiz={{
              question: "Pourquoi le triangle est-il central dans le treillis d'Eiffel ?",
              options: [
                "Parce que c'est la forme plane la plus stable sous effort",
                "Parce qu'il contient plus d'air et allège automatiquement tout l'ouvrage",
                "Parce qu'il supprime totalement les contraintes de vent",
              ],
              correctIndex: 0,
              explanation: "Le triangle limite les déformations géométriques: c'est la brique de base d'une structure plane rigide.",
            }}
            onNext={next}
          />
        )}

        {scene === SCENES.LV5_POPUP && (
          <Modal title="ZOOM : LE CAISSON TRIGER" type="Fondations" onNext={next}>
            <div className="space-y-5">
              <div className="bg-rose-600/10 border border-rose-500/30 rounded-2xl p-4">
                <p className="text-rose-300 font-black uppercase text-sm mb-1">Alerte archives</p>
                <p className="text-slate-200 text-sm leading-relaxed">
                  Le dossier <strong>TRIGER_CAISSON</strong> est corrompu. Tu dois restaurer le protocole de mission: pression, oxygène,
                  trajectoire et sécurité.
                </p>
              </div>
              <ImageReveal
                src={trigerImage}
                alt="Illustration d'un caisson Triger à air comprimé"
                caption="Le caisson permet de travailler en profondeur dans un espace maintenu sous pression."
              />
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
              <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-2xl p-4">
                <p className="text-emerald-300 font-black uppercase text-sm mb-2">Lien direct avec le gameplay</p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Pour réussir: ouvre d'abord les 4 vannes, garde le <strong>Bouclier</strong> pour les impacts inévitables, utilise le
                  <strong> Sonar</strong> pour détecter les mines furtives, puis stabilise le sas final jusqu'à
                  <strong> Dock 100% + Stabilité 100%</strong>.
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
            quiz={{
              question: "Quel principe du caisson Triger est indispensable pour travailler sous l'eau ?",
              options: [
                "Maintenir une surpression d'air et des protocoles stricts de sécurité",
                "Avancer vite sans vérifier l'oxygène pour gagner du temps",
                "Éviter toute instrumentation pour simplifier la mission",
              ],
              correctIndex: 0,
              explanation: "Le caisson fonctionne grâce à la surpression, mais la réussite dépend aussi de la discipline opérationnelle.",
            }}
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
