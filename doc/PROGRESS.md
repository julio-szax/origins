# PROGRESS — Estado do projeto

**Última atualização:** 30/11/2026
**Fase atual:** Fase 2 — Vida cotidiana, etapa 1 (atributos, potencial, aptidões e interesses), iniciada na branch `feature/phase-2-daily-life`. A Fase 1 está concluída e integrada na `main`.

## Implementado (Fase 0 — concluída)
- Projeto React + TypeScript + Vite; repositório GitHub `origins`.
- Deploy na Vercel (HTTPS) funcionando.
- PWA instalado no iPhone pelo Safari; app aberto offline com sucesso.
- Não registrados aqui: lista de arquivos, lint e testes automatizados da Fase 0. Conferir no repositório e completar.

## Decisões técnicas aprovadas
- Stack: React, TypeScript (estrito), Vite, Lucide React, IndexedDB, PWA. Hospedagem principal Vercel; Netlify será usado apenas como preview temporário para testes de navegador, sem substituir produção.
- Sem backend obrigatório no MVP; simulação local e offline após carregamento inicial.
- Motor independente de React e de IA; regras como funções puras testáveis; estado versionado e validado.
- Mundo pausa ao fechar o app; sem avanço offline.
- Provisória (reversível): tempo de jogo como inteiro em minutos desde a origem do mundo; calendário derivado.
- Calendário gregoriano; ao criar um mundo, a data e a hora locais atuais do aparelho são capturadas como origem imutável do minuto 0. O calendário do jogo usa dias fixos de 24 horas e não acompanha mudanças posteriores de fuso/DST do aparelho.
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

## Decisões de design aprovadas (criação e fases de vida)
- Na criação, o jogador escolhe a fase de vida inicial, não uma data de nascimento nem uma idade arbitrária. A idade inicial é fixa e corresponde ao primeiro ano da fase: recém-nascido (0), primeira infância (2), infância (6), adolescência (12), adulto jovem (18), adulto (30), meia-idade (45) ou idoso (65).
- A idade continua sendo derivada do calendário e do nascimento. O domínio aceita nascimento anterior ao minuto zero do mundo (minutos negativos). A criação calcula a data de nascimento retroativamente a partir da idade fixa da fase escolhida e da origem do calendário.
- O calendário de cada mundo começa automaticamente na data e hora locais do aparelho no momento da criação; essa origem é persistida no mundo e não muda se o relógio/fuso do aparelho mudar depois.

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
5. Persistência e configurações por mundo — concluída e integrada na `main`; IndexedDB nativo validado manualmente no Safari/iPhone pela página diagnóstica. A integração do autosave ao ciclo de vida da sessão permanece no escopo da etapa 6.
6. Interface mínima — em desenvolvimento: tela de criação com nome e fase inicial, lista/abertura de mundos, painel de sessão com calendário e idade, avanço manual, ação de teste e autosave conectado ao mundo ativo. Controle de velocidade fica reservado ao modo observador da Fase 2.

## O que falta
- Fase 2, etapas 1–8, conforme `doc/PHASE_2_PLAN.md`.
- Fases 3–8.

## Dependências e dificuldades previstas
- Atributos, habilidades, necessidades, rotinas e NPCs são das fases 2 e 4: variação de duração na Fase 1 usa fatores plugáveis, sem valores reais, e o avanço até condição/evento tem só a estrutura. Mecânicas inspiradas em RimWorld estão documentadas como design futuro, não implementadas.
- O alternador do modo observador só aparece na Fase 2, quando houver comportamento autônomo.
- Permadeath global exige que nenhum mundo possua flag própria e que nenhum caminho de salvamento permita carregar estado anterior.
- Interrupção crítica no meio de ação: na Fase 1 só há sinais críticos de sistemas de teste; testar com eles.
- Relógio em tempo real em segundo plano no iOS: pausar ao ocultar o app; testar no iPhone.
- Determinismo: toda aleatoriedade por seed para testes reproduzíveis.

## Decisões pendentes
1. **Exportar/importar mundo Permadeath (Fase 8; não bloqueia a Fase 1).** Exportar e depois importar criaria um ponto de restauração. Decidir antes da Fase 8 (ex.: bloquear exportação em mundos Permadeath).

- Fora do escopo agora: cidade inicial, primeiro conjunto de profissões, provedor/modelo de IA, monetização.

## Erros conhecidos
- Aviso de npm `cache-dir` no build Vercel; não bloqueia deploy. Não foi identificada falha atual de CI/build.

## Git / sincronização
GitHub conectado para leitura e escrita. Workflow CI valida lint, testes e build com Node 24. Vercel conectado; conferir status e logs do deploy após cada commit.

## Próxima tarefa recomendada
Concluir a Fase 2, etapa 1: integrar fatores ambientais iniciais reais e a evolução gradual dos atributos/interesses, mantendo a herança genética já implementada.

## Registro de execução

- 30/11/2026 — Diretriz aprovada: busca e reconexão com familiares separados pode ser iniciada por qualquer personagem, ser unilateral, nunca acontecer, ou ser interrompida/retomada. Motivações, disposição ao contato, resultados e consequências são contextuais e individualizados; sem garantias ou implementação.

- 30/11/2026 — Diretriz aprovada: vínculos entre irmãos/familiares no acolhimento podem envolver convivência conjunta, separação, arranjos mistos, reencontros e contato continuado ou alterado, conforme contexto. Não existe obrigação universal de mantê-los juntos ou separá-los; consequências individuais e relacionais não são predeterminadas. Procedimentos específicos pendentes; sem implementação.

- 30/11/2026 — Diretriz aprovada: transições de acolhimento (entrada, permanência, saída e mudança de arranjo) dependem do contexto, legislação, recursos, decisões e acontecimentos. Possibilidades incluem retorno aos pais, parentes, outra família, instituição, independência ou outras soluções; nenhuma é universal ou garantida. Arranjos podem mudar e acolhimentos posteriores podem acontecer. Sem fluxo fixo; procedimentos específicos pendentes e sem implementação.

