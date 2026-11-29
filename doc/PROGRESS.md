# PROGRESS — Estado do projeto

**Última atualização:** 29/11/2026
**Fase atual:** Fase 1; etapas 1–4 integradas na `main`; etapa 5 (persistência e configurações por mundo) em desenvolvimento na branch `feature/persistence-stage-5`.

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
- Permadeath é regra global e permanente do ORIGINS inteiro; não é escolhida na criação nem configurável por mundo. Todos os mundos têm um único save atual, sobrescrito por autosave ou salvamento manual; sem backup técnico, rollback ou restauração. Gravação atômica no IndexedDB; saves corrompidos não são restaurados de estado anterior.

## Decisões de design aprovadas (tempo)
- Velocidades: 1x = 1 h de jogo por minuto real; 2x = 2 h; 5x = 5 h; 10x = 10 h. Proporção em constante de configuração.
- Modo observador único (já definido no GAME_DESIGN): o personagem age sozinho, o jogador acompanha controlando a velocidade e pode retomar o controle a qualquer momento. Sem modos separados de observação e autonomia.
- Avanço temporal inteligente (duração fixa, até data/hora, condição ou evento) com sugestões contextuais; o período é simulado, não pulado.
- Interrupções: críticas param na hora em qualquer velocidade; importantes conforme a sensibilidade do jogador; rotineiras só no resumo.
- Ações com duração: estimativa antes de confirmar; ao confirmar, duração real, resultado e narrativa saem imediatamente, sem esperar tempo real; variação por fatores contextuais.
- Um único motor temporal para tudo.
- Permadeath é regra global e permanente do jogo, não escolhida na criação nem alterável pelo jogador. Todos os mundos têm um único save ativo; autosave e salvamento manual sobrescrevem o mesmo registro, sem slots alternativos, rollback ou restauração. Os efeitos da morte ficam para depois.
- Ação interrompida por evento crítico: é interrompida, o tempo consumido não é devolvido, o progresso parcial é preservado quando aplicável; retomável quando fizer sentido para a atividade, caso contrário termina parcialmente.
- Detalhes: `GAME_DESIGN.md` 3.1, `ARCHITECTURE.md` 4.1, `ROADMAP.md` Fase 1.

## Mecânicas inspiradas em RimWorld — decisões documentadas
- Progressão separa atributo, aptidão, interesse/paixão, habilidade prática e conhecimento teórico.
- Habilidades práticas podem enferrujar gradualmente pelo desuso; conhecimento teórico decai mais lentamente; experiência anterior facilita reaprender. Decadência deve ser gradual, ajustável e não punitiva.
- Interesses e paixões influenciam motivação, iniciativa, persistência e satisfação, sem garantir competência.
- Personalidade e memórias influenciam hábitos, prioridades, decisões e relações, mas sem comportamento determinístico.
- Rotinas e prioridades são adaptáveis a necessidades, objetivos, compromissos, urgências e acontecimentos.
- Relações emergem de experiências e interações: amizade, romance, confiança, intimidade, respeito, rivalidade, conflitos e ressentimentos.
- Recreação pode sofrer saturação temporária quando repetida excessivamente; variedade pode ajudar sem bloquear atividades.
- Saúde inclui lesões/doenças com limitações e recuperação contextual; infância é fase relevante de desenvolvimento por ambiente e experiências.
- Detalhes nos documentos `GAME_DESIGN.md`, `CHARACTER.md` e `ROADMAP.md`. Mecânicas ainda não foram implementadas.

