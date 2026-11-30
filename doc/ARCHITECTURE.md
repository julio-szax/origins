# ARCHITECTURE — Arquitetura técnica

## 1. Stack inicial
- React + TypeScript + Vite.
- Lucide para ícones.
- IndexedDB para persistência local.
- PWA instalável pelo Safari em iPhone.
- Hospedagem estática (Vercel ou GitHub Pages).
- Sem servidor obrigatório para o MVP.
- Simulação local e offline após carregamento inicial.
- IA remota é opcional e futura; chamadas com credenciais exigem backend/proxy seguro.

## 2. Princípios
- Separar UI, motor, dados, persistência e integrações externas.
- Motor independente de React e de IA.
- Sistemas pequenos, com contratos explícitos.
- Estado serializável e versionado.
- Testabilidade desde a primeira fase.
- Desempenho mobile como requisito.
- Não simular profundidade com telas decorativas.

## 3. Estrutura sugerida
```text
src/
  app/                 # bootstrap, rotas e composição
  components/          # componentes visuais reutilizáveis
  screens/             # telas/páginas
  systems/
    character/
    time/
    needs/
    health/
    progression/
    relationships/
    npc/
    economy/
    career/
    education/
    world/
    events/
    simulation/
  engine/              # ciclo de simulação, comandos e eventos
  data/                # dados iniciais e conteúdo versionado
  storage/             # IndexedDB, migrações, export/import
  ai/                  # adaptadores e validação de IA
  types/               # contratos compartilhados
  utils/
  tests/
```
A estrutura pode evoluir se houver justificativa. Não criar pastas vazias para sistemas distantes do roadmap.

## 4. Motor de simulação
- Um ciclo central controla tempo e processa sistemas na ordem definida (ver 4.1).
- Sistemas recebem estado mínimo necessário e retornam alterações/eventos.
- Ações do jogador são comandos validados; não mutar estado aleatoriamente na UI.
- Aleatoriedade deve usar fonte controlável/seed quando útil para testes e reprodutibilidade.
- O motor é autoridade final para regras, testes, custos e consequências.
- Simulação por níveis de relevância pode reduzir processamento, sem remover a existência dos NPCs. O nível de detalhe é adaptativo conforme proximidade, relevância, participação em eventos e capacidade disponível do dispositivo. A otimização não altera a linha temporal compartilhada: todos os personagens e sistemas avançam pelo mesmo intervalo. Memórias relevantes, identidade, relações e continuidade histórica devem ser preservadas mesmo em simulação resumida.
- O mundo pausa ao fechar o app por padrão; não avançar tempo offline no MVP.

## 4.1 Motor temporal único
- Todo avanço de tempo passa por uma única função do motor (`advanceTime`); nenhum sistema, tela ou ação altera o calendário por conta própria.
- Pedidos de avanço: duração fixa, até data/hora, até condição, até evento/compromisso. O relógio em tempo real só chama `advanceTime` a cada tick, convertendo tempo real em tempo de jogo (1x = 60 min de jogo por minuto real; multiplicadores 2, 5 e 10). A proporção fica em constante de configuração.
- Tempo de jogo guardado como inteiro (minutos desde a origem do mundo); data, hora e idade são derivadas pelo calendário. Ao criar um mundo, a origem (minuto 0) captura automaticamente a data e a hora locais do aparelho. Os campos locais são preservados como coordenada gregoriana sem fuso: cada dia do mundo tem 24 horas fixas e não muda se o fuso/DST do aparelho mudar depois da criação.
- O avanço é processado em passos curtos; a cada passo os sistemas registrados recebem o intervalo e retornam alterações e sinais. Sistemas futuros se registram por contrato, sem mudar o motor. A passagem do tempo é global dentro de cada mundo: não há relógios independentes por personagem, NPC ou região. Toda ação ou avanço temporal processa o mesmo intervalo para o mundo inteiro; os sistemas podem variar o nível de detalhe computacional, não a continuidade temporal.
- Sinais de interrupção têm severidade crítica, importante ou rotineira. Eventos críticos, situações urgentes ou que exijam decisão imediata interrompem a atividade; acontecimentos relevantes sem resposta imediata são apresentados ao final ou no resumo; rotineiros entram apenas no resumo. Sensibilidade de notificações não transforma automaticamente todo evento importante em interrupção. O avanço retorna o tempo efetivamente avançado, o motivo da parada e o resumo.
- Ações: o motor calcula a estimativa (função pura) e, ao confirmar, calcula duração real, resultado e narrativa de forma determinística (seed), depois chama `advanceTime` pela duração real. Sem espera em tempo real. Os fatores de variação são plugáveis; cada sistema entra com os seus quando existir. Se um sinal crítico interromper a ação, o motor mantém o tempo já consumido, preserva o progresso parcial e a ação declara se é retomável (campo do contrato de ação).
- Em tempo real, o relógio pausa quando o app vai para segundo plano ou fecha (coerente com a regra de pausa do mundo); não há avanço offline.

