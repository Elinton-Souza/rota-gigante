import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Fuel, CircleDot, Wrench, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/freightData';
import type { FreightResult } from '@/hooks/useFreightCalculator';

interface FreightCostBreakdownProps {
  result: FreightResult;
  distanceKm: number;
}

const FreightCostBreakdown: React.FC<FreightCostBreakdownProps> = ({ result, distanceKm }) => {
  const costItems = [
    {
      icon: Fuel,
      label: 'Combustível',
      value: result.fuelCost,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
    {
      icon: CircleDot,
      label: 'Pedágios',
      value: result.tollsCost,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      icon: Wrench,
      label: 'Operacional',
      value: result.operationalCost,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      description: 'Pneus, manutenção, depreciação',
    },
  ];

  // Calcular percentuais
  const total = result.totalCost;
  const getPercentage = (value: number) => total > 0 ? (value / total) * 100 : 0;

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <TrendingDown className="h-5 w-5 text-destructive" />
          Detalhamento de Custos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {costItems.map((item) => (
          <div key={item.label} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg ${item.bgColor}`}>
                  <item.icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  {item.description && (
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatCurrency(item.value)}</p>
                <p className="text-xs text-muted-foreground">
                  {getPercentage(item.value).toFixed(0)}%
                </p>
              </div>
            </div>
            {/* Progress bar */}
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full ${item.bgColor} transition-all duration-500`}
                style={{ width: `${getPercentage(item.value)}%` }}
              />
            </div>
          </div>
        ))}

        {/* Separador e Total */}
        <div className="pt-4 mt-4 border-t">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-lg">Custo Total</p>
            <p className="font-bold text-xl text-destructive">
              {formatCurrency(result.totalCost)}
            </p>
          </div>
          <p className="text-sm text-muted-foreground text-right mt-1">
            {formatCurrency(result.costPerKm)}/km
          </p>
        </div>

        {/* Custo por km visualizado */}
        <div className="p-3 rounded-lg bg-muted/50">
          <div className="flex justify-between text-sm">
            <span>Distância</span>
            <span className="font-medium">{distanceKm} km</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span>Custo médio/km</span>
            <span className="font-medium">{formatCurrency(result.costPerKm)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FreightCostBreakdown;
