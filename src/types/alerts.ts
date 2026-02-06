// Extended alert types - includes new trucker-specific types
export type ExtendedAlertType = 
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
  // New trucker-specific types
  | 'balanca'
  | 'restricao_circulacao'
  | 'posto_apoio';

export interface AlertVote {
  id: string;
  alert_id: string;
  user_id: string;
  vote_type: 'confirm' | 'deny';
  created_at: string;
}
