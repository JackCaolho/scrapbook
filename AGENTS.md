# Scrapbook — instruções permanentes
Projeto pessoal de Gustavo e Polly: diário de aventuras para preservar memórias por décadas, com versão digital e futura edição física expansível. Idioma pt-BR. Repositório JackCaolho/scrapbook; publicação pública autorizada pelo proprietário. Não inventar relatos, datas, sentimentos ou fotos. Não publicar amostras privadas de caligrafia sem autorização específica.

## Identidade visual aprovada
- 60% diário afetivo artesanal, 20% diário artístico de viajante, 20% diário de explorador. Nenhuma referência visual a redes sociais.
- Paleta: marfim #F1E7D2, pergaminho #D7C3A3, tinta #302820, oliva #68715A, terracota #885447. Capa com aparência de livro artesanal, couro ou tecido; título definitivo pendente.
- Usar a caligrafia personalizada V2 fornecida pelo proprietário, sem substituí-la silenciosamente. Alternância OpenType calt, variações sutis de letras; preservar legibilidade. Variações digitais não equivalem a novas amostras manuscritas. Verificar caracteres, acentos, números e alternância no navegador e na impressão.
- Quando houver foto, simular fotografia colada com discrição na versão digital. Na impressão, deixar o espaço da foto física vazio, sem sombras ou fitas falsas.
- Ao incluir qualquer relato novo, crie pelo menos um rabisco a lápis inspirado em um detalhe do texto. Use as três gravuras aprovadas de Barro na Marginal como referências visuais diretas (`019-carro-rabisco.png`, `019-meia-rabisco.png` e `019-senna-rabisco.png`, em `assets/gravuras/`). Use formas simples e legíveis, contornos firmes com pequenas variações de pressão e só algumas aberturas intencionais. Deixe o papel aparecer entre os traços. Use sépia como base e, quando fizer sentido, só um toque de cor. Evite linhas de construção sobrando, contornos repetidos, volume realista, sombreado denso e preenchimentos extensos. Posicione o desenho na lateral do parágrafo, com o texto contornando. Varie os tamanhos entre quatro e seis linhas nos desenhos de destaque e use o tamanho compacto para detalhes discretos. Use textura discreta de papel na tela, mantendo a leitura confortável e a impressão limpa.
- Use papel sem pauta e variações amplas e suaves de tonalidade no fundo, com a cor se dissipando aos poucos. Alterne as quinas entre as folhas. Siga a direção de arte de cada relato quando ela for informada.

## Organização dos registros
- A unidade é o local visitado. Use como título o nome do local, estabelecimento, exposição ou atração.
- Uma data pode reunir vários registros. O mesmo prédio pode conter atrações distintas, e o mesmo local pode ganhar outro registro quando houver nova visita.
- Cada registro ocupa exatamente duas páginas abertas e tem ID estável, independente da data. A data é complementar e pode ficar a confirmar.
- O relato não tem extensão mínima. Adapte a composição ao conteúdo e deixe espaços vazios quando contribuírem para a leitura.
- Fotos e outros elementos decorativos além do rabisco são opcionais. Reserve espaço para foto somente se houver intenção de acrescentá-la.

## Voz dos relatos
- Escreva com a naturalidade de uma conversa de WhatsApp entre amigos. Preserve expressões informais, detalhes do cotidiano, fatos engraçados e percepções pessoais.
- Deixe as emoções surgirem dos acontecimentos. Evite tom épico, medieval, literário ou excessivamente romântico. Não acrescente frases de efeito, metáforas, reflexões, fatos ou sentimentos não informados.
- Use o texto já revisado como fornecido. As quebras entre páginas podem mudar para acomodar o conteúdo.

## Livro físico
Fichário expansível com aparência externa de livro, folhas individuais frente e verso. Página 1 apresentação; aventuras nas páginas 2–3, 4–5 etc. Numeração nos cantos inferiores externos. Folha 1: frente 1, verso 2; folha 2: frente 3, verso 4 etc. Não renumerar páginas já impressas sem aprovação. A4 vertical 210 x 297 mm, margem interna 25 mm, externas 15–20 mm, papel marfim fosco 180–220 g/m², foto 10 x 15 cm, 3 ou 4 argolas, sangria 3 mm se necessária: especificações provisórias a validar com gráfica. Exportar páginas A4 individuais e oferecer prévia dupla A3. Impressão progressiva no verso de folha com foto colada ainda não resolvida; não presumir que a gráfica aceita. Preferir papel e adesivo de qualidade arquivística.

## Arquitetura e evolução
Site estático GitHub Pages, sem backend inicialmente, HTML/CSS/JS e JSON. Caminhos relativos compatíveis com /scrapbook/. Separar index.html, css/, js/, data/aventuras.json, assets/fotos/, assets/gravuras/, fonts/ e documentação. Conteúdo com ID estável, data ISO quando conhecida, local e relato. Referências de foto, composição e gravuras são opcionais. Distinguir demonstração de registro real. Acrescentar histórias sem editar o motor. Manter layout estável, navegação por botões e teclado, índice, capa/contracapa, responsividade e impressão. Animação discreta de virar páginas, respeitando movimento reduzido. Futuro: editor de aventuras, prévia, volumes. Implementar depois de validar a base. Sem dependências externas desnecessárias. Não expor segredos ou credenciais.

## Primeira tarefa
Inspecionar README e branch main existentes. Importar o protótipo fornecido como referência (não como design definitivo), preservar V2, separar dados e código, corrigir impressão A4 e paginação, testar desktop/mobile e impressão, verificar overflow e fontes. Criar README com execução local, inclusão de aventura e configuração Pages (main / root). Usar somente conteúdo demonstrativo claramente identificado até receber relato real. Fazer commits pequenos, revisar diff, informar testes executados e limitações. Não declarar deploy concluído sem verificar. Não alterar identidade visual sem aprovação.
