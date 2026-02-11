import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Moon, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNavigate } from 'react-router-dom';
import { useDrivingLog, DRIVING_LIMITS } from '@/hooks/useDrivingLog';
import RestNews from '@/components/RestMode/RestNews';
import RestRecipes from '@/components/RestMode/RestRecipes';
import RestRelax from '@/components/RestMode/RestRelax';
import RestLegislation from '@/components/RestMode/RestLegislation';

const formatTime = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const RestMode: React.FC = () => {
  const navigate = useNavigate();
  const { dailyDrivingMinutes } = useDrivingLog();
  const [restSeconds, setRestSeconds] = useState(0);

  // Timer counting up
  useEffect(() => {
    const interval = setInterval(() => setRestSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // Min rest = 11h (660min) minus what's already been rested... simplified: show remaining from 11h
  const minRestMinutes = DRIVING_LIMITS.MIN_DAILY_REST_HOURS * 60;
  const restMinutesSoFar = Math.floor(restSeconds / 60);
  const remainingRestMinutes = Math.max(0, minRestMinutes - restMinutesSoFar);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-cyan-50 to-emerald-100">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-10 bg-white/70 backdrop-blur-md border-b border-sky-200 safe-area-top"
      >
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-slate-600">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Moon className="h-5 w-5 text-sky-600" />
              <span className="font-bold text-slate-800">Modo Descanso</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-sky-50 rounded-full px-3 py-1.5">
            <Timer className="h-4 w-4 text-sky-600" />
            <span className="text-sm font-mono font-semibold text-sky-700">{formatTime(restSeconds)}</span>
          </div>
        </div>

        {/* Rest info bar */}
        <div className="px-4 pb-3 flex items-center gap-4 text-xs text-slate-500">
          <span>Descansando há {restMinutesSoFar} min</span>
          {remainingRestMinutes > 0 && (
            <span className="text-sky-600 font-medium">
              Mín. restante: {Math.floor(remainingRestMinutes / 60)}h{remainingRestMinutes % 60}min
            </span>
          )}
          {remainingRestMinutes === 0 && (
            <span className="text-emerald-600 font-medium">✅ Descanso mínimo atingido</span>
          )}
        </div>
      </motion.header>

      {/* Content */}
      <main className="p-4 pb-20 max-w-lg mx-auto">
        <Tabs defaultValue="noticias" className="w-full">
          <TabsList className="w-full bg-white/70 backdrop-blur-sm border border-sky-200 mb-4">
            <TabsTrigger value="noticias" className="flex-1 text-xs data-[state=active]:bg-sky-100 data-[state=active]:text-sky-700">
              Notícias
            </TabsTrigger>
            <TabsTrigger value="receitas" className="flex-1 text-xs data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700">
              Receitas
            </TabsTrigger>
            <TabsTrigger value="relaxar" className="flex-1 text-xs data-[state=active]:bg-violet-100 data-[state=active]:text-violet-700">
              Relaxar
            </TabsTrigger>
            <TabsTrigger value="lei" className="flex-1 text-xs data-[state=active]:bg-amber-100 data-[state=active]:text-amber-700">
              Lei
            </TabsTrigger>
          </TabsList>

          <TabsContent value="noticias"><RestNews /></TabsContent>
          <TabsContent value="receitas"><RestRecipes /></TabsContent>
          <TabsContent value="relaxar"><RestRelax /></TabsContent>
          <TabsContent value="lei"><RestLegislation /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default RestMode;
