// Extended alert types until Supabase types regenerate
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
  | 'perigo';

export interface AlertVote {
  id: string;
  alert_id: string;
  user_id: string;
  vote_type: 'confirm' | 'deny';
  created_at: string;
}
