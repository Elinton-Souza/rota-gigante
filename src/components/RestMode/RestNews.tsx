import React from 'react';
import { motion } from 'framer-motion';
import { Newspaper, DollarSign, Cpu, Wrench, TrendingUp, Shield } from 'lucide-react';
import { newsItems, type NewsItem } from '@/lib/restModeData';

const categoryIcons: Record<NewsItem['category'], React.ElementType> = {
  pedagio: DollarSign,
  tecnologia: Cpu,
  manutencao: Wrench,
  mercado: TrendingUp,
  seguranca: Shield,
};

const categoryLabels: Record<NewsItem['category'], string> = {
  pedagio: 'Pedágio',
  tecnologia: 'Tecnologia',
  manutencao: 'Manutenção',
  mercado: 'Mercado',
  seguranca: 'Segurança',
};

const RestNews: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Newspaper className="h-5 w-5 text-sky-600" />
        <h2 className="text-lg font-bold text-slate-800">Notícias da Estrada</h2>
      </div>
      {newsItems.map((item, index) => {
        const Icon = categoryIcons[item.category];
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/85 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-sky-100"
          >
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-sky-50 flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5 text-sky-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full">
                    {categoryLabels[item.category]}
                  </span>
                  <span className="text-xs text-slate-400">{item.date}</span>
                </div>
                <h3 className="font-semibold text-slate-800 text-sm leading-tight mb-1">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.summary}</p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default RestNews;
