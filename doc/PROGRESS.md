# PROGRESS — Estado do projeto

**Última atualização:** 29/11/2026
**Fase atual:** Fase 0 concluída. Fase 1: etapas 1–3 implementadas no domínio; etapa 3 ainda sem interface e sem composição no app.

## Implementado (Fase 0 — concluída)
- Projeto React + TypeScript + Vite; repositório GitHub `origins`.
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

## Implementado (Fase 1, etapas 1–3 — domínio e motor)
- `src/types/time.ts` e `src/types/world.ts`: contratos de tempo, mundo, sinais e sistemas de simulação.
- `src/systems/time/calendar.ts`: conversão UTC entre minutos do mundo e data/hora.
- `src/engine/advanceTime.ts`: avanço por duração, até data/hora e até condição com limite; passos configuráveis (padrão 60 min); sistemas executados em ordem; sinais críticos sempre interrompem, importantes conforme configuração e rotineiros/não bloqueantes vão ao resumo.
- Testes em `src/tests/calendar.test.ts`, `src/tests/advanceTime.test.ts` e `src/tests/character.test.ts` cobrem calendário, avanço temporal, interrupções, criação, validação, idade, fases da vida e sinais de envelhecimento.
- Etapa 3: `src/types/character.ts`, `src/systems/character/character.ts` e `src/systems/character/agingSystem.ts` implementam contrato do personagem, criação manual/aleatória/parcial com seed determinística, personalidade inicial, idade derivada e fases da vida.
- Personalidade inicial usa cinco dimensões-base inspiradas no Big Five; os limites das fases são provisórios/revisáveis. Não há efeitos de gameplay nem interface nesta etapa. Detalhes em `doc/CHARACTER.md`.
- Validação local: TypeScript global 5.8.3 compilou os módulos e testes novos com strict/noUnused; 33 testes (calendário, motor temporal e personagem) passaram em harness temporário compatível com as assertions. Vitest oficial e ESLint não puderam ser executados localmente porque `npm ci --offline` falhou por pacote ausente no cache.
- CI remoto do commit `69b50a2` (etapas 1–2) passou: lint, testes e build.
- Deploy Vercel da main no commit `69b50a2` está `READY`; logs confirmam `tsc -b`, Vite build e geração do service worker PWA.

## Fase 1 — nova organização (6 etapas; detalhes no ROADMAP)
1. Tipos base e motor temporal único.
2. Interrupções e resumo; estrutura de avanço até condição/evento.
3. Personagem, envelhecimento e personalidade inicial.
4. Ações com duração e resultado imediato (ações de teste neutras).
5. Persistência e configurações por mundo.
6. Interface mínima.

## Comportamento implementado (etapa 2)
- Sensibilidade de interrupção com dois níveis: somente críticas, ou críticas e importantes.
- Sinais são avaliados após cada passo de simulação; a precisão padrão é de até 60 minutos, configurável por chamada.
- Avanço até condição usa limite máximo obrigatório. Avanço até evento/compromisso fica pendente até sistemas que gerem esses eventos existirem.

## O que falta
- Validar remotamente a etapa 3 (CI e deploy).
- Etapas 4–6 da Fase 1 e fases 2 a 8.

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
GitHub conectado para leitura e escrita. Workflow CI valida lint, testes e build com Node 24. Vercel conectado; conferir status e logs do deploy após cada commit.

## Próxima tarefa recomendada
Avançar para a **etapa 4**: contrato de ações com estimativa, confirmação, duração real, resultado imediato e variação contextual plugável. Implementar ações neutras de teste, sem antecipar atributos/necessidades.

## Registro de execução
- Fase 0 concluída (deploy Vercel e PWA offline validados no iPhone).
- 26/11/2026 — Apenas documentação: sistema de tempo, avanço inteligente, interrupções e ações com resultado imediato incorporados; Fase 1 reorganizada; Permadeath como regra do mundo e interrupção de ações aprovados e documentados. Sem alteração de código.
- 26/11/2026 — Fase 1, etapa 1 entregue em projeto isolado (28 testes passando); backup em Permadeath decidido (sem cópia).
- 27/11/2026 — Histórico reporta etapa 1 enviada ao GitHub pelo proprietário e deploy sem erro. Não verificado neste snapshot.
- 28/11/2026 — Documentação revisada e PDF consolidado (versão 1.1).
- 29/11/2026 — Conferência do repositório identificou código das etapas 1–2 ausente. Reconstruídas na estrutura principal; adicionados testes e workflow de CI. Validação local parcial por indisponibilidade do registry npm.
- 29/11/2026 — CI remoto das etapas 1–2 passou (lint, testes e build); deploy Vercel do commit `69b50a2` confirmado `READY`.
- 29/11/2026 — Etapa 3 implementada no domínio: criação de personagem, personalidade inicial determinística, idade/fases derivadas e sinais de aniversário/transição. Testes locais com harness alternativo passaram; CI e deploy pendentes para o novo commit.
