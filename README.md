# Portfólio de Ezequiel Cruz — Prisma
Site estático em https://ezequielcruz4.github.io/.
Identidade autoral com fita de luz procedural em Canvas, modo claro/escuro, controle de movimento e projetos interativos.
## Desenvolvimento
Sirva a raiz por HTTP (por exemplo, `python -m http.server 8000`). Não exige dependências de build. GitHub Pages publica a raiz da branch main.
- `index.html`: semântica e conteúdo.
- `assets/prisma-v1.css`: identidade visual responsiva.
- `assets/prisma-v2.js`: animação, preferências, navegação e galeria.
- `assets/prisma-activity-v1.js`: eventos públicos do GitHub com fallback, sem credenciais.
- `node tests/activity.test.cjs`: teste de normalização.
Ilustrações de projetos são conceituais e não expõem dados pessoais, código privado nem material corporativo.

## Extensão do portfólio
- `assets/trajectory-v1.js` e `assets/trajectory-v1.css`: trajetória interativa (marcos reais).
- `demos/`: reconstituições web independentes do Cruix e Calme, sem registros reais e sem alegação de gravação nativa.
- `ops-lab/`: laboratório independente OpsLens, com dados sintéticos, cálculo testável e documentação de reprodução para Power BI e Power Automate.
- Testes: `node tests/portfolio.test.cjs`; `node --test demos/demo.test.cjs ops-lab/tests/engine.test.cjs`.

