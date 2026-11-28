# PROGRESS — Estado do projeto

**Última atualização:** 28/11/2026
**Fase atual:** Fase 0 concluída. Fase 1 em andamento: etapa 1 integrada ao repositório (push feito; deploy na Vercel sem erro, site normal); etapa 2 iniciada, **ainda não entregue**.

## Implementado (Fase 0 — concluída)
- Projeto React + TypeScript + Vite; repositório GitHub privado `origins`.
- Deploy na Vercel (HTTPS) funcionando.
- PWA instalado no iPhone pelo Safari; app aberto offline com sucesso.
- Não registrados aqui: lista de arquivos, lint e testes automatizados da Fase 0. Conferir no repositório e completar.

## Decisões técnicas aprovadas
- Stack: React, TypeScript (estrito), Vite, Lucide React, IndexedDB, PWA. Hospedagem Vercel.
- Sem backend obrigatório no MVP; simulação local e offline após carregamento inicial.
- Motor independente de React e de IA; regras como funções puras testáveis; estado versionado e validado.
- Mundo pausa ao fechar o app; sem avanço offline.
- Provisória (reversível): tempo de jogo como inteiro em minutos desde a origem do mundo; calendário derivado.
- Provisória (reversível): calendário gregoriano; a origem do calendário (data/hora do minuto 0) é parâmetro do mundo, ainda não definida pelo design.
- Mundo Permadeath: sem backup técnico; gravação atômica em uma única transação do IndexedDB e validação ao carregar; se houver corrupção, o mundo fica ilegível e não é restaurado de estado anterior.

## Decisões de design aprovadas (tempo)
- Velocidades: 1x = 1 h de jogo por minuto real; 2x = 2 h; 5x = 5 h; 10x = 10 h. Proporção em constante de configuração.
- Modo observador único (já definido no GAME_DESIGN): o personagem age sozinho, o jogador acompanha controlando a velocidade e pode retomar o controle a qualquer momento. Sem modos separados de observação e autonomia.
- Avanço temporal inteligente (duração fixa, até data/hora, condição ou evento) com sugestões contextuais; o período é simulado, não pulado.
- Interrupções: críticas param na hora em qualquer velocidade; importantes conforme a sensibilidade do jogador; rotineiras só no resumo.
- Ações com duração: estimativa antes de confirmar; ao confirmar, duração real, resultado e narrativa saem imediatamente, sem esperar tempo real; variação por fatores contextuais.
- Um único motor temporal para tudo.
- Permadeath é regra do mundo inteiro, escolhida na criação e imutável. Em mundo Permadeath: um único save ativo, sem saves alternativos nem pontos de restauração, autosave sobrescreve o estado anterior, sem carregar estado anterior nem desfazer progresso. A configuração e a estrutura entram já na Fase 1; efeitos da morte ficam para depois.
- Ação interrompida por evento crítico: é interrompida, o tempo consumido não é devolvido, o progresso parcial é preservado quando aplicável; retomável quando fizer sentido para a atividade, caso contrário termina parcialmente.
- Detalhes: `GAME_DESIGN.md` 3.1, `ARCHITECTURE.md` 4.1, `ROADMAP.md` Fase 1.

## Implementado (Fase 1, etapa 1 — integrada; build na Vercel OK)
- Pasta `fase1-etapa1/src/` com: `types/time.ts`, `types/world.ts`, `systems/time/calendar.ts`, `engine/advanceTime.ts`, `tests/calendar.test.ts`, `tests/advanceTime.test.ts`.
- Cobre: tipos `World`, `Character` (mínimo), `Calendar`, `Settings` (só `permadeath`), calendário em minutos inteiros, `advanceTime` (duração fixa e até data/hora) em passos de até 60 min, contrato de sistemas registrados.
- Testes: 28 passaram e `tsc --noEmit` sem erros, em projeto isolado (TypeScript estrito, Vitest). Push feito e deploy na Vercel sem erros, com o site normal (informado pelo proprietário). Testes (`vitest`) e lint ainda não confirmados no repositório `origins`.
- Fora desta etapa: interrupções e resumo (etapa 2), relógio em tempo real com velocidades (etapa 6).

