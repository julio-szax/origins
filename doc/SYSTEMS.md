# SYSTEMS — Mapa funcional dos sistemas

Este arquivo é um índice compacto. Requisitos completos e princípios globais estão em `GAME_DESIGN.md`.

| Sistema | Responsabilidade | Integrações principais |
|---|---|---|
| Personagem | Identidade, idade, aparência, atributos, personalidade, aptidões e interesses | Saúde, carreira, relações, narrativa |
| Tempo | Motor temporal único: relógio, calendário, velocidade, avanço, duração de ações, interrupções | Todos os sistemas |
| Necessidades | Fome, energia, higiene, diversão, social, banheiro; saturação recreativa e variedade | Humor, saúde, rotina, desempenho |
| Saúde | Saúde física/mental, doença, lesão, tratamento, envelhecimento | Necessidades, trabalho, relações |
| Progressão e aprendizagem | Atributos, aptidões, interesses, habilidades, conhecimento, prática, estudo, atrofia por desuso e reaprendizado | Ações, carreira, educação |
| Rotina | Agenda, prioridades adaptáveis e automação cotidiana | Tempo, necessidades, dinheiro |
| Educação | Escola, faculdade, cursos, aprendizagem e desenvolvimento infantil | Habilidades, interesses, carreira, finanças |
| Carreira | Emprego, desempenho, promoção, demissão | Educação, economia, relações |
| Economia pessoal | Dinheiro, renda, contas, dívida, crédito, patrimônio | Trabalho, moradia, negócios |
| Negócios | Operações, equipe, mercado, concorrência, expansão | Economia, NPCs, história |
| NPCs | Autonomia, planos, decisões, personalidade, interesses e simulação escalável | Todos os sistemas sociais |
| Relações | Família, amizade, romance, confiança, conflitos e rivalidade emergentes | Memória, humor, eventos |
| Memória | Registro seletivo de acontecimentos relevantes | Relações, decisões, narrativa |
| Família/gerações | Filhos, criação, herança, envelhecimento | Genética, relações, biografia |
| Mundo/história | Geografia, leis, cultura, economia e eras históricas | Política, NPCs, notícias |
| Eventos | Gatilhos contextuais, consequências e sinais de interrupção (crítica/importante/rotineira) | Todos os sistemas |
| Crime/justiça | Atos, investigação, evidência e julgamento | Reputação, economia, família |
| Fama/mídia | Reputação pública, imprensa, redes e delegação | Negócios, carreira, política |
| Transporte | Veículos, transporte público e logística | Economia, carreira, viagens |
| Imóveis | Moradia, compra, aluguel, reforma e manutenção | Economia, relações, negócios |
| Viagem/imigração | Deslocamento, mudança e regras de entrada | Trabalho, educação, imóveis |
| Política/sociedade | Governo, organizações e movimentos | História, NPCs, economia |
| Notícias | Feed contextual e filtros | Eventos e história |
| Biografia | Linha do tempo e capítulos de vida | Eventos, relações, carreira |
| IA | Interpretação, geração e narrativa assistida | Ações, eventos, mundos |
| Salvamento | Autosave, manual, exportação, importação e migração | Estado completo do mundo |
| Interface | Painel, menus, notificações e acessibilidade | Apresentação de todos os sistemas |

## Regras de integração
- Um acontecimento deve atualizar sistemas relacionados por eventos de domínio ou comandos explícitos.
- Evitar dependências circulares diretas entre módulos.
- Cada sistema deve declarar quais dados possui e quais eventos consome/publica.
- Dados derivados devem ser calculados, não duplicados sem necessidade.
- Funcionalidades futuras podem ter interfaces/contratos planejados, mas não devem aparecer como funcionais antes de implementadas.
- Todo avanço de tempo passa pelo motor temporal; nenhum sistema altera o calendário por conta própria.
- Sistemas informam acontecimentos relevantes ao mecanismo de interrupção com uma severidade.
- A progressão deve distinguir prática/competência de conhecimento, interesse e aptidão; sistemas de atrofia, reaprendizado, saturação e desenvolvimento infantil serão integrados sem exigir microgerenciamento.
