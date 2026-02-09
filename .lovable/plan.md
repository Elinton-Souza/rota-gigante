

# Plano: Importar Distância da Rota para a Calculadora de Frete

## Resumo

Vou criar uma integração que permite ao caminhoneiro enviar automaticamente a distância de uma rota calculada diretamente para a Calculadora de Frete, eliminando a necessidade de digitar manualmente.

---

## Como vai funcionar

1. Quando uma rota for calculada na tela de busca, aparecerá um botão **"Calcular Frete"** ao lado do botão "Iniciar Navegação"
2. Ao clicar, o usuário é redirecionado para `/freight` com a distância já preenchida
3. Na Calculadora de Frete, haverá um indicador mostrando que a distância foi importada da rota (nome do destino + distância)

---

## Mudanças Necessárias

### 1. DestinationSearch.tsx
Após calcular a rota com sucesso (quando `navigationRoute` é criado), adicionar um botão secundário **"Calcular Frete"** que navega para `/freight?distance=XXX&destination=NOME`.

### 2. Freight.tsx
Ler os query params (`distance` e `destination`) da URL ao montar a página. Se presentes, preencher automaticamente a distância no formulário e mostrar um badge indicando a origem dos dados.

### 3. useFreightCalculator.ts
Adicionar suporte para receber uma distância inicial via parâmetro, para pré-popular o formulário quando vindo de uma rota calculada.

### 4. FreightCalculatorForm.tsx
Mostrar um indicador visual quando a distância foi importada (ex: "Distância importada da rota para [destino]").

---

## Fluxo do Usuário

```text
Buscar destino
    |
    v
Rota calculada (450 km)
    |
    +---> [Iniciar Navegação]  (fluxo atual)
    |
    +---> [Calcular Frete]     (NOVO)
              |
              v
         /freight?distance=450&destination=São Paulo
              |
              v
         Formulário com distância preenchida
         Badge: "Rota para São Paulo • 450 km"
```

---

## Seção Técnica

### Query Parameters
- `distance`: Distância em km (convertida de metros)
- `destination`: Nome do destino (URL encoded)

### Arquivos Modificados

| Arquivo | Mudança |
|---------|---------|
| `src/components/Map/DestinationSearch.tsx` | Adicionar estado de rota calculada e botão "Calcular Frete" |
| `src/pages/Freight.tsx` | Ler query params e passar distância inicial ao hook |
| `src/hooks/useFreightCalculator.ts` | Aceitar `initialDistance` como parâmetro |
| `src/components/Freight/FreightCalculatorForm.tsx` | Mostrar badge de rota importada |

### Lógica no DestinationSearch
Após `calculateRoute` retornar com sucesso, armazenar a rota calculada em estado local. Exibir dois botões: "Iniciar Navegação" e "Calcular Frete". O botão de frete usa `navigate('/freight?distance=X&destination=Y')`.

### Lógica no Freight.tsx
```typescript
const [searchParams] = useSearchParams();
const importedDistance = searchParams.get('distance');
const importedDestination = searchParams.get('destination');

// Se houver distância importada, chamar setDistance ao montar
useEffect(() => {
  if (importedDistance) {
    setDistance(Number(importedDistance));
  }
}, []);
```