- 30/11/2026 — Diretriz aprovada: diversidade contextual de modelos de acolhimento. Mundos podem ter diferentes formas (ex.: acolhimento familiar, abrigos, instituições residenciais ou outras), conforme história, sociedade e legislação. Sem catálogo obrigatório ou modelo universal; disponibilidade e experiência dependem do contexto e dos personagens. Modelos/procedimentos específicos pendentes; sem implementação.

- 30/11/2026 — Decisão do jogador: acesso aos registros de instituições de acolhimento é contextual, dependendo das leis aplicáveis, regras/práticas da instituição e circunstâncias; não existe regra universal. A individualidade e o contexto devem ser respeitados, sem resultados fixos. Detalhes de autorização/procedimentos pendentes; sem implementação.

- 29/11/2026 — Decisão do jogador: o acesso aos registros das instituições de acolhimento depende das leis aplicáveis, das regras e práticas de cada instituição e das circunstâncias concretas; não há regra universal. Requisitos, pessoas autorizadas, procedimentos e exceções permanecem pendentes. Documentado em `CHARACTER.md` e `PHASE_2_PLAN.md`; sem implementação de mecânicas.

- 29/11/2026 — Decisão do jogador: não haverá padrão universal para a existência ou qualidade dos registros de pessoas atendidas por instituições de acolhimento. Isso depende de cada instituição e de sua história; registros podem ser completos, incompletos, restritos, perdidos, destruídos ou inexistentes. A busca em registros não garante informação útil, acesso ou localização. Documentado em `CHARACTER.md` e `PHASE_2_PLAN.md`; sem implementação de mecânicas.

- 29/11/2026 — Decisão do jogador: aprovadas todas as possibilidades disponíveis no mundo para localizar antigos conhecidos das instituições de acolhimento, incluindo contatos antigos, lembranças, conhecidos em comum, registros institucionais, redes sociais/tecnologias equivalentes e oportunidades naturais. Disponibilidade e eficácia dependem do mundo, época, circunstâncias e informações; localizar alguém não é garantido. Documentado em `CHARACTER.md` e `PHASE_2_PLAN.md`; sem implementação de mecânicas.

- 30/11/2026 — Decisão do jogador: aprovadas reações bastante individualizadas às experiências. A mesma experiência pode produzir efeitos e intensidades diferentes conforme genética, personalidade, idade, histórico de vida e vínculos/relacionamentos. Esses elementos contextualizam as respostas sem fórmula rígida ou determinismo; personagens semelhantes ainda podem reagir de formas diferentes. Registrado em `CHARACTER.md` e `PHASE_2_PLAN.md`; pesos, interações e mecanismos permanecem pendentes, sem implementação nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a diretriz de desenvolvimento gradual das características. Experiências recorrentes podem fortalecer tendências; experiências muito marcantes podem acelerar mudanças; novas experiências/contextos podem enfraquecer, modificar ou redirecionar tendências; o desenvolvimento continua na vida adulta; genética influencia sem determinar. Preservada a regra de que a influência ambiental sobre potencial é maior na gestação/infância e, depois, mudanças exigem circunstâncias excepcionais. Registrado em `CHARACTER.md` e `PHASE_2_PLAN.md`; taxas, fórmulas, limiares e mecanismos continuam pendentes, sem implementação nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovadas seis áreas que podem receber consequências ambientais: personalidade e comportamento; capacidades e aptidões; saúde física e mental; interesses, preferências e motivações; relacionamentos e capacidade de criar vínculos; potencial de desenvolvimento a longo prazo. As consequências podem ser positivas, negativas ou mistas e dependem dos fatores e combinações, sem determinismo. Registrado em `CHARACTER.md` e `PHASE_2_PLAN.md`; mecanismos e intensidades permanecem pendentes, sem implementação nesta decisão.

- 30/11/2026 — Decisão do jogador: aprovado o modelo híbrido ambiental. Cada fator mantém estado/intensidade individual e o sistema deriva uma avaliação ambiental geral complementar, sem substituir os fatores. Aprovada também a diretriz de consequências específicas e combinadas: os resultados dependem de quais fatores estão altos/baixos, podendo produzir características com vantagens e dificuldades contextuais. Exemplo registrado: baixa atenção/afeto parental pode contribuir para timidez e independência, sem determinar automaticamente o resultado. Fórmula/pesos da avaliação geral, interações, mecanismos, períodos de sensibilidade e intensidades numéricas seguem pendentes; nenhuma mecânica foi implementada.

