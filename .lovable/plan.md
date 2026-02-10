

# Plano: Rede da Estrada + Chat Seguro (Modulo Social)

## Resumo

Implementar o primeiro modulo social do Rota Gigante: um feed comunitario onde motoristas postam ofertas de frete e avisos, e um sistema de chat em tempo real com trava de seguranca que impede uso durante a conducao.

---

## O que sera criado

### 1. Rede da Estrada (Feed Social)
- Feed com posts de motoristas: ofertas de frete, avisos, dicas
- Categorias: "Oferta de Frete", "Aviso", "Dica", "Pergunta"
- Like/curtir nos posts
- Ordenacao por mais recentes
- Cada post mostra: autor (nome ou "Motorista Anonimo"), categoria, texto, data, likes

### 2. Chat em Tempo Real
- Lista de conversas do usuario
- Tela de conversa com mensagens em tempo real (Supabase Realtime)
- Possibilidade de iniciar conversa a partir do feed (clicar no autor de um post)

### 3. Trava de Seguranca do Chat
- O botao de enviar mensagem e abrir chat fica **desabilitado (cinza)** quando velocidade GPS > 5 km/h
- Mensagem clara: "Chat disponivel apenas com veiculo parado"
- Usa o hook `useUserLocation` existente, adicionando tracking de velocidade

---

## Banco de Dados - Novas Tabelas

### Tabela `feed_posts`
| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | uuid (PK) | ID unico |
| user_id | uuid | Autor do post |
| category | text | 'oferta_frete', 'aviso', 'dica', 'pergunta' |
| content | text | Texto do post (max 500 chars) |
| likes_count | integer | Contador de likes |
| is_active | boolean | Se o post esta ativo |
| created_at | timestamptz | Data de criacao |

RLS: Usuarios autenticados podem ler todos os posts ativos. Usuarios so podem criar/editar/deletar seus proprios posts.

### Tabela `feed_likes`
| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | uuid (PK) | ID unico |
| post_id | uuid (FK) | Referencia ao post |
| user_id | uuid | Quem curtiu |
| created_at | timestamptz | Data |

RLS: Usuarios autenticados podem ver likes. Podem criar/deletar seus proprios likes. Constraint UNIQUE(post_id, user_id).

### Tabela `conversations`
| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | uuid (PK) | ID unico |
| participant_1 | uuid | Primeiro participante |
| participant_2 | uuid | Segundo participante |
| last_message_at | timestamptz | Ultima mensagem |
| created_at | timestamptz | Data de criacao |

RLS: Usuarios so podem ver conversas onde sao participantes.

### Tabela `chat_messages`
| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | uuid (PK) | ID unico |
| conversation_id | uuid (FK) | Conversa |
| sender_id | uuid | Quem enviou |
| content | text | Texto da mensagem |
| read_at | timestamptz | Quando foi lida |
| created_at | timestamptz | Data |

RLS: Usuarios so podem ver/criar mensagens em conversas das quais participam. Realtime habilitado para atualizacoes instantaneas.

### Trigger para likes
- Ao inserir/deletar um like, atualizar `likes_count` em `feed_posts` automaticamente via trigger.

---

## Novas Paginas e Componentes

### Pagina `/community`
Tela principal da Rede da Estrada com:
- Tabs: "Feed" e "Chat"
- Feed com lista de posts e botao de criar novo post
- Lista de conversas no tab Chat

### Componentes
```text
src/components/Community/
  FeedPost.tsx          -- Card de um post no feed
  CreatePostDialog.tsx  -- Dialog para criar novo post
  FeedList.tsx          -- Lista de posts com scroll infinito
  ConversationList.tsx  -- Lista de conversas
  ChatView.tsx          -- Tela de conversa individual
  ChatSafetyLock.tsx    -- Componente de trava de seguranca
```

### Hooks
```text
src/hooks/useFeed.ts           -- CRUD de posts e likes
src/hooks/useConversations.ts  -- Lista de conversas
src/hooks/useChatMessages.ts   -- Mensagens em tempo real
src/hooks/useVehicleSpeed.ts   -- Detectar velocidade via GPS
```

---

## Trava de Seguranca - Detalhes

### Hook `useVehicleSpeed`
- Usa `navigator.geolocation.watchPosition` (similar ao `useUserLocation` existente)
- Calcula velocidade usando a propriedade `coords.speed` do GPS
- Se `coords.speed` nao disponivel, calcula com base na diferenca de posicao/tempo
- Retorna: `{ speed: number, isStopped: boolean }` onde `isStopped = speed <= 5`

### Comportamento na UI
- Botao "Nova Mensagem" e campo de input ficam com `disabled={!isStopped}`
- Overlay semitransparente com icone de carro e texto explicativo
- O feed pode ser lido normalmente em qualquer velocidade (apenas leitura e segura)

---

## Integracao com Sistema Existente

### Sidebar
Adicionar entrada "Rede da Estrada" com icone `Users` entre "Calculadora de Frete" e "Meu Gigante".

### App.tsx
Nova rota: `<Route path="/community" element={<Community />} />`

### Feed -> Chat
Ao clicar no nome/avatar do autor de um post, abrir conversa direta (cria conversa se nao existir).

---

## Secao Tecnica

### Realtime para Chat
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
```

### Estrutura do feed post
```typescript
interface FeedPost {
  id: string;
  user_id: string;
  author_name: string;  // join com profiles
  category: 'oferta_frete' | 'aviso' | 'dica' | 'pergunta';
  content: string;
  likes_count: number;
  user_has_liked: boolean;
  created_at: string;
}
```

### Calculo de velocidade
```typescript
// GPS speed em m/s, converter para km/h
const speedKmh = (coords.speed || 0) * 3.6;
const isStopped = speedKmh <= 5;
```

### Sanitizacao de conteudo
Usar `DOMPurify` (ja instalado) para sanitizar conteudo de posts e mensagens antes de renderizar, prevenindo XSS.

---

## Arquivos Criados e Modificados

| Arquivo | Acao |
|---------|------|
| `src/pages/Community.tsx` | Criar |
| `src/components/Community/FeedPost.tsx` | Criar |
| `src/components/Community/CreatePostDialog.tsx` | Criar |
| `src/components/Community/FeedList.tsx` | Criar |
| `src/components/Community/ConversationList.tsx` | Criar |
| `src/components/Community/ChatView.tsx` | Criar |
| `src/components/Community/ChatSafetyLock.tsx` | Criar |
| `src/hooks/useFeed.ts` | Criar |
| `src/hooks/useConversations.ts` | Criar |
| `src/hooks/useChatMessages.ts` | Criar |
| `src/hooks/useVehicleSpeed.ts` | Criar |
| `src/App.tsx` | Modificar (nova rota) |
| `src/components/Sidebar/Sidebar.tsx` | Modificar (novo botao) |

### Migracao SQL
- Criar tabelas: `feed_posts`, `feed_likes`, `conversations`, `chat_messages`
- Criar trigger para atualizar `likes_count`
- Habilitar Realtime em `chat_messages`
- RLS policies para todas as tabelas

---

## Proximos Modulos (apos validacao deste)
1. Dashboard de Descanso Inteligente
2. Espaco de Parcerias e Ads
3. Refatoracao, i18n e README

