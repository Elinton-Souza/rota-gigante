# Plano de Diferenciação - Rota Gigante

## Status: Fase 1 Implementada ✅

## Objetivo
Diferenciar o Rota Gigante do Waze, focando nas necessidades específicas de caminhoneiros e motoristas de ônibus brasileiros.

---

## Fase 1 - Impacto Imediato ✅ CONCLUÍDA

### ✅ 1. Diário de Bordo Digital (Lei 13.103/2015)
- **Tabela**: `driving_log` criada
- **Hook**: `useDrivingLog.ts` implementado
- **Componentes**: 
  - `DrivingStatusCard.tsx` - Controle de jornada
  - `DrivingLogHistory.tsx` - Histórico de registros
- **Página**: `/driving-log` adicionada
- **Funcionalidades**:
  - Registro automático de tempo de condução
  - Alertas de pausa obrigatória (5h30 contínuas)
  - Limite diário de 10 horas
  - Registro de pausas de 30 minutos

### ✅ 2. Renomear Alertas para Linguagem de Caminhoneiro
- **Arquivo**: `alertUtils.ts` com mapeamento completo
- **Componentes atualizados**:
  - `AlertMarker.tsx` - Ícones e labels com gírias
  - `QuickAlertButton.tsx` - Categorias atualizadas

### Mapeamento de Gírias Implementado:
| Tipo Técnico | Gíria de Caminhoneiro |
|--------------|----------------------|
| fiscalizacao | Pista |
| acidente | Sinistro |
| interditada | Pista Fechada |
| transito_lento | Retenção |
| radar_fixo | Pardal |
| buraco | Cratera |
| obra | Tapa Buraco |
| objeto_via | Carga Solta |
| ponte_baixa | Viaduto Baixo |
| estacionamento_lotado | Pátio Cheio |

### ✅ 3. Novos Tipos de Alerta Específicos
- **balanca** - Posto de Pesagem
- **restricao_circulacao** - Proibido Caminhão
- **posto_apoio** - Ponto de Apoio

### ✅ 4. Sistema de Gamificação (Base)
- **Tabela**: `user_achievements` criada
- **Campos no perfil**: `total_km_driven`, `total_trips`, `driver_level`, `xp_points`

---

## Fase 2 - Diferenciação Competitiva 🔲 PENDENTE

### 🔲 Calculadora de Frete
- Estimativa de custo total da viagem
- Cálculo de pedágios por eixo
- Consumo de combustível

### 🔲 Rede de Pontos de Apoio Verificados
- Cadastro colaborativo
- Avaliações específicas (segurança, pátio, chuveiro)
- Preços atualizados

### 🔲 Integração com Balanças
- Localização de balanças rodoviárias
- Calculadora de peso por eixo

---

## Fase 3 - Comunidade 🔲 PENDENTE

### 🔲 Sistema de Gamificação Completo
- Conquistas temáticas
- Rankings regionais
- Títulos profissionais

### 🔲 Chat por Trecho
- Canal por BR
- Áudio-mensagens

### 🔲 Modo Comboio
- Grupos de viagem
- Posição em tempo real

---

## Arquivos Criados/Modificados

### Novos Arquivos
- `src/lib/alertUtils.ts` - Utilitários de alertas com gírias
- `src/hooks/useDrivingLog.ts` - Hook do diário de bordo
- `src/components/DrivingLog/DrivingStatusCard.tsx` - Card de status
- `src/components/DrivingLog/DrivingLogHistory.tsx` - Histórico
- `src/pages/DrivingLog.tsx` - Página do diário

### Arquivos Modificados
- `src/types/alerts.ts` - Novos tipos de alerta
- `src/components/Navigation/AlertMarker.tsx` - Gírias nos labels
- `src/components/Map/QuickAlertButton.tsx` - Novos alertas
- `src/components/Sidebar/Sidebar.tsx` - Link para diário
- `src/App.tsx` - Nova rota /driving-log

---

## Tabelas Criadas no Banco
- `driving_log` - Registros de jornada
- `user_achievements` - Conquistas dos usuários
- Novos valores no enum `alert_type`: balanca, restricao_circulacao, posto_apoio
- Novos campos em `profiles`: total_km_driven, total_trips, driver_level, xp_points
