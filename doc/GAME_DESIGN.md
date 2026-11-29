# GAME DESIGN — ORIGINS

## 1. Conceito
ORIGINS é um simulador de vida sandbox, predominantemente textual e mobile-first. O jogador acompanha uma vida desde o nascimento em um mundo persistente, com liberdade para seguir caminhos comuns ou extraordinários. Não existe carreira obrigatória, objetivo final obrigatório ou maneira correta de jogar.

**Ideia central:** o jogador vive uma vida; não apenas preenche barras ou desbloqueia sistemas.

## 2. Pilares
1. **Liberdade:** escolhas abertas, desafios opcionais e múltiplos estilos de vida.
2. **Consequências:** decisões podem produzir efeitos imediatos e de longo prazo.
3. **Mundo vivo:** NPCs possuem vidas, planos e relações independentes.
4. **Coerência:** sistemas compartilham dados e não funcionam como minijogos isolados.
5. **Profundidade configurável:** complexidade e realismo ajustáveis por mundo.
6. **Acessibilidade de gestão:** automação evita microgerenciamento obrigatório.
7. **Expansão gradual:** arquitetura preparada para sistemas futuros, sem fingir que tudo existe no MVP.

## 3. Modos e configurações por mundo
- Modo normal: jogador controla o personagem.
- Modo observador (único modo de autonomia): o personagem vive e age sozinho (rotinas, necessidades, compromissos e decisões autônomas); o jogador acompanha o mundo, NPCs e eventos controlando a velocidade e pode retomar o controle direto a qualquer momento. Não existem modos separados de observação e autonomia.
- Automação de rotina e automação profissional são configurações separadas do modo observador.
- Necessidades: simplificadas, completas ou desativadas. Desativar gestão não apaga necessidades da ficção.
- Dificuldade/realismo: presets Casual, Normal, Realista e Extremo, com ajustes individuais por sistema.
- Tempo híbrido: relógio em tempo real com pausa e velocidades 1x, 2x, 5x e 10x, mais avanço temporal e ações com duração, tudo no mesmo motor (ver 3.1).
- Mundo pausa por padrão quando o app é fechado.
- Configurações podem mudar durante a partida; mudanças aplicam-se de modo seguro e não interrompem ações em andamento de forma incoerente.

## 3.1 Tempo
**Motor temporal único:** relógio, velocidade, avanço manual, avanço condicional, duração de ações, simulação do período e interrupções usam o mesmo mecanismo, mantendo calendário e sistemas consistentes.

**Velocidade em tempo real** (usada principalmente no modo observador; não é o meio principal de avançar quando o jogador age manualmente): 1x = 1 h de jogo por 1 min real; 2x = 2 h; 5x = 5 h; 10x = 10 h por minuto real.

**Avanço temporal inteligente**, acessível quase a qualquer momento:
- Duração fixa (30 min, 2 h, 1 dia, 3 dias, 1 semana ou período personalizado).
- Até data/horário, até uma condição ou até um evento/compromisso.
- Sugestões contextuais (dormir até acordar, até o fim do expediente ou da aula, até amanhã, aguardar algo); o jogador sempre pode escolher outra opção.
- O período é simulado, não pulado: os sistemas implementados processam o intervalo (rotinas, necessidades, atividades, NPCs, relações, compromissos, eventos e economia entram conforme cada fase).
- Ao final, resumo relevante do período, sem acontecimentos triviais.

**Interrupções:** críticas interrompem imediatamente, em qualquer velocidade; importantes interrompem conforme a sensibilidade configurada pelo jogador; rotineiras não interrompem e entram no resumo.

