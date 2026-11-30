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


## Desenvolvimento do personagem — Fase 2, etapa 1

O contrato `Character.development` reúne o estado de desenvolvimento atual e é opcional apenas para compatibilidade com personagens salvos antes da Fase 2. Todo personagem criado na Fase 2 — nos modos manual, aleatório ou parcial — recebe um perfil completo de desenvolvimento e genética, com geração reproduzível pela seed fornecida ou pelo ID quando o modo manual não fornece seed.

### Atributos e potencial

- Dez capacidades gerais, cada uma na escala interna de 1 a 100.
- Potencial é armazenado separadamente da capacidade atual; não é derivado dela e não precisa ser maior que o valor atual.
- O valor interno de potencial não deve ser exibido diretamente. `getPotentialTier` fornece os níveis de apresentação baixo (1–33), moderado (34–66) e alto (67–100); os limites são parâmetros técnicos revisáveis.
- Aptidões gerais são calculadas sob demanda pela média dos atributos em Intelecto, Psique, Físico e Motricidade. Não são persistidas, evitando duplicação de estado.

### Geração inicial individual

A criação gera um perfil genético reproduzível para cada personagem. Para **cada atributo individual**, o sistema escolhe aleatoriamente um dos pais e herda o valor genético correspondente. A escolha é independente entre atributos: um filho pode herdar a força da mãe, a memória do pai e assim por diante. Em seguida, aplica variação natural independente de até **±15 pontos** por atributo (variação alta aprovada). Quando um ou ambos os pais não são informados, perfis parentais ocultos são gerados por seeds derivadas da seed do filho.

O perfil genético é persistido em `Character.genetics`, separado das capacidades atuais. Além dos valores herdados, são armazenadas a origem de cada perfil parental (personagem existente ou perfil gerado) e a identificação do pai/mãe escolhido para cada atributo. Pais antigos sem perfil genético armazenado recebem um perfil reconstruído deterministicamente a partir do ID estável, sem alterar o save do pai. A criação de personagens aleatórios/parciais usa o perfil herdado como base do potencial; valores explícitos em `CharacterCreationInput.development` continuam podendo substituir campos específicos.

**Influência ambiental alta aprovada:** o ambiente poderá modificar significativamente a expressão das predisposições genéticas e o desenvolvimento do personagem ao longo da vida; genética não é destino. Além de afetar o desenvolvimento das capacidades atuais, condições durante a gestação e a infância podem modificar significativamente o potencial de desenvolvimento de longo prazo. Essa alteração do potencial não deve ser tratada como determinismo: indivíduos em condições semelhantes ainda podem se desenvolver de formas diferentes. A influência ambiental posterior à infância afeta principalmente o desenvolvimento das capacidades atuais; mudanças no potencial fora dos períodos iniciais exigem circunstâncias excepcionais. Os fatores ambientais aprovados estão listados abaixo; mecanismos e intensidades numéricas ainda precisam ser definidos antes da implementação.

Os oito fatores ambientais aprovados para orientar a modelagem são:
1. Nutrição.
2. Saúde e condições físicas.
3. Estresse e experiências traumáticas.
4. Estimulação cognitiva.
5. Afeto e vínculos emocionais.
6. Segurança e estabilidade.
7. Educação e oportunidades de aprendizado.
8. Condições socioeconômicas.

**Modelo híbrido aprovado para representar o ambiente:** cada um dos oito fatores mantém seu próprio estado/intensidade, e o sistema também deriva uma avaliação ambiental geral a partir deles. A avaliação geral é complementar e não substitui os fatores individuais. A fórmula, os pesos e a forma de apresentação dessa avaliação ainda não foram definidos.

**Consequências combinadas e não uniformes:** os efeitos do ambiente dependem de quais fatores estão mais altos ou mais baixos e de como se combinam; não devem ser reduzidos a uma única escala de "bom" ou "ruim". Perfis diferentes podem produzir consequências distintas mesmo quando a avaliação geral for semelhante. Uma mesma experiência pode contribuir para características com vantagens e dificuldades em contextos diferentes.

Exemplo de direção de design aprovada: pouca atenção e afeto dos pais durante a infância podem contribuir para tendências como maior timidez e independência. A independência pode ser útil em algumas situações, enquanto a timidez pode dificultar outras. Isso é uma possibilidade de desenvolvimento, não uma consequência automática ou garantida. Personalidade, genética, outras relações e experiências também influenciam o resultado.

A lista define dimensões relevantes, não fórmulas ou pesos. Interações específicas, períodos de sensibilidade, mecanismos causais e intensidades numéricas continuam pendentes de decisão; não presumir efeitos iguais ou lineares nem introduzir números fictícios.

**Áreas de consequência ambiental aprovadas:**
1. Personalidade e comportamento (por exemplo: timidez, independência, confiança e sociabilidade).
2. Capacidades e aptidões (por exemplo: memória, autocontrole e coordenação).
3. Saúde física e mental.
4. Interesses, preferências e motivações.
5. Relacionamentos e capacidade de criar vínculos.
6. Potencial de desenvolvimento a longo prazo.

