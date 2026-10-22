# Assets do Clareo Mobile

Coloque a imagem da logo oficial do aplicativo nesta pasta com o nome **`logo.png`** (ex: `src/assets/logo.png`).

Depois, basta abrir o arquivo `src/components/BrandLogo.tsx` e alterar:

```ts
export const CLAREO_LOGO_SOURCE: ImageSourcePropType | null = require('../assets/logo.png');
```

Isso atualizará automaticamente a logo na tela de **Login** e na **Navbar** superior do aplicativo.

