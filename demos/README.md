# Demonstrações interativas

Rotas: `/demos/#cruix` e `/demos/#calme` no portfólio. HTML, CSS e JS estáticos, totalmente independentes dos aplicativos. As demonstrações são **reconstituições web**, não screenshots, gravações ou versões nativas. Não coletam dados nem usam rede, armazenamento local ou APIs. Os valores são fictícios; as informações inseridas são descartadas ao sair ou recarregar.

## Escopo

- Cruix: cenário simplificado de caixa e reservas, com saldo inicial zero, uma receita prevista, um total consolidado de faturas, outros compromissos e metas e reserva. Valores inteiros em centavos; déficit distinto de disponibilidade. A ordem de eventos é fixa e ilustrativa. Não representa todo o motor financeiro do aplicativo nem aconselhamento financeiro.
- Calme: boas-vindas ilustrativas e respiração visual opcional, com iniciar/pausar/continuar/reiniciar, pausa configurável de 2 segundos e movimento reduzido. O exercício respeita a configuração do sistema e pausa ao ocultar a aba. Não é ferramenta clínica. O aplicativo original foi desenvolvido em equipe.

## Referências e evidência

- Cruix: revisão autorizada da documentação do projeto em desenvolvimento. A documentação relatou capturas locais, mas não havia vídeo/captura nativa segura disponível. Nenhum código ou material visual privado foi copiado.
- Calme: repositório público [isacGhilardi/Social-Anxiety](https://github.com/isacGhilardi/Social-Anxiety), branch `Main`, README (onboarding, respiração, armazenamento local) e [Core/Breathing/BreathingSession.cs](https://github.com/isacGhilardi/Social-Anxiety/blob/Main/Social-Anxiety/Core/Breathing/BreathingSession.cs) (4 segundos inspirar, 2 pausa opcional, 6 expirar, iniciar/pausar/reiniciar). A árvore só contém a imagem padrão dotnet_bot.png, não há capturas da interface. A demonstração usa implementação web independente e não copia o XAML/C#.

## Verificação

Execute `node --check demo.js` e `node demo.test.cjs`. Os casos verificam parsing em centavos, arredondamento exato, zero, valores inválidos, déficit, saldo após eventos e transições nos limites do ciclo de respiração. A análise de HTML verificou IDs únicos, âncoras locais e associação de labels. O teste de interface deve ser realizado em navegador real. Nenhuma execução WPF ou MAUI foi realizada.