Essas áreas podem ser influenciadas de maneiras diferentes pelas combinações dos fatores ambientais. As consequências podem ser positivas, negativas ou mistas e não devem ser determinísticas. A lista define escopo de influência, não mecanismos ou valores numéricos; esses detalhes continuam pendentes.

**Desenvolvimento gradual das características — diretriz aprovada:**
- Experiências recorrentes podem fortalecer gradualmente tendências de personalidade, comportamento, capacidades, interesses e formas de relacionamento.
- Experiências muito marcantes podem acelerar mudanças, sem tornar o resultado automático ou idêntico para todos.
- Novas experiências e mudanças de contexto podem enfraquecer, modificar ou redirecionar tendências desenvolvidas anteriormente.
- O desenvolvimento continua também na vida adulta; não fica restrito à infância.
- Genética influencia predisposições, mas não determina o resultado.
- Esta diretriz não altera a regra já aprovada para potencial: gestação e infância são períodos de maior influência ambiental sobre o potencial de longo prazo; depois da infância, mudanças no potencial exigem circunstâncias excepcionais.

A diretriz define o comportamento esperado, não taxas, fórmulas, limiares ou mecanismos numéricos. Esses detalhes continuam pendentes e não devem ser inventados na implementação.

**Reações individualizadas às experiências — diretriz aprovada:**
- A mesma experiência pode afetar personagens diferentes de maneiras e intensidades bastante distintas.
- A resposta individual pode considerar genética, personalidade, idade, histórico de vida e vínculos/relacionamentos.
- Esses elementos contextualizam a reação, sem formar uma fórmula rígida: personagens com perfis parecidos ainda podem reagir de formas diferentes.
- Esta diretriz vale junto ao desenvolvimento gradual: experiências recorrentes, marcantes e posteriores podem fortalecer, acelerar, enfraquecer ou redirecionar tendências de formas próprias para cada personagem.

Os fatores que modulam cada resposta, suas interações, pesos e mecanismos ainda não foram definidos. Não presumir que todos os fatores participem de toda reação nem inventar probabilidades ou intensidades numéricas. A capacidade atual continua separada do perfil genético; a escolha parental por atributo e a variação de até ±15 são reproduzíveis pela seed.

### Interesses

Interesses são uma lista sem limite artificial, cada um com identificador estável, nome, intensidade de 0 a 100 e categoria opcional extensível. A lista inicial fica vazia: nenhum interesse é inventado sem experiências, oportunidades ou conteúdo de jogo que o justifique. A evolução dinâmica e as fontes que criam interesses serão conectadas nas etapas de atividades e simulação.

### Desempenho contextual

Modificadores de desempenho são registros separados dos atributos permanentes. Cada modificador identifica atributo, efeito aditivo, motivo, início e, opcionalmente, expiração. `getEffectiveAttribute` calcula o desempenho no instante consultado e limita o resultado à escala 1–100 sem mutar a capacidade armazenada. Condições duradouras que alterem a capacidade real devem fazê-lo por uma mudança explícita de atributo, não por um modificador temporário.

### Compatibilidade

Personagens antigos podem não possuir `development`; eles continuam válidos e carregáveis. Não houve alteração da versão do save nem migração destrutiva. A criação atual de novos personagens aleatórios já grava o novo perfil dentro de `World.playerCharacter`.

**Participação contextual dos fatores nas reações — diretriz aprovada:**
- Cada experiência considera os fatores individuais conforme sua relevância para aquela situação; não existe uma lista fixa de fatores que obrigatoriamente influencie todas as reações.
- A combinação de fatores relevantes pode variar de uma experiência para outra. Por exemplo, uma rejeição pode envolver principalmente personalidade, histórico emocional e vínculos afetivos; uma lesão pode envolver mais genética, saúde, idade e experiências físicas anteriores; uma conquista acadêmica pode envolver capacidades cognitivas, educação, estímulos e experiências de aprendizagem.
- Fatores sem relevância para uma reação específica não precisam influenciá-la. Isso não significa que sejam ignorados em outras experiências.
- Esta diretriz complementa a individualização já aprovada: personagens diferentes podem reagir de formas e intensidades distintas à mesma experiência, sem fórmula rígida ou determinismo.
- A seleção dos fatores relevantes, suas interações, pesos, mecanismos e intensidades numéricas ainda não foram definidos. Não introduzir regras ou valores fictícios na implementação.


