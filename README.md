# Clareo Mobile

Aplicativo mobile em **React Native (Expo + TypeScript)** voltado para transparência social, conexão comunitária e apoio a **campanhas de doação verificadas**.

---

## Principais Funcionalidades

- **Autenticação & Acesso Rápido**:
  - Telas de **Login** e **Cadastro** com validação e opção de acesso rápido em modo demonstração.
- **Layout Global Integrado (`Navbar` + `Sidebar` + `Bottom Tabs`)**:
  - **Navbar Superior**: Presente em todas as telas autenticadas, exibindo a logo da marca (`BrandLogo`), título contextual, botão rápido de voltar e atalhos para busca, alertas e perfil.
  - **Sidebar (Menu Lateral Deslizante)**: Acessível de qualquer tela com informações do usuário, navegação principal (incluindo contador de transações no **Histórico**) e atalhos diretos para **Instituições em Destaque**.
  - **Bottom Tabs & Breadcrumbs**: Barra inferior persistente e trilhas de navegação rápida (`Campanhas › Doação › Instituição`).
- **Explorar Campanhas de Doação (`ExploreScreen`)**:
  - Busca em tempo real por título, descrição, ONG ou localidade.
  - **Filtro por Cidade**: Barra rápida de cidades com contador de campanhas e modal de busca completa por município/UF.
  - **Filtros por Categoria e Ordenação**: Chips de causas (`Todas`, `Urgentes`, `Alimentação`, `Saúde`, `Educação`, `Moradia`, `Animais`) e ordenação (`Mais relevantes`, `Perto da meta`, `Menor prazo`).
  - Listagem vertical de cards de campanhas com progresso financeiro e atalhos para a campanha ou ONG.
- **Detalhes da Campanha & Transparência (`CampaignDetailsScreen`)**:
  - Imagem de capa centralizada com bordas arredondadas, título, resumo da causa e acesso direto à página da instituição.
  - Card de progresso financeiro com seleção de valores rápidos ou personalizados, **validação de saldo em tempo real** e botão de doação.
  - **Linha do Tempo de Transparência**: Histórico de prestação de contas publicado pela instituição com valores aplicados, fotos e códigos de Notas Fiscais (`NF-e`).
- **Página Pública da Instituição (`InstitutionProfileScreen`)**:
  - Perfil oficial da ONG com logo, selo de verificação, missão, CNPJ, ano de fundação, sede, site e telefone.
  - **Métricas de Credibilidade**: Índice de confiança, percentual de contas prestadas, total arrecadado, impacto social e selos de conformidade (`CNPJ Ativo`, `NF-e Verificadas`, `Conselho Fiscal`).
  - Listagem de todas as campanhas da instituição.
  - **Comunidade & Avaliações**: Espaço para publicar comentários com avaliação em estrelas (1 a 5 ★) e visualizar depoimentos de doadores verificados.
- **Carteira & Histórico Financeiro (`DonationHistoryScreen`)**:
  - Card principal com **Saldo Atual da Carteira** e botão **Recarregar Saldo**.
  - Cards secundários detalhando o **Total de Doações** e o **Total Depositado**.
  - **Fluxo Minimalista de Recarga**: Adição de saldo via `PIX` ou `Cartão de Crédito` com validações de limites mínimo e máximo.
  - Listagem completa de doações e depósitos com data, horário, valor, método de pagamento, código de recibo, campanha e instituição vinculada.

---

## 📁 Estrutura de Pastas (`src/`)

```text
src/
├── assets/                     # Imagens e recursos estáticos (ex: logo.png)
├── components/                 # Componentes reutilizáveis do Design System
│   ├── Avatar.tsx
│   ├── Badge.tsx
│   ├── BrandLogo.tsx
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Header.tsx
│   ├── Input.tsx
│   ├── Navbar.tsx
│   ├── ScreenContainer.tsx
│   ├── Sidebar.tsx
│   └── index.ts
├── contexts/                   # Estado global da aplicação
│   ├── AuthContext.tsx         # Autenticação e sessão do usuário
│   ├── CampaignContext.tsx     # Campanhas, instituições, carteira, histórico e validações
│   └── LayoutContext.tsx       # Controle da Sidebar e rota ativa
├── data/                       # Dados iniciais e tipagens de domínio
│   └── campaigns.ts
├── hooks/                      # Custom hooks
│   └── useAuth.ts
├── navigation/                 # Rotas e navegadores (React Navigation v6)
│   ├── AuthNavigator.tsx
│   ├── RootNavigator.tsx
│   └── TabNavigator.tsx
├── screens/                    # Telas organizadas por domínio
│   ├── auth/
│   │   ├── LoginScreen.tsx
│   │   └── RegisterScreen.tsx
│   └── main/
│       ├── CampaignDetailsScreen.tsx
│       ├── DonationHistoryScreen.tsx
│       ├── ExploreScreen.tsx
│       ├── HomeScreen.tsx
│       ├── InstitutionProfileScreen.tsx
│       ├── NotificationsScreen.tsx
│       └── ProfileScreen.tsx
├── services/                   # Cliente HTTP base para futura integração com API
│   └── api.ts
├── theme/                      # Tokens visuais do Design System
│   ├── colors.ts
│   ├── spacing.ts
│   ├── typography.ts
│   └── index.ts
├── types/                      # Tipagens de navegação
│   └── navigation.ts
└── App.tsx                     # Ponto de entrada com Providers
```

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- **Node.js** (v16 ou superior)
- **npm**
- Aplicativo **Expo Go** no celular (opcional, para testar em dispositivo físico)

### Comandos

```bash
# Instalar dependências (caso necessário)
npm install

# Iniciar o servidor de desenvolvimento do Expo
npm start

# Executar diretamente no navegador (Web)
npm run web

# Executar no Android / iOS
npm run android
npm run ios
```