**Ações com duração e resultado imediato:** ações que consomem tempo mostram a duração estimada antes da confirmação. Ao confirmar, o motor calcula na hora a duração real, o resultado e a narrativa, avança o calendário pela duração real e aplica os efeitos. O jogador não espera tempo real.
- A duração real pode diferir da estimada (mais rápida, mais lenta, imprevisto, retrabalho, interrupção, facilidade inesperada), por causas contextuais e não por aleatoriedade sem sentido: atributos, habilidades, experiência, dificuldade, condição física, cansaço, doença, ferramentas, condições externas, personalidade, distração, disciplina, perfeccionismo, procrastinação e imprevistos.
- O jogador vê estimativa, tempo real e uma explicação narrativa quando a variação for significativa; os cálculos internos não são exibidos.
- Ação interrompida por evento crítico: é interrompida; o tempo já consumido não é devolvido e o progresso parcial é preservado quando aplicável. O jogador pode retomá-la depois, se fizer sentido para a atividade; algumas ações terminam parcialmente, sem retomada.

## 4. Liberdade e desafios
Sandbox com desafios opcionais. Exemplos: construir uma empresa milionária, formar uma família grande ou alcançar marcos profissionais. Desafios não bloqueiam caminhos nem definem vitória obrigatória.

## 5. Personagem, aptidão, interesses e desenvolvimento
- Começa no nascimento e envelhece por fases.
- Criação manual, aleatória ou parcialmente personalizada.
- Editor de aparência completo planejado: rosto, cabelo, pele, corpo, altura, peso, detalhes, cicatrizes, tatuagens, acessórios.
- Personalidade, gostos, desgostos, objetivos, humor e satisfação.
- **Atributos, aptidão, interesses, habilidades e conhecimento são conceitos distintos:**
  - **Atributos:** capacidades gerais que influenciam diferentes atividades.
  - **Aptidão:** facilidade natural ou predisposição para aprender/desempenhar uma área; não determina sucesso nem limita escolhas.
  - **Interesse/paixão:** quanto a pessoa gosta de uma atividade/área e tende a procurar, praticar ou dedicar atenção a ela. Pode mudar com experiências e idade.
  - **Habilidade prática:** capacidade de executar uma tarefa adquirida por prática, experiência e treinamento.
  - **Conhecimento teórico:** compreensão de conceitos, fatos e procedimentos aprendidos por estudo ou experiência.
- Habilidades melhoram por prática, trabalho, estudo e experiências pertinentes. Aprender pode ser mais rápido ou lento conforme aptidão, interesse, qualidade do ensino, método, experiência, estado físico/mental e ambiente.
- **Desuso e perda gradual de habilidade:** habilidades práticas podem enferrujar quando não são utilizadas. A perda é gradual, contextual e configurável; níveis altos podem exigir manutenção mais frequente, mas não devem desaparecer abruptamente. Conhecimento teórico tende a ser esquecido mais lentamente do que destreza prática. A experiência anterior facilita reaprender: recuperar habilidade perdida deve, em geral, ser mais rápido do que aprender do zero. Nem toda habilidade decai na mesma velocidade e algumas podem permanecer estáveis por longos períodos.
- Interesses e paixões podem aumentar motivação, satisfação e tendência a praticar; não garantem competência. Aptidão pode favorecer aprendizagem, sem substituir esforço ou experiência.
- Humor é estado temporário; felicidade/satisfação representa avaliação mais ampla da vida.
- Personalidade pode mudar gradualmente com experiências.
- Genética influencia aparência e predisposições, mas não determina destino; hábitos e experiências também influenciam aparência e envelhecimento.

## 6. Testes de atributos e habilidades
Usar testes inspirados em RPG somente em ações incertas e relevantes, não em ações triviais. Modelo previsto: atributo + habilidade + rolagem (ex.: d20) + modificadores contra dificuldade. Resultados: falha crítica, falha, sucesso parcial, sucesso e sucesso excepcional. Falta de habilidade não bloqueia automaticamente tentativas possíveis; aumenta riscos e reduz chances. NPCs também usam o sistema.

