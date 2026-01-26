

## Plano: Migrar Busca de Enderecos para Photon API (Gratuito)

### Visao Geral

Substituir a Mapbox Search Box API pela Photon API (Komoot), mantendo a mesma experiencia de usuario e compatibilidade total com o sistema de navegacao existente.

---

### 1. Criar Nova Edge Function `search-places`

**Arquivo:** `supabase/functions/search-places/index.ts`

**Responsabilidades:**
- Receber query de busca e coordenadas de proximidade
- Chamar API Photon com filtro para Brasil
- Transformar resposta GeoJSON para formato compativel
- Retornar sugestoes com coordenadas ja inclusas

**Endpoint Photon:**
```
https://photon.komoot.io/api/?q={query}&lang=pt&limit=8&lat={lat}&lon={lng}
```

**Transformacao da resposta:**
```typescript
// Photon retorna GeoJSON
{
  "features": [{
    "geometry": { "coordinates": [lng, lat] },
    "properties": {
      "name": "Praca da Liberdade",
      "city": "Belo Horizonte",
      "state": "Minas Gerais",
      "country": "Brazil",
      "osm_id": 123456,
      "osm_type": "way",
      "type": "park" // ou house, street, city, etc
    }
  }]
}

// Transformar para formato do app
{
  "suggestions": [{
    "id": "way-123456",
    "name": "Praca da Liberdade",
    "fullAddress": "Praca da Liberdade, Belo Horizonte, Minas Gerais",
    "coordinates": { "lat": -19.93, "lng": -43.94 },
    "type": "park"
  }]
}
```

**Filtro Brasil:** Photon nao tem parametro nativo de pais, entao filtrar `country === "Brazil"` na resposta.

---

### 2. Atualizar Hook `useGeocode.ts`

**Mudancas:**
- Chamar nova Edge Function `search-places` em vez de `geocode`
- Remover funcao `retrieveCoordinates` (nao mais necessaria - Photon retorna coordenadas direto)
- Aumentar debounce para 500ms (respeitar rate limit da API gratuita)
- Manter cache existente

**Interface `GeocodeSuggestion` (simplificada):**
```typescript
export interface GeocodeSuggestion {
  id: string;
  name: string;
  fullAddress: string;
  coordinates: { lat: number; lng: number }; // Sempre presente agora
  type: string;
}
```

Nota: Remover `mapboxId` pois nao sera mais necessario.

---

### 3. Atualizar Componente `DestinationSearch.tsx`

**Mudancas minimas:**
- Remover logica de `retrieveCoordinates` no `handleSelectSuggestion`
- Remover estado `isRetrievingCoords`
- Simplificar selecao (coordenadas sempre disponiveis)

**Antes:**
```typescript
const handleSelectSuggestion = async (suggestion: GeocodeSuggestion) => {
  if (suggestion.coordinates) {
    setSelectedDestination(suggestion);
    return;
  }
  // Buscar coordenadas separadamente...
  const coords = await retrieveCoordinates(suggestion.mapboxId);
  // ...
};
```

**Depois:**
```typescript
const handleSelectSuggestion = (suggestion: GeocodeSuggestion) => {
  setQuery(suggestion.name);
  setShowSuggestions(false);
  clearSuggestions();
  setSelectedDestination(suggestion); // Coordenadas ja inclusas
};
```

---

### 4. Configurar Edge Function no `config.toml`

**Adicionar:**
```toml
[functions.search-places]
verify_jwt = false
```

---

### 5. Manter Edge Function `geocode` (Opcional)

Manter a funcao `geocode` existente temporariamente para:
- Fallback caso Photon esteja indisponivel
- Outros usos futuros que precisem do Mapbox

---

### Diagrama de Fluxo

```
USUARIO DIGITA "Praca da Liberdade"
          |
          v (debounce 500ms)
+-------------------+
|   useGeocode.ts   |
+-------------------+
          |
          v (invoke)
+-------------------+
| search-places     |
| (Edge Function)   |
+-------------------+
          |
          v (fetch)
+-------------------+
| Photon API        |
| photon.komoot.io  |
+-------------------+
          |
          v (GeoJSON)
+-------------------+
| Filtrar Brasil +  |
| Transformar dados |
+-------------------+
          |
          v
+-------------------+
| DestinationSearch |
| (Lista sugestoes) |
+-------------------+
          |
          v (selecao)
+-------------------+
| Coordenadas ja    |
| disponiveis!      |
+-------------------+
          |
          v (truck-route)
+-------------------+
| Calcular rota     |
| via Mapbox        |
+-------------------+
```

---

### Resumo de Arquivos

| Arquivo | Acao |
|---------|------|
| `supabase/functions/search-places/index.ts` | **CRIAR** - Nova Edge Function |
| `supabase/config.toml` | Adicionar config para `search-places` |
| `src/hooks/useGeocode.ts` | Atualizar para chamar `search-places`, remover `retrieveCoordinates` |
| `src/components/Map/DestinationSearch.tsx` | Simplificar `handleSelectSuggestion` |
| `supabase/functions/geocode/index.ts` | Manter (opcional, para fallback) |

---

### Vantagens da Migracao

1. **Custo zero**: Photon e 100% gratuito, sem limites de requisicoes pagos
2. **Simplicidade**: Coordenadas retornadas diretamente, sem chamada extra
3. **Dados OSM**: Dados atualizados do OpenStreetMap, com bom suporte para Brasil
4. **Menos latencia**: Uma chamada em vez de duas (suggest + retrieve)

---

### Consideracoes sobre Rate Limiting

- Photon recomenda ~1 requisicao por segundo
- Debounce de 500ms protege contra abuso
- Cache local evita requisicoes duplicadas
- Para uso mais intenso, considerar hospedar instancia propria do Photon

