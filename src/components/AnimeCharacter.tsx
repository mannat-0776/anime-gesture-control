import React, { useEffect, useRef } from 'react';
import { Sparkles, Zap, Flame, Heart, Moon, Shield, Volume2, VolumeX } from 'lucide-react';
import { GestureState } from '../hooks/useGestureRecognizer';

export interface CharacterProfile {
  id: string;
  name: string;
  title: string;
  badge: string;
  themeColor: string;
  accentColor: string;
  bgGradient: string;
  hairColor: string;
  eyeColor: string;
  effectType: 'cherry' | 'fire' | 'stars' | 'lightning';
}

export const CHARACTERS: CharacterProfile[] = [
  {
    id: 'aoi',
    name: 'Aoi Sakura',
    title: 'High School Idol',
    badge: '🌸 School Life',
    themeColor: 'from-pink-500 to-rose-600',
    accentColor: '#ec4899',
    bgGradient: 'from-pink-950 via-slate-900 to-slate-950',
    hairColor: '#f472b6',
    eyeColor: '#a855f7',
    effectType: 'cherry',
  },
  {
    id: 'ryu',
    name: 'Ryu Flame',
    title: 'Dragon Fighter',
    badge: '🔥 Shonen Hero',
    themeColor: 'from-amber-500 to-red-600',
    accentColor: '#f97316',
    bgGradient: 'from-orange-950 via-slate-900 to-slate-950',
    hairColor: '#ef4444',
    eyeColor: '#eab308',
    effectType: 'fire',
  },
  {
    id: 'luna',
    name: 'Luna Star',
    title: 'Starlight Sorceress',
    badge: '🌙 Fantasy Mage',
    themeColor: 'from-purple-500 to-indigo-600',
    accentColor: '#a855f7',
    bgGradient: 'from-purple-950 via-slate-900 to-slate-950',
    hairColor: '#c084fc',
    eyeColor: '#38bdf8',
    effectType: 'stars',
  },
  {
    id: 'kaito',
    name: 'Kaito Cyber',
    title: 'Neo Tokyo Shinobi',
    badge: '⚡ Cyber Ninja',
    themeColor: 'from-cyan-500 to-blue-600',
    accentColor: '#06b6d4',
    bgGradient: 'from-cyan-950 via-slate-900 to-slate-950',
    hairColor: '#0ea5e9',
    eyeColor: '#22c55e',
    effectType: 'lightning',
  },
];

interface Props {
  character: CharacterProfile;
  gesture: GestureState;
  onSelectCharacter?: (char: CharacterProfile) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
}

// Sound synthesizer using Web Audio API for anime sound effects
function playAnimeSound(type: string, enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    
    if (type === 'Open_Palm' || type === 'Thumb_Up' || type === 'OK_Sign') {
      // Happy chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.2); // C6
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'Closed_Fist') {
      // Power / Attack sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.25);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'Victory' || type === 'ILoveYou' || type === 'Finger_Heart') {
      // Magic glitter sound
      [659.25, 830.61, 987.77].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.12, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.2);
      });
    } else if (type === 'Call_Me') {
      // Phone ring sound
      [880, 1174.66, 880, 1174.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0.12, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.08);
      });
    } else if (type === 'Pinch') {
      // Cute high squeak
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(1800, now + 0.15);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'Pointing_Up' || type === 'Four_Fingers' || type === 'Three_Fingers') {
      // Jump / count sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  } catch (e) {
    // AudioContext blocked or unsupported
  }
}

