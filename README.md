# Clareo Mobile

Base escalável em **React Native (Expo + TypeScript)** com arquitetura modular, **Design System próprio** e navegação **Stack + Bottom Tabs**.

## Estrutura de Pastas (`src/`)

```text
src/
├── components/       # Componentes reutilizáveis do Design System
│   ├── Avatar.tsx
│   ├── Badge.tsx
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Header.tsx
│   ├── Input.tsx
│   ├── ScreenContainer.tsx
│   └── index.ts
├── contexts/         # Contextos globais (ex: AuthContext)
├── hooks/            # Custom hooks (ex: useAuth)
├── navigation/       # Configuração de rotas (AuthStack, BottomTabs, RootNavigator)
├── screens/          # Telas divididas por domínio (auth/ e main/)
├── services/         # Cliente de API e integrações externas
├── theme/            # Tokens do Design System (colors, spacing, typography)
├── types/            # Tipagens globais e de navegação
└── App.tsx           # Ponto de entrada com Providers
```

## Como executar

```bash
# Iniciar o servidor de desenvolvimento do Expo
npm start

# Abrir na Web
npm run web

# Abrir no Android / iOS
npm run android
npm run ios
```