**Interpretação subjetiva das experiências — diretriz aprovada:**
- A reação de um personagem considera não apenas o acontecimento objetivo, mas também como ele próprio o interpreta.
- Personagens diferentes podem atribuir significados distintos à mesma situação; por exemplo, uma crítica pode ser entendida como oportunidade de melhorar, humilhação ou demonstração de cuidado.
- A interpretação individual pode alterar significativamente as consequências psicológicas, comportamentais e sociais da experiência.
- A interpretação é influenciada pelo contexto individual do personagem, em conjunto com os fatores relevantes para aquela experiência. Ela não altera o fato objetivo ocorrido.
- A interpretação subjetiva complementa as reações individualizadas e a participação contextual dos fatores; não estabelece uma fórmula rígida nem um resultado determinístico.
- Os mecanismos de interpretação, fatores específicos, interações, pesos e intensidades ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Reinterpretação de experiências passadas — diretriz aprovada:**
- A interpretação atribuída a uma experiência não é necessariamente permanente; pode mudar naturalmente ao longo da vida.
- Novas informações, conversas, reflexões e experiências podem levar o personagem a reinterpretar acontecimentos anteriores.
- A mudança de interpretação pode alterar sentimentos e consequências atuais associados à experiência passada.
- Reinterpretar não apaga nem modifica o acontecimento objetivo e não obriga o personagem a perdoar, reconciliar-se ou adotar uma resposta emocional específica.
- A possibilidade e o processo de mudança devem respeitar a individualidade e o contexto do personagem, sem resultado automático ou determinístico.
- Mecanismos, condições, ritmo, fatores específicos e intensidades ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Memória emocional dinâmica — diretriz aprovada:**
- A intensidade emocional associada a uma lembrança pode diminuir, aumentar ou mudar de natureza ao longo do tempo.
- A mudança pode ocorrer com a passagem do tempo e em resposta a novas experiências, inclusive experiências relacionadas ao acontecimento lembrado.
- A lembrança factual do acontecimento deve ser distinguida da intensidade e da natureza da carga emocional associada a ela: o personagem pode recordar claramente um fato sem sentir a mesma emoção ou intensidade original.
- Mudanças emocionais não apagam nem alteram o acontecimento objetivo e não determinam automaticamente perdão, esquecimento ou reconciliação.
- A evolução da memória emocional deve respeitar a individualidade e o contexto do personagem, sem resultado rígido ou determinístico.
- Mecanismos, ritmo, fatores específicos, interações e intensidades ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Esquecimento natural e gradual — diretriz aprovada:**
- Personagens podem esquecer naturalmente partes de uma lembrança, incluindo detalhes, e em determinadas situações podem esquecer acontecimentos inteiros.
- A importância emocional da lembrança e a repetição/recorrência associada a ela influenciam o processo de esquecimento.
- O esquecimento é gradual e deve respeitar a individualidade e o contexto do personagem; não deve ser tratado como resultado rígido ou determinístico.
- Esquecimento factual e mudança da carga emocional são dimensões distintas: uma lembrança pode perder intensidade emocional sem ser esquecida, e o esquecimento pode afetar detalhes ou o acontecimento lembrado.
- Mecanismos, ritmo, critérios de importância emocional, efeitos da repetição, fatores adicionais e intensidades ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Recuperação natural de lembranças esquecidas — diretriz aprovada:**
- Lembranças esquecidas podem voltar naturalmente, inclusive de forma parcial.
- Lugares, pessoas, conversas, objetos e experiências semelhantes podem funcionar como estímulos para a recuperação de lembranças.
- Esses estímulos podem trazer de volta partes de uma lembrança ou o acontecimento esquecido; não foi definido que a recuperação seja garantida ou completa.
- A recuperação deve respeitar a individualidade e o contexto do personagem, sem resultado rígido ou determinístico.
- Mecanismos, condições, frequência, precisão, ritmo e fatores que determinam se a lembrança retorna inteira ou parcialmente ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Memória humana imperfeita — diretriz aprovada:**
- Lembranças recuperadas podem retornar incompletas, com lacunas, detalhes confusos ou pequenas distorções.
- A recuperação de uma lembrança não garante fidelidade absoluta ao acontecimento original.
- Essas imperfeições dizem respeito à lembrança e à recordação do personagem; não alteram o acontecimento objetivo que ocorreu.
- A forma como uma lembrança retorna deve respeitar a individualidade e o contexto do personagem, sem resultado rígido ou determinístico.
- Mecanismos, condições, frequência, limites das distorções, fatores específicos e intensidades ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Influência social sobre as lembranças — diretriz aprovada:**
- Relatos, mentiras, testemunhos e opiniões de outras pessoas podem influenciar gradualmente a lembrança que um personagem tem de um acontecimento.
- Essa influência pode introduzir distorções na lembrança, além de afetar a forma como o personagem recorda o acontecimento.
- A influência de terceiros atua sobre a memória do personagem; não altera o acontecimento objetivo que ocorreu.
- O efeito deve respeitar a individualidade e o contexto do personagem, sem resultado rígido ou determinístico.
- Mecanismos, condições, ritmo, frequência, fatores que aumentam ou reduzem a influência e limites das distorções ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Consciência variável sobre a própria memória — diretriz aprovada:**
- Personagens podem desconfiar das próprias lembranças, perceber contradições ou acreditar completamente em recordações falsas.
- O grau de consciência sobre possíveis falhas e distorções varia conforme a personalidade, o contexto e as experiências do personagem.
- A consciência não garante que o personagem identifique corretamente uma lembrança falsa ou consiga recuperar a versão objetiva do acontecimento.
- Essa percepção deve respeitar a individualidade e o contexto, sem resultado rígido ou determinístico.
- Mecanismos, fatores específicos, condições, limites e intensidades ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Memórias individuais — diretriz aprovada:**
- Cada personagem mantém sua própria versão e lembrança de um acontecimento.
- Conversas, relatos e interações podem influenciar essas lembranças individuais.
- A influência de uma conversa não torna automaticamente iguais as lembranças dos personagens envolvidos.
- As diferenças entre lembranças devem continuar respeitando a individualidade e o contexto de cada personagem.
- Mecanismos, condições, ritmo, fatores e limites dessa influência ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Influência contextual da confiança sobre relatos — diretriz aprovada:**
- Confiança, vínculos, personalidade e experiências podem influenciar a receptividade de um personagem aos relatos de outras pessoas.
- Mesmo uma pessoa em quem o personagem confia pode estar errada ou mentir; confiança não torna um relato automaticamente verdadeiro.
- A influência deve respeitar a individualidade e o contexto, sem resultado rígido ou determinístico.
- Mecanismos, condições, ritmo, fatores específicos, interações e limites ainda não foram definidos. Não inventar regras numéricas nem implementar efeitos antes dessas decisões.


