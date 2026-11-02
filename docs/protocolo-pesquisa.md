Protocolo de Pesquisa: **Mapeamento Sistemático dos Processos e Metodologias de Desenvolvimento de Software Científico**

**Introdução**

O software científico tornou-se uma engrenagem crítica para o avanço da ciência moderna. Esses programas oferecem suporte operacional para pesquisas cujos requisitos são altamente dinâmicos e exploratórios, lidando frequentemente com algoritmos complexos. Além disso, o uso de software científico abrange desde o processamento de dados em menor escala até grandes simulações, sendo essenciais para impulsionar a inovação. Contudo, o ecossistema de desenvolvimento destes softwares no contexto de pesquisa científica difere substancialmente do ambiente industrial tradicional. Os cientistas enfrentam a necessidade de adaptar códigos complexos e, na maioria das vezes, carecem de treinamento formal em Engenharia de Software.  
Embora a comunidade de Engenharia de Software de Pesquisa (do inglês, Research Software Engineering) venha crescendo, a literatura sobre metodologias de desenvolvimento científico permanece fragmentada em periódicos de domínios específicos, como bioinformática e física computacional, dificultando uma visão consolidada do estado da arte. A avaliação contínua e a compreensão dessas abordagens metodológicas são fundamentais para identificar as práticas adotadas e as limitações existentes sob o ponto de vista de cientistas que produzem software. Dessa forma, investigar as metodologias reportadas na literatura permite avaliar os desafios práticos, o impacto desses gargalos e as propostas de solução desenvolvidas pela comunidade acadêmica.  
Portanto, este projeto de pesquisa tem por finalidade categorizar e diagnosticar as abordagens metodológicas vigentes e seus gargalos associados por meio de um Mapeamento Sistemático de Literatura. Para garantir que a extração de dados atenda estritamente a esses objetivos, adotou-se o paradigma *Goal-Question-Metric* (GQM). A partir dessa estruturação, foram definidas cinco Questões de Pesquisa (QPs) centrais: 

**QP1:** Quais abordagens, processos ou fluxos de trabalho metodológicos são reportados na literatura para o desenvolvimento de software científico?

* **Justificativa:** Compreender o grau de maturidade e formalização dos processos de desenvolvimento no contexto científico, identificando se a criação de software ocorre de forma ad-hoc, estruturada ou apoiada por abordagens ágeis e híbridas.


* **Métricas:**  
  * **Métrica 1.1 — Tipologia do Processo:** Frequência (%) de abordagens identificadas na literatura (ex.: Ágil, Cascata, Ad-hoc, Híbrido).  
  * **Métrica 1.2 — Taxa de Adoção de Práticas:** Porcentagem (%) de estudos que relatam a utilização explícita de práticas técnicas de engenharia (ex.: TDD, CI/CD, Code Review, controle de versão).

  **QP2:** Quais são os desafios práticos, barreiras e pontos de evitação dos cientistas-programadores no desenvolvimento de software científico?

* **Justificativa:** Mapear os gargalos técnicos, humanos e organizacionais vivenciados pelos pesquisadores no dia a dia, permitindo direcionar futuros esforços de pesquisa para a resolução dos problemas mais críticos.  
* **Métricas:**  
  * **Métrica 2.1 — Frequência de Menção:** Contagem absoluta e ranqueamento dos problemas e barreiras reportados na literatura.  
  * **Métrica 2.2 — Categorização do Desafio:** Porcentagem (%) de desafios classificados por dimensão (ex.: técnicos, educacionais/formação ou organizacionais).  
  * **Métrica 2.3 — Perfil dos Afetados:** Distribuição do impacto por estágio de carreira do atuante no desenvolvimento (ex.: estudantes de pós-graduação, pós-doutorandos, pesquisadores seniores).

  **QP3:** Quais são as propostas de solução (métodos, frameworks, ferramentas) para mitigar os problemas dos cientistas-programadores no desenvolvimento de software?

