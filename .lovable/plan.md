
# Plano: Calculadora de Frete Inteligente

## Resumo

Vou implementar a **Calculadora de Frete** da Fase 2, uma ferramenta exclusiva que ajudará caminhoneiros autônomos a calcular se uma viagem é financeiramente viável. Esta funcionalidade não existe no Waze e é um diferencial competitivo significativo.

---

## O que será criado

### 1. Interface Principal
Uma nova página `/freight` com:
- **Entrada de dados da viagem**: Origem, destino, peso da carga
- **Resumo de custos**: Combustível, pedágios por eixo, desgaste
- **Sugestão de frete mínimo**: Baseado na tabela ANTT atualizada
- **Análise de rentabilidade**: Lucro estimado após custos

### 2. Componentes de Cálculo
- **Custo de combustível**: Usa o consumo cadastrado no veículo (km/l)
- **Pedágios por eixo**: Tabela de valores diferenciados por número de eixos
- **Custo operacional**: Desgaste de pneus, manutenção, INSS
- **Piso mínimo ANTT**: Valores atualizados conforme resolução 6.064

### 3. Dados da Tabela ANTT
Implementação baseada nas tabelas oficiais:

| Tipo de Carga | Fator de Ajuste |
|---------------|-----------------|
| Geral | 1.00 |
| Granel Sólido | 0.95 |
| Frigorificada | 1.15 |
| Perigosa | 1.25 |
| Conteinerizada | 1.10 |

---

## Fluxo do Usuário

1. Acessa "Calculadora de Frete" pelo menu lateral
2. Informa origem e destino (ou usa rota atual)
3. Informa peso da carga e valor do frete oferecido
4. Sistema calcula automaticamente:
   - Distância total
   - Custo de combustível (usando consumo do veículo)
   - Valor dos pedágios (por número de eixos)
   - Custos operacionais fixos
   - Piso mínimo ANTT
5. Exibe análise: "Vale a pena?" com lucro estimado

---

## Arquivos a serem criados

### Nova Página
```text
src/pages/Freight.tsx
```
Interface principal da calculadora com formulário de entrada e cards de resultado.

### Novos Componentes
```text
src/components/Freight/
├── FreightCalculatorForm.tsx    # Formulário de entrada
├── FreightCostBreakdown.tsx     # Detalhamento de custos
├── FreightSummaryCard.tsx       # Resumo final
└── ANTTReferenceCard.tsx        # Referência da tabela ANTT
```

### Novo Hook
```text
src/hooks/useFreightCalculator.ts
```
Lógica de cálculo com:
- Fórmulas da tabela ANTT
- Cálculo de pedágios por eixo
- Estimativa de custos operacionais

### Biblioteca de Dados
```text
src/lib/freightData.ts
```
Contendo:
- Tabela de pedágios por eixo (valores médios por região)
- Coeficientes da tabela ANTT
- Custos operacionais padrão (pneus, manutenção)

---

## Fórmulas de Cálculo

### Custo de Combustível
```text
Custo = (Distância_km / Consumo_km_l) × Preço_diesel
```

### Pedágios (por eixo)
```text
Valor_pedagio = Base × Multiplicador_eixos

Multiplicadores:
- 2 eixos: 1.0×
- 3 eixos: 1.5×
- 4 eixos: 2.0×
- 5 eixos: 2.5×
- 6 eixos: 3.0×
- 7+ eixos: 3.5×
```

### Piso Mínimo ANTT
```text
Frete_minimo = CCD × Distância × Fator_carga

CCD (Custo por km Despachado) varia por eixo:
- 2 eixos: R$ 4,08/km
- 3 eixos: R$ 4,41/km
- 4 eixos: R$ 4,74/km
- 5 eixos: R$ 5,07/km
- 6 eixos: R$ 5,40/km
- 7+ eixos: R$ 6,06/km
```

### Custos Operacionais
```text
Custo_operacional = Distância × R$ 0,35/km
(inclui pneus, manutenção, depreciação)
```

