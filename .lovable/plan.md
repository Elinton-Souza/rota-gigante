

# Plano: Dashboard de Descanso Inteligente

## Resumo

Criar um "Modo Descanso" ativado a partir do Diario de Bordo. Quando o motorista registra uma pausa ou para a jornada, ele pode ativar o Modo Descanso, que transforma a interface em um ambiente relaxante com conteudo de entretenimento e informacao.

---

## O que sera criado

### 1. Modo Descanso (Interface Relaxante)
- Ativado via botao no Diario de Bordo ou na Sidebar quando o motorista nao esta dirigindo
- Muda as cores da interface para tons de azul e verde suaves
- Header com timer mostrando quanto tempo de descanso resta (baseado na Lei 13.103)

### 2. Secoes do Dashboard

**Noticias** - Feed com 5 noticias estaticas relevantes para caminhoneiros:
1. "Novas regras de pedagio na BR-101"
2. "Lancamento de novo modelo de caminhao eletrico"
3. "Dicas de manutencao para o periodo de chuvas"
4. "Recorde de safra de graos impulsiona frete rodoviario"
5. "Seguranca: Lugar de descanso e fora da pista"

**Cozinha de Estrada** - Galeria de receitas rapidas para fazer na cabine:
- 4-5 receitas simples com ingredientes faceis de encontrar em postos
- Cards com foto placeholder, nome, tempo de preparo, ingredientes

**Area Relax** - Mini-games simples:
- Quebra-cabeca de deslizar (sliding puzzle) com tematica de caminhoes
- Jogo da memoria com icones de sinalizacao rodoviaria

**Legislacao** - Texto integral da Lei do Motorista:
- Lei 13.103/2015 formatada e navegavel
- Secoes colapsaveis (accordion) para facilitar consulta
- Funciona offline (conteudo estatico)

---

## Fluxo do Usuario

```text
Diario de Bordo -> Pausa/Parar Jornada
    |
    v
Botao "Modo Descanso" aparece
    |
    v
/rest-mode
    |
    +---> [Noticias]     Tab com feed de noticias
    +---> [Receitas]     Galeria de receitas
    +---> [Relaxar]      Mini-games
    +---> [Legislacao]   Lei do Motorista
```

---

## Mudanca Visual (Modo Descanso)

Quando ativo, a pagina /rest-mode usa um esquema de cores proprio:
- Fundo: gradiente suave azul-esverdeado
- Cards: fundo semi-transparente branco
- Textos: tons de cinza escuro para boa leitura
- Sem cores vibrantes (laranja/vermelho) para nao estimular

Isso sera aplicado via classes CSS locais na pagina, sem alterar o tema global.

---

## Arquivos a Criar e Modificar

### Novos Arquivos

| Arquivo | Descricao |
|---------|-----------|
| `src/pages/RestMode.tsx` | Pagina principal do Modo Descanso |
| `src/components/RestMode/RestNews.tsx` | Feed de noticias estaticas |
| `src/components/RestMode/RestRecipes.tsx` | Galeria de receitas |
| `src/components/RestMode/RestRelax.tsx` | Area de mini-games |
| `src/components/RestMode/RestLegislation.tsx` | Lei do Motorista |
| `src/components/RestMode/SlidingPuzzle.tsx` | Jogo quebra-cabeca |
| `src/components/RestMode/MemoryGame.tsx` | Jogo da memoria |
| `src/lib/restModeData.ts` | Dados estaticos (noticias, receitas, lei) |

### Arquivos Modificados

| Arquivo | Mudanca |
|---------|---------|
| `src/App.tsx` | Nova rota `/rest-mode` |
| `src/components/Sidebar/Sidebar.tsx` | Botao "Modo Descanso" (visivel quando nao esta dirigindo) |
| `src/components/DrivingLog/DrivingStatusCard.tsx` | Botao "Ativar Descanso" quando parado |

---

## Secao Tecnica

### Dados Estaticos (`restModeData.ts`)
Todas as noticias, receitas e o texto da lei serao armazenados localmente em um arquivo TypeScript. Sem necessidade de banco de dados ou API externa -- funciona 100% offline.

### Estrutura de Dados

```typescript
interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: 'pedagio' | 'tecnologia' | 'manutencao' | 'mercado' | 'seguranca';
  date: string;
  icon: string; // lucide icon name
}

interface Recipe {
  id: string;
  name: string;
  prepTime: string;
  ingredients: string[];
  steps: string[];
  difficulty: 'facil' | 'medio';
}
```

### Mini-Games
- **Sliding Puzzle**: Grid 3x3 com numeros, logica pura em React state
- **Jogo da Memoria**: Grid de cards com icones de sinalizacao, flip animation com framer-motion

### Timer de Descanso
- Mostra quanto tempo o motorista esta descansando
- Calcula tempo minimo restante baseado na Lei 13.103 (11h descanso diario, 30min pausa obrigatoria)
- Usa dados do `useDrivingLog` para contexto

### Cores Relaxantes (CSS local)
```css
/* Aplicado apenas na pagina /rest-mode */
.rest-mode {
  --rest-bg: linear-gradient(135deg, #e0f2fe 0%, #d1fae5 100%);
  --rest-card: rgba(255, 255, 255, 0.85);
  --rest-text: #1e293b;
  --rest-muted: #64748b;
  --rest-accent: #0ea5e9;
}
```

### Nao requer migracoes SQL
Todo o conteudo e estatico e local. Nenhuma tabela nova no banco de dados.

