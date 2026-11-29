# CHARACTER — Fundação do sistema de personagens

## Escopo da Fase 1, etapa 3

Esta etapa implementa contratos e lógica de domínio, sem interface, aparência completa, atributos, habilidades, necessidades, relações ou comportamento autônomo.

## Identidade e criação

Um personagem possui ID estável, nome, instante de nascimento em minutos relativos ao calendário do mundo, modo de criação e personalidade inicial. O nascimento pode anteceder o minuto zero do mundo (valor negativo), permitindo iniciar a partida com o personagem já em uma fase posterior. A idade não é armazenada: é derivada do calendário e do nascimento para evitar inconsistências.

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

## Modelo de desenvolvimento (design aprovado; ainda não implementado)

A progressão de personagem deve manter separadas dimensões que não são intercambiáveis:

- **Atributos:** capacidades gerais (ex.: força, inteligência, coordenação, carisma) que influenciam diversas ações.
- **Aptidão:** predisposição/facilidade natural para aprender ou executar uma área. Influencia a curva de aprendizagem, mas não determina o resultado nem bloqueia escolhas.
- **Interesse/paixão:** motivação e prazer associados a uma atividade ou campo. Influencia iniciativa para praticar, persistência e satisfação durante/após atividades; pode evoluir ao longo da vida.
- **Habilidade prática:** proficiência executando uma tarefa, construída com prática, experiência, treinamento e feedback.
- **Conhecimento:** compreensão teórica e declarativa, obtida por estudo, ensino, leitura e experiência.

### Aprendizagem e manutenção
- Prática e estudo geram progresso, com retornos graduais; qualidade, método, professor, aptidão, interesse, estado físico/mental, ambiente e experiência anterior afetam ritmo.
- Habilidades práticas podem sofrer atrofia gradual por desuso. O ritmo depende da habilidade, nível, frequência de uso, contexto e fatores individuais. Não deve haver perda abrupta ou zerar habilidades automaticamente.
- Conhecimento teórico tende a decair mais lentamente que habilidades motoras/práticas; revisões, uso e ensino podem reforçá-lo.
- Recuperar uma habilidade já aprendida tende a ser mais rápido do que aprendê-la pela primeira vez, usando experiência anterior como fator de reaprendizado.
- Algumas competências são mais estáveis, e o jogador não deve precisar manter todas constantemente para evitar perdas punitivas. Regras e intensidade de decadência devem ser ajustáveis por mundo.
- Aptidão, interesse e paixão não equivalem à habilidade: um personagem pode ser talentoso sem prática, habilidoso sem gostar da área ou interessado apesar de aprendizagem lenta.

### Interesses, hábitos e recreação
- Interesses podem ser áreas amplas ou atividades específicas, não apenas habilidades profissionais.
- Personagens podem descobrir, desenvolver, abandonar ou retomar interesses por experiências, oportunidades, idade, relações e contexto.
- Repetir uma atividade recreativa em excesso em um período pode reduzir temporariamente o benefício de diversão/satisfação (saturação); variedade ajuda, sem bloquear a atividade.
- Preferências, traços e memória influenciam quais atividades o personagem escolhe espontaneamente.

## Idade e fases (limites-base, revisáveis)

Anos completos, meses completos e dias são calculados com aniversários de calendário. Nascimento em 29 de fevereiro é considerado aniversariante em 28 de fevereiro nos anos não bissextos.

| Idade | Fase |
|---|---|
| 0–1 | Recém-nascido (newborn) |
| 2–5 | Primeira infância (early-childhood) |
| 6–11 | Infância (child) |
| 12–17 | Adolescência (adolescent) |
| 18–29 | Adulto jovem (young-adult) |
| 30–44 | Adulto (adult) |
| 45–64 | Meia-idade (middle-age) |
| 65+ | Idoso (senior) |

## Sistema de envelhecimento

O sistema é plugável ao motor temporal. Ele não altera a idade nem muta o personagem; deriva o estado a partir do intervalo simulado. Cada aniversário publica sinal rotineiro. Transições entre fases publicam também sinal importante, respeitando a sensibilidade de interrupção configurada no mundo. Os sinais recebem o minuto do aniversário, mesmo quando um passo de simulação abrange um intervalo maior.

Desenvolvimento infantil: infância e adolescência são períodos relevantes para aprender, formar interesses, hábitos e competências. Educação, ambiente, cuidadores, saúde, experiências e oportunidades influenciam o desenvolvimento, sem determinar rigidamente o futuro do personagem. Este comportamento será implementado em fases futuras.

## Arquivos

- `src/types/character.ts` — tipos e contratos.
- `src/systems/character/character.ts` — criação, validação, personalidade, idade e fase.
- `src/systems/character/agingSystem.ts` — sistema de envelhecimento e sinais.
- `src/tests/character.test.ts` — testes do domínio.
