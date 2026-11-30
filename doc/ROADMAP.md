# ROADMAP — Fases de desenvolvimento

## Estratégia
Entregar uma versão jogável cedo e expandir por incrementos. Arquitetura preparada para crescimento, mas cada fase implementa somente o necessário. O ChatGPT deve concluir critérios e testes antes de avançar.

## Fase 0 — Preparação técnica
**Entregas:** repositório, React/TypeScript/Vite, lint, testes, estrutura mínima, PWA base, padrões de código e README.
**Aceite:** app inicia, build funciona, testes básicos passam e roda em viewport móvel.

## Fase 1 — Fundação jogável
**Escopo (seis etapas sequenciais; regras de tempo em `GAME_DESIGN.md` 3.1 e `ARCHITECTURE.md` 4.1):**
1. Tipos base e motor temporal único: calendário em minutos inteiros, `advanceTime` (duração fixa e até data/hora), passos de simulação, contrato de registro de sistemas.
2. Interrupções e resumo: severidades (crítica/importante/rotineira), sensibilidade configurável, parada do avanço, resumo do período e estrutura de avanço até condição/evento (condições genéricas; gatilhos de sistemas futuros ficam pendentes).
3. Personagem, envelhecimento e personalidade inicial: nascimento, idade derivada do calendário, fases da vida, criação manual/aleatória/parcial (com seed). O envelhecimento é o primeiro sistema a publicar sinais de interrupção.
4. Ações com duração e resultado imediato: contrato de ação (estimativa, confirmação, duração real, resultado, narrativa-modelo) e variação por fatores plugáveis, com ações de teste simples e neutras; interrupção por evento crítico (tempo consumido mantido, progresso parcial preservado, retomada só quando a atividade permitir).
5. Persistência e configurações por mundo: IndexedDB, autosave periódico a cada 5 minutos e após eventos importantes, salvamento manual usando o mesmo save, múltiplos mundos isolados, versão e validação; presets de dificuldade e sensibilidade de interrupções; Permadeath como regra global e permanente do jogo, sem flag/configuração por mundo, um único save sobrescrito e nenhum caminho para carregar estado anterior; efeitos da morte ficam para depois.
6. Interface mínima: criar mundo (sem opção de Permadeath, pois é regra global), escolher fase de vida inicial, painel com data/hora/idade, avanço manual por durações, ação de teste com estimativa e resultado, resumo de sinais, lista de mundos e integração do autosave à sessão ativa. Controle de velocidade fica reservado ao modo observador da Fase 2.

**Aceite:** criar, jogar, fechar/reabrir e continuar um mundo; mesmo intervalo gera o mesmo calendário e idade por relógio, avanço manual ou ação; interrupção crítica para o avanço em qualquer velocidade; rotineiras só aparecem no resumo; ação aplica a duração real imediatamente, sem espera; mundos não compartilham estado; testes de salvamento passam; todos os mundos seguem Permadeath global, não existe configuração individual, cada mundo tem um único save e nenhum caminho do código carrega estado anterior (coberto por testes).
**Não incluir:** IA, necessidades, NPCs autônomos, economia, atributos/habilidades reais, decisões autônomas do personagem, história global profunda, centenas de profissões. O controle de velocidade existe, mas o alternador do modo observador só aparece quando houver comportamento autônomo (Fase 2), para não haver botão sem função.

## Fase 2 — Vida cotidiana
**Escopo:** necessidades configuráveis; humor/satisfação; atividades reais com duração e variação contextual (sobre o contrato da Fase 1); rotina e automação; modo observador com decisões autônomas do personagem e controle de velocidade (1x/2x/5x/10x) disponível somente nesse modo; atributos e aptidões; interesses/paixões; habilidades e conhecimento; aprendizagem por prática/estudo, esquecimento gradual por desuso, manutenção e reaprendizado; prioridades e agendas adaptáveis; testes apenas para ações relevantes; família e relações básicas; eventos contextuais iniciais.
- Recreação: variedade e saturação temporária para atividades repetidas, evitando punição ou bloqueio permanente.
- Relações: vínculos desenvolvidos por histórico e interações, com confiança, intimidade, amizade, romance, rivalidade e ressentimento em evolução contextual.
- A implementação foi subdividida em oito etapas sequenciais no documento `PHASE_2_PLAN.md`: (1) atributos, potencial, aptidões e interesses; (2) necessidades, humor e satisfação; (3) habilidades e conhecimentos; (4) aprendizado e manutenção; (5) atividades cotidianas; (6) rotinas, prioridades e modo observador; (7) relações básicas e família; (8) eventos contextuais e integração.
**Aceite:** ações alteram necessidades/tempo; aprendizagem e decadência são coerentes e testáveis; reaprender é mais eficiente que começar do zero; automação respeita configurações; relações e humor reagem a eventos; resultados de teste são reproduzíveis em testes.