* **Justificativa:** Mapear os artefatos desenvolvidos pela comunidade científica para contornar as barreiras identificadas, evitando desenvolvimento redundante e revelando lacunas de solução ainda não atendidas.  
* **Métricas:**  
  * **Métrica 3.1 — Tipo de Artefato Proposto:** Classificação da natureza da solução desenvolvida (ex.: Método/Processo, Framework Conceitual, Ferramenta, Diretriz/Checklist).  
  * **Métrica 3.2 — Grau de Maturidade ou Formalidade:** Avaliação do nível de prontidão da solução proposta (ex.: protótipo conceitual, ferramenta open-source em produção, solução validada industrialmente).  
  * **Métrica 3.3 — Domínio de Aplicação:** Mapeamento das áreas científicas atendidas pelas soluções (ex: Bioinformática, Física, Climatologia, Engenharia).

  **QP4:** Como as soluções propostas no contexto do desenvolvimento de software científico foram validadas ou avaliadas empiricamente?

* **Justificativa:** Avaliar o grau de rigor metodológico e o nível de evidência empírica que sustentam as soluções propostas, separando propostas puramente teóricas de soluções rigorosamente testadas.  
* **Métricas:**  
  * **Métrica 4.1 — Método de Pesquisa Empírica Utilizado:** Frequência dos métodos empregados na validação (ex.: Estudo de Caso, Pesquisa-Ação, Experimento, Prova de Conceito Teórica).  
  * **Métrica 4.2 — Tamanho da Amostra:** Quantidade de participantes, projetos ou sistemas avaliados no processo de validação.  
  * **Métrica 4.3 — Métrica de Rigor (Quality Score):** Pontuação de qualidade da evidência empírica atribuída com base em critérios consolidados (ex.: critérios de Kitchenham ou Dybå & Dingsøyr).

  **QP5:** Como se caracteriza o perfil cientométrico e a evolução temporal dos estudos primários mapeados na literatura? 

* **Justificativa:** Mapear a evolução histórica da produção científica sobre o tema, identificando tendências temporais, veículos de publicação predominantes e áreas do conhecimento mais ativas.  
* **Métricas:**  
  * **Métrica 5.1 — Distribuição Cronológica:** Volume de publicações distribuído ao longo dos anos para identificar a evolução e o interesse no tema.  
  * **Métrica 5.2 — Tipo de Veículo Receptor:** Frequência e categorização dos canais de publicação (ex.: Periódicos de ES, Conferências de ES, Periódicos de Domínio Científico Aplicado).

**Método**

**Escopo da investigação e estratégia de busca**

O escopo de abrangência do mapeamento foi delimitado utilizando a estrutura PICOC:

* **População (P):** Engloba cientistas, pesquisadores, Research Software Engineers (RSEs) e laboratórios acadêmicos que produzem software.  
* **Intervenção (I):** Compreende metodologias de desenvolvimento, processos de ciclo de vida (SDLC), práticas de engenharia e artefatos de suporte (ferramentas, frameworks conceituais, diretrizes e checklists) adaptados à pesquisa.   
* **Comparação (C):** Não se aplica, visto que o objetivo é o mapeamento exploratório para fundamentar um design de método.  
* **Resultados Esperados (O \- Outcomes):** Panorama demográfico e bibliométrico das publicações, taxonomia das abordagens e processos, categorização dos desafios práticos, mapeamento das soluções/artefatos criados e identificação das estratégias de validação empírica.  
* **Contexto (C):** Delimita-se ao ecossistema de desenvolvimento científico, excluindo cenários puramente comerciais, industriais ou de educação básica.

A investigação será baseada em uma estratégia híbrida, dividida em duas fases principais. A primeira fase executará uma busca automatizada nas bases Scopus, IEEE Explore e ACM Digital Library. A estratégia foi operacionalizada a partir da interseção de termos relacionados ao contexto do software científico e às práticas de desenvolvimento. Para garantir a reprodutibilidade da coleta, definiu-se a seguinte string de busca otimizada (exemplificada aqui por meio da sintaxe):

("scientific software" OR "research software" OR "research software engineer\*" OR "computational science software") AND ("methodology" OR "software engineering" OR "development process" OR "lifecycle" OR "life cycle" OR "development model" OR "software development" OR "workflow" OR "development framework" OR "agile" OR "scrum" OR "devops" OR "software practice\*" OR "reproducibility" OR "testing" OR "verification" OR "validation")

