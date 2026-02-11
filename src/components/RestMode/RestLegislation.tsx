import React from 'react';
import { Scale } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { legislationSections } from '@/lib/restModeData';

const RestLegislation: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Scale className="h-5 w-5 text-amber-600" />
        <h2 className="text-lg font-bold text-slate-800">Lei do Motorista</h2>
      </div>
      <p className="text-xs text-slate-500 -mt-2 mb-3">Lei 13.103/2015 — Consulta rápida</p>

      <div className="bg-white/85 backdrop-blur-sm rounded-xl shadow-sm border border-amber-100 overflow-hidden">
        <Accordion type="single" collapsible>
          {legislationSections.map((section) => (
            <AccordionItem key={section.id} value={section.id} className="border-amber-100">
              <AccordionTrigger className="px-4 text-sm text-slate-800 hover:no-underline hover:bg-amber-50/50">
                {section.title}
              </AccordionTrigger>
              <AccordionContent className="px-4 text-xs text-slate-600 leading-relaxed">
                {section.content}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
};

export default RestLegislation;