**Investigação e busca pela verdade — diretriz aprovada:**
- O jogador e os NPCs podem investigar acontecimentos, procurar evidências, questionar pessoas e tentar descobrir o que realmente ocorreu.
- A investigação permite confrontar lembranças individuais, relatos, testemunhos e outras evidências; versões diferentes ou distorcidas não alteram o acontecimento objetivo.
- NPCs também podem conduzir investigações por iniciativa própria, inclusive sobre acontecimentos ligados às próprias vidas e relacionamentos.
- Investigar não garante descobrir a verdade completa: evidências podem ser incompletas, relatos podem estar equivocados ou ser mentirosos e algumas questões podem permanecer sem solução.
- A investigação deve coexistir com memórias imperfeitas, influência social, confiança contextual e consciência variável das próprias lembranças.
- Procedimentos, tipos e confiabilidade de evidências, critérios de investigação autônoma, custos, ritmo, resultados e limites ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Manipulação de evidências — diretriz aprovada:**
- NPCs podem falsificar, esconder, destruir ou alterar evidências relacionadas a acontecimentos.
- Investigações podem seguir pistas falsas ou ser conduzidas a conclusões incorretas por evidências manipuladas.
- A manipulação afeta as evidências disponíveis e a compreensão dos investigadores; não altera o acontecimento objetivo que ocorreu.
- A possibilidade de manipulação deve coexistir com investigações conduzidas pelo jogador e por NPCs, inclusive investigações autônomas.
- Métodos, frequência, detecção, rastros, confiabilidade, consequências e limites ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Rastros variáveis de manipulação — diretriz aprovada:**
- Manipulações de evidências podem deixar vestígios, mas isso não acontece necessariamente em todos os casos.
- A possibilidade e a natureza dos vestígios dependem das circunstâncias, das habilidades envolvidas e dos recursos disponíveis.
- Algumas manipulações podem ser extremamente bem executadas, tornando seus vestígios difíceis de perceber ou investigar.
- A existência de vestígios não garante que investigadores consigam encontrá-los ou interpretá-los corretamente.
- Tipos de vestígios, relação com habilidades e recursos, dificuldade de detecção, métodos de análise e limites ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Autonomia completa das investigações de NPCs — diretriz aprovada:**
- NPCs podem iniciar, desenvolver, interromper e retomar investigações por conta própria.
- A condução dessas investigações deve considerar os objetivos, conhecimentos, recursos e circunstâncias de cada NPC.
- A autonomia investigativa não garante que o NPC descubra a verdade; investigações podem ficar incompletas, ser interrompidas ou chegar a conclusões incorretas conforme as informações e evidências disponíveis.
- Critérios para iniciar, priorizar, desenvolver, interromper e retomar investigações, além de custos, ritmo, métodos e limites, ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Liberdade completa de cooperação em investigações — diretriz aprovada:**
- NPCs podem conduzir investigações individualmente ou cooperar espontaneamente com outros personagens.
- Podem formar grupos para investigar, abandonar parcerias e voltar a conduzir investigações sozinhos.
- A cooperação não é obrigatória: cada NPC mantém autonomia para decidir como conduzir suas investigações conforme seus objetivos, conhecimentos, recursos e circunstâncias.
- Critérios para propor, aceitar ou encerrar cooperação, compartilhar informações, organizar grupos, resolver divergências e distribuir esforços ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Liberdade completa no compartilhamento de informações investigativas — diretriz aprovada:**
- NPCs podem compartilhar todas as informações que possuem, compartilhar apenas parte delas, mentir, omitir informações ou esconder descobertas.
- Essas escolhas devem respeitar as motivações e circunstâncias de cada personagem.
- Cooperar em uma investigação não obriga um NPC a revelar tudo o que sabe, nem garante que as informações compartilhadas sejam verdadeiras ou completas.
- Critérios e fatores que influenciam essas escolhas, formas de detectar mentiras ou omissões, consequências e limites ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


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