- 29/11/2026 — Decisão do jogador: aprovados os oito fatores ambientais para orientar o desenvolvimento: nutrição; saúde e condições físicas; estresse e experiências traumáticas; estimulação cognitiva; afeto e vínculos emocionais; segurança e estabilidade; educação e oportunidades de aprendizado; condições socioeconômicas. A lista foi registrada em `CHARACTER.md` e `PHASE_2_PLAN.md`. Mecanismos, interações, períodos de sensibilidade e intensidades numéricas seguem pendentes; nenhum efeito foi implementado ou quantificado.
- 29/11/2026 — Etapa 5 iniciada na branch `feature/persistence-stage-5`. Decisão confirmada: um único save por mundo também nos mundos sem exceção; Permadeath é regra global e permanente do jogo, sem configuração por mundo. Criados contrato de política global, tipos de dificuldade e camada inicial de persistência IndexedDB; testes de validação adicionados. CI GitHub (lint, testes e build) passou no commit `f8807fb`; Preview Vercel ficou READY. Adicionado controlador de autosave de 5 minutos e salvamento por eventos importantes/manual pela mesma operação; testes do controlador adicionados. Testes de persistência cobrem criação única, sobrescrita do save atual, carregamento, save ausente e identificação de saves corrompidos usando um test double determinístico de IndexedDB. Ainda falta validar em navegador real e integrar o controlador ao ciclo de vida da sessão/interface.
- 29/11/2026 — PR #2 (etapa 4) integrado por squash merge (`6edc0db`). CI e Preview anteriores passaram; deploy Production da `main` confirmou READY/success. Atualizado este documento para refletir etapa 4 concluída; próxima etapa é persistência (etapa 5).
- 29/11/2026 — Revisão técnica da etapa 4 corrigiu snapshots de mundo/contexto em previews, vínculo de continuações ao mundo, IDs de continuação consumidos e validação de dados serializáveis/modificadores; ampliados testes para retomadas múltiplas e casos inválidos. CI e Preview remotos passaram no commit `7ad6536`.
- Fase 0 concluída (deploy Vercel e PWA offline validados no iPhone).
- 26/11/2026 — Apenas documentação: sistema de tempo, avanço inteligente, interrupções e ações com resultado imediato incorporados; Fase 1 reorganizada; Permadeath como regra global e permanente e interrupção de ações aprovados e documentados. Sem alteração de código.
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
- 29/11/2026 — Reforçada a integridade da etapa 5: `saveWorld` valida o registro atual antes de sobrescrevê-lo e recusa gravação sobre save corrompido/incompatível; o test double modela commit/abort transacional. Adicionados testes de isolamento entre mundos, proteção contra sobrescrita de save corrompido e preservação do registro após criação duplicada.
- 29/11/2026 — Tratado caso de ciclo de vida do IndexedDB: abertura bloqueada que conclui tardiamente fecha a conexão para evitar vazamento.
- 29/11/2026 — CI passou integralmente no commit `859ed74`: `npm ci`, lint, 72 testes e build. Preview Vercel do mesmo commit ficou READY. Isso não substitui teste em IndexedDB nativo de navegador/iOS.
- 29/11/2026 — Tentativa de validar IndexedDB nativo no runner Node 24 falhou porque o runtime não expõe `indexedDB`; teste experimental removido. Em seguida, a página diagnóstica separada foi executada manualmente no Safari/iPhone: o registro permaneceu após fechar completamente e reabrir o app. Isso confirma persistência do IndexedDB no navegador/instalação, mas não substitui testes integrados de `worldStore`.
- 29/11/2026 — Criada página temporária de diagnóstico em `/?storage-test=1`, com banco IndexedDB separado (`origins-storage-diagnostic`) para não tocar nos saves reais. A página precisa de deploy e execução manual no iPhone; valida persistência da instalação/navegador, não substitui teste integrado de `worldStore`.
- 29/11/2026 — Adicionado `netlify.toml` na branch `feature/persistence-stage-5` com build Vite (`npm ci && npm run build`), publicação de `dist`, fallback SPA e cache sem armazenamento para service worker/manifest. Netlify é apenas hospedagem temporária de Preview para validar IndexedDB/PWA no iPhone; Vercel permanece como hospedagem principal.
- 29/11/2026 — PR #4 da etapa 5 integrado à `main` pelo commit `11116420d1fc9d9a0135eaebed40f6a37f91a51f`. O usuário confirmou que o teste manual no Safari/iPhone passou: após gravar o registro diagnóstico, fechar completamente e reabrir o app, o registro continuou disponível. A validação cobre a persistência do IndexedDB do navegador; a integração do autosave à sessão jogável será feita na etapa 6.
- 29/11/2026 — Iniciada a etapa 6 na branch `feature/ui-stage-6`, criada a partir da `main` atualizada.
- 29/11/2026 — Decisão aprovada para a criação: jogador escolhe uma fase de vida, com idade inicial fixa no primeiro ano da fase. Atualizados os limites de fases no domínio, os marcos de envelhecimento, os testes e `doc/CHARACTER.md`; a seleção da fase na interface e o cálculo do nascimento relativo ao início do mundo permanecem pendentes.
- 29/11/2026 — Decisão aprovada: cada mundo captura automaticamente a data e hora locais do aparelho na criação. Adicionado `calendarOriginIso` ao estado do mundo, helper para capturar o relógio local como coordenada gregoriana estável, validação e testes. A interface de criação ainda será conectada a esse fluxo. CI GitHub passou (`npm ci`, lint, testes e build); Preview Netlify ficou READY. Preview Vercel indisponível por limite de builds da conta.
- 29/11/2026 — PR #5 em rascunho para revisão incremental da etapa 6. A branch já tinha validação de domínio/calendário com CI GitHub aprovado e Preview Netlify READY; Preview Vercel bloqueado pelo limite de builds da conta.
- 29/11/2026 — Etapa 6: adicionada criação de mundo com escolha de fase, nascimento calculado a partir da origem local, personagem persistido no mesmo registro do mundo, lista/abertura de mundos, painel de data/hora/idade, avanço manual e ação de teste usando o motor temporal. Autosave de cinco minutos conectado apenas enquanto o mundo está aberto; salvamento manual e após avanços/ações usam o mesmo registro. Incluído teste de persistência do personagem e cálculo de nascimento para as oito idades. A CI inicial encontrou uso de ref durante render, corrigido para sincronizar a referência em efeito. A CI seguinte encontrou expectativa desatualizada em app.test.tsx, atualizada para a nova tela inicial; a execução posterior validou lint, testes e build.

- 29/11/2026 — Interface: ação de teste agora exige preparação, exibe a duração estimada e aguarda confirmação explícita antes de consumir tempo. Autosave recebe a referência mais recente do mundo sem leitura/escrita de ref durante render. A execução final de lint/test/build após essas correções ainda precisa ser confirmada pelo CI.

- 29/11/2026 — CI GitHub run #93, no HEAD `95f7b24`, passou integralmente: `npm ci`, lint, 80 testes e build. O código funcional já havia sido testado pelo jogador no Preview Netlify; o deploy de atualização documental mais recente ainda estava pendente na última consulta. Preview Vercel continua bloqueado pelo limite de builds da conta. PR #5 permanece em rascunho e sem merge.
- 29/11/2026 — O jogador confirmou que o Preview da Etapa 6 funcionou. Backlog futuro solicitado: histórico consultável de ações e eventos do mundo; opção de aleatorizar o nome do personagem durante a criação. Registrado em `doc/ROADMAP.md`; nenhum desses itens foi implementado nesta etapa.

