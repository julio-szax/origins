# ACTIONS — Fundação de ações com duração

## Objetivo da etapa 4

Implementar o fluxo técnico de ações sem introduzir atributos, habilidades, necessidades ou efeitos de gameplay ainda não definidos. Toda ação usa o motor temporal único e retorna resultado/narrativa assim que termina o processamento.

## Fluxo

1. `prepareAction`: valida a ação e calcula a estimativa. Não muda o mundo nem consome tempo.
2. O jogador confirma ou cancela. Cancelar mantém o mundo intacto.
3. `confirmAction`: usa seed, contexto e modificadores determinísticos para calcular duração real; então chama `advanceTime` com essa duração.
4. Após o avanço, retorna resultado e narrativa imediatos.
5. Se uma interrupção parar o avanço, o tempo consumido é mantido e o progresso é calculado. A ação pode gerar continuação serializável se for retomável; caso contrário, fica parcial.
6. `resumeAction` continua o mesmo plano, preservando contexto, seed e duração real original; apenas o tempo restante é avançado.

## Contratos

- Estimativa e duração real devem ser minutos inteiros positivos.
- Modificadores são plugáveis e determinísticos: retornam multiplicador e, opcionalmente, explicação. Multiplicadores inválidos são rejeitados.
- O motor de ações não aplica efeitos de gameplay nesta etapa; as definições de ação retornam resultado e narrativa. Os efeitos serão conectados quando sistemas de gameplay existirem.
- A confirmação é a única operação que consome tempo. Preview e cancelamento são sem consequência.
- O executor nunca altera o calendário diretamente; somente `advanceTime` faz isso.
- O resultado reporta estimativa, duração real, tempo consumido nesta execução, progresso acumulado, interrupções, resumo e continuação quando aplicável.
- Contextos de ações e continuações devem ser serializáveis para permitir persistência na etapa 5.

## Ação neutra de teste

Uma ação simples de demonstração consome tempo e retorna uma mensagem de conclusão/pausa. Ela não altera dinheiro, atributos, necessidades ou qualquer estado de gameplay.

## Fora do escopo

UI, ação livre por IA, efeitos sobre necessidades/atributos, testes de RPG, custos de recursos, atividades reais e relógio em tempo real.
