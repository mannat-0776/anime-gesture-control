import { useState, useRef, useEffect } from 'react';
import { Camera, CameraOff, Github, Play, Info, Layers, User, Zap, Sparkles, Smile, Frown, ThumbsUp, ThumbsDown, Hand, Navigation, Volume2, Wand2, Sun, Moon, PhoneCall, CheckCircle2, Heart, Maximize2, Minimize2 } from 'lucide-react';
import { useGestureRecognizer, GestureState } from './hooks/useGestureRecognizer';
import { AnimeCharacter, CHARACTERS, CharacterProfile } from './components/AnimeCharacter';
import clsx from 'clsx';

// Mapping Gestures to Anime Actions/Expressions
const GESTURE_MAP: Record<GestureState, { name: string; emoji: string; expression: string; action: string; color: string; icon: any }> = {
  None: { name: 'None', emoji: '✋', expression: 'Idle', action: 'Waiting for gesture...', color: 'bg-gray-800', icon: Hand },
  Call_Me: { name: 'Call Me', emoji: '🤙', expression: 'Exclaimed', action: 'Character Pretends to Talk 📞', color: 'bg-pink-600', icon: PhoneCall },
  OK_Sign: { name: 'OK Sign', emoji: '👌', expression: 'Joyful', action: 'Character Smiles & Gives OK 👌', color: 'bg-emerald-600', icon: CheckCircle2 },
  Open_Palm: { name: 'Open Palm', emoji: '🖐', expression: 'Happy', action: 'Character Waves Back 👋', color: 'bg-blue-600', icon: Hand },
  Closed_Fist: { name: 'Closed Fist', emoji: '✊', expression: 'Angry', action: 'Character Gets Angry 😡', color: 'bg-red-600', icon: Zap },
  Pointing_Up: { name: 'Index Finger', emoji: '☝️', expression: 'Surprised', action: 'Character Points & Explains 💡', color: 'bg-purple-600', icon: Navigation },
  Victory: { name: 'Victory', emoji: '✌️', expression: 'Excited', action: 'Character Shows Victory Sign ✌️', color: 'bg-green-600', icon: Sparkles },
  ILoveYou: { name: 'Rock On', emoji: '🤟', expression: 'Cool', action: 'Character Plays Rock Guitar 🎸', color: 'bg-fuchsia-600', icon: Play },
  Four_Fingers: { name: 'Four Fingers', emoji: '✋', expression: 'Happy', action: 'Character Gives High Five ✋', color: 'bg-teal-600', icon: Hand },
  Three_Fingers: { name: 'Three Fingers', emoji: '🤟', expression: 'Excited', action: 'Character Counts to 3 🤟', color: 'bg-cyan-600', icon: Wand2 },
  Thumb_Up: { name: 'Thumbs Up', emoji: '👍', expression: 'Joyful', action: 'Character Shows Thumbs Up 👍', color: 'bg-amber-600', icon: ThumbsUp },
  Thumb_Down: { name: 'Thumbs Down', emoji: '👎', expression: 'Sad', action: 'Character is Disappointed 😢', color: 'bg-indigo-600', icon: ThumbsDown },
  Pinch: { name: 'Pinch', emoji: '🤏', expression: 'Pout', action: 'Character Makes Cute Small Pose 🤏', color: 'bg-violet-600', icon: Wand2 },
  Finger_Heart: { name: 'Finger Heart', emoji: '🫰', expression: 'Heart', action: 'Character Sends Love Heart 🫰', color: 'bg-rose-600', icon: Heart },
};

// Expressions definitions
const EXPRESSIONS = [
  { id: 'Happy', emoji: '😄', label: 'HAPPY' },
  { id: 'Surprised', emoji: '😮', label: 'SURPRISED' },
  { id: 'Angry', emoji: '😡', label: 'ANGRY' },
  { id: 'Excited', emoji: '🤩', label: 'EXCITED' },
  { id: 'Sad', emoji: '😢', label: 'SAD' },
  { id: 'Cool', emoji: '😎', label: 'COOL' },
  { id: 'Heart', emoji: '💖', label: 'LOVE' },
  { id: 'Exclaimed', emoji: '🗣️', label: 'TALKING' },
  { id: 'Joyful', emoji: '😊', label: 'JOYFUL' },
  { id: 'Pout', emoji: '😚', label: 'CUTE' },
];