**Reconciliação livre após rompimento de parceria investigativa — diretriz aprovada:**
- O rompimento de uma parceria investigativa sempre provoca alguma mudança na relação pessoal entre os personagens envolvidos, mas essa mudança não precisa ser negativa nem definitiva.
- Os personagens podem se reconciliar posteriormente por iniciativa própria, conforme suas personalidades, vínculos, interesses, experiências e circunstâncias.
- A reconciliação não é obrigatória nem garantida; também é possível que a relação permaneça alterada ou que os personagens nunca se reconciliem.
- A possibilidade de reconciliação não apaga o rompimento nem suas consequências anteriores.
- Critérios, ritmo, condições, formas e consequências específicas da reconciliação ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Relação sem perdão obrigatório — diretriz aprovada:**
- Personagens podem retomar ou manter uma relação após um conflito ou rompimento sem necessariamente terem perdoado completamente um ao outro.
- O perdão não é requisito automático para reconciliação ou retomada do relacionamento; a disposição para perdoar, superar ressentimentos ou manter mágoas depende da personalidade de cada personagem.
- Retomar a relação não apaga automaticamente ressentimentos, desconfiança ou outras consequências do conflito.
- Critérios, intensidade, duração e mecanismos relacionados ao perdão e à convivência sem perdão completo ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Influência dinâmica de ressentimentos e desconfiança nas relações retomadas — diretriz aprovada:**
- Ressentimentos e desconfiança que permaneçam após conflitos ou reconciliações podem se manifestar dinamicamente no comportamento dos personagens.
- Essas manifestações podem aparecer em discussões, decisões, conversas e atitudes, conforme o contexto.
- Retomar uma relação ou conviver novamente não elimina automaticamente sentimentos não resolvidos; sua expressão não é obrigatória em toda interação nem segue um resultado fixo.
- Critérios, intensidade, frequência, duração, gatilhos e mecanismos específicos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Diminuição natural de ressentimentos e desconfiança com o tempo — diretriz aprovada:**
- Ressentimentos e desconfiança podem diminuir naturalmente com a passagem do tempo, mesmo sem pedido de desculpas ou reconciliação formal.
- Essa diminuição não é obrigatória, não precisa ocorrer no mesmo ritmo para todos os personagens e não significa necessariamente perdão, esquecimento ou restauração completa da confiança.
- Condições, ritmo, intensidade, fatores envolvidos e mecanismos específicos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Influência do tempo e do contexto na diminuição de ressentimentos e desconfiança — diretriz aprovada:**
- Ressentimentos e desconfiança podem diminuir naturalmente com a passagem do tempo, mesmo sem pedido de desculpas ou reconciliação formal.
- O tempo não atua isoladamente: novas experiências e interações podem acelerar, desacelerar ou reverter a diminuição desses sentimentos, conforme o contexto.
- A diminuição não é obrigatória nem ocorre necessariamente no mesmo ritmo para todos os personagens; também não implica, por si só, perdão, esquecimento ou restauração completa da confiança.
- Quais experiências/interações influenciam o processo, seus efeitos, condições, ritmo, intensidade e mecanismos específicos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Influência individual de experiências positivas na diminuição de ressentimentos — diretriz aprovada:**
- Quais experiências positivas contribuem para diminuir ressentimentos e desconfiança depende inteiramente de cada personagem.
- Cada personagem pode ter razões próprias para superar ou reduzir esses sentimentos; uma atitude ou experiência pode ser significativa para um personagem e irrelevante para outro.
- Não existe uma lista universal de experiências positivas que produza o mesmo efeito em todos os personagens.
- Os fatores individuais, critérios de relevância, efeitos, condições e mecanismos específicos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.


**Impacto individualizado de experiências negativas durante a reconstrução de relações — diretriz aprovada:**
- O impacto de uma experiência negativa entre personagens que estão reconstruindo uma relação depende de cada personagem.
- Personalidade, experiências anteriores e importância atribuída ao acontecimento podem influenciar a reação e suas consequências.
- O mesmo acontecimento não precisa produzir o mesmo impacto em personagens diferentes; não há uma resposta universal ou necessariamente proporcional apenas à gravidade objetiva do evento.
- Fatores específicos, critérios de interpretação, efeitos, intensidade e mecanismos ainda não foram definidos. Não inventar mecânicas ou valores antes dessas decisões.

## Princípio geral das relações — diretriz aprovada

- As respostas e decisões relacionadas a relacionamentos dependem de cada personagem; não existe uma resposta universal para todos.
- Perdão, ressentimento, confiança, mágoas, reconciliação, retomada ou manutenção de vínculos e recuperação de relações devem respeitar a individualidade, a personalidade, a história, as experiências e o contexto de cada personagem.
- Esse princípio geral orienta todas as dimensões dos relacionamentos. Não é necessário transformar cada uma delas em uma pergunta separada cuja resposta seria novamente “depende do personagem”. Novas perguntas só devem ser feitas quando apresentarem uma decisão de design realmente distinta ainda não coberta por essa diretriz.
- A individualização não significa aleatoriedade: as respostas devem ser coerentes com o personagem e com as circunstâncias, sem resultados universais ou determinísticos.
- Esta é uma diretriz de design; não define fórmulas, pesos, gatilhos, ritmos ou mecanismos e não representa implementação de mecânicas.

