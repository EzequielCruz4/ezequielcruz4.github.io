# OpsLens — contrato dos dados e critérios de aceite

**Demonstração independente:** nomes de áreas, responsáveis, incidentes e ações são fictícios. Não utiliza dados corporativos, credenciais, e-mails, telemetria ou endpoints privados.

## Grão
- CSV de origem: uma linha por registro de revisão de uma ação. Um incidente admite várias ações. Não some as linhas para contar ações.
- Corte: 15/01/2027, UTC; corte de revisão pelo dia de atualização, e de abertura pela data informada.
- Uma ação por ID: elimine duplicatas idênticas; rejeite revisão conflitante para mesmo ID/versão. Ordene por atualização decrescente, versão decrescente em caso de empate. Retenha a primeira.
- Os filtros de abertura (limites inclusivos), área, status e prazo incidem sobre esse resultado, não sobre revisões antigas.
- Ativa = Aberta ou Em andamento. Atrasada = ativa e vencimento estritamente anterior ao corte. Vence hoje = ativa com vencimento igual ao corte; não é atraso. No prazo (ativas) = vencimento posterior. Sem prazo = ativa sem vencimento. Concluída e cancelada não geram cobrança.
- Taxa no prazo = concluídas cuja data de conclusão é ≤ vencimento ÷ concluídas com vencimento. Denominador zero significa indisponível, não 0%.
- Rascunhos: agrupe exclusivamente ações atrasadas com responsável informado por equipe; ação sem responsável fica bloqueada. Não envie nada. Reconcilie totais e IDs.
- Exportação: CSV filtrado com escape de aspas, BOM UTF-8 e prefixo de apóstrofo para campos com prefixo potencialmente interpretável como fórmula; não elimina a necessidade de revisar dados importados em planilhas.

## Evidência determinística
- 31 revisões, 24 ações distintas, 7 linhas descartadas na consolidação, 18 incidentes distintos.
- 17 ativas, 5 concluídas e 2 canceladas; 7 atrasadas, 3 vencendo hoje, 6 no prazo e 1 sem prazo; 3/5 concluídas no prazo (60%).
- 7 atrasadas = 6 elegíveis + 1 bloqueada, AC-015.
- Filtro Área = Produção, Abertura = 04/01/2027–13/01/2027, Status = Aberta: AC-002, AC-012 e AC-024.
- Rode `node tests/engine.test.cjs` na raiz do projeto para reproduzir os testes do domínio.

## Limites
O site é estático, roda localmente no navegador e usa dados sintéticos congelados. Não utiliza relógio do dispositivo, armazenamento persistente, backend, autenticação ou envio real. Os arquivos Power Query, DAX e guia Power Automate são instruções demonstrativas para reprodução: não foram executados nesses produtos. Nenhum resultado de homologação de conectores é alegado.
