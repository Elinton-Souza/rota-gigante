/**
 * Centralized error handling utility
 * Maps technical errors to user-friendly messages to prevent information leakage
 */

export function getUserFriendlyError(error: unknown): string {
  // Log full error for debugging (safe - not exposed to users)
  console.error('Technical error:', error);
  
  const message = error instanceof Error ? error.message : String(error);
  
  // Map common Supabase/PostgreSQL errors to user-friendly messages
  if (message.includes('duplicate key') || message.includes('already exists')) {
    return 'Este registro já existe.';
  }
  
  if (message.includes('foreign key')) {
    return 'Erro de referência de dados.';
  }
  
  if (message.includes('violates row-level security')) {
    return 'Você não tem permissão para realizar esta ação.';
  }
  
  if (message.includes('PGRST116') || message.includes('not found')) {
    return 'Dados não encontrados.';
  }
  
  if (message.includes('Invalid login') || message.includes('invalid_credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  
  if (message.includes('already registered') || message.includes('User already registered')) {
    return 'Este e-mail já está cadastrado.';
  }
  
  if (message.includes('Email not confirmed')) {
    return 'Por favor, confirme seu e-mail antes de fazer login.';
  }
  
  if (message.includes('network') || message.includes('Failed to fetch')) {
    return 'Erro de conexão. Verifique sua internet e tente novamente.';
  }
  
  if (message.includes('timeout')) {
    return 'A operação demorou muito. Por favor, tente novamente.';
  }
  
  // Generic fallback - never expose technical details
  return 'Ocorreu um erro. Por favor, tente novamente.';
}
