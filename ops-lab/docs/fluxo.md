# Power Automate — rascunho de acompanhamento, sem envio

Pré-requisito: publicar **apenas os dados sintéticos** de OpsLens em um espaço de trabalho de teste do Power BI, com a consulta Acoes reproduzida. Conector Power BI e acesso ao modelo semântico são necessários. Este procedimento é demonstrativo, não executado nem homologado no Power Automate.

1. Gatilho manual, sem agendamento.
2. Ação Power BI **Executar uma consulta em um conjunto de dados**, renomeada para Consultar_Acoes. Selecione o espaço/modelo de teste e cole a consulta:

```dax
EVALUATE
SELECTCOLUMNS(
    FILTER('Acoes', 'Acoes'[prazo] = "Em atraso"),
    "ID", 'Acoes'[id],
    "Titulo", 'Acoes'[title],
    "Area", 'Acoes'[area],
    "Responsavel", COALESCE('Acoes'[responsible], ""),
    "Vencimento", FORMAT('Acoes'[dueAt], "yyyy-MM-dd")
)
ORDER BY [ID]
```

A saída esperada da consulta são sete ações, incluindo uma sem responsável. Se quiser reproduzir um filtro adicional, inclua-o no FILTER em DAX. Exemplo: área Produção com abertura entre 04/01 e 13/01: `&& 'Acoes'[area]="Produção" && 'Acoes'[openedAt]>=DATE(2027,1,4) && 'Acoes'[openedAt]<=DATE(2027,1,13)`.

3. Compose **Linhas**:

```
coalesce(body('Consultar_Acoes')?['firstTableRows'],json('[]'))
```

Confira o histórico de uma execução manual: a tabela de linhas deve existir, e as chaves selecionadas devem ser `[ID]`, `[Titulo]`, `[Area]`, `[Responsavel]` e `[Vencimento]`. Não trate ausência de saída válida como lote zero. Antes de seguir, Condição: `not(equals(body('Consultar_Acoes')?['firstTableRows'],null))`; ramo falso: Terminar, Failed.

4. Operação **Selecionar** IDs, nome Selecionar_IDs, From = `outputs('Linhas')`, mapeamento ID = `item()?['[ID]']`. Compose IDs_unicos:

```
union(body('Selecionar_IDs'),body('Selecionar_IDs'))
```

5. Filter array **Sem_responsavel**: From = `outputs('Linhas')`; modo avançado:

```
@empty(trim(coalesce(item()?['[Responsavel]'],'')))
```

Filter array **Elegiveis**, mesma origem:

```
@not(empty(trim(coalesce(item()?['[Responsavel]'],''))))
```

6. Condição de reconciliação (expressão fx); se falso, Terminar Failed, sem qualquer envio:

```
and(equals(length(outputs('IDs_unicos')),length(outputs('Linhas'))),equals(add(length(body('Elegiveis')),length(body('Sem_responsavel'))),length(outputs('Linhas'))))
```

7. Operação Selecionar **Selecionar_responsaveis**: From = `body('Elegiveis')`; mapeamento Responsavel = `item()?['[Responsavel]']`. Compose **Responsaveis_unicos**:

```
union(body('Selecionar_responsaveis'),body('Selecionar_responsaveis'))
```

8. Apply to each **Para_cada_responsavel** = `outputs('Responsaveis_unicos')`. Dentro:
   - Filter array **Acoes_do_responsavel**, From = `body('Elegiveis')`, modo avançado:
```
@equals(item()?['[Responsavel]'],items('Para_cada_responsavel')?['Responsavel'])
```
   - Compose **Resumo**:
```
concat('Equipe: ',items('Para_cada_responsavel')?['Responsavel'],' | Ações em atraso: ',string(length(body('Acoes_do_responsavel'))),' | Corte: 15/01/2027')
```
   - Compose **Rascunho** = `body('Acoes_do_responsavel')`; exiba apenas no histórico da execução de teste.
9. Fora do loop, Compose **Bloqueadas** = `body('Sem_responsavel')`; compare com o relatório. Esperado: 7 total, 6 elegíveis, 1 bloqueada (AC-015), zero IDs duplicados. Nenhuma ação de e-mail, Teams, publicação ou envio deve ser adicionada.

Em uso real, seriam necessários contrato de dados, autorização dos destinatários, política de acesso e homologação em ambiente de teste. Aqui o fluxo termina com a prévia do rascunho.