## Fase 3 — Educação, carreira e economia pessoal
**Escopo:** escola, desenvolvimento infantil, estudo/cursos simples, algumas profissões distintas; trabalho manual/automático em três modos; salário, despesas, contas, aluguel e patrimônio básico. Interesses, aptidão, conhecimento e prática influenciam escolhas e oportunidades, sem bloquear caminhos.
**Aceite:** educação influencia oportunidades; empregos têm requisitos e desempenho; renda/despesas afetam saldo e decisões; automação não oculta eventos importantes; desenvolvimento infantil responde a experiências e oportunidades.

## Fase 4 — NPCs e mundo vivo
**Escopo:** NPCs com personalidade, aptidões, interesses, necessidades, objetivos, rotinas adaptáveis, relações e memória seletiva; autonomia e interações sociais; população escalável; eventos e história local; Central de Notícias; Arquivo Biográfico.
**Aceite:** NPCs evoluem sem interação direta; relações refletem histórico; interesses e hábitos influenciam decisões; notícias correspondem a eventos simulados; biografia usa dados reais do jogo; desempenho aceitável em população de teste.
**Nota:** começar com ecossistema local coerente; ampliar escalas históricas em incrementos.

## Fase 5 — Sistemas avançados
Implementar por módulos, não em bloco único:
- saúde física e mental;
- imóveis e moradia;
- transporte e viagens;
- criminalidade e justiça;
- fama e mídia;
- negócios avançados e estruturas empresariais;
- política, organizações e história mundial profunda;
- imigração e mundos customizados.
**Aceite de cada módulo:** requisitos próprios, integração com sistemas existentes, testes, UI funcional e impacto verificável no mundo. Não iniciar vários módulos grandes em paralelo.

## Fase 6 — IA opcional
**Escopo:** adaptador de IA, configuração por recurso, ação livre com interpretação/preview/confirmação, narrativa, eventos gerados validados e criação assistida de mundos.
**Aceite:** jogo continua funcional com IA desligada/indisponível; IA não altera estado diretamente; confirmação obrigatória; saída validada; limites e custos configuráveis.
**Dependência:** motor e contratos de ação/evento estáveis.

## Fase 7 — Interface completa e polimento
**Escopo:** painel central, abas/menus, notificações inteligentes, central de notícias detalhada, biografia, acessibilidade, animações discretas e responsividade.
**Aceite:** navegação clara em iPhone; notificações priorizadas; notícias secundárias consultáveis; estados reais refletidos na UI.

## Fase 8 — Qualidade e lançamento
**Escopo:** otimização, testes de regressão, migrações, export/import, instalação PWA, recuperação de falhas, documentação e build de produção.
**Aceite:** checklist de lançamento concluído; nenhum bug crítico conhecido; dados de teste preservados; instalação e uso testados no iPhone.

## Regras de avanço
- Não avançar se critérios da fase atual falharem.
- O proprietário pode repriorizar, mas O ChatGPT deve registrar impacto em dependências.
- Sistemas avançados podem ser adiados sem comprometer a base.
- Cada fase deve terminar com demonstração jogável e resumo curto.


## Melhorias futuras solicitadas pelo jogador
Itens registrados como backlog; não fazem parte do escopo concluído da Etapa 6 e devem ser planejados antes da implementação:

- **Histórico de ações e eventos:** disponibilizar uma linha do tempo consultável com as ações realizadas pelo personagem e os eventos relevantes ocorridos no mundo. Definir posteriormente filtros, níveis de detalhe e política de retenção, sem perder o histórico necessário à biografia e à integridade do mundo.
- **Aleatorizar nome do personagem:** oferecer, durante a criação do personagem, uma opção para gerar um nome aleatório. A opção deve complementar a entrada manual, não substituí-la.
- **Exportar/importar mundos Permadeath:** decidir antes da Fase 8 se exportação/importação será bloqueada, se exportação sem importação será permitida ou qual regra preserva a integridade do Permadeath (exportar e importar pode criar restauração/rollback).