## Implementado (Fase 1, etapas 1–3 — domínio e motor)
- `src/types/time.ts` e `src/types/world.ts`: contratos de tempo, mundo, sinais e sistemas de simulação.
- `src/systems/time/calendar.ts`: conversão UTC entre minutos do mundo e data/hora.
- `src/engine/advanceTime.ts`: avanço por duração, até data/hora e até condição com limite; passos configuráveis (padrão 60 min); sistemas executados em ordem; sinais críticos sempre interrompem, importantes conforme configuração e rotineiros/não bloqueantes vão ao resumo.
- Testes em `src/tests/calendar.test.ts`, `src/tests/advanceTime.test.ts` e `src/tests/character.test.ts` cobrem calendário, avanço temporal, interrupções, criação, validação, idade, fases da vida e sinais de envelhecimento.
- Etapa 3: `src/types/character.ts`, `src/systems/character/character.ts` e `src/systems/character/agingSystem.ts` implementam contrato do personagem, criação manual/aleatória/parcial com seed determinística, personalidade inicial, idade derivada e fases da vida.
- Personalidade inicial usa cinco dimensões-base inspiradas no Big Five; os limites das fases são provisórios/revisáveis. Não há efeitos de gameplay nem interface nesta etapa. Detalhes em `doc/CHARACTER.md`.
- Validação local anterior: TypeScript global 5.8.3 compilou os módulos e testes novos com strict/noUnused; 33 testes passaram em harness temporário compatível. npm oficial estava indisponível localmente por pacote ausente no cache offline.
- CI oficial da etapa 3 passou: `npm ci`, lint, testes e build.
- Preview Vercel da etapa 3 e deploy Production da main no commit `375ff6c` estavam `READY`.

## Implementado (Fase 1, etapa 4 — ações; integrado na `main`)
- `src/types/action.ts`, `src/engine/performAction.ts`: preview sem consumir tempo, confirmação com duração real determinística e plugável, avanço exclusivamente pelo motor temporal, resultado/narrativa imediatos, cancelamento sem consequência, interrupções e progresso parcial, continuação serializável e retomada sem recalcular duração. Revisão de segurança corrigiu validação de mundo/contexto, vinculação de continuação ao mundo e prevenção de reutilização registrada.
- `src/systems/actions/testAction.ts`: ação neutra de demonstração.
- `src/tests/actions.test.ts`: testes do fluxo e casos extremos, incluindo contexto/estado desatualizado, mundo errado, token duplicado, múltiplas interrupções/retomadas, modificadores combinados e valores não finitos.
- `doc/ACTIONS.md`: contrato e limites do sistema; agora documenta JSON serializável, snapshots, tokens consumidos e pureza de `resolve()`.
- PR #2 (`feature/actions-stage-4`) foi integrado por squash merge em 29/11/2026. Commit da `main`: `6edc0dbd83b6e369ec15c49101a273dbf2a4e835`.
- CI da branch e Preview Vercel passaram antes do merge; deploy Production da `main` pós-merge confirmou **READY** e status Vercel **success**. Build TypeScript/Vite e service worker concluídos. Aviso npm `cache-dir` não fatal.

## Fase 1 — seis etapas
1. Tipos base e motor temporal único — concluída.
2. Interrupções e resumo/avanço condicional — concluída.
3. Personagem, envelhecimento e personalidade inicial — concluída no domínio.
4. Ações com duração e resultado imediato — concluída e integrada na `main`.
5. Persistência e configurações por mundo — em desenvolvimento na `feature/persistence-stage-5`.
6. Interface mínima — pendente.

## O que falta
- Etapas 5–6 da Fase 1.
- Fases 2–8.

## Dependências e dificuldades previstas
- Atributos, habilidades, necessidades, rotinas e NPCs são das fases 2 e 4: variação de duração na Fase 1 usa fatores plugáveis, sem valores reais, e o avanço até condição/evento tem só a estrutura. Mecânicas inspiradas em RimWorld estão documentadas como design futuro, não implementadas.
- O alternador do modo observador só aparece na Fase 2, quando houver comportamento autônomo.
- Permadeath global exige que nenhum mundo possua flag própria e que nenhum caminho de salvamento permita carregar estado anterior.
- Interrupção crítica no meio de ação: na Fase 1 só há sinais críticos de sistemas de teste; testar com eles.
- Relógio em tempo real em segundo plano no iOS: pausar ao ocultar o app; testar no iPhone.
- Determinismo: toda aleatoriedade por seed para testes reproduzíveis.