- 29/11/2026 — PR #5 da Etapa 6 integrado à `main` pelo commit `684fc61270509dcaf7081c6cfa87bdcf6692420a`. A implantação de produção da `main` recebeu status Vercel success. Fase 1 concluída.
- 29/11/2026 — Fase 2 autorizada pelo jogador. Reutilizada a branch existente `feature/phase-2-daily-life`, que foi comparada com `main` e estava idêntica (zero commits à frente/atrás), portanto baseada exatamente na `main` atual. Criado `doc/PHASE_2_PLAN.md` com oito etapas sequenciais e critérios de aceite; Etapa 1 definida como atributos, potencial, aptidões e interesses. Nenhum código de gameplay foi alterado ainda.


- 29/11/2026 — Fase 2, etapa 1: decisão do jogador registrada para geração individual de atributos (opção B). Implementados contratos de atributos, potencial, interesses e modificadores de desempenho em `src/types/character.ts`; domínio determinístico em `src/systems/character/development.ts`; integração à criação/validação do personagem em `src/systems/character/character.ts`. Aptidões gerais são derivadas por grupo e não persistidas; potencial possui indicador de três níveis; modificadores contextuais não alteram atributos permanentes. Personagens legados sem `development` continuam válidos, sem alteração de versão ou migração de save. Interesses começam vazios até haver experiências/oportunidades justificáveis. Testes específicos adicionados em `src/tests/development.test.ts`, ampliados em `src/tests/character.test.ts` e integração de persistência coberta em `src/tests/worldStore.test.ts`. Documentação atualizada em `doc/CHARACTER.md` e `doc/PHASE_2_PLAN.md`. CI GitHub run #110 passou em `177aed32`: `npm ci`, lint, 93 testes e build. Preview Vercel não foi gerado porque a conta atingiu o limite de deploys (retry em 24 horas). Netlify Deploy Preview #8 está READY em `https://deploy-preview-8--origins-rpg.netlify.app`; não foi necessário teste visual porque esta entrega não altera a interface.


- 30/11/2026 — Fase 2, etapa 1: aprovada herança genética híbrida com variação alta (até ±15 pontos por atributo). Implementados perfis genéticos persistidos, combinação parental pela média com variação determinística, geração de perfis parentais ocultos quando ausentes e reconstrução determinística para pais legados sem genética salva. O perfil herdado passa a fornecer a base do potencial em personagens aleatórios/parciais; capacidade atual permanece separada. Testes adicionados para reprodução por seed, pais conhecidos/ocultos/mistos, pais legados e integração na criação. Condições ambientais pré-natais/iniciais ainda não são simuladas. Alterações na branch `feature/phase-2-daily-life`; CI GitHub #119 passou em `npm ci`, lint, testes e build.


- 30/11/2026 — Revisão da herança genética por decisão do jogador: substituída a média dos pais pela seleção independente de um dos pais para cada atributo, seguida de variação natural determinística de até ±15. A origem materna/paterna de cada atributo agora é persistida para rastreabilidade. Testes cobrem seleção por atributo, limites de variação, determinismo e pais conhecidos/ocultos/legados. Atualizados `CHARACTER.md` e `PHASE_2_PLAN.md`; GitHub Actions CI #123 passou em `npm ci`, lint, testes e build.


- 30/11/2026 — Decisão do jogador: aprovada **influência ambiental alta** no desenvolvimento. O ambiente poderá modificar significativamente a expressão das predisposições genéticas e o desenvolvimento ao longo da vida, sem determinar rigidamente o resultado individual. A documentação de `CHARACTER.md` e `PHASE_2_PLAN.md` foi alinhada. Fatores específicos, mecanismos e intensidades numéricas ainda precisam ser definidos antes de implementar efeitos ambientais; nenhum valor fictício será introduzido.

- 30/11/2026 — Decisão complementar aprovada: condições ambientais durante a gestação e a infância podem modificar significativamente o potencial de desenvolvimento de longo prazo, além de influenciar capacidades atuais. A influência ambiental posterior à infância afeta principalmente capacidades atuais; mudanças no potencial fora dos períodos iniciais exigem circunstâncias excepcionais. Documentação alinhada em `CHARACTER.md` e `PHASE_2_PLAN.md`. Ainda faltam fatores ambientais concretos, mecanismos e intensidades; nenhuma mecânica numérica foi inventada.
- 30/11/2026 — Decisão do jogador: aprovada a **influência contextual dos fatores nas reações**. Cada experiência considera os fatores individuais conforme sua relevância, sem exigir que todos participem de todas as situações. A combinação varia conforme o tipo de experiência (por exemplo, rejeição, lesão ou conquista acadêmica). Fatores sem relevância para uma reação podem não participar, mas continuam relevantes em outras situações. Critérios de seleção, interações, pesos, mecanismos e intensidades numéricas seguem pendentes; nenhuma mecânica foi implementada.


