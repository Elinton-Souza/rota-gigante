import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, AlertTriangle, TrendingUp, Scale, CircleDollarSign } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/lib/freightData';
import type { FreightResult } from '@/hooks/useFreightCalculator';

interface FreightSummaryCardProps {
  result: FreightResult;
  offeredFreight: number;
}

const FreightSummaryCard: React.FC<FreightSummaryCardProps> = ({ result, offeredFreight }) => {
  const getRecommendationConfig = () => {
    switch (result.recommendation) {
      case 'aceitar':
        return {
          icon: CheckCircle,
          label: 'ACEITAR',
          color: 'text-green-500',
          bgColor: 'bg-green-500/10',
          borderColor: 'border-green-500/30',
          description: 'Frete dentro das margens de lucro adequadas',
        };
      case 'negociar':
        return {
          icon: AlertTriangle,
          label: 'NEGOCIAR',
          color: 'text-yellow-500',
          bgColor: 'bg-yellow-500/10',
          borderColor: 'border-yellow-500/30',
          description: 'Margem baixa, tente negociar um valor maior',
        };
      case 'recusar':
        return {
          icon: XCircle,
          label: 'RECUSAR',
          color: 'text-red-500',
          bgColor: 'bg-red-500/10',
          borderColor: 'border-red-500/30',
          description: result.isBelowANTT 
            ? 'Valor abaixo do piso mínimo ANTT' 
            : 'Prejuízo garantido, não compensa',
        };
    }
  };

  const config = getRecommendationConfig();
  const Icon = config.icon;

  return (
    <Card className={`border-2 ${config.borderColor}`}>
      <CardHeader className={`pb-4 ${config.bgColor}`}>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5" />
            Análise de Rentabilidade
          </span>
          <Badge variant="outline" className={`${config.color} ${config.bgColor} border-current`}>
            <Icon className="h-4 w-4 mr-1" />
            {config.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {/* Frete Oferecido vs ANTT */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 mb-1">
              <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Frete Oferecido</span>
            </div>
            <p className="text-xl font-bold">
              {offeredFreight > 0 ? formatCurrency(offeredFreight) : '—'}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 mb-1">
              <Scale className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Piso ANTT</span>
            </div>
            <p className={`text-xl font-bold ${result.isBelowANTT ? 'text-destructive' : ''}`}>
              {formatCurrency(result.anttMinimum)}
            </p>
          </div>
        </div>

        {/* Alerta se abaixo do ANTT */}
        {result.isBelowANTT && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-destructive">Abaixo do Piso Legal</p>
              <p className="text-xs text-muted-foreground">
                O valor oferecido está {formatCurrency(result.anttMinimum - offeredFreight)} abaixo do piso mínimo ANTT.
              </p>
            </div>
          </div>
        )}

        {/* Lucro ou Prejuízo */}
        <div className={`p-4 rounded-xl ${result.isProfitable ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">
              {result.isProfitable ? 'Lucro Estimado' : 'Prejuízo Estimado'}
            </p>
            <p className={`text-3xl font-bold ${result.isProfitable ? 'text-green-600' : 'text-red-600'}`}>
              {result.isProfitable ? '+' : ''}{formatCurrency(result.profit)}
            </p>
            <p className={`text-sm mt-1 ${result.isProfitable ? 'text-green-600' : 'text-red-600'}`}>
              Margem: {formatPercentage(result.profitMargin)}
            </p>
          </div>
        </div>

        {/* Descrição da recomendação */}
        <div className={`p-3 rounded-lg ${config.bgColor} flex items-center gap-3`}>
          <Icon className={`h-6 w-6 ${config.color}`} />
          <div>
            <p className={`font-semibold ${config.color}`}>{config.label}</p>
            <p className="text-sm text-muted-foreground">{config.description}</p>
          </div>
        </div>

        {/* Sugestão de valor mínimo */}
        {offeredFreight > 0 && result.profitMargin < 20 && (
          <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
            <p className="text-sm font-medium">💡 Sugestão de Negociação</p>
            <p className="text-xs text-muted-foreground mt-1">
              Para uma margem de 20%, peça pelo menos{' '}
              <strong>{formatCurrency(result.totalCost * 1.25)}</strong>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FreightSummaryCard;