export const AnimeCharacter: React.FC<Props> = ({
  character,
  gesture,
  onSelectCharacter,
  soundEnabled,
  setSoundEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prevGestureRef = useRef<GestureState>('None');

  // Trigger sound effect on gesture change
  useEffect(() => {
    if (gesture !== prevGestureRef.current && gesture !== 'None') {
      playAnimeSound(gesture, soundEnabled);
    }
    prevGestureRef.current = gesture;
  }, [gesture, soundEnabled]);

  // Particle background effects
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let particles: Array<{
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      rot: number;
      rotSpeed: number;
      opacity: number;
    }> = [];

    const width = (canvas.width = canvas.parentElement?.clientWidth || 320);
    const height = (canvas.height = canvas.parentElement?.clientHeight || 320);

    // Initialize particles
    const count = gesture !== 'None' ? 35 : 15;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 8 + 4,
        speedX: (Math.random() - 0.5) * 1.5,
        speedY: Math.random() * 1.5 + 0.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.05,
        opacity: Math.random() * 0.7 + 0.3,
      });
    }

    function render() {
      ctx!.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.rot += p.rotSpeed;

        if (p.y > height) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx!.save();
        ctx!.translate(p.x, p.y);
        ctx!.rotate(p.rot);
        ctx!.globalAlpha = p.opacity;

        if (character.effectType === 'cherry') {
          // Petal shape
          ctx!.fillStyle = '#f472b6';
          ctx!.beginPath();
          ctx!.ellipse(0, 0, p.size, p.size / 2, 0, 0, Math.PI * 2);
          ctx!.fill();
        } else if (character.effectType === 'fire') {
          // Flame spark
          const grad = ctx!.createRadialGradient(0, 0, 0, 0, 0, p.size);
          grad.addColorStop(0, '#fef08a');
          grad.addColorStop(0.5, '#f97316');
          grad.addColorStop(1, 'transparent');
          ctx!.fillStyle = grad;
          ctx!.beginPath();
          ctx!.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx!.fill();
        } else if (character.effectType === 'stars') {
          // Star
          ctx!.fillStyle = '#c084fc';
          ctx!.beginPath();
          ctx!.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx!.fill();
        } else {
          // Lightning spark
          ctx!.strokeStyle = '#38bdf8';
          ctx!.lineWidth = 2;
          ctx!.beginPath();
          ctx!.moveTo(-p.size / 2, -p.size / 2);
          ctx!.lineTo(0, p.size / 2);
          ctx!.lineTo(p.size / 2, 0);
          ctx!.stroke();
        }

        ctx!.restore();
      });

      animId = requestAnimationFrame(render);
    }

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [character.effectType, gesture]);

  // Determine gesture pose transforms & facial expressions
  let characterTransform = 'scale-100 translate-y-0';
  let eyeShape = 'normal'; // 'normal', 'closed_happy', 'angry', 'surprised', 'star', 'closed_sad'
  let mouthShape = 'smile'; // 'smile', 'open', 'pout', 'wide_grin', 'cat'
  let handPose = 'idle';
  let handEmoji = '';
  let speechText = '';
  let activeAura = '';

  switch (gesture) {
    case 'Call_Me':
      characterTransform = 'scale-110 -translate-y-2 rotate-6 animate-pulse';
      eyeShape = 'star';
      mouthShape = 'open';
      handPose = 'callme';
      handEmoji = '🤙';
      speechText = 'Moshi moshi? Pretending to talk! 📞';
      activeAura = 'ring-4 ring-pink-500/60 shadow-[0_0_35px_rgba(236,72,153,0.7)]';
      break;
    case 'OK_Sign':
      characterTransform = 'scale-105 -translate-y-2';
      eyeShape = 'closed_happy';
      mouthShape = 'wide_grin';
      handPose = 'ok';
      handEmoji = '👌';
      speechText = 'Everything is OK! Smile! 😊';
      activeAura = 'ring-4 ring-emerald-500/60 shadow-[0_0_35px_rgba(16,185,129,0.7)]';
      break;
    case 'Open_Palm':
      characterTransform = 'scale-105 -translate-y-2 animate-bounce';
      eyeShape = 'closed_happy';
      mouthShape = 'wide_grin';
      handPose = 'waving';
      handEmoji = '🖐';
      speechText = 'Hello there! Waving to you! 👋';
      activeAura = 'ring-4 ring-pink-500/50 shadow-[0_0_30px_rgba(244,114,182,0.6)]';
      break;
    case 'Pointing_Up':
      characterTransform = 'scale-110 -translate-y-6';
      eyeShape = 'surprised';
      mouthShape = 'open';
      handPose = 'pointing';
      handEmoji = '☝️';
      speechText = 'Listen up! Great idea! 💡';
      activeAura = 'ring-4 ring-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.6)]';
      break;
    case 'Victory':
      characterTransform = 'scale-105 rotate-2 -translate-y-2';
      eyeShape = 'star';
      mouthShape = 'cat';
      handPose = 'victory';
      handEmoji = '✌️';
      speechText = 'Peace & Victory pose! ✌️';
      activeAura = 'ring-4 ring-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.6)]';
      break;
    case 'Closed_Fist':
      characterTransform = 'scale-105 translate-y-1';
      eyeShape = 'angry';
      mouthShape = 'pout';
      handPose = 'fist';
      handEmoji = '✊';
      speechText = "Power up! I'm ready to fight! 😡";
      activeAura = 'ring-4 ring-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.6)]';
      break;
    case 'Thumb_Up':
      characterTransform = 'scale-105 -translate-y-1';
      eyeShape = 'closed_happy';
      mouthShape = 'wide_grin';
      handPose = 'thumbsup';
      handEmoji = '👍';
      speechText = 'Awesome job! Super like! 👍';
      activeAura = 'ring-4 ring-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.6)]';
      break;
    case 'Thumb_Down':
      characterTransform = 'scale-95 translate-y-3';
      eyeShape = 'closed_sad';
      mouthShape = 'pout';
      handPose = 'thumbsdown';
      handEmoji = '👎';
      speechText = 'Aww... Disapproved 😢';
      activeAura = 'ring-4 ring-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.6)]';
      break;
    case 'ILoveYou':
      characterTransform = 'scale-110 -translate-y-3 rotate-[-3deg]';
      eyeShape = 'star';
      mouthShape = 'wide_grin';
      handPose = 'rock';
      handEmoji = '🤟';
      speechText = 'Rock on & I Love You! 🎸';
      activeAura = 'ring-4 ring-purple-500/50 shadow-[0_0_35px_rgba(168,85,247,0.7)]';
      break;
    case 'Pinch':
      characterTransform = 'scale-105 translate-y-1 rotate-2';
      eyeShape = 'surprised';
      mouthShape = 'pout';
      handPose = 'pinch';
      handEmoji = '🤏';
      speechText = 'So tiny and super cute! 🤏';
      activeAura = 'ring-4 ring-violet-500/50 shadow-[0_0_30px_rgba(139,92,246,0.6)]';
      break;
    case 'Finger_Heart':
      characterTransform = 'scale-110 -translate-y-3';
      eyeShape = 'star';
      mouthShape = 'cat';
      handPose = 'finger_heart';
      handEmoji = '🫰';
      speechText = 'Sending K-Pop love heart! 🫰💖';
      activeAura = 'ring-4 ring-rose-500/60 shadow-[0_0_35px_rgba(244,63,94,0.7)]';
      break;
    case 'Four_Fingers':
      characterTransform = 'scale-105 -translate-y-2';
      eyeShape = 'closed_happy';
      mouthShape = 'wide_grin';
      handPose = 'four_fingers';
      handEmoji = '✋';
      speechText = 'High five! Four fingers up! ✋';
      activeAura = 'ring-4 ring-teal-500/50 shadow-[0_0_30px_rgba(20,184,166,0.6)]';
      break;
    case 'Three_Fingers':
      characterTransform = 'scale-105 -translate-y-1';
      eyeShape = 'star';
      mouthShape = 'smile';
      handPose = 'three_fingers';
      handEmoji = '🤟';
      speechText = 'Count of three! 🤟';
      activeAura = 'ring-4 ring-sky-500/50 shadow-[0_0_30px_rgba(14,165,233,0.6)]';
      break;
    default:
      characterTransform = 'scale-100 translate-y-0';
      eyeShape = 'normal';
      mouthShape = 'smile';
      handPose = 'idle';
      handEmoji = '';
      speechText = '';
      activeAura = '';
      break;
  }

  return (
    <div className={`relative w-full h-full min-h-[320px] rounded-2xl overflow-hidden bg-gradient-to-b ${character.bgGradient} flex flex-col justify-between p-4 border border-white/10 select-none`}>
      {/* Canvas for Particles */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />

      {/* Top Header Controls: Character Switcher Tabs */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 bg-black/40 backdrop-blur-md p-2 rounded-xl border border-white/10">
        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar max-w-full">
          {CHARACTERS.map((char) => (
            <button
              key={char.id}
              onClick={() => onSelectCharacter?.(char)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                character.id === char.id
                  ? `bg-gradient-to-r ${char.themeColor} text-white shadow-md scale-105`
                  : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span>{char.badge.split(' ')[0]}</span>
              <span>{char.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Audio toggle button */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-2 rounded-lg border transition-all ${
            soundEnabled
              ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
              : 'bg-slate-800/60 border-white/5 text-slate-500'
          }`}
          title={soundEnabled ? 'Mute Anime Sound FX' : 'Enable Anime Sound FX'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Vector Anime Character Display */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-2">
        <div className={`relative transition-all duration-300 transform ${characterTransform}`}>
          
          {/* Aura ring when performing gesture */}
          <div className={`w-48 h-48 sm:w-56 sm:h-56 rounded-full flex items-center justify-center relative bg-slate-900/80 border-2 border-white/10 transition-all ${activeAura}`}>
            
            {/* SVG Vector Anime Face & Hair Art */}
            <svg viewBox="0 0 200 200" className="w-44 h-44 sm:w-52 sm:h-52 drop-shadow-2xl overflow-visible">
              
              {/* Back Hair */}
              <path
                d="M 40 100 C 30 160, 20 180, 50 190 C 80 185, 120 185, 150 190 C 180 180, 170 160, 160 100 Z"
                fill={character.hairColor}
                opacity="0.9"
              />

              {/* Character Outfit / Body */}
              <path d="M 60 160 L 140 160 L 155 200 L 45 200 Z" fill="#1e293b" />
              <path d="M 85 160 L 100 185 L 115 160 Z" fill="#ffffff" />
              {/* Collar Ribbon / Tie */}
              <path d="M 95 165 L 105 165 L 108 180 L 92 180 Z" fill={character.accentColor} />

              {/* Head Base */}
              <path d="M 60 80 Q 100 150 140 80 Q 140 40 100 40 Q 60 40 60 80 Z" fill="#fde047" opacity="0.15" />
              <path d="M 62 82 Q 100 148 138 82 Q 138 42 100 42 Q 62 42 62 82 Z" fill="#fef3c7" />

              {/* Ears */}
              <ellipse cx="58" cy="85" rx="6" ry="10" fill="#fde68a" />
              <ellipse cx="142" cy="85" rx="6" ry="10" fill="#fde68a" />

              {/* Blush / Cheek Glow */}
              <ellipse cx="75" cy="98" rx="8" ry="4" fill="#f43f5e" opacity={eyeShape === 'closed_happy' || eyeShape === 'star' ? '0.6' : '0.25'} />
              <ellipse cx="125" cy="98" rx="8" ry="4" fill="#f43f5e" opacity={eyeShape === 'closed_happy' || eyeShape === 'star' ? '0.6' : '0.25'} />

              {/* Eyebrows */}
              {eyeShape === 'angry' ? (
                <>
                  <path d="M 70 70 L 90 76" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 130 70 L 110 76" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
                </>
              ) : eyeShape === 'surprised' ? (
                <>
                  <path d="M 70 65 Q 80 60 90 65" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <path d="M 110 65 Q 120 60 130 65" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
                </>
              ) : (
                <>
                  <path d="M 70 72 Q 80 68 90 72" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <path d="M 110 72 Q 120 68 130 72" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
                </>
              )}

              {/* Eyes */}
              {eyeShape === 'closed_happy' ? (
                <>
                  <path d="M 70 88 Q 80 80 90 88" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 110 88 Q 120 80 130 88" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
                </>
              ) : eyeShape === 'closed_sad' ? (
                <>
                  <path d="M 70 82 Q 80 90 90 82" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 110 82 Q 120 90 130 82" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
                </>
              ) : eyeShape === 'star' ? (
                <>
                  <text x="70" y="93" fontSize="18" fill="#eab308">★</text>
                  <text x="112" y="93" fontSize="18" fill="#eab308">★</text>
                </>
              ) : (
                <>
                  {/* Left Eye */}
                  <ellipse cx="80" cy="88" rx="8" ry="12" fill="#0f172a" />
                  <ellipse cx="80" cy="88" rx="6" ry="10" fill={character.eyeColor} />
                  <circle cx="78" cy="84" r="3" fill="#ffffff" />
                  <circle cx="82" cy="92" r="1.5" fill="#ffffff" />

                  {/* Right Eye */}
                  <ellipse cx="120" cy="88" rx="8" ry="12" fill="#0f172a" />
                  <ellipse cx="120" cy="88" rx="6" ry="10" fill={character.eyeColor} />
                  <circle cx="118" cy="84" r="3" fill="#ffffff" />
                  <circle cx="122" cy="92" r="1.5" fill="#ffffff" />
                </>
              )}

              {/* Nose */}
              <circle cx="100" cy="96" r="1" fill="#94a3b8" />

              {/* Mouth */}
              {mouthShape === 'wide_grin' ? (
                <path d="M 88 106 Q 100 122 112 106 Z" fill="#f43f5e" stroke="#1e293b" strokeWidth="2" />
              ) : mouthShape === 'open' ? (
                <ellipse cx="100" cy="110" rx="6" ry="8" fill="#f43f5e" stroke="#1e293b" strokeWidth="2" />
              ) : mouthShape === 'pout' ? (
                <path d="M 94 112 Q 100 106 106 112" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" fill="none" />
              ) : mouthShape === 'cat' ? (
                <path d="M 92 108 Q 96 114 100 108 Q 104 114 108 108" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              ) : (
                <path d="M 92 106 Q 100 114 108 106" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              )}

              {/* Front Anime Hair Bangs */}
              <path
                d="M 58 68 Q 80 100 85 70 Q 100 105 108 72 Q 120 100 142 68 Q 148 40 100 35 Q 52 40 58 68 Z"
                fill={character.hairColor}
              />

              {/* Anime Hair Ribbon / Hairpin */}
              <circle cx="65" cy="52" r="6" fill={character.accentColor} />
              <path d="M 65 52 L 55 45 M 65 52 L 55 58" stroke={character.accentColor} strokeWidth="3" strokeLinecap="round" />
            </svg>

            {/* Speech Bubble when reacting */}
            {speechText && (
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-30 bg-white text-slate-900 px-3.5 py-1.5 rounded-2xl shadow-xl text-xs font-black whitespace-nowrap animate-bounce border-2 border-purple-400">
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white" />
                {speechText}
              </div>
            )}

            {/* Hand Gesture Icon badge overlaid on character */}
            {handPose !== 'idle' && (
              <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-3 rounded-full shadow-lg border-2 border-white/20 animate-bounce">
                <span className="text-xl">{handEmoji}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Info Bar: Selected Character Details */}
      <div className="relative z-20 flex items-center justify-between bg-black/40 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-extrabold text-sm text-white">{character.name}</h4>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10 font-mono">
              {character.badge}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">{character.title}</p>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase block">Active Emotion</span>
          <span className="text-xs font-bold text-purple-300">
            {gesture === 'None' ? 'Idle / Normal' : gesture.replace('_', ' ')}
          </span>
        </div>
      </div>
    </div>
  );
};
