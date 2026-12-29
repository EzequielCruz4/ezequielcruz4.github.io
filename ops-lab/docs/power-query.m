// Ajuste somente o caminho do CSV. Nomeie a consulta de saída como Acoes.
let
    Ref = #date(2027, 1, 15),
    Fonte = Csv.Document(File.Contents("C:\OpsLens\revisoes.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Cabecalho = Table.PromoteHeaders(Fonte, [PromoteAllScalars=true]),
    DataISO = (valor as nullable text) as nullable date =>
        if valor = null or valor = "" then null else Date.FromText(valor, [Format="yyyy-MM-dd", Culture="en-US"]),
    Tipos = Table.TransformColumns(Cabecalho, {
        {"version", each Int64.From(_, "en-US"), Int64.Type},
        {"updatedAt", each DateTimeZone.FromText(_, [Culture="en-US"]), type datetimezone},
        {"openedAt", DataISO, type nullable date},
        {"dueAt", DataISO, type nullable date},
        {"closedAt", DataISO, type nullable date},
        {"responsible", each if _ = null then "" else Text.Trim(_), type text}
    }),
    Elegiveis = Table.SelectRows(Tipos, each [openedAt] <= Ref and
        Date.From(DateTimeZone.RemoveZone(DateTimeZone.SwitchZone([updatedAt], 0))) <= Ref),
    SemDuplicatas = Table.Distinct(Elegiveis),
    Revisoes = Table.Group(SemDuplicatas, {"id", "version"}, {{"Qtde", each Table.RowCount(_), Int64.Type}}),
    Conflitos = Table.SelectRows(Revisoes, each [Qtde] > 1),
    Conferido = if Table.RowCount(Conflitos) > 0 then error "Revisões conflitantes: interrompa a atualização." else SemDuplicatas,
    PorAcao = Table.Group(Conferido, {"id"}, {{"Linha", each Table.FirstN(Table.Sort(_, {{"updatedAt", Order.Descending}, {"version", Order.Descending}}), 1)}}),
    Campos = List.RemoveItems(Table.ColumnNames(Conferido), {"id"}),
    Acoes = Table.ExpandTableColumn(PorAcao, "Linha", Campos, Campos),
    Prazo = Table.AddColumn(Acoes, "prazo", each
        if [status] = "Concluída" then "Concluída"
        else if [status] = "Cancelada" then "Cancelada"
        else if [dueAt] = null then "Sem prazo"
        else if [dueAt] < Ref then "Em atraso"
        else if [dueAt] = Ref then "Vence hoje"
        else "No prazo", type text)
in
    Prazo