**Diversidade dos modelos de acolhimento — diretriz aprovada:**
- Cada mundo pode apresentar diferentes modelos de acolhimento de menores, compatíveis com seu contexto histórico, social, cultural e legal, incluindo acolhimento familiar, abrigos, instituições residenciais ou outras formas que façam sentido naquele contexto.
- Não existe catálogo obrigatório, modelo universal ou garantia de que todas as formas estejam presentes. Estrutura, disponibilidade, funcionamento e qualidade variam conforme o mundo, a região, a instituição e as circunstâncias.
- A forma de acolhimento e a experiência de cada personagem dependem das circunstâncias concretas e da individualidade dos envolvidos; não se presume um resultado padrão.
- Esta diretriz não define modelos específicos, critérios de encaminhamento ou mecânicas; nenhuma implementação foi feita.

**Transições de entrada, permanência e saída do acolhimento — diretriz aprovada:**
- A entrada, permanência, saída e transição entre formas de acolhimento dependem das circunstâncias concretas, das leis aplicáveis, dos recursos disponíveis, das decisões das pessoas envolvidas e dos acontecimentos.
- Possibilidades podem incluir retorno aos pais, acolhimento por parentes ou outra família, mudança para outra instituição, independência, permanência até a maioridade ou outras soluções adequadas ao contexto. Não são opções universais nem garantidas.
- Situações podem mudar ao longo da vida: novos acolhimentos, retornos ou mudanças de arranjo podem ocorrer quando fizerem sentido.
- Não há fluxo obrigatório nem resultado predeterminado; decisões e experiências são individualizadas. Procedimentos e mecânicas específicos permanecem pendentes; nenhuma implementação foi feita.

**Busca e reconexão com familiares separados — diretriz aprovada:**
- Personagens podem, por iniciativa própria, buscar familiares com quem perderam contato, mesmo após muitos anos; também podem nunca buscar.
- Motivações possíveis são contextuais e individuais (saudade, curiosidade, necessidade emocional, acontecimentos recentes ou outras razões), sem lista obrigatória ou motivação universal.
- A iniciativa pode partir de qualquer pessoa envolvida e não precisa ser recíproca. A pessoa procurada pode não querer contato, desconhecer a busca, não saber como localizar quem procura ou não se lembrar da outra pessoa.
- Buscas podem ser iniciadas, interrompidas ou retomadas conforme circunstâncias, vontades, relações e acontecimentos. Resultados e consequências não são garantidos nem predeterminados.
- Procedimentos e mecânicas específicas permanecem pendentes; nenhuma implementação foi feita.

**Contato entre familiares separados — diretriz aprovada:**
- Quando familiares estão separados, o contato pode ocorrer por diferentes meios disponíveis e adequados ao contexto, como visitas, cartas, ligações, mensagens, redes sociais/tecnologias equivalentes, intermediários ou oportunidades espontâneas.
- Disponibilidade, acesso, frequência, iniciativa, vontade e continuidade do contato dependem das circunstâncias e das pessoas envolvidas. Tentativas podem falhar, haver períodos sem contato ou ocorrer retomadas.
- Não existe frequência padrão, contato obrigatório ou garantia de manutenção do vínculo. Nenhuma mecânica foi implementada por esta decisão.

**Reações a tentativas inesperadas de contato familiar — diretriz aprovada:**
- Ao receber uma tentativa de contato de familiar, o personagem pode responder, ignorar, recusar, adiar, agir com cautela ou desconfiança, aceitar mantendo limites ou reagir de outra forma que faça sentido na situação.
- A reação depende da individualidade e do contexto, incluindo personalidade, experiências e memórias, vínculo anterior, circunstâncias atuais e vontade do personagem. Nenhuma reação é obrigatória ou universal.
- A resposta pode mudar com o tempo e com novas experiências; aceitar contato não implica retomar o vínculo como era antes, e recusar ou ignorar uma tentativa não determina necessariamente uma decisão permanente.
- Não há resultado predeterminado. Nenhuma mecânica foi implementada por esta decisão.

**Vínculos entre irmãos e familiares durante o acolhimento — diretriz aprovada:**
- Irmãos e outros familiares podem permanecer juntos, ser acolhidos separadamente, ter arranjos mistos, reencontrar-se posteriormente ou manter contato em diferentes condições, conforme cada situação.
- Decisões e possibilidades dependem das circunstâncias, necessidades e relações individuais, leis aplicáveis, recursos disponíveis, decisões das pessoas envolvidas e acontecimentos. Não há obrigação universal de manter irmãos juntos ou separá-los.
- Separação, convivência, contato, reencontro e mudanças de arranjo podem influenciar cada pessoa e vínculo de formas individualizadas; nenhum efeito emocional ou relacional é predeterminado.
- Esta diretriz não define procedimentos, critérios fixos ou mecânicas; nenhuma implementação foi feita.

