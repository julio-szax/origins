# CHARACTER — Fundação do sistema de personagens

## Escopo da Fase 1, etapa 3

Esta etapa implementa contratos e lógica de domínio, sem interface, aparência completa, atributos, habilidades, necessidades, relações ou comportamento autônomo.

## Identidade e criação

Um personagem possui ID estável, nome, instante de nascimento em minutos do mundo, modo de criação e personalidade inicial. A idade não é armazenada: é derivada do calendário e do nascimento para evitar inconsistências.

Modos disponíveis no contrato:
- **Manual:** exige todos os traços de personalidade fornecidos.
- **Aleatório:** gera todos os traços a partir de uma seed reproduzível.
- **Parcial:** valores informados são preservados; os demais são gerados pela seed.

Seeds iguais produzem o mesmo conjunto de traços. A seed não substitui os dados do personagem depois de criado.

## Personalidade inicial (modelo-base, expansível)

A primeira implementação usa cinco dimensões contínuas inspiradas no Big Five, todas de 0 a 100:
- Abertura (openness)
- Conscienciosidade (conscientiousness)
- Extroversão (extraversion)
- Amabilidade (agreeableness)
- Estabilidade emocional (emotionalStability; valor alto significa maior estabilidade, não maior neuroticismo)

Esses valores são apenas o perfil inicial. Não aplicam efeitos de gameplay nesta etapa e poderão ser refinados antes da integração com decisões, humor, habilidades e relações.

## Idade e fases (limites-base, revisáveis)

Anos completos, meses completos e dias são calculados com aniversários de calendário. Nascimento em 29 de fevereiro é considerado aniversariante em 28 de fevereiro nos anos não bissextos.

| Idade | Fase |
|---|---|
| 0 | Bebê (infant) |
| 1–3 | Criança pequena (toddler) |
| 4–12 | Criança (child) |
| 13–17 | Adolescente (adolescent) |
| 18–29 | Jovem adulto (young-adult) |
| 30–59 | Adulto (adult) |
| 60–74 | Idoso (senior) |
| 75+ | Idoso avançado (elder) |

## Sistema de envelhecimento

O sistema é plugável ao motor temporal. Ele não altera a idade nem muta o personagem; deriva o estado a partir do intervalo simulado. Cada aniversário publica sinal rotineiro. Transições entre fases publicam também sinal importante, respeitando a sensibilidade de interrupção configurada no mundo. Os sinais recebem o minuto do aniversário, mesmo quando um passo de simulação abrange um intervalo maior.

## Arquivos

- `src/types/character.ts` — tipos e contratos.
- `src/systems/character/character.ts` — criação, validação, personalidade, idade e fase.
- `src/systems/character/agingSystem.ts` — sistema de envelhecimento e sinais.
- `src/tests/character.test.ts` — testes do domínio.
