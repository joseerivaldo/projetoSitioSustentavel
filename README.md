# Quintal Autossustentável — 500 m² (Acará, Pará)

Projeto completo, técnico e visual de uma pequena propriedade agroecológica de **500 m² (`20,0 m × 25,0 m`)** em terra firme amazônica (**Acará, PA**), dimensionada para uma família de **4 pessoas**, com abastecimento por poço e implantação gradual em **3 fases**.

Inclui **visualizador 3D interativo em Three.js Ultra (HDRI + PBR + reflexo real na água + grama 3D + sombras 2K + bloom)** pronto para abrir direto no navegador ou no **GitHub Pages**.

![Planta baixa técnica de 500 m²](imagens/01_planta_baixa_500m2.jpg)

![Perspectiva aérea 3D realista do quintal](imagens/02_perspectiva_aerea_3d.jpg)

## O que tem neste repositório

- **[`index.html`](index.html)** — Visualizador 3D interativo **Three.js Ultra** (gira 360°, 9 câmeras incluindo `Entrada (Olho)` e `Planta 90°`, evolução Fases 1–3, climas Manhã/Tarde/Chuva, rede de água e drenagem, rótulos 3D e painel técnico clicável dos 11 setores).
- **[`dist/app.bundle.js`](dist/app.bundle.js)** — Bundle único compilado (mantido versionado para funcionar direto via duplo clique ou GitHub Pages sem etapa de build).
- **[`visualizador_leve_offline.html`](visualizador_leve_offline.html)** — Versão alternativa leve com motor duplo (WebGL + fallback Canvas 2D 3D).
- **[`projeto_quintal_autossustentavel_acara_pa.md`](projeto_quintal_autossustentavel_acara_pa.md)** — Projeto técnico completo (clima, solo, 14 frutíferas em 4 estratos, horta com 20 espécies, culturas básicas e alerta da mandioca, galinheiro, codornas, viveiro de tambaqui, meliponário legalizado, compostagem, sistema de água, orçamento em 3 fases, cronograma de 12 meses e produção estimada).
- **`imagens/`** — Planta baixa, perspectiva aérea 3D e 6 vistas detalhadas dos setores.
- **`src/`** — Código-fonte modular (`main.js` e `textures.js`).

## Os 11 Setores (500 m²)

| Nº | Setor | Área |
|---:|---|---:|
| 1 | Pomar Agroflorestal (4 estratos, 14 espécies) | 150 m² |
| 2 | Viveiro de Peixes (Tambaqui) | 25 m² |
| 3 | Compostagem e Minhocário | 12 m² |
| 4 | Galinheiro e Piquete (10 poedeiras) | 65 m² |
| 5 | Criação de Codornas (15–20 aves) | 8 m² |
| 6 | Mandioca e Tubérculos | 65 m² |
| 7 | Meliponário (Abelhas sem ferrão nativas do PA) | 10 m² |
| 8 | Horta e Temperos (8 canteiros elevados) | 45 m² |
| 9 | Poço, Reservatório e Área de Apoio (cota alta SO) | 10 m² |
| 10 | Viveiro de Mudas | 10 m² |
| 11 | Caminhos, Entrada e Convivência (pergolado) | 100 m² |
| | **TOTAL** | **500 m²** |

## Como abrir no navegador

- **Online via GitHub Pages:** em **Settings → Pages → Build and deployment**, escolha **Deploy from a branch**, selecione **`main`** e pasta **`/ (root)`**, e salve. O visualizador 3D ficará disponível em:
  `https://joseerivaldo.github.io/projetoSitioSustentavel/`
- **Offline no PC:** baixe/clone o repositório e dê **duplo clique em `index.html`** (Chrome, Edge ou Firefox).

## Como editar e recompilar o 3D

```bash
npm install
npm run build
```

Isso regenera o `dist/app.bundle.js` usando `esbuild`.