- 30/11/2026 — Decisão do jogador: aprovada a **interpretação subjetiva individual das experiências**. A reação considera não apenas o acontecimento objetivo, mas também o significado que cada personagem atribui a ele; interpretações distintas da mesma situação podem alterar significativamente consequências psicológicas, comportamentais e sociais. A interpretação não muda o fato ocorrido e complementa as reações individualizadas e a participação contextual dos fatores. Mecanismos, fatores específicos, interações, pesos e intensidades seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a **reinterpretação natural de experiências passadas**. Novas informações, conversas, reflexões e experiências podem mudar a interpretação que o personagem atribui a acontecimentos anteriores e, consequentemente, alterar sentimentos e consequências atuais ligados a eles. A reinterpretação não apaga nem modifica o acontecimento objetivo e não obriga perdão ou reconciliação. Mecanismos, condições, ritmo, fatores e intensidades seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada **memória emocional dinâmica**. A intensidade emocional associada a lembranças pode diminuir, aumentar ou mudar de natureza com o tempo e novas experiências, inclusive relacionadas ao acontecimento. A lembrança factual é distinta da carga emocional: o personagem pode recordar claramente um fato sem sentir a emoção ou intensidade original. Isso não apaga o acontecimento nem determina perdão, esquecimento ou reconciliação. Mecanismos, ritmo, fatores, interações e intensidades seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovado o **esquecimento natural e gradual**. Personagens podem esquecer detalhes ou, em determinadas situações, acontecimentos inteiros; a importância emocional e a repetição influenciam o processo. O esquecimento deve respeitar a individualidade e o contexto, sem resultado rígido ou determinístico. Esquecimento factual e mudança da carga emocional são dimensões distintas. Mecanismos, ritmo, critérios e intensidades seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a **recuperação natural de lembranças esquecidas**. Lembranças podem voltar, inclusive parcialmente, quando estimuladas por lugares, pessoas, conversas, objetos ou experiências semelhantes. A recuperação não foi definida como garantida ou necessariamente completa e deve respeitar a individualidade e o contexto do personagem. Mecanismos, condições, frequência, precisão, ritmo e fatores seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a **memória humana imperfeita**. Lembranças recuperadas podem retornar incompletas, com lacunas, detalhes confusos ou pequenas distorções; a recuperação não garante fidelidade absoluta. As imperfeições dizem respeito à lembrança do personagem e não alteram o acontecimento objetivo. Mecanismos, condições, frequência, limites, fatores e intensidades seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a **influência social sobre as lembranças**. Relatos, mentiras, testemunhos e opiniões de outras pessoas podem alterar gradualmente a lembrança do personagem, inclusive introduzindo distorções. A influência atua sobre a memória, não sobre o acontecimento objetivo, e deve respeitar a individualidade e o contexto sem resultado rígido ou determinístico. Mecanismos, condições, ritmo, frequência, fatores e limites seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a **consciência variável sobre a própria memória**. Personagens podem desconfiar das próprias lembranças, perceber contradições ou acreditar completamente em recordações falsas, conforme personalidade, contexto e experiências. Essa consciência não garante identificar corretamente uma lembrança falsa nem recuperar a versão objetiva. Mecanismos, fatores, condições, limites e intensidades seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovadas **memórias individuais**. Cada personagem possui sua própria versão de um acontecimento; conversas podem influenciar essas lembranças, mas não as tornam automaticamente iguais. Mecanismos, condições, ritmo, fatores e limites seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a **influência contextual da confiança sobre relatos**. Confiança, vínculos, personalidade e experiências podem influenciar a receptividade do personagem, mas mesmo alguém de confiança pode estar errado ou mentir. Mecanismos, condições, ritmo, fatores específicos, interações e limites seguem pendentes; nenhuma implementação foi feita nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a **investigação e busca pela verdade**. Jogador e NPCs podem investigar acontecimentos, procurar evidências, questionar pessoas e tentar descobrir o que realmente ocorreu; NPCs também podem iniciar investigações por iniciativa própria, inclusive sobre acontecimentos ligados às próprias vidas e relacionamentos. A investigação pode confrontar lembranças, relatos e testemunhos, sem alterar o acontecimento objetivo e sem garantir descoberta completa. Tipos/confiabilidade de evidências, procedimentos, critérios de autonomia, custos, ritmo e limites permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovada a **manipulação de evidências**. NPCs podem falsificar, esconder, destruir ou alterar evidências, e investigações podem seguir pistas falsas. A manipulação afeta as evidências e a compreensão dos investigadores, não o acontecimento objetivo. Métodos, frequência, detecção, rastros, confiabilidade, consequências e limites permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


- 30/11/2026 — Decisão do jogador: aprovados **rastros variáveis de manipulação**. Manipulações podem deixar vestígios ou ser extremamente bem executadas, conforme circunstâncias, habilidades e recursos envolvidos. A existência de vestígios não garante que sejam encontrados ou interpretados corretamente. Tipos, relação com habilidades/recursos, dificuldade, análise e limites permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


- 29/11/2026 — Decisão do jogador: aprovada a **autonomia completa das investigações de NPCs**. NPCs podem iniciar, desenvolver, interromper e retomar investigações por conta própria, considerando seus objetivos, conhecimentos, recursos e circunstâncias. A autonomia não garante descoberta da verdade. Critérios de início, prioridade, desenvolvimento, interrupção e retomada, custos, ritmo, métodos e limites permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


- 29/11/2026 — Decisão do jogador: aprovada a **liberdade completa de cooperação em investigações**. NPCs podem investigar individualmente, cooperar espontaneamente, formar grupos, abandonar parcerias ou voltar a investigar sozinhos. A cooperação não é obrigatória e cada NPC mantém autonomia conforme objetivos, conhecimentos, recursos e circunstâncias. Critérios para propor/aceitar/encerrar cooperação, compartilhar informações, organizar grupos, resolver divergências e distribuir esforços permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


- 29/11/2026 — Decisão do jogador: aprovada a **liberdade completa no compartilhamento de informações investigativas**. NPCs podem compartilhar tudo, compartilhar apenas parte, mentir, omitir informações ou esconder descobertas, conforme suas motivações e circunstâncias. Cooperar não obriga a revelar tudo nem garante informações verdadeiras ou completas. Fatores que influenciam essas escolhas, detecção de mentiras/omissões, consequências e limites permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


**Conflitos naturais entre investigadores — diretriz aprovada:**
- Divergências entre NPCs que cooperam em investigações podem gerar discussões, desconfiança, rupturas ou mudanças na cooperação.
- A forma como os conflitos se desenvolvem deve considerar a personalidade, os vínculos e os interesses dos personagens envolvidos.
- Discordâncias não devem produzir sempre o mesmo resultado; a continuidade, transformação ou ruptura da cooperação depende do contexto.
- Critérios, intensidade, frequência, consequências específicas e mecanismos de resolução ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Mudança obrigatória na relação após rompimento de parceria investigativa — diretriz aprovada:**
- Romper uma parceria investigativa sempre provoca alguma mudança na relação entre os personagens envolvidos.
- A mudança pode variar conforme a personalidade, os vínculos, os interesses e as circunstâncias dos personagens; não foi definido que precise ser necessariamente negativa.
- O encerramento da parceria não determina, por si só, o fim de outros vínculos ou uma ruptura definitiva da relação pessoal.
- Tipos de mudança, intensidade, duração, fatores específicos e mecanismos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


- 29/11/2026 — Decisão do jogador: aprovada a **reconciliação livre após rompimento de parceria investigativa**. Romper a parceria sempre altera a relação pessoal, mas a mudança não precisa ser negativa nem definitiva. Os personagens podem se reconciliar posteriormente por iniciativa própria, conforme personalidade, vínculos, interesses, experiências e circunstâncias; a reconciliação não é obrigatória nem garantida e não apaga o rompimento ou suas consequências. Critérios, ritmo, condições, formas e consequências específicas permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