## 5. Estado e dados
- Definir tipos para World, Character, NPC, Relationship, Event, Calendar, Economy e Settings conforme cada fase.
- Identificadores estáveis para entidades.
- Separar dados de conteúdo (profissões, itens, eventos) de estado de partida.
- Validar dados carregados/importados.
- Não guardar dados derivados se puderem ser recalculados com segurança.
- Versionar esquema e criar migrações testadas.

## 6. Salvamento
- IndexedDB como armazenamento principal.
- Autosave periódico e após eventos importantes.
- Salvamento manual.
- Múltiplos mundos independentes.
- Exportar/importar arquivo de mundo com versão e validação.
- Evitar snapshots redundantes excessivos.
- Permadeath é uma regra global e permanente do ORIGINS, não uma configuração de mundo. Não existe flag por mundo nem opção para o jogador ativar/desativar. Todos os mundos seguem a mesma política: exatamente um save atual por mundo, sobrescrito por autosave ou salvamento manual; sem slots, snapshots, pontos de restauração, rollback ou carregamento de estado anterior. Sem backup técnico: gravação atômica (uma única transação do IndexedDB) e validação ao carregar; se detectar corrupção, o mundo fica ilegível e nunca é restaurado de estado anterior.
- Testar interrupção durante gravação e recuperação de corrupção.

## 7. PWA e iPhone
- Layout portrait/mobile-first.
- Alvos de toque adequados e tipografia legível.
- Manifest, service worker e cache de recursos estáticos.
- Tratar limitações de armazenamento do navegador.
- Informar claramente estado de salvamento e falhas.
- Não depender de APIs exclusivas de desktop.
- Testar instalação e execução em Safari/iOS.

## 8. Testes
- Unitários para regras de cada sistema.
- Testes de integração para fluxos entre sistemas.
- Testes de persistência, migração, exportação e importação.
- Testes determinísticos para rolagens/eventos quando possível.
- Testes de desempenho com população escalável.
- Testes de interface em viewport de iPhone.
- Não considerar teste manual isolado como substituto permanente de testes automatizados.

## 9. Segurança e integridade
- Nunca expor chaves de API no frontend.
- Validar qualquer saída de IA como dado não confiável.
- IA não executa código nem altera estado diretamente.
- Limitar tamanho/frequência de entradas e chamadas.
- Não enviar dados pessoais/sensíveis a serviços externos sem decisão explícita e aviso adequado.


### Autosave (Etapa 5)

- Autosave periódico a cada 5 minutos de tempo real enquanto a sessão do mundo estiver ativa.
- Também salvar após acontecimentos importantes; salvamento manual e autosave usam a mesma operação de sobrescrita do único registro do mundo.
- Não criar snapshots, slots extras ou cópias históricas. Ao encerrar/pausar a sessão, o controlador periódico deve ser parado; o mundo não avança enquanto o app está fechado.
- A interface mínima inicia o controlador somente enquanto um mundo está aberto e o interrompe ao retornar à lista; o estado atual do mundo é obtido por referência para evitar autosave de uma versão desatualizada.


### Integridade da persistência (Etapa 5)

- `createWorld` cria o registro inicial usando inserção que falha se o ID já existir. Aberturas de banco bloqueadas falham de forma explícita; se a requisição abrir tardiamente após o bloqueio, a conexão tardia é fechada para evitar vazamento.
- `saveWorld` só sobrescreve um mundo já criado e previamente validado; recusa sobrescrever registros corrompidos ou de versão incompatível. Autosave e salvamento manual não criam mundos implicitamente.
- Testes automatizados exercitam criação, sobrescrita, isolamento entre mundos, abortos, carregamento e preservação de registros corrompidos com um test double determinístico que modela commit/rollback transacional. O runner Node 24 não expõe `indexedDB`, portanto não foi adicionada uma falsa camada nativa. A página diagnóstica temporária usa banco separado e foi validada manualmente no Safari/iPhone: o registro permaneceu após fechar completamente e reabrir o app. Isso confirma a persistência do IndexedDB no navegador/instalação, mas não substitui testes integrados de `worldStore` em navegador.
- O controlador de autosave já suporta o intervalo de cinco minutos e salvamentos acionados por eventos, mas a tela atual ainda não mantém um mundo ativo. Na etapa 6, conectar o controlador ao ciclo de vida da sessão do mundo ativo; não iniciar timers globais na tela inicial.


### Sessão jogável mínima (Etapa 6)

- O personagem principal é persistido dentro do registro único do seu mundo (World.playerCharacter); não há banco/slot separado que possa divergir do mundo.
- A criação captura uma única origem de calendário local e calcula a data de nascimento retroativamente a partir da idade inicial fixa da fase escolhida.
- A tela ativa deriva data/hora e idade do calendário; avanços manuais e ações passam pelo motor temporal e salvam o resultado no mesmo registro.
- O controlador de autosave periódico fica ativo apenas enquanto um mundo está aberto. A velocidade em tempo real não aparece na interface mínima: os controles 1x/2x/5x/10x ficam reservados ao modo observador da Fase 2.
