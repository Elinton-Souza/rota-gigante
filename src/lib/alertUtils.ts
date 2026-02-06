// Alert utilities with trucker slang for Brazil
import { 
  Construction, 
  Shield, 
  ParkingCircle, 
  AlertCircle, 
  Car, 
  Hammer,
  CircleDot,
  Package,
  Radar,
  AlertOctagon,
  Scale,
  Ban,
  Coffee,
  LucideIcon
} from 'lucide-react';

export type AlertTypeKey = 
  | 'interditada'
  | 'fiscalizacao'
  | 'estacionamento_lotado'
  | 'ponte_baixa'
  | 'acidente'
  | 'obra'
  | 'buraco'
  | 'objeto_via'
  | 'radar_fixo'
  | 'transito_lento'
  | 'perigo'
  | 'balanca'
  | 'restricao_circulacao'
  | 'posto_apoio';

export interface AlertInfo {
  // Technical type (stored in DB)
  type: AlertTypeKey;
  // Display label using trucker slang
  label: string;
  // Alternative label (formal)
  formalLabel: string;
  // Icon component
  icon: LucideIcon;
  // Color class
  color: string;
  // Category for grouping
  category: 'perigo' | 'transito' | 'fiscalizacao' | 'apoio';
  // Voice announcement text
  voiceText: string;
  // Short description
  description: string;
}

// Mapping with trucker slang (gíria de caminhoneiro)
export const ALERT_INFO: Record<AlertTypeKey, AlertInfo> = {
  // === PERIGOS ===
  interditada: {
    type: 'interditada',
    label: 'Pista Fechada',
    formalLabel: 'Via Interditada',
    icon: Construction,
    color: 'bg-destructive',
    category: 'perigo',
    voiceText: 'Atenção! Pista fechada à frente',
    description: 'Via totalmente bloqueada',
  },
  acidente: {
    type: 'acidente',
    label: 'Sinistro',
    formalLabel: 'Acidente',
    icon: Car,
    color: 'bg-destructive',
    category: 'perigo',
    voiceText: 'Cuidado! Sinistro na pista',
    description: 'Acidente ou colisão',
  },
  buraco: {
    type: 'buraco',
    label: 'Cratera',
    formalLabel: 'Buraco na Pista',
    icon: CircleDot,
    color: 'bg-warning',
    category: 'perigo',
    voiceText: 'Atenção! Cratera na pista',
    description: 'Buraco ou desnível perigoso',
  },
  objeto_via: {
    type: 'objeto_via',
    label: 'Carga Solta',
    formalLabel: 'Objeto na Via',
    icon: Package,
    color: 'bg-warning',
    category: 'perigo',
    voiceText: 'Cuidado! Carga solta na pista',
    description: 'Objeto ou carga na pista',
  },
  perigo: {
    type: 'perigo',
    label: 'Perigo',
    formalLabel: 'Perigo Geral',
    icon: AlertOctagon,
    color: 'bg-destructive',
    category: 'perigo',
    voiceText: 'Atenção! Perigo à frente',
    description: 'Situação de risco',
  },
  ponte_baixa: {
    type: 'ponte_baixa',
    label: 'Viaduto Baixo',
    formalLabel: 'Altura Limitada',
    icon: AlertCircle,
    color: 'bg-warning',
    category: 'perigo',
    voiceText: 'Atenção! Viaduto baixo à frente. Verifique a altura do seu veículo',
    description: 'Ponte ou viaduto com altura limitada',
  },

  // === TRÂNSITO ===
  transito_lento: {
    type: 'transito_lento',
    label: 'Retenção',
    formalLabel: 'Trânsito Lento',
    icon: Car,
    color: 'bg-destructive/80',
    category: 'transito',
    voiceText: 'Atenção! Retenção à frente',
    description: 'Tráfego lento ou parado',
  },
  obra: {
    type: 'obra',
    label: 'Tapa Buraco',
    formalLabel: 'Obra na Via',
    icon: Hammer,
    color: 'bg-warning',
    category: 'transito',
    voiceText: 'Atenção! Obra na pista',
    description: 'Obras ou manutenção',
  },
  estacionamento_lotado: {
    type: 'estacionamento_lotado',
    label: 'Pátio Cheio',
    formalLabel: 'Estacionamento Lotado',
    icon: ParkingCircle,
    color: 'bg-info',
    category: 'transito',
    voiceText: 'Informação: Pátio de caminhões cheio',
    description: 'Sem vagas para estacionar',
  },
  restricao_circulacao: {
    type: 'restricao_circulacao',
    label: 'Proibido Caminhão',
    formalLabel: 'Restrição de Circulação',
    icon: Ban,
    color: 'bg-destructive',
    category: 'transito',
    voiceText: 'Atenção! Zona de restrição para caminhões',
    description: 'Proibido para veículos pesados',
  },

  // === FISCALIZAÇÃO ===
  fiscalizacao: {
    type: 'fiscalizacao',
    label: 'Pista',
    formalLabel: 'Fiscalização',
    icon: Shield,
    color: 'bg-warning',
    category: 'fiscalizacao',
    voiceText: 'Atenção! Fiscalização na pista',
    description: 'Fiscalização da PRF ou municipal',
  },
  radar_fixo: {
    type: 'radar_fixo',
    label: 'Pardal',
    formalLabel: 'Radar Fixo',
    icon: Radar,
    color: 'bg-primary',
    category: 'fiscalizacao',
    voiceText: 'Atenção! Pardal à frente',
    description: 'Radar de velocidade',
  },
  balanca: {
    type: 'balanca',
    label: 'Balança',
    formalLabel: 'Posto de Pesagem',
    icon: Scale,
    color: 'bg-warning',
    category: 'fiscalizacao',
    voiceText: 'Atenção! Balança em operação',
    description: 'Posto de pesagem ativo',
  },

  // === APOIO ===
  posto_apoio: {
    type: 'posto_apoio',
    label: 'Ponto de Apoio',
    formalLabel: 'Ponto de Apoio',
    icon: Coffee,
    color: 'bg-success',
    category: 'apoio',
    voiceText: 'Ponto de apoio para caminhoneiros à frente',
    description: 'Local seguro para parada',
  },
};

// Get alert info by type
export const getAlertInfo = (type: string): AlertInfo => {
  return ALERT_INFO[type as AlertTypeKey] || ALERT_INFO.perigo;
};

// Get alerts by category
export const getAlertsByCategory = (category: AlertInfo['category']): AlertInfo[] => {
  return Object.values(ALERT_INFO).filter(alert => alert.category === category);
};

// Format distance for display
export const formatAlertDistance = (distanceMeters: number): string => {
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)}m`;
  }
  return `${(distanceMeters / 1000).toFixed(1)}km`;
};

// Get voice announcement for alert
export const getAlertVoiceAnnouncement = (type: string, distanceMeters: number): string => {
  const info = getAlertInfo(type);
  const distance = formatAlertDistance(distanceMeters);
  return `${info.voiceText} em ${distance}`;
};