## Decisões pendentes
1. **Exportar/importar mundo Permadeath (Fase 8; não bloqueia a Fase 1).** Exportar e depois importar criaria um ponto de restauração. Decidir antes da Fase 8 (ex.: bloquear exportação em mundos Permadeath).
2. **Origem do calendário:** data/hora inicial do mundo (minuto 0). Necessária na criação do mundo (etapas 3 e 6); até lá é parâmetro.
- Fora do escopo agora: cidade inicial, primeiro conjunto de profissões, provedor/modelo de IA, monetização.

## Erros conhecidos
- Aviso de npm `cache-dir` no build Vercel; não bloqueia deploy. Não foi identificada falha atual de CI/build.

## Git / sincronização
GitHub conectado para leitura e escrita. Workflow CI valida lint, testes e build com Node 24. Vercel conectado; conferir status e logs do deploy após cada commit.

## Próxima tarefa recomendada
Concluir a etapa 5 verificando persistência em IndexedDB nativo nos navegadores-alvo. A integração do autosave com o ciclo de vida da sessão deve ocorrer junto à etapa 6, quando a interface mínima criar o fluxo de mundo ativo.

## Registro de execução
- 29/11/2026 — Etapa 5 iniciada na branch `feature/persistence-stage-5`. Decisão confirmada: um único save por mundo também nos mundos sem exceção; Permadeath é regra global e permanente do jogo, sem configuração por mundo. Criados contrato de política global, tipos de dificuldade e camada inicial de persistência IndexedDB; testes de validação adicionados. CI GitHub (lint, testes e build) passou no commit `f8807fb`; Preview Vercel ficou READY. Adicionado controlador de autosave periódico de 5 minutos e salvamento por eventos importantes/manual pela mesma função; testes do controlador adicionados. Testes de persistência cobrem criação única, sobrescrita do save atual, carregamento, save ausente e identificação de registro corrompido usando um test double determinístico de IndexedDB. Ainda falta validar em navegador real e integrar o controlador ao ciclo de vida da sessão/interface.
- 29/11/2026 — PR #2 (etapa 4) integrado por squash merge (`6edc0db`). CI e Preview anteriores passaram; deploy Production da `main` confirmou READY/success. Atualizado este documento para refletir etapa 4 concluída; próxima etapa é persistência (etapa 5).
- 29/11/2026 — Revisão técnica da etapa 4 corrigiu snapshots de mundo/contexto em previews, vínculo de continuações ao mundo, IDs de continuação consumidos e validação de dados serializáveis/modificadores; ampliados testes para retomadas múltiplas e casos inválidos. CI e Preview remotos passaram no commit `7ad6536`.
- Fase 0 concluída (deploy Vercel e PWA offline validados no iPhone).
- 26/11/2026 — Apenas documentação: sistema de tempo, avanço inteligente, interrupções e ações com resultado imediato incorporados; Fase 1 reorganizada; Permadeath como regra do mundo e interrupção de ações aprovados e documentados. Sem alteração de código.
- 26/11/2026 — Fase 1, etapa 1 entregue em projeto isolado (28 testes passando); backup em Permadeath decidido (sem cópia).
- 27/11/2026 — Histórico reporta etapa 1 enviada ao GitHub pelo proprietário e deploy sem erro. Não verificado neste snapshot.
- 28/11/2026 — Documentação revisada e PDF consolidado (versão 1.1).
- 29/11/2026 — Conferência do repositório identificou código das etapas 1–2 ausente. Reconstruídas na estrutura principal; adicionados testes e workflow de CI. Validação local parcial por indisponibilidade do registry npm.
- 29/11/2026 — CI remoto das etapas 1–2 passou (lint, testes e build); deploy Vercel do commit `69b50a2` confirmado READY.
- 29/11/2026 — Etapa 3 implementada no domínio: criação de personagem, personalidade inicial determinística, idade/fases derivadas e sinais de aniversário/transição. CI (lint/test/build) e deploy Vercel preview/production no commit `375ff6c` passaram.
- 29/11/2026 — Etapa 4 implementada na branch `feature/actions-stage-4`; PR #2 aberto. CI remoto e preview Vercel passaram. Documentadas mecânicas futuras inspiradas em RimWorld, sem implementação de gameplay.
- 29/11/2026 — Criada branch `chore/shared-chat-workflow` para padronizar o trabalho entre os chats do Projeto ORIGINS. Atualizado `doc/DEVELOPMENT_GUIDE.md`, criado `doc/CHATGPT_PROJECT_INSTRUCTIONS.md` com texto para as configurações do Projeto e registrado o fluxo. Alteração documental; aguarda revisão e autorização para merge.
- 29/11/2026 — Decisão de design: autosave a cada 5 minutos de tempo real durante a sessão ativa, além de salvamentos após acontecimentos importantes. Implementado controlador periódico com prevenção de gravações simultâneas, tratamento de falhas e salvamento manual/event-driven pela mesma operação; testes adicionados. Integração ao ciclo de vida da sessão e testes de IndexedDB continuam pendentes.

