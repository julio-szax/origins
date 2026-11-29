# ORIGINS — Documentação do projeto

**Versão:** 1.2 — 29/11/2026  
**Objetivo:** servir como referência de produto e execução para desenvolver ORIGINS com o ChatGPT, preservando decisões já aprovadas e reduzindo consumo de tokens.

## Como usar esta documentação
1. Leia `DEVELOPMENT_GUIDE.md` no início de cada sessão.
2. Leia `PROGRESS.md` para identificar a próxima tarefa.
3. Consulte somente os módulos relevantes à tarefa atual.
4. Execute uma tarefa pequena por vez, teste e registre o resultado.
5. Não releia todos os documentos nem reexplique decisões já registradas.

## Ordem de autoridade
1. Decisões explícitas do proprietário registradas em `GAME_DESIGN.md` e nos módulos.
2. Regras técnicas de `ARCHITECTURE.md`.
3. Sequência e escopo de `ROADMAP.md`.
4. Instruções operacionais de `DEVELOPMENT_GUIDE.md`.

Se houver conflito entre documentos, não escolha silenciosamente: registre o conflito e peça uma decisão. Não invente decisões de produto.

## Arquivos
- `DEVELOPMENT_GUIDE.md`: instruções permanentes de desenvolvimento.
- `GAME_DESIGN.md`: visão, pilares e decisões globais.
- `SYSTEMS.md`: resumo funcional dos sistemas.
- `ARCHITECTURE.md`: arquitetura e padrões técnicos.
- `ROADMAP.md`: fases, entregáveis e critérios de conclusão.
- `AI_RULES.md`: integração segura e econômica de IA.
- `CHARACTER.md`: personagem, desenvolvimento, aptidões, interesses e aprendizagem.
- `ACTIONS.md`: contratos do sistema de ações com duração.
- `PROGRESS.md`: estado do projeto e próxima tarefa.

## Princípios
- Construir uma base pequena, jogável, testável e expansível.
- Não implementar todos os sistemas avançados no primeiro lançamento.
- Não transformar profundidade de simulação em microgerenciamento obrigatório.
- O motor do jogo, e não a IA, determina regras e resultados.
- Priorizar desempenho em iPhone e funcionamento offline após instalação/carregamento inicial.