---

## Integração com Sistema Existente

### Sidebar
Adicionar botão "Calculadora de Frete" com ícone de calculadora.

### Veículo Ativo
Usar dados do `perfil_veiculo`:
- `numero_eixos` - para cálculo de pedágios e ANTT
- `consumo_combustivel` - para custo de diesel
- `tipo_carga` - para fator de ajuste ANTT
- `peso` - para validações

### Rota Calculada
Opção de importar distância de uma rota já calculada (integração futura).

---

## Seção Técnica

### Estrutura do Hook useFreightCalculator

```typescript
interface FreightInput {
  distanceKm: number;
  cargoWeightKg: number;
  offeredFreight: number;
  dieselPricePerLiter: number;
  returnEmpty: boolean;
  isHighPerformance: boolean;
}

interface FreightResult {
  fuelCost: number;
  tollsCost: number;
  operationalCost: number;
  totalCost: number;
  anttMinimum: number;
  profit: number;
  profitMargin: number;
  isProfitable: boolean;
  recommendation: 'aceitar' | 'negociar' | 'recusar';
}
```

### Tabela de Coeficientes ANTT (2024/2025)

| Eixos | CCD (R$/km) | Operação Lotação |
|-------|-------------|------------------|
| 2 | 4.08 | Tabela A |
| 3 | 4.41 | Tabela A |
| 4 | 4.74 | Tabela A |
| 5 | 5.07 | Tabela A |
| 6 | 5.40 | Tabela A |
| 7 | 5.73 | Tabela A |
| 9 | 6.06 | Tabela A |

### Edge Function (Opcional - Fase Futura)
Para consulta de valores atualizados da ANTT e preços de diesel, pode-se criar:
```text
supabase/functions/antt-prices/index.ts
```

### Modificações no App.tsx
```typescript
<Route path="/freight" element={<Freight />} />
```

---

## Resultado Esperado

A calculadora exibirá:

```text
┌─────────────────────────────────────┐
│  ANÁLISE DE FRETE                   │
├─────────────────────────────────────┤
│  Distância: 450 km                  │
│  Tipo: Carga Refrigerada            │
│  Eixos: 6                           │
├─────────────────────────────────────┤
│  CUSTOS                             │
│  ├── Combustível: R$ 382,50         │
│  ├── Pedágios: R$ 245,00            │
│  └── Operacional: R$ 157,50         │
│  ─────────────────                  │
│  TOTAL: R$ 785,00                   │
├─────────────────────────────────────┤
│  FRETE OFERECIDO: R$ 1.200,00       │
│  PISO ANTT: R$ 1.107,00             │
├─────────────────────────────────────┤
│  ✅ LUCRO ESTIMADO: R$ 415,00       │
│  Margem: 34%                        │
│  RECOMENDAÇÃO: ACEITAR              │
└─────────────────────────────────────┘
```

---

## Diferenciais Exclusivos

Esta funcionalidade é **100% original** e não existe no Waze:

1. **Foco profissional**: Feito para quem vive de frete
2. **Tabela ANTT**: Conformidade legal brasileira
3. **Integração com veículo**: Usa dados reais cadastrados
4. **Análise de rentabilidade**: Ajuda na tomada de decisão
5. **Custos por eixo**: Cálculo preciso de pedágios

---

## Arquivos Modificados

| Arquivo | Modificação |
|---------|-------------|
| `src/App.tsx` | Nova rota `/freight` |
| `src/components/Sidebar/Sidebar.tsx` | Botão da calculadora |
| `.lovable/plan.md` | Atualizar status Fase 2 |

---

## Próximos Passos Após Aprovação

1. Criar estrutura de dados `freightData.ts`
2. Implementar hook `useFreightCalculator.ts`
3. Criar componentes de UI
4. Criar página `Freight.tsx`
5. Adicionar no menu lateral
6. Testar com diferentes cenários