- 29/11/2026 — Etapa 5: testes automatizados da camada de persistência adicionados para criação única, sobrescrita do registro atual, carregamento, inexistência e corrupção; `saveWorld` agora exige que o mundo já exista, evitando criação implícita via autosave. Testes usam test double determinístico e não substituem validação em IndexedDB nativo. A tela atual ainda não possui sessão/mundo ativo, então a integração do controlador fica para a etapa de interface mínima.

- 29/11/2026 — Verificação da cobertura de persistência: CI GitHub passou em lint, testes e build no commit `689a387`; Vercel Preview do mesmo commit ficou READY. Os testes cobrem operações da camada via test double; a verificação em IndexedDB nativo e a integração do autosave com uma sessão jogável seguem pendentes.

- 29/11/2026 — Reforçada a integridade da etapa 5: `saveWorld` valida o registro atual antes de sobrescrevê-lo e recusa gravação sobre save corrompido/incompatível; o test double agora mantém alterações isoladas por transação e só as confirma em commit, descartando-as em abort. Adicionados testes para isolamento entre mundos, proteção contra sobrescrita de save corrompido e preservação do registro após tentativa de criação duplicada. CI/Preview deste commit ainda aguardam verificação. IndexedDB nativo e integração do autosave à sessão continuam pendentes.

- 29/11/2026 — Tratado um caso de ciclo de vida do IndexedDB: uma abertura pode emitir `blocked` e ainda assim concluir depois; a camada agora rejeita a operação bloqueada e fecha a conexão se ela abrir tardiamente. Teste específico adicionado ao test double. Verificação CI/Preview deste conjunto aguarda conclusão.

- 29/11/2026 — Ajustado o test double para expor corretamente a contagem de conexões fechadas após abertura bloqueada; a primeira execução revelou erro no próprio observador do teste (getter convertido em valor estático), corrigido. CI GitHub passou integralmente no commit `859ed74`: `npm ci`, lint, 72 testes e build. Preview Vercel do mesmo commit ficou READY. Isso valida o comportamento no ambiente automatizado, mas ainda não substitui teste em IndexedDB nativo de navegador/iOS.

- 29/11/2026 — Investigada validação com IndexedDB nativo. O runner Node 24 do CI não disponibiliza `indexedDB` global; uma suíte experimental falhou exatamente por essa ausência e foi removida para não deixar CI quebrado nem mascarar o teste com um polyfill. Mantidos os testes determinísticos de transação. Teste real em navegador/Safari iOS segue pendente e exige ambiente de navegador; etapa 5 ainda não pode ser declarada concluída.

- 29/11/2026 — Criada página temporária de diagnóstico em `/?storage-test=1`, usando um banco IndexedDB separado (`origins-storage-diagnostic`) para não tocar nos saves reais. O fluxo grava uma marca, orienta fechar completamente o PWA e, após reabrir, ler a mesma marca. Incluídos estados de erro/sucesso e teste de renderização/rota. A página ainda precisa de deploy Preview e execução manual no iPhone; isso verifica persistência do navegador/instalação, não substitui por si só teste integrado da camada `worldStore`.
