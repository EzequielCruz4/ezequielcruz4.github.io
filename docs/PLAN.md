# Prisma Implementation Plan

**Goal:** publicar o portfólio e o perfil coerentes com o conceito Prisma aprovado, preservando o histórico existente.
**Architecture:** HTML sem dependências, CSS responsivo, JS separado para a seleção de projetos, atividade pública e animação Canvas. README GitHub e cartões SVG originais são um segundo componente independente.
**Spec:** docs/DESIGN.md

## Global constraints
Não expor dados privados de terceiros. Site funciona sem rede externa; histórico de atividade opcional. Repositórios públicos verificáveis apenas. Sem sobrescrever alterações concorrentes.

## Etapas
- [ ] Criar teste de normalização de eventos públicos (privados excluídos, tipos inesperados, data inválida, links HTML seguros); executar e implementar.
- [ ] Construir hero Prisma, navegação, projetos, sobre, contato, modo claro/escuro e movimento reduzido; testar CSS/JS e responsividade.
- [ ] Criar README acessível e SVGs próprios para perfil; validar XML e links.
- [ ] Conferir SHA remoto, versionar em branches de trabalho, revisar e integrar apenas por avanço fast-forward (ou pedir revisão se houver divergência).
- [ ] Verificar GitHub Pages real e perfil após atualização. Registrar evidência.
