
import React, { useState, Suspense, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { 
  RefreshCcw, 
  ChevronRight, 
  Hand,
  Compass,
  Heart,
  Briefcase,
  TrendingUp,
  Star,
  Download,
  Zap,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  Activity,
  Users,
  Palette,
  Hash
} from 'lucide-react';
import Background from './components/Background';
import MysticOrb from './components/MysticOrb';
import { AppStep, UserInfo, PredictionResult } from './types';
import { generatePrediction, generateTarotImage } from './services/geminiService';

const safeRender = (val: any): string => typeof val === 'string' ? val : '';

const LOADING_MESSAGES = [
  "Melihat apa yang akan terjadi...",
  "Menyusun kartu nasibmu...",
  "Membaca garis tangan 2026...",
  "Menyiapkan ramalan spesial...",
  "Hampir selesai..."
];

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep | 'start'>('start');
  const [currentPhase, setCurrentPhase] = useState(0);
  const [resultSlide, setResultSlide] = useState(0);
  const [direction, setDirection] = useState(0);
  const [userInfo, setUserInfo] = useState<UserInfo>({ name: '', birthDate: '' });
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [tarotImage, setTarotImage] = useState<string>('');
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);

  useEffect(() => {
    let interval: any;
    if (step === 'loading') {
      interval = setInterval(() => {
        setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [step]);

  const handleSubmit = async () => {
    if (!userInfo.name || !userInfo.birthDate) return;
    setStep('loading');
    try {
      const data = await generatePrediction(userInfo);
      setResult(data);
      const image = await generateTarotImage(data, userInfo.name);
      setTarotImage(image);
      setStep('result');
      setResultSlide(0);
    } catch (err) {
      console.error(err);
      setStep('input');
    }
  };

  const resetApp = () => {
    setStep('start');
    setCurrentPhase(0);
    setResultSlide(0);
    setUserInfo({ name: '', birthDate: '' });
    setResult(null);
    setTarotImage('');
  };

  const TOTAL_SLIDES = 2;

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#020617] text-white overflow-hidden select-none font-sans">
      <Background />
      
      <div className={`absolute inset-0 z-0 transition-all duration-1000 ${step === 'loading' ? 'scale-125 opacity-100' : 'scale-100 opacity-20'}`}>
        <Canvas camera={{ position: [0, 0, 10] }}>
          <Suspense fallback={null}>
            <MysticOrb isLoading={step === 'loading'} />
          </Suspense>
        </Canvas>
      </div>

      <main className="relative z-10 w-full h-full max-w-md mx-auto flex flex-col">
        <AnimatePresence mode="wait">
          {step === 'start' && (
            <motion.div key="start" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col items-center justify-center text-center px-8">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }} className="mb-8 opacity-50">
                <Sparkles size={60} className="text-amber-400" strokeWidth={1.5} />
              </motion.div>
              <h1 className="text-4xl font-serif italic mb-2 tracking-tight">Cari Tau Siapa Kamu<br/><span className="text-amber-400">di 2026</span></h1>
              <p className="text-[10px] tracking-[0.4em] opacity-40 mb-12 uppercase font-bold">Zodiak • Shio • Weton</p>
              <button 
                onClick={() => setStep('input')} 
                className="w-full py-5 bg-white text-black font-black rounded-2xl text-xs tracking-[0.2em] flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.1)] active:scale-95 transition-transform"
              >
                MULAI SEKARANG <ChevronRight size={16}/>
              </button>
            </motion.div>
          )}

          {step === 'input' && (
            <motion.div key="input" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 flex flex-col justify-center px-8 gap-10">
              {currentPhase === 0 ? (
                <div className="space-y-6">
                  <h2 className="text-3xl font-serif italic leading-tight">Boleh tau<br/>siapa namamu?</h2>
                  <input 
                    autoFocus 
                    type="text" 
                    value={userInfo.name} 
                    onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })} 
                    className="w-full bg-transparent border-b-2 border-amber-400/30 py-4 text-3xl font-serif italic focus:border-amber-400 focus:outline-none transition-all" 
                    placeholder="Tulis di sini..." 
                  />
                  <button onClick={() => userInfo.name && setCurrentPhase(1)} className="flex items-center gap-3 text-amber-400 font-bold tracking-widest text-[10px] uppercase">
                    Lanjut <ChevronRight size={16} />
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <h2 className="text-3xl font-serif italic leading-tight">Lalu, kapan kamu lahir?</h2>
                  <input 
                    autoFocus 
                    type="date" 
                    value={userInfo.birthDate} 
                    onChange={(e) => setUserInfo({ ...userInfo, birthDate: e.target.value })} 
                    className="w-full bg-transparent border-b-2 border-purple-400/30 py-4 text-2xl font-serif [color-scheme:dark] focus:border-purple-400 focus:outline-none" 
                  />
                  <button onClick={handleSubmit} className="w-full py-5 bg-white text-black rounded-2xl font-black text-xs tracking-widest active:scale-95 transition-transform shadow-xl">LIHAT RAMALAN</button>
                </div>
              )}
            </motion.div>
          )}

          {step === 'loading' && (
            <div className="flex-1 flex flex-col items-center justify-center gap-12 px-10 text-center">
              <div className="w-full max-w-[280px] space-y-4">
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden relative">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ 
                      duration: 12, 
                      ease: "linear",
                      repeat: Infinity 
                    }}
                    className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 rounded-full shadow-[0_0_15px_rgba(245,158,11,0.5)]"
                  />
                </div>
                <div className="absolute left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-500/10 blur-[60px] rounded-full pointer-events-none -z-10" />
              </div>
              
              <AnimatePresence mode="wait">
                <motion.h2 
                  key={loadingMsgIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-xs font-bold tracking-[0.2em] text-amber-400/80 uppercase leading-loose"
                >
                  {LOADING_MESSAGES[loadingMsgIndex]}
                </motion.h2>
              </AnimatePresence>
            </div>
          )}

          {step === 'result' && result && (
            <div className="flex-1 flex flex-col h-full overflow-hidden relative">
              <AnimatePresence mode="wait">
                {resultSlide === 0 ? (
                  <motion.div 
                    key="summary" 
                    initial={{ opacity: 0, scale: 0.9 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                    exit={{ opacity: 0, y: -50 }}
                    className="flex-1 flex flex-col p-8 items-center justify-center text-center gap-8"
                  >
                    <Star className="text-amber-400" size={48} />
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold tracking-[0.4em] opacity-40 uppercase">Kartu Nasib Utama</p>
                      <h2 className="text-3xl font-serif italic">{safeRender(userInfo.name)}</h2>
                    </div>
                    <div className="grid grid-cols-3 gap-3 w-full">
                       <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                         <p className="text-[7px] opacity-40 uppercase mb-1">Zodiak</p>
                         <p className="text-xs font-bold text-purple-400">{result.zodiac}</p>
                       </div>
                       <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                         <p className="text-[7px] opacity-40 uppercase mb-1">Shio</p>
                         <p className="text-xs font-bold text-amber-400">{result.shio}</p>
                       </div>
                       <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                         <p className="text-[7px] opacity-40 uppercase mb-1">Weton</p>
                         <p className="text-xs font-bold text-emerald-400 truncate">{result.weton_vibe}</p>
                       </div>
                    </div>
                    <p className="text-lg font-serif italic text-slate-200 px-4 leading-relaxed">"{result.prediction_overall}"</p>
                    <button 
                      onClick={() => setResultSlide(1)}
                      className="mt-4 flex flex-col items-center gap-2 text-amber-400 font-bold text-[10px] tracking-widest uppercase"
                    >
                      Buka Laporan Lengkap
                      <ChevronDown className="animate-bounce" size={20} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="detail" 
                    initial={{ opacity: 0, y: 50 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="flex-1 flex flex-col h-full"
                  >
                    {/* Scrollable Content Container */}
                    <div className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
                      <div className="p-6 space-y-8 pb-32">
                        {/* TAROT CARD HERO */}
                        <div className="relative aspect-[9/16] w-[80%] mx-auto rounded-3xl overflow-hidden border-4 border-[#d4af37]/30 bg-[#15120e] shadow-2xl">
                          {tarotImage ? (
                            <img src={tarotImage} className="w-full h-full object-cover" alt="Tarot 2026" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><RefreshCcw className="animate-spin opacity-20" /></div>
                          )}
                        </div>

                        {/* DETAILED SECTIONS */}
                        <div className="space-y-6">
                          <Section icon={<Heart className="text-pink-400" />} title="Asmara & Jodoh" content={result.love_detail} />
                          <Section icon={<Briefcase className="text-blue-400" />} title="Karir & Peluang" content={result.career_detail} />
                          <Section icon={<TrendingUp className="text-emerald-400" />} title="Keuangan" content={result.finance_detail} />
                          <Section icon={<Activity className="text-red-400" />} title="Kesehatan" content={result.health_detail} />
                          <Section icon={<Users className="text-orange-400" />} title="Sosial & Relasi" content={result.social_detail} />
                          
                          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                            <h3 className="text-center text-[10px] font-black tracking-[0.4em] uppercase opacity-40">Timeline 2026</h3>
                            <div className="grid gap-4">
                              <QuarterBox label="Q1 (Jan-Mar)" content={result.quarterly_forecast.q1} />
                              <QuarterBox label="Q2 (Apr-Jun)" content={result.quarterly_forecast.q2} />
                              <QuarterBox label="Q3 (Jul-Sep)" content={result.quarterly_forecast.q3} />
                              <QuarterBox label="Q4 (Okt-Des)" content={result.quarterly_forecast.q4} />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <MiniBox icon={<Hash size={14} className="text-amber-400" />} label="Angka Hoki" value={result.lucky_numbers} />
                            <MiniBox icon={<Palette size={14} className="text-purple-400" />} label="Warna Hoki" value={result.lucky_colors} />
                          </div>

                          <div className="text-center space-y-4 pt-4">
                             <ShieldCheck size={40} className="mx-auto text-amber-500/50" strokeWidth={1} />
                             <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Penjaga Kamu: {result.khodam}</p>
                             <p className="text-xl font-serif italic leading-relaxed text-amber-100/90 px-4">"{result.ultimate_quote}"</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* STICKY ACTION BAR */}
                    <div className="absolute bottom-0 left-0 w-full p-6 pb-8 bg-gradient-to-t from-[#020617] via-[#020617]/95 to-transparent backdrop-blur-sm z-50">
                      <div className="flex gap-3 max-w-sm mx-auto">
                        <button 
                          onClick={() => {
                            if (!tarotImage) return;
                            const link = document.createElement('a');
                            link.href = tarotImage;
                            link.download = `TAKDIR2026_${userInfo.name.replace(/\s+/g, '_')}.png`;
                            link.click();
                          }} 
                          className="flex-1 py-4 bg-[#d4af37] text-black rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(212,175,55,0.2)] active:scale-95 transition-transform"
                        >
                          <Download size={18}/> SIMPAN KARTU
                        </button>
                        <button 
                          onClick={resetApp} 
                          className="p-4 bg-white/5 text-white/60 border border-white/10 rounded-xl hover:bg-white/10 active:scale-90 transition-all flex items-center justify-center"
                          title="Mulai Ulang"
                        >
                          <RefreshCcw size={20}/>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

const Section: React.FC<{ icon: React.ReactNode; title: string; content: string }> = ({ icon, title, content }) => (
  <div className="bg-white/5 border border-white/5 rounded-3xl p-6 space-y-3">
    <div className="flex items-center gap-3">
      {icon}
      <h3 className="text-[10px] font-black tracking-widest uppercase opacity-40">{title}</h3>
    </div>
    <p className="text-sm font-serif italic leading-relaxed text-white/80">{content}</p>
  </div>
);

const QuarterBox: React.FC<{ label: string; content: string }> = ({ label, content }) => (
  <div className="border-l-2 border-amber-500/20 pl-4 py-1">
    <p className="text-[8px] font-bold text-amber-500/60 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-xs font-serif italic text-white/70">{content}</p>
  </div>
);

const MiniBox: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex flex-col gap-2">
    <div className="flex items-center gap-2">
      {icon}
      <span className="text-[8px] font-black uppercase tracking-widest opacity-30">{label}</span>
    </div>
    <p className="text-xs font-bold text-white/90">{value}</p>
  </div>
);

export default App;