## Fase 1 — nova organização (6 etapas; detalhes no ROADMAP)
1. Tipos base e motor temporal único.
2. Interrupções e resumo; estrutura de avanço até condição/evento.
3. Personagem, envelhecimento e personalidade inicial.
4. Ações com duração e resultado imediato (ações de teste neutras).
5. Persistência e configurações por mundo.
6. Interface mínima.

## Em andamento (Fase 1, etapa 2 — NÃO entregue, NÃO testada)
- Código inicial escrito apenas em projeto isolado (sinais com severidade, sensibilidade de interrupção, resumo do período, avanço até condição); sem testes ainda. Não considerar implementada.
- Interpretações provisórias adotadas nesse código, a confirmar na entrega: sensibilidade com dois níveis (só críticas, ou críticas e importantes); interrupção vale ao fim do passo de simulação (precisão de até 60 min); avanço até condição exige um limite máximo de minutos; "até evento/compromisso" fica pendente até existirem sistemas que o gerem.
- Muda o contrato dos sistemas da etapa 1 (passam a devolver o mundo e os sinais); os testes da etapa 1 serão ajustados na entrega.

## O que falta
Confirmar testes e lint da etapa 1 no repositório; terminar e entregar a etapa 2; etapas 3 a 6 da Fase 1; fases 2 a 8.

## Dependências e dificuldades previstas
- Atributos, habilidades, necessidades, rotinas e NPCs são das fases 2 e 4: na Fase 1 a variação de duração usa fatores plugáveis, sem valores reais, e o avanço até condição/evento tem só a estrutura. Gatilhos de sistemas futuros ficam pendentes.
- O alternador do modo observador só aparece na Fase 2, quando houver comportamento autônomo.
- Permadeath exige trava na camada de salvamento: testar que nenhum caminho do código carrega estado anterior e que a flag não muda após a criação.
- Interrupção crítica no meio de ação: na Fase 1 só há sinais críticos de sistemas de teste; testar com eles.
- Relógio em tempo real em segundo plano no iOS: pausar ao ocultar o app; testar no iPhone.
- Determinismo: toda aleatoriedade por seed para testes reproduzíveis.

## Decisões pendentes
1. **Exportar/importar mundo Permadeath (Fase 8; não bloqueia a Fase 1).** Exportar e depois importar criaria um ponto de restauração. Decidir antes da Fase 8 (ex.: bloquear exportação em mundos Permadeath).
2. **Origem do calendário:** data/hora inicial do mundo (minuto 0). Necessária na criação do mundo (etapas 3 e 6); até lá é parâmetro.
- Fora do escopo agora: cidade inicial, primeiro conjunto de profissões, provedor/modelo de IA, monetização.

## Erros conhecidos
Nenhum registrado.

## Git / sincronização
Não verificável pelo Claude (sem acesso ao repositório). Código da etapa 1: push já feito pelo proprietário. Pendente de commit/push: os arquivos de documentação atualizados em 28/11/2026 (conferir com `git status -sb`).

## Próxima tarefa recomendada
Terminar a **etapa 2** (interrupções e resumo): escrever os testes, ajustar os testes da etapa 1 ao novo contrato e entregar com roteiro de teste e título de commit. Em paralelo, o proprietário roda `npx vitest run` e `npm run lint` no repositório para confirmar a etapa 1.

## Registro de execução
- Fase 0 concluída (deploy Vercel e PWA offline validados no iPhone).
- 26/11/2026 — Apenas documentação: sistema de tempo, avanço inteligente, interrupções e ações com resultado imediato incorporados; Fase 1 reorganizada; Permadeath como regra do mundo e interrupção de ações aprovados e documentados. Sem alteração de código.
- 26/11/2026 — Fase 1, etapa 1 entregue em projeto isolado (28 testes passando); backup em Permadeath decidido (sem cópia).
- 27/11/2026 — Etapa 1 enviada ao GitHub pelo proprietário; deploy na Vercel sem erro e site normal.
- 28/11/2026 — Documentação revisada e PDF consolidado regenerado (versão 1.1). Etapa 2 iniciada em projeto isolado, sem entrega.