Para contornar a severa fragmentação da literatura, onde artigos metodológicos fundamentais podem escapar aos indexadores tradicionais, a segunda fase aplicará um procedimento de snowballing controlado (nível único) a partir de um conjunto inicial de 10 a 15 artigos robustos, oriundos de diferentes áreas e veículos. Esse conjunto será selecionado para balancear veículos da Engenharia de Software, comunidade RSE e domínios aplicados de alto impacto.

**Critérios de seleção de estudos**

A fase de triagem será conduzida por meio de um conjunto rigoroso e explícito de Critérios de Inclusão (CI) e Critérios de Exclusão (CE). Serão removidos da amostra os trabalhos que se enquadrarem nos seguintes critérios de exclusão:   
**CE1**: Possuam foco estrito em engenharia de software comercial ou corporativa;  
**CE2**: Restrinjam-se a discussões técnico-algorítmicas, paralelização em HPC ou otimização matemática sem debate metodológico;   
**CE3**: Restrinjam-se a esfera educacional de ensino básico de programação;   
**CE4**: Consistam em publicações informais ou literatura cinza sem revisão por pares (resumos, slides, editoriais);   
**CE5**: Apresentem inacessibilidade ao texto integral; ou,   
**CE6**: Sejam estudos duplicados ou versões preliminares de publicações posteriores.

Em contrapartida, serão admitidos na pesquisa os estudos que atenderem aos seguintes requisitos:   
**CI1:** Abordem explicitamente metodologias ou práticas de engenharia de software adaptadas ao ecossistema científico;   
**CI2**: Envolvam cientistas ou RSEs exercendo o papel ativo de desenvolvedores;   
**CI3**: Apresentem evidência empírica própria ou proponham artefatos teóricos/práticos;   
**CI4**: Tenham sido publicados a partir do ano de 2016;    
**CI5**: Estejam redigidos em inglês ou português.

**Extração e análise de dados**

A coleta dos dados será realizada por meio da aplicação de um formulário estruturado projetado para alimentar as métricas derivadas do modelo GQM. Serão extraídas informações relativas à caracterização metodológica (tipos de ciclos de vida e práticas), taxonomia dos desafios (técnicos, humanos ou organizacionais), tipologia dos artefatos criados e escalas de validação empírica adotadas.  
Os dados extraídos passarão por uma síntese mista. Os dados quantitativos serão sumarizados via estatística descritiva, mensurando as frequências e os cruzamentos tabulares entre os domínios da ciência e as metodologias encontradas. Por sua vez, os dados textuais referentes aos relatos de pontos de dor e mecanismos propostos passarão por análise de conteúdo temática. Esperamos que essas avaliações permitam gerar categorias indutivas consolidadas para subsidiar o diagnóstico exigido pela futura etapa de design metodológico.

**Resultados esperados**

Com essas análises, espera-se criar uma taxonomia clara das abordagens metodológicas existentes e categorizar sistematicamente os desafios enfrentados por cientistas-programadores. Também se espera identificar tipologias de soluções prévias, compreendendo as ferramentas e frameworks já criados, bem como os seus respectivos métodos de validação. A partir desse panorama construído sobre o modelo GQM, pretende-se fundamentar empiricamente o conhecimento atual sobre o tema e preparar o alicerce para o desenvolvimento de novas soluções por meio de metodologias como *Action Research*, *Design Science Research* ou *Action Design Research*

**STRINGS DE BUSCA:**

