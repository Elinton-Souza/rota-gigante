import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Scale, Info } from 'lucide-react';
import { CCD_BY_AXLES, CARGO_TYPE_FACTORS, formatCurrency } from '@/lib/freightData';

interface ANTTReferenceCardProps {
  highlightAxles?: number;
  highlightCargoType?: string;
}

const ANTTReferenceCard: React.FC<ANTTReferenceCardProps> = ({
  highlightAxles,
  highlightCargoType,
}) => {
  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Scale className="h-5 w-5 text-primary" />
          Tabela ANTT 2024/2025
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* CCD por eixos */}
        <div>
          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
            CCD - Custo por km Despachado
            <Info className="h-3 w-3 text-muted-foreground" />
          </h4>
          <ScrollArea className="h-32">
            <div className="space-y-1">
              {Object.entries(CCD_BY_AXLES).map(([axles, ccd]) => (
                <div
                  key={axles}
                  className={`flex justify-between p-2 rounded-lg text-sm ${
                    Number(axles) === highlightAxles
                      ? 'bg-primary/10 font-medium'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <span>{axles} eixos</span>
                  <span>{formatCurrency(ccd)}/km</span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Fatores por tipo de carga */}
        <div>
          <h4 className="text-sm font-medium mb-2">Fator por Tipo de Carga</h4>
          <ScrollArea className="h-36">
            <div className="space-y-1">
              {CARGO_TYPE_FACTORS.map((cargo) => (
                <div
                  key={cargo.id}
                  className={`flex justify-between p-2 rounded-lg text-sm ${
                    cargo.id === highlightCargoType
                      ? 'bg-primary/10 font-medium'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <div>
                    <span>{cargo.name}</span>
                    <p className="text-xs text-muted-foreground">{cargo.description}</p>
                  </div>
                  <span className="shrink-0 ml-2">×{cargo.factor.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Nota legal */}
        <div className="p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
          <p>
            <strong>Resolução ANTT nº 6.064/2024</strong>
          </p>
          <p className="mt-1">
            Valores atualizados conforme política nacional de pisos mínimos para transporte rodoviário de cargas.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ANTTReferenceCard;