**Relação sem perdão obrigatório — diretriz aprovada:**
- Personagens podem retomar ou manter uma relação após um conflito ou rompimento sem necessariamente terem perdoado completamente um ao outro.
- O perdão não é requisito automático para reconciliação ou retomada do relacionamento; a disposição para perdoar, superar ressentimentos ou manter mágoas depende da personalidade de cada personagem.
- Retomar a relação não apaga automaticamente ressentimentos, desconfiança ou outras consequências do conflito.
- Critérios, intensidade, duração e mecanismos relacionados ao perdão e à convivência sem perdão completo ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.

- 29/11/2026 — Decisão do jogador: aprovada a **relação sem perdão obrigatório**. Personagens podem retomar ou manter uma relação sem necessariamente perdoar completamente; a disposição para perdoar, superar ressentimentos ou manter mágoas depende da personalidade de cada um. Retomar a relação não apaga automaticamente ressentimentos, desconfiança ou consequências do conflito. Critérios, intensidade, duração e mecanismos permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


**Influência dinâmica de ressentimentos e desconfiança nas relações retomadas — diretriz aprovada:**
- Ressentimentos e desconfiança que permaneçam após conflitos ou reconciliações podem se manifestar dinamicamente no comportamento dos personagens.
- Essas manifestações podem aparecer em discussões, decisões, conversas e atitudes, conforme o contexto.
- Retomar uma relação ou conviver novamente não elimina automaticamente sentimentos não resolvidos; sua expressão não é obrigatória em toda interação nem segue um resultado fixo.
- Critérios, intensidade, frequência, duração, gatilhos e mecanismos específicos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.

- 29/11/2026 — Decisão do jogador: aprovada a **influência dinâmica de ressentimentos e desconfiança nas relações retomadas**. Sentimentos não resolvidos podem se manifestar em discussões, decisões, conversas e atitudes, conforme o contexto; não precisam aparecer em toda interação nem seguem resultado fixo. Critérios, intensidade, frequência, duração, gatilhos e mecanismos permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


**Diminuição natural de ressentimentos e desconfiança com o tempo — diretriz aprovada:**
- Ressentimentos e desconfiança podem diminuir naturalmente com a passagem do tempo, mesmo sem pedido de desculpas ou reconciliação formal.
- Essa diminuição não é obrigatória, não precisa ocorrer no mesmo ritmo para todos os personagens e não significa necessariamente perdão, esquecimento ou restauração completa da confiança.
- Condições, ritmo, intensidade, fatores envolvidos e mecanismos específicos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.

- 29/11/2026 — Decisão do jogador: aprovada a **diminuição natural de ressentimentos e desconfiança com o tempo**. Esses sentimentos podem diminuir mesmo sem pedido de desculpas ou reconciliação formal; isso não implica necessariamente perdão, esquecimento ou restauração completa da confiança. Condições, ritmo, intensidade, fatores e mecanismos permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


**Influência do tempo e do contexto na diminuição de ressentimentos e desconfiança — diretriz aprovada:**
- Ressentimentos e desconfiança podem diminuir naturalmente com a passagem do tempo, mesmo sem pedido de desculpas ou reconciliação formal.
- O tempo não atua isoladamente: novas experiências e interações podem acelerar, desacelerar ou reverter a diminuição desses sentimentos, conforme o contexto.
- A diminuição não é obrigatória nem ocorre necessariamente no mesmo ritmo para todos os personagens; também não implica, por si só, perdão, esquecimento ou restauração completa da confiança.
- Quais experiências/interações influenciam o processo, seus efeitos, condições, ritmo, intensidade e mecanismos específicos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.

- 29/11/2026 — Decisão do jogador: aprovada a **influência do tempo e do contexto na diminuição de ressentimentos e desconfiança**. O tempo pode contribuir para a diminuição, enquanto novas experiências e interações podem acelerar, desacelerar ou reverter esse processo conforme o contexto. A diminuição não é obrigatória nem implica necessariamente perdão, esquecimento ou restauração completa da confiança. Experiências relevantes, efeitos, condições, ritmo, intensidade e mecanismos permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


**Influência individual de experiências positivas na diminuição de ressentimentos — diretriz aprovada:**
- Quais experiências positivas contribuem para diminuir ressentimentos e desconfiança depende inteiramente de cada personagem.
- Cada personagem pode ter razões próprias para superar ou reduzir esses sentimentos; uma atitude ou experiência pode ser significativa para um personagem e irrelevante para outro.
- Não existe uma lista universal de experiências positivas que produza o mesmo efeito em todos os personagens.
- Os fatores individuais, critérios de relevância, efeitos, condições e mecanismos específicos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.

- 29/11/2026 — Decisão do jogador: aprovada a **influência individual de experiências positivas na diminuição de ressentimentos**. Quais experiências ajudam depende inteiramente de cada personagem: uma atitude pode ser significativa para um e irrelevante para outro. Não haverá uma lista universal com o mesmo efeito para todos. Fatores individuais, critérios de relevância, efeitos, condições e mecanismos permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.


**Impacto individualizado de experiências negativas durante a reconstrução de relações — diretriz aprovada:**
- O impacto de uma experiência negativa entre personagens que estão reconstruindo uma relação depende de cada personagem.
- Personalidade, experiências anteriores e importância atribuída ao acontecimento podem influenciar a reação e suas consequências.
- O mesmo acontecimento não precisa produzir o mesmo impacto em personagens diferentes; não há uma resposta universal ou necessariamente proporcional apenas à gravidade objetiva do evento.
- Fatores específicos, critérios de interpretação, efeitos, intensidade e mecanismos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.

- 29/11/2026 — Decisão do jogador: aprovado o **impacto individualizado de experiências negativas durante a reconstrução de relações**. O impacto depende de cada personagem, podendo considerar personalidade, experiências anteriores e importância atribuída ao acontecimento. O mesmo evento não precisa produzir o mesmo impacto em personagens diferentes, nem seguir uma resposta universal ou necessariamente proporcional apenas à gravidade objetiva. Fatores específicos, critérios de interpretação, efeitos, intensidade e mecanismos permanecem pendentes; nenhuma mecânica foi implementada nesta decisão.

