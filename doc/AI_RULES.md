# AI_RULES — Inteligência artificial

## Princípio
IA é integrada, configurável e opcional. ORIGINS deve continuar jogável sem conexão ou serviço de IA.

## Separação de responsabilidades
- IA: interpretar linguagem natural, sugerir estrutura de eventos/mundos e produzir narrativa.
- Motor: validar possibilidades, custos, testes, regras, alterações de estado e consequências.
- UI: apresentar interpretação e pedir confirmação.
- Persistência: salvar somente estado aprovado pelo motor.

## Ação livre
1. Jogador escreve intenção.
2. IA retorna estrutura limitada: intenção, alvo, ação proposta, parâmetros, incertezas e riscos conhecidos.
3. Motor valida existência, contexto, pré-condições, custos e calcula a duração estimada.
4. UI mostra resumo claro e opções confirmar, editar ou cancelar.
5. Cancelar/editar não executa nem consome recursos.
6. Após confirmação, motor executa e calcula resultado e duração real.
7. IA pode narrar o resultado calculado; não pode inventar consequências mecânicas.
8. Registrar ação e resultado na cronologia.

Falta de habilidade não torna automaticamente impossível uma ação possível. Aplicar testes e riscos. Ações fisicamente/l logicamente impossíveis devem ser recusadas com explicação contextual e alternativas.

## Eventos e mundos gerados
- IA deve produzir dados estruturados segundo schema versionado.
- Motor valida pré-condições, referências, efeitos permitidos e consistência.
- Conteúdo inválido é rejeitado ou enviado para correção; nunca aplicado parcialmente sem regra definida.
- Banco de eventos escritos é fallback quando IA estiver desligada.
- Geração de mundo deve verificar coerência entre geografia, história, cultura, leis, população e economia.

## Configuração e custos
- Ativar/desativar recursos individualmente.
- Mostrar quando uma função exige internet/serviço externo.
- Limitar tamanho de contexto, saída e frequência.
- Enviar apenas dados necessários à tarefa.
- Preferir resumos compactos de memória/histórico em vez de enviar o estado inteiro.
- Cachear resultados reutilizáveis quando seguro.
- Não chamar IA para ações triviais ou repetitivas.
- Nunca colocar segredo/API key no cliente.

## Fallback sem IA
- Ações predefinidas e menus contextuais.
- Eventos do banco local.
- Regras determinísticas do motor.
- Narrativas-modelo.
- Criação manual de mundo.
