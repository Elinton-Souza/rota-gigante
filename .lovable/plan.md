
# Plano: Configuração do Capacitor para App Nativo

## Resumo

Vou configurar o projeto para que você possa gerar um aplicativo nativo para **iOS (App Store)** e **Android (Google Play)**. Isso permitirá acesso total aos recursos do celular como GPS de alta precisão, notificações push e muito mais.

---

## O que será feito

### 1. Instalar as dependências do Capacitor
Adicionar os pacotes necessários ao projeto:
- `@capacitor/core` - Núcleo do Capacitor
- `@capacitor/cli` - Ferramenta de linha de comando
- `@capacitor/ios` - Suporte para iOS
- `@capacitor/android` - Suporte para Android
- `@capacitor/geolocation` - GPS nativo (melhor precisão)
- `@capacitor/splash-screen` - Tela de abertura nativa
- `@capacitor/status-bar` - Controle da barra de status

### 2. Criar arquivo de configuração do Capacitor
Criar `capacitor.config.ts` com:
- **ID do App**: `app.lovable.f393a04f14b145bfac2d5d3c837a1978`
- **Nome**: `rota-gigante`
- **Hot-reload** habilitado para desenvolvimento

### 3. Atualizar metadados do projeto
Ajustar `index.html` com:
- Título correto: "Rota Gigante"
- Meta tags otimizadas para mobile
- Configurações de viewport adequadas

### 4. Criar ícones e splash screen
Adicionar na pasta `public/`:
- Ícone 192x192 pixels
- Ícone 512x512 pixels
- Ícone 1024x1024 pixels (para App Store)

---

## Passos que você precisará fazer depois

Após eu fazer as alterações no código, você precisará seguir estes passos no seu computador:

### Passo 1: Exportar o projeto para o GitHub
1. Clique em **Settings** (Configurações) no Lovable
2. Vá em **GitHub** e conecte sua conta
3. Clique em **Export to GitHub** (Exportar para GitHub)

### Passo 2: Clonar e preparar o projeto
```text
# Clone o repositório
git clone <URL_DO_SEU_REPOSITORIO>
cd rota-gigante

# Instale as dependências
npm install

# Adicione as plataformas
npx cap add ios      # Para iPhone/iPad
npx cap add android  # Para Android
```

### Passo 3: Sincronizar e executar

```text
# Compile o projeto
npm run build

# Sincronize com as plataformas nativas
npx cap sync

# Execute no simulador/emulador
npx cap run ios      # Requer Mac com Xcode
npx cap run android  # Requer Android Studio
```

---

## Requisitos do seu computador

| Plataforma | Requisito |
|------------|-----------|
| **iOS** | Mac com macOS e Xcode instalado |
| **Android** | Windows, Mac ou Linux com Android Studio |

---

## Seção Técnica

### Estrutura de arquivos criados/modificados

```text
rota-gigante/
├── capacitor.config.ts          # Nova configuração do Capacitor
├── index.html                   # Atualizado com meta tags mobile
├── package.json                 # Dependências adicionadas
└── public/
    └── icons/
        ├── icon-192.png         # Ícone pequeno
        ├── icon-512.png         # Ícone médio  
        └── icon-1024.png        # Ícone para App Store
```

### Configuração do Capacitor

```typescript
// capacitor.config.ts
const config: CapacitorConfig = {
  appId: 'app.lovable.f393a04f14b145bfac2d5d3c837a1978',
  appName: 'rota-gigante',
  webDir: 'dist',
  server: {
    // Hot-reload para desenvolvimento
    url: 'https://f393a04f-14b1-45bf-ac2d-5d3c837a1978.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#1e3a5f'
    }
  }
};
```

### Plugins nativos utilizados

| Plugin | Função |
|--------|--------|
| `@capacitor/geolocation` | GPS de alta precisão |
| `@capacitor/splash-screen` | Tela de abertura |
| `@capacitor/status-bar` | Cor da barra de status |

---

## Benefícios do app nativo

- **GPS mais preciso**: Acesso direto ao chip GPS do celular
- **Notificações push**: Alertas mesmo com o app fechado
- **Performance superior**: Execução mais fluida
- **Presença nas lojas**: Disponível na App Store e Google Play
- **Atualizações automáticas**: Via lojas de aplicativos

---

## Documentação adicional

Para mais detalhes sobre publicação nas lojas:

https://docs.lovable.dev/tips-tricks/native-mobile-apps