## 7. Necessidades, humor e saúde
Necessidades básicas previstas: fome, energia, higiene, diversão, social e banheiro. Baixos níveis afetam desempenho, relações e saúde. Evitar tarefas repetitivas excessivas.
- Necessidades e estado emocional devem reagir ao contexto, às atividades, ambiente, rotina, relações, acontecimentos e traços da personalidade; não serem somente barras isoladas.
- Humor é variável de curto prazo e pode reagir a acontecimentos, condições e necessidades. Satisfação/felicidade representa uma avaliação mais abrangente e persistente da vida.
- Atividades recreativas podem perder rendimento de satisfação quando repetidas excessivamente em curto período (saturação/variedade), incentivando diversidade sem proibir repetição nem impor um catálogo obrigatório.
- Saúde física inclui doenças, lesões, tratamentos, acidentes, envelhecimento e expectativa de vida. Lesões e doenças podem limitar temporariamente ou de forma duradoura atividades e desempenho, com recuperação, tratamento e sequelas proporcionais.
- Saúde mental é sistema separado, com condições possíveis como depressão, ansiedade, estresse crônico, burnout e trauma; condições não determinam automaticamente uma vida infeliz e podem ser influenciadas por tratamento, apoio, escolhas e contexto.

## 8. NPCs, personalidade e sociedade
- Autonomia completa como objetivo de design: NPCs têm personalidade, atributos, aptidões, interesses, habilidades, necessidades, humor, objetivos, carreira, finanças, relações e memória.
- Comportamento profundo: planejam, aprendem, mudam de opinião, cometem erros, criam estratégias e surpreendem.
- Traços de personalidade devem influenciar preferências, decisões, hábitos, reações, socialização, disciplina, tolerância a riscos e forma de lidar com acontecimentos; não devem ser determinísticos ou reduzir personagens a estereótipos.
- Rotinas e prioridades devem ser contextualizadas e adaptáveis. Agenda, compromissos, necessidades, objetivos, urgências, preferências e eventos competem por prioridade; NPCs podem reorganizar planos e também falhar, procrastinar ou agir de forma inconsistente com seus objetivos.
- **Relacionamentos emergentes:** amizade, romance, confiança, respeito, intimidade, ressentimento, rivalidade, conflitos e vínculos familiares crescem ou diminuem por experiências compartilhadas, interações, compatibilidade, comportamento, memória, expectativas e contexto. Relações não são instantâneas nem determinadas apenas por um valor numérico; histórico e percepção de cada indivíduo importam.
- Ecossistema social completo: NPCs podem criar negócios, organizações, movimentos, eventos, alianças, conflitos e mudanças comunitárias.
- Memórias de eventos importantes influenciam relações e decisões futuras; usar relevância e resumos para controlar volume.
- População escalável: NPCs próximos/importantes recebem simulação detalhada; conhecidos recebem simulação intermediária; distantes continuam existindo e evoluindo por processos otimizados; população geral pode ser agregada para tendências econômicas e sociais. Otimização não deve contradizer a autonomia percebida.
- Família e gerações: pais, irmãos, relacionamentos, casamento, filhos, criação, separações, herança, envelhecimento e morte.

## 9. Mundo e história
- Hierarquia: países > estados/regiões > cidades > bairros > estabelecimentos.
- MVP começa com uma cidade, com expansão posterior.
- Localidade influencia custo de vida, segurança, cultura, serviços e oportunidades.
- Estabelecimentos são funcionais: escolas, hospitais, supermercados e empresas executam serviços e empregam NPCs.
- Mundos reais e customizados são suportados pela arquitetura. Mundos customizados podem incluir culturas, espécies, magia, tecnologia e leis próprias.
- Simulação histórica profunda: guerras, revoluções, crises econômicas, mudanças políticas, avanços científicos, transformações culturais e migrações. História do mundo e biografias dos NPCs evoluem e influenciam-se ao longo de gerações.
- Notícias secundárias são acessíveis numa Central de Notícias detalhada; notificações do personagem são inteligentes e priorizadas.
- Arquivo Biográfico organiza a vida em fases/capítulos, com eventos, relações, carreira, patrimônio e contexto histórico.
- Exploração por listas e menus, não mapa visual. Mostrar distâncias, tempo, custos e informações úteis.