## Estrutura familiar — vínculos biológicos/legais e percepção individual (diretriz aprovada)

- O ORIGINS deve distinguir os vínculos de parentesco biológico e legal da percepção individual de família de cada personagem.
- Os vínculos biológicos e legais representam dimensões próprias e não determinam automaticamente quem o personagem considera sua família.
- Cada personagem pode ter no máximo dois responsáveis legais simultaneamente. Esta limitação se aplica à responsabilidade legal; não define, por si só, quantidade de vínculos biológicos ou de pessoas que o personagem considera família.
- Personagens menores de idade devem ter pelo menos um responsável legal. Personagens adultos não precisam necessariamente ter responsáveis legais.
- A maioridade é determinada pelas leis do país ou da sociedade em que o personagem vive; portanto, a idade em que deixa de precisar de responsável legal pode variar conforme esse contexto.
- Responsáveis legais não precisam ser necessariamente pais do personagem: tutores ou outras pessoas também podem assumir essa responsabilidade, respeitado o limite de dois responsáveis legais simultâneos.
- Os responsáveis legais podem mudar ao longo da vida do personagem: podem ser substituídos ou removidos, e novas pessoas podem assumir essa responsabilidade.
- Quando um personagem menor de idade precisar de um responsável legal e não houver alguém exercendo essa função, a busca deve priorizar parentes. A escolha entre parentes deve combinar proximidade familiar, disponibilidade e aptidão para assumir a responsabilidade; se não houver parentes adequados, a responsabilidade deve ser encaminhada a uma instituição apropriada.
- As instituições responsáveis por menores são próprias de cada mundo: seu funcionamento, sua estrutura e sua qualidade dependem do país e da sociedade em que estão inseridas.
- A experiência de cada personagem nessas instituições resulta da combinação entre as condições institucionais (como estrutura, funcionamento e qualidade) e fatores individuais, incluindo personalidade, relações e acontecimentos vividos. Nenhum desses fatores, isoladamente, determina uma experiência idêntica para todos.
- As experiências vividas nessas instituições podem influenciar, de maneira individualizada, a personalidade, a saúde mental, os relacionamentos, o comportamento e o desenvolvimento do personagem. A intensidade e a duração dessas influências dependem do personagem e do que ele vivenciou; não há consequências padronizadas ou obrigatórias para todos.
- Os vínculos construídos durante o acolhimento podem continuar depois que o personagem deixa a instituição. A evolução de cada vínculo é individualizada e depende das pessoas envolvidas, de suas experiências e dos esforços para manter contato; a saída da instituição, por si só, não determina que o vínculo permaneça igual ou enfraqueça.
- Personagens podem procurar autonomamente pessoas com quem conviveram durante o acolhimento, mesmo após muitos anos; o jogador também pode tomar a iniciativa de procurá-las. Reencontros casuais também podem acontecer, sem que sejam garantidos.
**Localização de antigos conhecidos das instituições de acolhimento — diretriz aprovada:**
- Personagens podem tentar localizar pessoas com quem conviveram por todas as possibilidades disponíveis no mundo: contatos antigos, lembranças, conhecidos em comum, registros das instituições, redes sociais ou tecnologias equivalentes e outras oportunidades naturais.
- Os meios existentes, o acesso a eles e sua eficácia dependem do mundo, da época, das circunstâncias e das informações disponíveis. A existência de um meio de busca não garante que a pessoa seja localizada.
- Esta diretriz complementa a possibilidade de busca autônoma por NPCs, iniciativa do jogador e reencontros casuais. Não define procedimentos, probabilidades ou mecânicas; nenhuma implementação decorre desta decisão.

**Registros de pessoas atendidas pelas instituições de acolhimento — diretriz aprovada:**
- Não existe um padrão universal para a existência, conservação ou qualidade dos registros de pessoas que passaram pelas instituições de acolhimento.
- Esses aspectos dependem inteiramente de cada instituição e de sua história. Os registros podem ser completos, incompletos, restritos, perdidos, destruídos ou inexistentes, conforme o caso.
- A possibilidade de procurar informações em registros não garante que existam dados úteis, que o acesso seja possível ou que a pessoa seja localizada.
- A diretriz não define políticas, prazos de conservação, regras de acesso ou procedimentos específicos; nenhuma mecânica foi implementada por esta decisão.

**Acesso aos registros das instituições de acolhimento — diretriz aprovada:**
- Não haverá uma regra universal de acesso aos registros. A possibilidade de consulta depende das leis aplicáveis, das regras e práticas de cada instituição e das circunstâncias concretas.
- Portanto, a existência de registros não significa que qualquer personagem possa consultá-los; acesso, restrições e condições variam conforme o contexto.
- Esta diretriz não define requisitos legais, categorias de pessoas autorizadas, procedimentos ou exceções específicas. Esses detalhes permanecem pendentes; nenhuma mecânica foi implementada por esta decisão.
- O acesso aos registros depende das leis aplicáveis, das regras e práticas da instituição e das circunstâncias concretas; não há regra universal. A existência de registros não garante que qualquer personagem possa consultá-los. A aplicação também considera a individualidade dos envolvidos e o contexto, sem pressupor resultados fixos. Requisitos, pessoas autorizadas, procedimentos e exceções específicas permanecem pendentes.