## Princípio geral das relações — diretriz aprovada

- As respostas e decisões relacionadas a relacionamentos dependem de cada personagem; não existe uma resposta universal para todos.
- Perdão, ressentimento, confiança, mágoas, reconciliação, retomada ou manutenção de vínculos e recuperação de relações devem respeitar a individualidade, a personalidade, a história, as experiências e o contexto de cada personagem.
- Esse princípio geral orienta todas as dimensões dos relacionamentos. Não é necessário transformar cada uma delas em uma pergunta separada cuja resposta seria novamente “depende do personagem”. Novas perguntas só devem ser feitas quando apresentarem uma decisão de design realmente distinta ainda não coberta por essa diretriz.
- A individualização não significa aleatoriedade: as respostas devem ser coerentes com o personagem e com as circunstâncias, sem resultados universais ou determinísticos.
- Esta é uma diretriz de design; não define fórmulas, pesos, gatilhos, ritmos ou mecanismos e não representa implementação de mecânicas.

- 30/11/2026 — Revisão da decisão do jogador: o modelo familiar foi simplificado para distinguir parentesco biológico e legal da percepção individual de família. A percepção pode coincidir ou não com os vínculos biológicos/legais e representa o reconhecimento afetivo/pessoal do personagem. A camada autônoma de reconhecimento social/cultural foi descartada. Tipos de vínculo, formação/alteração, múltiplos responsáveis, evolução da percepção e consequências permanecem pendentes; nenhuma mecânica foi implementada.

- 30/11/2026 — Decisão do jogador: cada personagem pode ter no máximo **dois responsáveis legais simultaneamente**. O limite se aplica à responsabilidade legal e não determina, por si só, a quantidade de vínculos biológicos ou de pessoas que o personagem considera família. Regras detalhadas de atribuição, alteração e consequências permanecem pendentes; nenhuma mecânica foi implementada.

- 30/11/2026 — Decisão do jogador: responsáveis legais não precisam ser necessariamente pais do personagem; tutores ou outras pessoas também podem assumir essa responsabilidade, respeitado o limite de dois responsáveis legais simultâneos. Regras de elegibilidade, atribuição, alteração e consequências permanecem pendentes; nenhuma mecânica foi implementada.
- 30/11/2026 — Decisão do jogador: responsáveis legais podem mudar ao longo da vida do personagem; podem ser substituídos ou removidos, e novas pessoas podem assumir essa responsabilidade. Circunstâncias e procedimentos para atribuição, substituição e remoção permanecem pendentes; o limite de dois responsáveis simultâneos continua válido. Nenhuma mecânica foi implementada.

- 30/11/2026 — Decisão do jogador: a necessidade de responsáveis legais depende da idade. Personagens menores de idade devem ter pelo menos um responsável legal; personagens adultos não precisam necessariamente ter responsáveis legais. Critérios de maioridade e regras específicas de aplicação permanecem pendentes; o limite de dois responsáveis simultâneos continua válido. Nenhuma mecânica foi implementada.

- 30/11/2026 — Decisão do jogador: a maioridade no ORIGINS depende das leis do país ou da sociedade em que o personagem vive. Assim, a idade em que deixa de precisar de responsável legal pode variar conforme esse contexto. A aplicação das leis locais e eventuais particularidades permanecem pendentes; nenhuma mecânica foi implementada.
- 30/11/2026 — Decisão do jogador: quando um menor precisar de responsável legal e não houver alguém exercendo essa função, a busca deve priorizar parentes. A escolha deve combinar proximidade familiar, disponibilidade e aptidão; se não houver parentes adequados, a responsabilidade deve ser encaminhada a uma instituição apropriada. Critérios detalhados permanecem pendentes; nenhuma mecânica foi implementada.
- 30/11/2026 — Decisão do jogador: as instituições responsáveis por menores são próprias de cada mundo; funcionamento, estrutura e qualidade dependem do país e da sociedade em que estão inseridas. Características institucionais específicas permanecem pendentes; nenhuma mecânica foi implementada.
- 30/11/2026 — Decisão do jogador: a experiência dos personagens nas instituições de acolhimento combina as condições institucionais com fatores individuais, como personalidade, relações e acontecimentos vividos. Nenhum desses fatores, isoladamente, determina uma experiência idêntica para todos. Detalhes de aplicação permanecem pendentes; nenhuma mecânica foi implementada.
- 30/11/2026 — Decisão do jogador: experiências em instituições de acolhimento podem influenciar de maneira individualizada a personalidade, a saúde mental, os relacionamentos, o comportamento e o desenvolvimento. A intensidade e a duração dependem do personagem e do que vivenciou; não há consequências padronizadas ou obrigatórias para todos. Detalhes de aplicação permanecem pendentes; nenhuma mecânica foi implementada.
- 29/11/2026 — Decisão do jogador: vínculos construídos durante o acolhimento podem continuar após a saída da instituição. A evolução de cada vínculo é individualizada e depende das pessoas envolvidas, de suas experiências e dos esforços para manter contato; a saída, por si só, não determina que o vínculo permaneça igual ou enfraqueça. Detalhes de aplicação permanecem pendentes; nenhuma mecânica foi implementada.
- 29/11/2026 — Decisão do jogador: personagens podem procurar autonomamente pessoas com quem conviveram durante o acolhimento, mesmo após muitos anos; o jogador também pode tomar a iniciativa, e reencontros casuais podem acontecer. Reencontros não são garantidos. Detalhes de aplicação permanecem pendentes; nenhuma mecânica foi implementada.

- 30/11/2026 — Diretriz aprovada: familiares separados podem manter contato por meios contextuais (visitas, cartas, ligações, mensagens, tecnologias/redes sociais, intermediários ou oportunidades espontâneas). Disponibilidade, iniciativa, frequência e continuidade variam; tentativas podem falhar, haver períodos sem contato ou retomadas. Sem contato obrigatório ou garantia de vínculo; sem implementação.