* [**IEEE**](https://ieeexplore.ieee.org/search/searchresult.jsp?action=search&matchBoolean=true&newsearch=true&queryText=\(\(\(%22Document%20Title%22:%22scientific%20software%22%20OR%20%22Document%20Title%22:%22research%20software%22%20OR%20%22Document%20Title%22:%22research%20software%20engineering%22%20OR%20%22Document%20Title%22:%22research%20software%20engineer%22%20OR%20%22Document%20Title%22:%22research%20software%20engineers%22%20OR%20%22Document%20Title%22:%22computational%20science%20software%22%20OR%20%22Abstract%22:%22scientific%20software%22%20OR%20%22Abstract%22:%22research%20software%22%20OR%20%22Abstract%22:%22research%20software%20engineering%22%20OR%20%22Abstract%22:%22research%20software%20engineer%22%20OR%20%22Abstract%22:%22research%20software%20engineers%22%20OR%20%22Abstract%22:%22computational%20science%20software%22%20OR%20%22Author%20Keywords%22:%22scientific%20software%22%20OR%20%22Author%20Keywords%22:%22research%20software%22%20OR%20%22Author%20Keywords%22:%22research%20software%20engineering%22%20OR%20%22Author%20Keywords%22:%22research%20software%20engineer%22%20OR%20%22Author%20Keywords%22:%22research%20software%20engineers%22%20OR%20%22Author%20Keywords%22:%22computational%20science%20software%22\)%20AND%20\(%22Document%20Title%22:%22methodology%22%20OR%20%22Document%20Title%22:%22software%20engineering%22%20OR%20%22Document%20Title%22:%22development%20process%22%20OR%20%22Document%20Title%22:%22lifecycle%22%20OR%20%22Document%20Title%22:%22life%20cycle%22%20OR%20%22Document%20Title%22:%22development%20model%22%20OR%20%22Document%20Title%22:%22software%20development%22%20OR%20%22Document%20Title%22:%22workflow%22%20OR%20%22Document%20Title%22:%22development%20framework%22%20OR%20%22Document%20Title%22:%22agile%22%20OR%20%22Document%20Title%22:%22scrum%22%20OR%20%22Document%20Title%22:%22devops%22%20OR%20%22Document%20Title%22:%22software%20practice%22%20OR%20%22Document%20Title%22:%22software%20practices%22%20OR%20%22Document%20Title%22:%22reproducibility%22%20OR%20%22Document%20Title%22:%22testing%22%20OR%20%22Document%20Title%22:%22verification%22%20OR%20%22Document%20Title%22:%22validation%22%20OR%20%22Abstract%22:%22methodology%22%20OR%20%22Abstract%22:%22software%20engineering%22%20OR%20%22Abstract%22:%22development%20process%22%20OR%20%22Abstract%22:%22lifecycle%22%20OR%20%22Abstract%22:%22life%20cycle%22%20OR%20%22Abstract%22:%22development%20model%22%20OR%20%22Abstract%22:%22software%20development%22%20OR%20%22Abstract%22:%22workflow%22%20OR%20%22Abstract%22:%22development%20framework%22%20OR%20%22Abstract%22:%22agile%22%20OR%20%22Abstract%22:%22scrum%22%20OR%20%22Abstract%22:%22devops%22%20OR%20%22Abstract%22:%22software%20practice%22%20OR%20%22Abstract%22:%22software%20practices%22%20OR%20%22Abstract%22:%22reproducibility%22%20OR%20%22Abstract%22:%22testing%22%20OR%20%22Abstract%22:%22verification%22%20OR%20%22Abstract%22:%22validation%22%20OR%20%22Author%20Keywords%22:%22methodology%22%20OR%20%22Author%20Keywords%22:%22software%20engineering%22%20OR%20%22Author%20Keywords%22:%22development%20process%22%20OR%20%22Author%20Keywords%22:%22lifecycle%22%20OR%20%22Author%20Keywords%22:%22life%20cycle%22%20OR%20%22Author%20Keywords%22:%22development%20model%22%20OR%20%22Author%20Keywords%22:%22software%20development%22%20OR%20%22Author%20Keywords%22:%22workflow%22%20OR%20%22Author%20Keywords%22:%22development%20framework%22%20OR%20%22Author%20Keywords%22:%22agile%22%20OR%20%22Author%20Keywords%22:%22scrum%22%20OR%20%22Author%20Keywords%22:%22devops%22%20OR%20%22Author%20Keywords%22:%22software%20practice%22%20OR%20%22Author%20Keywords%22:%22software%20practices%22%20OR%20%22Author%20Keywords%22:%22reproducibility%22%20OR%20%22Author%20Keywords%22:%22testing%22%20OR%20%22Author%20Keywords%22:%22verification%22%20OR%20%22Author%20Keywords%22:%22validation%22\)\)\))  
* [**SCOPUS**](http://scopus.com/pages/search/publications?searchId=50b47bb5-e5a2-4933-a788-8a5eb8cc5f98)