- A percepção individual pode coincidir ou não com os vínculos biológicos e legais: um personagem pode considerar alguém como família sem parentesco biológico ou legal, ou não considerar como família alguém com quem possua um desses vínculos.
- A percepção individual representa o reconhecimento afetivo/pessoal do personagem; não constitui uma camada social ou cultural separada.
- Não haverá, como camada própria deste modelo, reconhecimento social/cultural de família nem regras variáveis de sociedade para definir quem conta como família.
- Tipos específicos de vínculo, aplicação das leis locais sobre maioridade, circunstâncias e procedimentos para atribuir, substituir ou remover responsáveis legais, evolução da percepção e consequências permanecem pendentes. Não inventar regras ou estruturas detalhadas antes das decisões necessárias.
- Nenhuma mecânica foi implementada por esta decisão.



**Insistência após recusa de contato familiar — diretriz aprovada:**
- Após uma recusa de contato, quem iniciou a tentativa pode respeitar a decisão e parar, tentar novamente depois, insistir, desistir definitivamente ou buscar outra abordagem disponível.
- A escolha depende da individualidade, motivação, vínculo, interpretação da recusa e circunstâncias; insistir não é obrigatório nem tem resultado universal.
- Insistência pode afetar o vínculo e a relação, inclusive de forma negativa, conforme o contexto e a percepção de cada envolvido. Não presume sucesso, reconciliação ou mudança de vontade da pessoa que recusou.
- Critérios, frequência, limites, consequências e mecanismos específicos permanecem pendentes; nenhuma mecânica foi implementada.


**Mudança de vontade após recusa inicial de contato familiar — diretriz aprovada:**
- Um personagem que recusou contato inicialmente pode, mais tarde, mudar de ideia e procurar espontaneamente a outra pessoa, caso isso faça sentido para sua individualidade e circunstâncias.
- A mudança pode surgir por tempo, novas experiências, acontecimentos, reflexão ou outros motivos individuais; não exige que a pessoa que iniciou o contato insista ou faça nova tentativa.
- Essa iniciativa posterior não é obrigatória nem garantida, e não implica que o vínculo será retomado como antes, que ressentimentos desaparecerão ou que a outra pessoa aceitará o contato.
- Motivações, critérios, condições, ritmo e consequências específicas permanecem pendentes; nenhuma mecânica foi implementada.


**Reação ao contato espontâneo após recusa inicial — diretriz aprovada:**
- Quando alguém que havia recusado contato inicialmente decide procurar espontaneamente a outra pessoa, quem recebe essa nova tentativa pode aceitar, recusar, ignorar, responder com cautela, demonstrar ressentimento, aceitar com limites ou reagir de outra forma que faça sentido.
- A reação depende da individualidade, história, vínculo, experiências, circunstâncias atuais e vontade de quem recebe o contato; não há resposta universal ou obrigatória.
- A iniciativa espontânea de retomar contato não garante uma recepção positiva, reconciliação, retomada do vínculo ou resolução de ressentimentos.
- Critérios, condições, consequências e mecanismos específicos permanecem pendentes; nenhuma mecânica foi implementada.


**Formação natural de amizades na infância e adolescência — diretriz aprovada:**
- Amizades podem surgir naturalmente de diferentes contextos de convivência e interação, como escola, cursos, vizinhança, brincadeiras, atividades compartilhadas, hobbies, esportes, familiares que aproximam crianças, encontros espontâneos ou iniciativas de aproximação.
- A convivência ou a presença de interesses em comum não cria automaticamente uma amizade. A aproximação, o desenvolvimento e a intensidade do vínculo dependem das personalidades, experiências, interações, circunstâncias e individualidade dos envolvidos.
- Não existe processo obrigatório ou resultado garantido para formar amizades; possibilidades e oportunidades variam conforme o contexto.
- Critérios, ritmo, condições, efeitos e mecânicas específicas permanecem pendentes; nenhuma mecânica foi implementada.

**Evolução livre das amizades — diretriz aprovada:**
- Amizades podem se fortalecer por experiências compartilhadas, convivência, confiança, apoio e outros fatores significativos para as pessoas envolvidas.
- Podem permanecer estáveis por longos períodos, se aprofundar e se tornar vínculos muito próximos, ou enfraquecer com distância, conflitos, mudanças de interesses ou circunstâncias.
- Amizades também podem mudar de natureza, inclusive se transformar em relações românticas quando houver interesse mútuo, ou assumir outras formas de vínculo.
- A evolução pode ocorrer em diferentes momentos e fases da vida, de forma livre, individualizada e contextualizada.
- Não há níveis, estágios ou progressão obrigatória de amizade. Nenhuma mudança é garantida; critérios, ritmo, efeitos e mecanismos específicos permanecem pendentes. Nenhuma mecânica foi implementada.
