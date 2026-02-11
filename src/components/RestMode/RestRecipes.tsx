import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { recipes } from '@/lib/restModeData';

const RestRecipes: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <ChefHat className="h-5 w-5 text-emerald-600" />
        <h2 className="text-lg font-bold text-slate-800">Cozinha de Estrada</h2>
      </div>
      <p className="text-xs text-slate-500 -mt-2 mb-3">Receitas rápidas pra fazer na cabine</p>

      {recipes.map((recipe, index) => {
        const isExpanded = expandedId === recipe.id;
        return (
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            className="bg-white/85 backdrop-blur-sm rounded-xl shadow-sm border border-emerald-100 overflow-hidden"
          >
            <button
              onClick={() => setExpandedId(isExpanded ? null : recipe.id)}
              className="w-full p-4 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center text-lg">
                  🍳
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm">{recipe.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Clock className="h-3 w-3 text-slate-400" />
                    <span className="text-xs text-slate-400">{recipe.prepTime}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${recipe.difficulty === 'facil' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                      {recipe.difficulty === 'facil' ? 'Fácil' : 'Médio'}
                    </span>
                  </div>
                </div>
              </div>
              {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
            </button>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 space-y-3">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-600 mb-1">Ingredientes</h4>
                      <ul className="space-y-1">
                        {recipe.ingredients.map((ing, i) => (
                          <li key={i} className="text-xs text-slate-500 flex items-center gap-1.5">
                            <span className="h-1 w-1 rounded-full bg-emerald-400" />
                            {ing}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-600 mb-1">Modo de Preparo</h4>
                      <ol className="space-y-1">
                        {recipe.steps.map((step, i) => (
                          <li key={i} className="text-xs text-slate-500 flex items-start gap-1.5">
                            <span className="font-bold text-emerald-500 shrink-0">{i + 1}.</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};

export default RestRecipes;