export default function App() {
  const {
    videoRef,
    canvasRef,
    currentGesture: detectedGesture,
    isCameraActive,
    isLoading,
    error,
    startCamera,
    stopCamera,
  } = useGestureRecognizer();

  const [selectedCharacter, setSelectedCharacter] = useState<CharacterProfile>(CHARACTERS[0]);
  const [simulatedGesture, setSimulatedGesture] = useState<GestureState | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isLightMode, setIsLightMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const liveDemoRef = useRef<HTMLDivElement>(null);

  // Toggle full screen mode (with native Fullscreen API fallback to CSS overlay)
  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (liveDemoRef.current && liveDemoRef.current.requestFullscreen) {
        liveDemoRef.current.requestFullscreen().then(() => {
          setIsFullscreen(true);
        }).catch(() => {
          setIsFullscreen(true);
        });
      } else {
        setIsFullscreen(true);
      }
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Handle ESC key when in CSS full screen mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen && !document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  // Use camera gesture if active, otherwise fallback to user clicked simulated gesture
  const activeGesture: GestureState = isCameraActive ? detectedGesture : (simulatedGesture || 'None');
  const currentAction = GESTURE_MAP[activeGesture] || GESTURE_MAP['None'];

  return (
    <div className={clsx(
      "min-h-screen font-sans selection:bg-purple-500/30 overflow-x-hidden transition-colors duration-300",
      isLightMode ? "bg-slate-100 text-slate-900" : "bg-[#06060c] text-slate-100"
    )}>
      {/* Glow Effects */}
      <div className={clsx("fixed top-0 left-1/4 w-96 h-96 rounded-full blur-[128px] pointer-events-none transition-colors", isLightMode ? "bg-purple-300/30" : "bg-purple-600/20")} />
      <div className={clsx("fixed bottom-0 right-1/4 w-96 h-96 rounded-full blur-[128px] pointer-events-none transition-colors", isLightMode ? "bg-blue-300/30" : "bg-blue-600/10")} />

      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 relative z-10 space-y-6">
        {/* Header */}
        <header className={clsx(
          "flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-end border-b pb-8 transition-colors",
          isLightMode ? "border-slate-300" : "border-white/5"
        )}>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className={clsx(
                "text-xl sm:text-2xl font-bold tracking-widest flex items-center gap-2",
                isLightMode ? "text-slate-700" : "text-slate-300"
              )}>
                HAND GESTURE WITH EMOJI ✋😊
              </h1>

              {/* Theme Toggle Button */}
              <button
                onClick={() => setIsLightMode(!isLightMode)}
                className={clsx(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-sm cursor-pointer",
                  isLightMode
                    ? "bg-white border-amber-400 text-amber-900 hover:bg-amber-50 shadow-amber-500/10"
                    : "bg-slate-800/80 border-purple-500/40 text-purple-300 hover:bg-slate-700/80 shadow-purple-500/20"
                )}
                title="Switch visual theme mode"
              >
                {isLightMode ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" />
                    <span>High-Contrast Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-purple-400" />
                    <span>Neon Dark</span>
                  </>
                )}
              </button>
            </div>

            <h2 className={clsx(
              "text-4xl sm:text-6xl lg:text-7xl font-black bg-clip-text text-transparent uppercase tracking-tight",
              isLightMode
                ? "bg-gradient-to-r from-purple-700 via-pink-600 to-indigo-700"
                : "bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400"
            )}>
              ANIME CHARACTER
            </h2>
            <p className={clsx("text-lg mt-2 font-medium", isLightMode ? "text-slate-700" : "text-slate-400")}>
              BRINGING VIRTUAL ANIME TO LIFE
            </p>
            <p className={clsx("text-sm", isLightMode ? "text-slate-600" : "text-slate-500")}>
              A real-time Computer Vision project using Python (MediaPipe) adapted for Web
            </p>
          </div>
          
          <div className={clsx(
            "lg:w-1/3 p-4 rounded-2xl border backdrop-blur-sm transition-colors",
            isLightMode ? "bg-white/90 border-slate-200 shadow-md text-slate-800" : "bg-slate-900/50 border-white/10 text-slate-300"
          )}>
            <h3 className={clsx("text-sm font-bold tracking-wider mb-2 uppercase", isLightMode ? "text-purple-700" : "text-purple-400")}>
              About Project
            </h3>
            <p className="text-sm leading-relaxed">
              This project uses hand gestures to interact with a virtual anime character in real-time. 
              Select different anime characters, trigger gestures with webcam or click, and watch them react!
            </p>
          </div>
        </header>

        {/* Character Selection Bar */}
        <div className={clsx(
          "flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border transition-colors",
          isLightMode ? "bg-white border-slate-200 shadow-md" : "bg-[#0b0c13] border-white/10"
        )}>
          <div className="flex items-center gap-2">
            <User className={clsx("w-5 h-5", isLightMode ? "text-purple-600" : "text-purple-400")} />
            <span className={clsx("font-bold text-sm uppercase tracking-wider", isLightMode ? "text-slate-800" : "text-slate-200")}>
              Select Anime Character:
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {CHARACTERS.map((char) => (
              <button
                key={char.id}
                onClick={() => setSelectedCharacter(char)}
                className={clsx(
                  "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border cursor-pointer",
                  selectedCharacter.id === char.id
                    ? `bg-gradient-to-r ${char.themeColor} text-white border-transparent shadow-lg scale-105`
                    : isLightMode
                      ? "bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-200"
                      : "bg-slate-900 border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                )}
              >
                <span>{char.badge.split(' ')[0]}</span>
                <span>{char.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Live Demo (Spans 7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div 
              ref={liveDemoRef}
              className={clsx(
                "rounded-3xl border overflow-hidden relative flex flex-col transition-all duration-300",
                isFullscreen
                  ? clsx(
                      "fixed inset-0 z-50 rounded-none border-none h-screen w-screen p-4 sm:p-6 justify-between overflow-y-auto",
                      isLightMode ? "bg-slate-100 text-slate-900" : "bg-[#06060c] text-slate-100"
                    )
                  : isLightMode ? "bg-white border-slate-200 shadow-xl" : "bg-[#0b0c13] border-white/10 shadow-2xl"
              )}
            >
              <div className={clsx(
                "px-6 py-4 border-b flex justify-between items-center transition-colors shrink-0",
                isLightMode ? "border-slate-200 bg-slate-50" : "border-white/10 bg-black/20"
              )}>
                <div className="flex items-center gap-3">
                  <h3 className={clsx("font-bold text-lg", isLightMode ? "text-slate-900" : "text-slate-200")}>LIVE DEMO</h3>
                  {isFullscreen && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      FULLSCREEN IMMERSIVE MODE
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  {/* Fullscreen Toggle Button */}
                  <button
                    onClick={toggleFullscreen}
                    className={clsx(
                      "flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition-all shadow-sm border cursor-pointer",
                      isLightMode
                        ? "bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                        : "bg-slate-800/80 border-white/10 text-slate-300 hover:bg-slate-700 hover:text-white"
                    )}
                    title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Live Demo"}
                  >
                    {isFullscreen ? (
                      <>
                        <Minimize2 className="w-4 h-4 text-purple-400" />
                        <span className="hidden sm:inline">EXIT FULLSCREEN</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-4 h-4 text-purple-400" />
                        <span className="hidden sm:inline">FULLSCREEN</span>
                      </>
                    )}
                  </button>

                  {!isCameraActive ? (
                     <button 
                       onClick={() => {
                         setSimulatedGesture(null);
                         startCamera();
                       }}
                       disabled={isLoading}
                       className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 transition-colors rounded-full text-sm font-bold text-white shadow-lg shadow-purple-500/20 disabled:opacity-50 cursor-pointer"
                     >
                       {isLoading ? <Sparkles className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                       {isLoading ? 'LOADING MODEL...' : 'START CAMERA'}
                     </button>
                  ) : (
                    <button 
                       onClick={stopCamera}
                       className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 transition-colors rounded-full text-sm font-bold text-white shadow-lg shadow-red-500/20 cursor-pointer"
                     >
                       <CameraOff className="w-4 h-4" />
                       STOP
                     </button>
                  )}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-500/20 border-l-4 border-red-500 text-red-200 text-sm">
                  {error}
                </div>
              )}

              <div className={clsx(
                "p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 flex-1 transition-colors",
                isLightMode ? "bg-slate-50/50" : "bg-gradient-to-b from-transparent to-slate-900/30"
              )}>
                {/* Webcam Feed */}
                <div className="relative aspect-[4/3] bg-black rounded-2xl overflow-hidden border border-white/5 ring-1 ring-white/10 group flex items-center justify-center">
                  <div className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-bold tracking-wider z-20 border border-white/10 text-white">
                    WEBCAM FEED
                  </div>
                  
                  {!isCameraActive && !isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 z-10 gap-3 p-4 text-center">
                      <CameraOff className="w-10 h-10 opacity-50" />
                      <p className="text-xs font-medium text-slate-400">Camera is off. Click "Start Camera" or select a gesture below to test!</p>
                    </div>
                  )}

                  {/* Video & Canvas container */}
                  <div className="relative w-full h-full">
                     <video
                        ref={videoRef}
                        className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                        playsInline
                        muted
                     />
                     <canvas
                        ref={canvasRef}
                        className="absolute inset-0 w-full h-full object-cover scale-x-[-1] z-10 pointer-events-none"
                     />
                  </div>

                  {/* Recognition Overlay */}
                  {activeGesture !== 'None' && (
                     <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/80 backdrop-blur rounded-full border border-purple-500/30 z-20 shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-2 fade-in">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-ping" />
                        <span className="text-xs font-bold text-green-400 uppercase tracking-widest">
                          {currentAction.name} {isCameraActive ? 'DETECTED' : 'SIMULATED'}
                        </span>
                     </div>
                  )}
                </div>

                {/* Virtual Anime Character Component */}
                <AnimeCharacter
                  character={selectedCharacter}
                  gesture={activeGesture}
                  onSelectCharacter={setSelectedCharacter}
                  soundEnabled={soundEnabled}
                  setSoundEnabled={setSoundEnabled}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Info & Expressions (Spans 5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Gestures & Actions Interactive Selector */}
            <div className={clsx(
              "rounded-3xl border p-6 transition-colors",
              isLightMode ? "bg-white border-slate-200 shadow-xl" : "bg-[#0b0c13] border-white/10 shadow-xl"
            )}>
              <div className="flex justify-between items-center mb-6">
                <h3 className={clsx("font-bold text-lg flex items-center gap-2", isLightMode ? "text-slate-900" : "text-slate-200")}>
                  <Layers className={clsx("w-5 h-5", isLightMode ? "text-purple-600" : "text-purple-400")} />
                  GESTURES & ACTIONS
                </h3>
                <span className={clsx(
                  "text-[10px] px-2.5 py-1 rounded-full border font-medium",
                  isLightMode ? "text-slate-600 bg-slate-100 border-slate-200" : "text-slate-400 bg-white/5 border-white/10"
                )}>
                  Click gesture to test!
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {Object.entries(GESTURE_MAP).filter(([k]) => k !== 'None').map(([key, item]) => {
                  const Icon = item.icon;
                  const isActive = activeGesture === key;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setSimulatedGesture(key as GestureState);
                      }}
                      className={clsx(
                        "flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border transition-all duration-300 text-left cursor-pointer",
                        isActive 
                          ? isLightMode
                            ? "bg-purple-50 border-purple-500 shadow-md scale-105"
                            : "bg-slate-800/90 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)] scale-105" 
                          : isLightMode
                            ? "bg-slate-50 border-slate-200 hover:bg-slate-100"
                            : "bg-slate-900/50 border-white/5 opacity-70 hover:opacity-100 hover:bg-slate-800/50"
                      )}
                    >
                      <div className={clsx(
                        "w-10 h-10 rounded-full flex items-center justify-center mb-2 shadow-inner transition-transform text-lg select-none",
                        item.color,
                        isActive ? "scale-110" : ""
                      )}>
                        <span>{item.emoji}</span>
                      </div>
                      <p className={clsx("text-xs font-bold mb-0.5 tracking-wide", isLightMode ? "text-slate-900" : "text-white")}>
                        {item.name.toUpperCase()}
                      </p>
                      <p className={clsx("text-[10px] leading-tight", isLightMode ? "text-slate-600" : "text-slate-400")}>
                        {item.action}
                      </p>
                    </button>
                  )
                })}
              </div>

              {simulatedGesture && !isCameraActive && (
                <div className="mt-4 text-center">
                  <button
                    onClick={() => setSimulatedGesture('None')}
                    className={clsx("text-xs underline font-medium cursor-pointer", isLightMode ? "text-slate-600 hover:text-slate-900" : "text-slate-400 hover:text-white")}
                  >
                    Reset Gesture to Idle
                  </button>
                </div>
              )}
            </div>

            {/* Expressions */}
            <div className={clsx(
              "rounded-3xl border p-6 transition-colors",
              isLightMode ? "bg-white border-slate-200 shadow-xl" : "bg-[#0b0c13] border-white/10 shadow-xl"
            )}>
              <h3 className={clsx("font-bold text-lg mb-6 flex items-center gap-2", isLightMode ? "text-slate-900" : "text-slate-200")}>
                <Smile className={clsx("w-5 h-5", isLightMode ? "text-blue-600" : "text-blue-400")} />
                CHARACTER EXPRESSIONS
              </h3>
              <div className="flex overflow-x-auto gap-4 pb-2 hide-scrollbar">
                {EXPRESSIONS.filter(e => e.id !== 'Idle').map(expr => {
                  const isActive = currentAction.expression === expr.id;
                  return (
                    <div key={expr.id} className={clsx(
                      "flex-shrink-0 flex flex-col items-center w-20 sm:w-24 gap-3 p-3 rounded-2xl transition-all duration-300 border",
                      isActive 
                        ? isLightMode
                          ? "bg-indigo-50 border-indigo-300 shadow-md scale-105 text-indigo-900"
                          : "bg-indigo-900/40 border-indigo-500/50 shadow-lg scale-105 text-white" 
                        : isLightMode
                          ? "bg-slate-50 border-slate-200 text-slate-600 opacity-70"
                          : "bg-slate-900/40 border-transparent opacity-60 grayscale-[50%] text-slate-300"
                    )}>
                      <div className="text-4xl">{expr.emoji}</div>
                      <span className="text-[10px] font-bold tracking-widest">{expr.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
          
          <div className={clsx("rounded-2xl p-6 border transition-colors", isLightMode ? "bg-white border-slate-200 shadow-sm" : "bg-slate-900/40 border-white/5")}>
            <h4 className={clsx("text-sm font-bold mb-4 flex items-center gap-2", isLightMode ? "text-slate-800" : "text-slate-300")}>
              <Layers className="w-4 h-4 text-emerald-500" /> TECH STACK
            </h4>
            <div className="flex flex-wrap gap-2">
              {['React', 'TypeScript', 'MediaPipe Vision', 'Tailwind CSS'].map(tech => (
                <span key={tech} className={clsx(
                  "px-3 py-1 rounded-full text-xs font-medium border",
                  isLightMode ? "bg-slate-100 text-slate-800 border-slate-300" : "bg-slate-800 text-slate-200 border-slate-700"
                )}>
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className={clsx("rounded-2xl p-6 border transition-colors", isLightMode ? "bg-white border-slate-200 shadow-sm" : "bg-slate-900/40 border-white/5")}>
            <h4 className={clsx("text-sm font-bold mb-4 flex items-center gap-2", isLightMode ? "text-slate-800" : "text-slate-300")}>
              <Sparkles className="w-4 h-4 text-amber-500" /> FEATURES
            </h4>
            <ul className={clsx("space-y-2 text-sm", isLightMode ? "text-slate-600" : "text-slate-400")}>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Real-time hand tracking</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> 4 Anime characters with distinct styles</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Anime Sound FX & Particle effects</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> 100% Client-side privacy</li>
            </ul>
          </div>

          <div className={clsx("rounded-2xl p-6 border transition-colors", isLightMode ? "bg-white border-slate-200 shadow-sm" : "bg-slate-900/40 border-white/5")}>
            <h4 className={clsx("text-sm font-bold mb-4 flex items-center gap-2", isLightMode ? "text-slate-800" : "text-slate-300")}>
              <Info className="w-4 h-4 text-blue-500" /> HOW IT WORKS
            </h4>
            <ol className={clsx("space-y-2 text-sm list-decimal list-inside", isLightMode ? "text-slate-600 marker:text-slate-400" : "text-slate-400 marker:text-slate-600")}>
              <li>Webcam captures video</li>
              <li>MediaPipe detects hand landmarks</li>
              <li>Gestures are recognized in real-time</li>
              <li>Actions trigger anime character poses</li>
            </ol>
          </div>

          <div className={clsx("rounded-2xl p-6 border transition-colors", isLightMode ? "bg-white border-slate-200 shadow-sm" : "bg-slate-900/40 border-white/5")}>
            <h4 className={clsx("text-sm font-bold mb-4 flex items-center gap-2", isLightMode ? "text-slate-800" : "text-slate-300")}>
              <Github className={clsx("w-4 h-4", isLightMode ? "text-slate-800" : "text-white")} /> RUN THE PROJECT
            </h4>
            <div className={clsx("p-3 rounded-lg font-mono text-xs border whitespace-pre", isLightMode ? "bg-slate-100 text-slate-800 border-slate-200" : "bg-black/50 text-slate-400 border-white/5")}>
              npm install{'\n'}
              npm run dev
            </div>
            <p className={clsx("text-xs mt-3 italic", isLightMode ? "text-slate-500" : "text-slate-500")}>
              * Adapted from Python/OpenCV to Web for AI Studio.
            </p>
          </div>

        </div>
        
        {/* Footer quote */}
        <div className="text-center py-12 pb-8">
          <p className={clsx("text-lg italic flex items-center justify-center gap-4", isLightMode ? "text-slate-700" : "text-slate-300")}>
            <Sparkles className="w-5 h-5 text-purple-500" />
            "Bringing imagination and technology together - Control your anime world with your hands!"
            <Sparkles className="w-5 h-5 text-purple-500" />
          </p>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}