- 30/11/2026 — Diretriz aprovada: reações a tentativas inesperadas de contato familiar podem incluir responder, ignorar, recusar, adiar, cautela/desconfiança, aceitar com limites ou outras reações contextualizadas. Dependem da individualidade, história, vínculo, circunstâncias e vontade; podem mudar, sem resposta universal nem decisão necessariamente permanente. Sem implementação.

- 30/11/2026 — Diretriz aprovada: após recusa de contato familiar, quem iniciou pode respeitar e parar, tentar novamente depois, insistir, desistir definitivamente ou buscar outra abordagem disponível. A decisão é individual/contextual; insistência não é obrigatória nem garante sucesso e pode afetar o vínculo, inclusive negativamente. Critérios, frequência, limites e consequências específicas permanecem pendentes; nenhuma mecânica foi implementada.

- 30/11/2026 — Diretriz aprovada: um personagem que recusou contato familiar pode posteriormente mudar de ideia e procurar espontaneamente a outra pessoa, por motivos individuais/contextuais, sem depender de insistência ou nova tentativa do outro. Isso não é obrigatório nem garante retomada do vínculo, desaparecimento de ressentimentos ou aceitação. Motivações, condições, ritmo e consequências permanecem pendentes; nenhuma mecânica foi implementada.

- 30/11/2026 — Diretriz aprovada: se uma pessoa que havia recusado contato familiar inicialmente decide procurar espontaneamente a outra, quem recebe pode aceitar, recusar, ignorar, responder com cautela, demonstrar ressentimento, aceitar com limites ou reagir de outra forma contextualizada. A resposta depende da individualidade, história, vínculo, experiências, circunstâncias e vontade; a iniciativa não garante recepção positiva, reconciliação ou resolução de ressentimentos. Critérios e consequências específicas permanecem pendentes; nenhuma mecânica foi implementada.

- 30/11/2026 — Diretriz aprovada: amizades na infância e adolescência podem surgir naturalmente em contextos como escola, cursos, vizinhança, brincadeiras, atividades/hobbies/esportes compartilhados, aproximação por familiares, encontros espontâneos ou iniciativa individual. Convivência/interesses comuns não geram amizade automaticamente; formação e intensidade dependem das pessoas, suas interações e contexto. Sem processo obrigatório ou garantia; mecânicas não implementadas.

- 30/11/2026 — Diretriz aprovada: amizades evoluem livremente, sem níveis, estágios ou progressão obrigatória. Podem se fortalecer por convivência, experiências, confiança e apoio; permanecer estáveis; se aprofundar; enfraquecer por distância, conflitos, interesses ou circunstâncias; ou mudar de natureza, inclusive para romance quando houver interesse mútuo. A evolução é individualizada, contextual e pode ocorrer ao longo de diferentes fases da vida, sem mudanças garantidas. Critérios, ritmo, efeitos e mecanismos permanecem pendentes; nenhuma mecânica foi implementada.

## Ideia futura de otimização — geração e simulação sob demanda (proposta, não decidida)
- Considerar gerar detalhadamente NPCs e locais/populações extensos apenas quando o jogador os encontrar ou quando se tornarem relevantes para a simulação. Exemplo: ao entrar pela primeira vez na escola, gerar a escola, sua história/contexto e população pertinente (alunos, professores e demais funcionários), em vez de simular e manter todos individualmente desde o início do mundo.
- A geração deve usar o contexto/história já estabelecidos do mundo e criar personagens/locais coerentes com ele. Antes de serem materializados em detalhe, entidades e locais podem existir de forma abstrata/latente no mundo, sem simulação individual contínua.
- Após geração, definir como persistem, evoluem autonomamente, são resumidos/abstraídos quando distantes e reativados ao retornar, preservando continuidade e consequências relevantes.
- Objetivo: reduzir processamento, memória e volume de simulação em mundos/populações grandes, sem comprometer coerência, autonomia, histórico ou continuidade.
- Esta é uma ideia para discussão e arquitetura futura, não uma decisão aprovada nem uma implementação. Estratégia, limites, gatilhos de geração, abstração, persistência, simulação fora de foco e consistência ainda precisam ser avaliados.


- 30/11/2026 — Revisão técnica da Etapa 1: corrigida a criação manual para que todo personagem novo receba atributos atuais e potencial próprios, com geração reproduzível pela seed (ou ID quando não há seed). O modo manual continua controlando a entrada da personalidade; saves legados sem perfil de desenvolvimento permanecem compatíveis. Teste atualizado para cobrir a geração determinística e a relação entre potencial e perfil genético. Os mecanismos ambientais e a evolução gradual não foram implementados: continuam pendentes de decisão de produto, sem fórmulas ou efeitos inventados.

- 30/11/2026 — Auditoria pré-integração do PR #8 (Etapa 1): teste de persistência reforçado para perfil de desenvolvimento/genética e origem parental. Corrigida documentação para esclarecer que também o modo manual gera perfil completo (seed ou ID determinístico). Mecanismos ambientais/evolução gradual continuam pendentes de design; não inventados. Branch `feature/phase-2-daily-life` está 0 commits atrás de `main`. CI #261 passou no HEAD `4ebff80` (npm ci, lint, testes, build); Vercel Preview desse HEAD está READY. Netlify Preview do HEAD está em andamento; Preview anterior em `7df5ca8` estava READY. PR aberto, mergeable, Ready for review; sem reviews nem threads; não integrado.

- 30/11/2026 — Auditoria documental consolidada no PR #9: tempo global sincronizado por mundo; interrupções contextuais; escolhas manuais durante expediente e eventos de trabalho com consequências; mundo continua após a morte do personagem, mantendo Permadeath; simulação adaptativa de NPCs; economia dinâmica; direitos/acesso à justiça, proteção infantil e relações trabalhistas em nível intermediário. Integrações entre tempo, NPCs, memória, família/gerações, economia, carreira, saúde, relações, justiça e proteção social. Revisão remove duplicação de orientação sobre interrupções. Backlog: histórico consultável de ações/eventos, opção de nome aleatório, decisão de export/import de mundos Permadeath antes da Fase 8. Nenhum código/save alterado.
