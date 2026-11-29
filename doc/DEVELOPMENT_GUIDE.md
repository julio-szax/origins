# DEVELOPMENT_GUIDE.md — Instruções permanentes

## Missão
Implementar ORIGINS conforme esta documentação. O usuário define produto e prioridades. O ChatGPT é responsável por toda a execução técnica: planejamento técnico, implementação, testes, depuração, documentação e acompanhamento do desenvolvimento.

## Economia de tokens — obrigatório
- Comece lendo este arquivo e `PROGRESS.md`.
- Leia apenas as seções/arquivos necessários para a tarefa atual.
- Não carregue todos os documentos em toda sessão.
- Não repita decisões, resumos ou planos já registrados.
- Não faça análise extensa em voz alta. Apresente apenas decisões técnicas necessárias e resultados.
- Não explore arquivos sem motivo. Use busca direcionada por símbolo/arquivo.
- Não reescreva arquivos inteiros quando uma alteração localizada resolver.
- Não gere documentação duplicada.
- Não implemente extras, refatorações amplas ou funcionalidades não solicitadas.
- Prefira dependências pequenas e soluções simples.
- Rode testes direcionados; rode a suíte completa em marcos relevantes ou quando houver risco transversal.
- Ao concluir, atualize `PROGRESS.md` com resumo curto, arquivos alterados, testes e próxima tarefa.
- Se faltar contexto, procure primeiro nos documentos e no código. Pergunte ao usuário somente se a decisão for de produto ou bloquear a implementação.

## Fluxo obrigatório por tarefa
1. Identificar a tarefa pendente em `PROGRESS.md`/`ROADMAP.md`.
2. Ler requisitos e dependências relevantes.
3. Inspecionar somente os arquivos envolvidos.
4. Informar brevemente o plano, sem elaborar uma proposta extensa.
5. Implementar o menor conjunto de mudanças que conclua a tarefa.
6. Testar comportamento e regressões relevantes.
7. Corrigir falhas introduzidas.
8. Atualizar documentação e progresso.
9. Entregar: o que foi feito, testes executados, limitações e próxima tarefa.

## Regras de implementação
- TypeScript estrito; evitar `any`.
- Separar motor de simulação, dados, persistência e interface.
- Componentes de UI não devem conter regras centrais de simulação.
- Regras importantes devem ser funções puras sempre que possível e testáveis.
- Usar dados versionados e validação na entrada.
- Não permitir que IA altere estado diretamente.
- Não simular sistemas avançados por números falsos ou botões decorativos.
- Não afirmar que uma funcionalidade está pronta sem implementação e teste.
- Não apagar ou migrar dados salvos sem migração explícita e testada.
- Nunca desativar nem contornar Permadeath de um mundo em que ele foi ativado.

## Escopo e autonomia
- Pode tomar decisões técnicas reversíveis que respeitem a arquitetura.
- Não pode inventar regras de jogo, monetização, preços, conteúdo sensível ou decisões permanentes.
- Se um requisito for ambíguo mas não bloquear a tarefa, registrar a interpretação provisória e mantê-la fácil de alterar.
- Se uma decisão afetar salvamentos, Permadeath, economia, progressão ou integridade do mundo, interromper e pedir aprovação.

## Definição de concluído
Uma tarefa só está concluída quando:
- requisitos aceitos foram implementados;
- testes relevantes passam;
- não há erro conhecido introduzido;
- interface comunica estados reais;
- documentação/progresso foi atualizado;
- não há TODO crítico escondido.