## 10. Sistemas de vida e sociedade
Planejados para expansão integrada:
- Educação: escola, faculdade, cursos, especialização e aprendizagem independente; custos, tempo, habilidades e oportunidades. Aprendizagem infantil e adolescente contribui para desenvolvimento de aptidões, interesses, hábitos e habilidades, com influência de ambiente, oportunidades e experiências, sem destino predeterminado.
- Carreira: profissões distintas, requisitos, desempenho, promoção, demissão, mudança e rotinas.
- Economia pessoal: renda, despesas, contas, aluguel, dívidas, crédito, poupança, investimentos, patrimônio e herança.
- Negócios avançados: fundar, operar, contratar, salários, preços, estoque, fornecedores, produção, qualidade, concorrência, expansão, crise, falência e venda. Formatos: negócio individual, grupos, holding, sociedade, franquia, multinacional e conglomerado. Separar propriedade e administração; permitir gestores.
- Crime e justiça: crimes, investigação, evidências, polícia, defesa, julgamento, prisão, reputação, efeitos familiares/financeiros e reabilitação. Personagem não é automaticamente tratado como maligno.
- Fama e mídia: fama local/nacional/global, redes sociais, imprensa, entrevistas, publicidade, patrocínio, eventos, escândalos, fãs e críticos. Permitir contratar profissionais e delegar em controle total, compartilhado ou completo.
- Viagem e imigração: visitar e mudar de país, trabalhar, estudar, comprar imóveis, empreender e construir relações. Mundo real usa regras realistas de vistos e autorizações por padrão; mundos customizados definem suas próprias regras.
- Transporte profundo: veículos pessoais, licenças, documentos, seguro, combustível, desgaste, acidentes, transporte público, frotas, logística, carga, aviação e navegação.
- Imóveis complexos: comprar, alugar, vender, financiar, reformar, mobiliar, manter, pagar impostos/contas, possuir múltiplos imóveis e alugar para NPCs. Não virar simulador completo de construção.
- Política, cultura e organizações: integradas à simulação histórica e social.

## 11. Narrativa e ações
- Eventos contextuais derivados de estado do mundo, histórico, personalidade, relações, local, carreira e finanças.
- Eventos rotineiros são curtos; situações importantes recebem cenas e diálogos detalhados.
- Escolhas consideram contexto, personalidade, história, atributos, aptidões, interesses e habilidades.
- Ação livre por texto deve ficar acessível por botão permanente.
- Fluxo obrigatório: IA interpreta intenção > mostra ação entendida, custo/risco previsível e possíveis limites > jogador confirma/edita/cancela > motor valida e executa > IA pode narrar o resultado.
- Cancelar não consome tempo, dinheiro ou recursos.
- Toda ação que consome tempo mostra a duração estimada antes da confirmação e segue as regras de 3.1.
- Ações difíceis mas possíveis podem ser tentadas; falta de habilidade afeta o teste. Ações impossíveis recebem explicação imersiva e alternativas lógicas.
- IA interpreta e narra; regras do jogo decidem o resultado.

## 12. Morte e continuidade
- Morte encerra a vida do personagem, não o mundo.
- Após a morte, jogador pode assumir filho/neto/parente, observar o mundo, controlar outro NPC ou criar novo personagem no mesmo mundo.
- Permadeath é uma regra de funcionamento do mundo inteiro, não só uma mecânica de morte do personagem. É escolhida na criação do mundo e, se ativada, é imutável: não pode ser desativada ou alterada.
- Em mundo Permadeath: existe somente um save ativo; não há saves alternativos nem múltiplos pontos de restauração; o autosave periódico sobrescreve o estado anterior; não é possível carregar um estado anterior, desfazer o progresso ou voltar atrás por saves. Os efeitos da morte em si são implementados em fases posteriores.
- A continuidade do mundo permanece possível por outro personagem.
- Proteção contra manipulação externa de arquivos não é requisito; a regra é não oferecer reversão dentro do jogo.

## 13. Interface e apresentação
- Predominantemente textual, minimalista, elegante, escura, legível e mobile-first.
- Painel central com resumo da vida, estado atual e eventos; abas/menus acessam sistemas detalhados.
- Ícones Lucide, cores de destaque contidas e animações discretas.
- Sem necessidade de 3D ou mapa visual.
- Central de notícias para acontecimentos secundários e mundiais.
- Arquivo Biográfico para história do personagem.
- Ação livre sempre acessível.
