// Roteiro do vídeo "Sistema Boha — Tutorial do marketing". Mesmas regras de scenes.js.
(function(){
const ALL='checklist|hierarquia|qualidade|mural';
const S={
voice:'coral',
instructions:'Fale em português do Brasil, com sotaque brasileiro natural. Tom caloroso, claro e animado, ritmo moderado, como uma colega de equipe ensinando uma pessoa nova com paciência e simpatia. Faça pausas curtas entre as frases.',
title:'Sistema Boha · Tutorial do marketing',
scenes:[
{id:'intro',type:'card',kind:'intro',chapter:'Boas-vindas',short:'O que você vai ver neste tutorial',
 cardTitle:'Tutorial do <b>sistema</b><br><b style="color:#fff">do marketing</b>',cardSub:'Pedidos, acervo, conteúdo e números das unidades',
 chips:['Solicitações','Acervo','Mural do mês','Calendário editorial','Instagram','Mapas mentais','Pesquisas','Equipe'],
 text:'Este tutorial mostra como o marketing atende os pedidos das unidades, mantém o acervo e acompanha o conteúdo e os números pelo sistema da Boha.',
 beats:[
 {say:'Oi! Este tutorial é para o time de marketing. Em poucos minutos você vê como atender os pedidos das unidades, manter o acervo e acompanhar o conteúdo e os números.'},
 {say:'Vamos passar pelas áreas que você usa no dia a dia, uma por uma.'}
 ]},
{id:'entrar',type:'tour',chapter:'Como entrar e visão geral',short:'Acesso, tela inicial, avisos e A fazer',
 text:'O acesso é pelo site da Boha, no menu Mais, em Área da equipe, com o e-mail e a senha liberados pelo administrador. A tela inicial mostra as áreas do marketing, cada uma com um resumo ao vivo. O sininho traz os avisos e, em A fazer, entram os pedidos atribuídos a você, já como tarefa.',
 beats:[
 {say:'O acesso é pelo site da Boha: menu Mais, Área da equipe. Você entra com o e-mail e a senha que o administrador liberou para você.',shot:'site-2',focus:[0,0,1280,330],rings:[{box:'link',at:.55,label:'Área da equipe'}],cursor:{to:'link',at:.62},click:{at:.75}},
 {say:'Esta é a sua tela inicial. O marketing vê as áreas de pedidos, materiais, conteúdo e pesquisas, cada uma com um resumo ao vivo.',shot:'m-hub',focus:'qualidade|mural|solicitacoes|mapas',rings:[{box:'solicitacoes',at:.5,label:'Resumo ao vivo'}]},
 {say:'No sininho chegam os avisos, como um pedido novo para você ou a resposta de uma unidade.',focus:[0,0,1280,330],rings:[{box:'bell',at:.4,label:'Avisos'}],cursor:{to:'bell',at:.5}},
 {say:'E em A fazer entram os pedidos atribuídos a você, já como tarefa, com o prazo que a unidade pediu.',shot:'m-todo',focus:[0,380,1280,500],rings:[{box:'t1',at:.5,label:'Solicitação do marketing'}]}
 ]},
{id:'solic',type:'tour',chapter:'Solicitações ao marketing',short:'O quadro de pedidos das unidades, do início à entrega',
 text:'Em Solicitações ao marketing você vê tudo o que as unidades pediram, em um quadro de quatro colunas: novas, em andamento, aguardando o solicitante e concluídas. Pedidos novos vão para o responsável padrão, que já recebe a tarefa no A fazer. Abra um pedido para mudar a situação, escolher o responsável e conversar com a unidade. Marque É a entrega quando o arquivo final estiver pronto.',
 beats:[
 {say:'Em Solicitações ao marketing você vê tudo o que as unidades pediram, em um quadro só.',shot:'m-sol-1',focus:[0,100,1280,560],rings:[{box:'board',at:.5}]},
 {say:'No topo ficam os números: novas, em andamento, aguardando, atrasadas, urgentes e concluídas.',focus:'stats',rings:[{box:'stats',at:.4}]},
 {say:'Pedidos novos vão automaticamente para o responsável padrão, que já recebe a tarefa no A fazer. O administrador define quem é.',focus:[0,200,1280,200],rings:[{box:'auto',at:.4}]},
 {say:'O quadro tem quatro colunas: novas, em andamento, aguardando o solicitante e concluídas.',focus:[0,330,1280,360],rings:[{box:'col1',at:.2,until:.4},{box:'col2',at:.4,until:.6},{box:'col3',at:.6,until:.8},{box:'col4',at:.8}]},
 {say:'Use os filtros para ver só os seus pedidos, os urgentes, ou por tipo, unidade e busca. Dá para trocar o quadro pela lista.',focus:[0,300,1280,200],rings:[{box:'filt',at:.35,label:'Filtros'},{box:'toggle',at:.7,label:'Quadro ou lista'}]},
 {say:'Clique no pedido para abrir. Você vê quem pediu, a unidade, o prazo e a descrição.',focus:[0,330,1280,360],cursor:{to:'col1',at:.3},click:{at:.4},swap:{to:'m-sol-2',at:.45},focus2:{to:'dlg',at:.5},rings:[{box:[141,560,500,260],at:.7}]},
 {say:'Aqui você muda a situação do pedido, escolhe o responsável ou clica em Assumir pra mim.',focus:'dlg',rings:[{box:[140,812,450,70],at:.25,label:'Situação do pedido'},{box:'assign',at:.65,label:'Responsável'}]},
 {say:'Do lado direito fica a conversa com a unidade. Responda, mande um link ou anexe a imagem, e marque É a entrega quando o arquivo final estiver pronto.',focus:'dlg',rings:[{box:'body',at:.25,until:.5},{box:'deliv',at:.55,label:'É a entrega'}]},
 {say:'Quando você conclui o pedido, o solicitante recebe o aviso e a tarefa sai do seu A fazer.',focus:'dlg',rings:[{box:[140,812,450,70],at:.4}]}
 ]},
{id:'acervo',type:'tour',chapter:'Acervo de marketing',short:'Subir, publicar e avisar as unidades',
 text:'No Acervo de marketing você guarda artes, vídeos e impressos prontos, por mês, e gerentes e recepção baixam direto dali. Em Novo material informe título, mês, unidade e tipo, a campanha, a legenda sugerida e os arquivos. Ao publicar, avise gerentes e recepção no sino, ou salve como rascunho para terminar depois.',
 beats:[
 {say:'No Acervo de marketing você guarda as artes, vídeos e impressos prontos, separados por mês. Gerentes e recepção baixam direto daqui.',shot:'m-acv-1',focus:[0,150,1280,576],rings:[{box:'months',at:.55,label:'Escolha o mês'}]},
 {say:'Para subir um material, clique em Novo material, dê um título, escolha o mês, a unidade e o tipo.',focus:[0,100,1280,576],cursor:{to:'newb',at:.2},click:{at:.3},swap:{to:'m-acv-3',at:.35},focus2:{to:'dlg',at:.4},rings:[{box:'newb',at:.1,until:.35},{box:'title',at:.5,until:.65},{box:'month',at:.65,until:.8},{box:'kinds',at:.8}]},
 {say:'Escreva a campanha e a legenda sugerida, e anexe os arquivos: imagem, vídeo ou PDF, de até 50 megas cada.',focus:'dlg',rings:[{box:'camp',at:.2,until:.4},{box:'cap',at:.4,until:.7,label:'Legenda sugerida'},{box:'dz',at:.7,label:'Arquivos'}]},
 {say:'Ao publicar, marque a opção de avisar gerentes e recepção no sino. Ou salve como rascunho para terminar depois.',focus:[310,1040,660,250],rings:[{box:'notify',at:.3,label:'Avisar no sino'},{box:'draft',at:.6},{box:'pub',at:.8}]},
 {say:'Os rascunhos ficam só para o marketing, marcados em laranja, até você publicar.',shot:'m-acv-2',focus:[0,150,1280,576],rings:[{box:'card1',at:.4,label:'Rascunho'}]}
 ]},
{id:'mural',type:'tour',chapter:'Mural do mês',short:'O quadro de avisos digital da rede',
 text:'O Mural do mês é o quadro de avisos da rede em versão digital, com uma folha para cada porta-folha. Para anexar a foto de uma folha, arraste a imagem ou toque na folha. Em cada folha dá para escrever uma nota do que falta produzir. As setas mudam de mês.',
 beats:[
 {say:'O Mural do mês é o quadro de avisos da rede em versão digital: uma folha para cada porta-folha do quadro.',shot:'m-mural',focus:[0,150,1280,576],rings:[{box:'board',at:.5}]},
 {say:'Para anexar a foto de uma folha, arraste a imagem para ela, ou toque na folha e escolha o arquivo.',focus:[0,500,1280,576],rings:[{box:'s6',at:.45,label:'Anexar foto'}]},
 {say:'Em cada folha você também escreve uma nota para lembrar o que falta produzir.',focus:[0,500,1280,576],rings:[{box:'s3',at:.4,label:'Nota da folha'}]},
 {say:'Use as setas para ver o mês anterior ou planejar o próximo, e Mês atual para voltar.',focus:[0,100,1280,300],rings:[{box:'nav',at:.4}]}
 ]},
{id:'calendario',type:'tour',chapter:'Calendário editorial',short:'Pautas por data, canal e responsável, com ideias',
 text:'No Calendário editorial você organiza as pautas por data, canal e responsável. Clique em Nova pauta, ou no mais de um dia. Feriados e datas especiais já aparecem marcados. No painel Ideias você guarda links e ideias soltas e transforma em pauta depois. Embaixo ficam as próximas pautas, com a situação: ideia, agendado ou publicado.',
 beats:[
 {say:'No Calendário editorial você organiza as pautas e publicações por data, canal e responsável.',shot:'m-cal',focus:[0,100,1280,700],rings:[{box:[24,350,872,520],at:.5}]},
 {say:'Clique em Nova pauta, ou no mais de um dia, para criar uma pauta.',focus:[500,100,780,300],rings:[{box:'newp',at:.4,label:'Nova pauta'}],cursor:{to:'newp',at:.5}},
 {say:'As datas especiais, como feriados e pontos facultativos, já aparecem marcadas.',focus:[0,200,1280,300],rings:[{box:'legend',at:.4}]},
 {say:'No painel Ideias, guarde links e ideias soltas, e transforme em pauta quando fizer sentido.',focus:[500,200,780,500],rings:[{box:'ideas',at:.4,label:'Ideias'}]},
 {say:'Embaixo ficam as próximas pautas, com a unidade, o canal e a situação: ideia, agendado ou publicado.',focus:[0,1100,1280,560],rings:[{box:[24,1210,872,330],at:.4}]}
 ]},
{id:'instagram',type:'tour',chapter:'Crescimento do Instagram',short:'Registro semanal, gráficos e alertas',
 text:'Em Crescimento do Instagram você registra, uma vez por semana, os números de cada conta. Os cartões mostram seguidores, alcance, engajamento e visitas, comparando com o mês anterior, e o gráfico mostra a evolução. Dá para comparar as unidades pelo crescimento em porcentagem. Quando uma unidade passa de sete dias sem registro, o sistema avisa.',
 beats:[
 {say:'Em Crescimento do Instagram você registra, uma vez por semana, os números de cada conta.',shot:'m-ig',focus:[0,100,1280,576],rings:[{box:'newb',at:.55,label:'Registrar semana'}]},
 {say:'Os cartões mostram seguidores, alcance, engajamento, visitas ao perfil e cliques, sempre comparando com o mês anterior.',focus:[0,250,1280,400],rings:[{box:'kpis',at:.4}]},
 {say:'O gráfico mostra a evolução semana a semana, e dá para trocar o indicador, o mês ou o ano.',focus:[0,520,1280,576],rings:[{box:'chart',at:.4}]},
 {say:'Escolha a unidade, ou compare as três de forma justa, pelo crescimento em porcentagem.',focus:[0,150,1280,300],rings:[{box:'tabs',at:.4,label:'Unidades'}]},
 {say:'E quando uma unidade fica mais de sete dias sem registro, o sistema avisa aqui.',focus:[0,150,1280,300],rings:[{box:'alert',at:.4}]}
 ]},
{id:'mapas',type:'tour',chapter:'Mapas mentais',short:'Planejamento em equipe, com modelos e histórico',
 text:'Em Mapas mentais você planeja campanhas, pautas e estratégias, e todo o marketing edita os mesmos mapas. Em Novo mapa comece do zero ou use um modelo pronto de campanha, funil, SWOT ou 5W2H. O sistema guarda o histórico de versões, e o que for apagado fica 30 dias na lixeira. Dá para importar, fazer backup e exportar.',
 beats:[
 {say:'Em Mapas mentais você planeja campanhas, pautas e estratégias. Todo o marketing edita os mesmos mapas.',shot:'m-mapas',focus:[0,60,1280,576],rings:[{box:'grid',at:.5}]},
 {say:'Em Novo mapa, comece do zero ou use um modelo pronto: campanha, funil, SWOT ou 5W2H.',focus:[0,60,1280,300],rings:[{box:'newb',at:.45,label:'Novo mapa'}],cursor:{to:'newb',at:.55}},
 {say:'O sistema guarda o histórico de versões, e o que você apagar fica 30 dias na lixeira.',focus:[0,60,1280,300],rings:[{box:'tabs',at:.4,label:'Mapas e lixeira'}]},
 {say:'Dá para importar um mapa, fazer backup, e exportar em imagem, PDF ou texto.',focus:[0,60,1280,576],rings:[{box:'imp',at:.3,until:.55},{box:'bk',at:.6,label:'Backup'}]}
 ]},
{id:'pesquisas',type:'tour',chapter:'Pesquisas e equipe',short:'NPS, qualidade dos professores, clima e funcionários',
 text:'Em Pesquisa de NPS você acompanha o quanto os alunos recomendam a Boha, com nota, distribuição e comentários, e registra respostas anônimas. Em Qualidade dos professores, o marketing registra a pesquisa do mês e acompanha a nota de cada professor e o funcionário do mês. A Pesquisa de Clima mostra a satisfação da equipe. O Termômetro das gravações mostra a última postagem de cada modalidade de aulas coletivas. No Banco de funcionários ficam o cadastro e as fotos da equipe.',
 beats:[
 {say:'Em Pesquisa de NPS você acompanha o quanto os alunos recomendam a Boha: a nota, a distribuição e os comentários por unidade.',shot:'m-nps',focus:[0,100,1280,640],rings:[{box:'dist',at:.5}]},
 {say:'Em Registrar resposta, você lança as respostas anônimas, sem nome nem contato.',focus:[500,100,780,300],rings:[{box:'reg',at:.4,label:'Respostas anônimas'}]},
 {say:'Em Qualidade dos professores, o marketing registra a pesquisa do mês e acompanha a nota de cada professor e o funcionário do mês.',shot:'m-qual',focus:[0,120,1280,640],rings:[{box:'reg',at:.4,label:'Registrar mês'}]},
 {say:'Só o administrador e o marketing editam esta área.',focus:[0,120,1280,300],rings:[{box:'edit',at:.4}]},
 {say:'A Pesquisa de Clima mostra a satisfação da equipe, por unidade e por função.',shot:'m-clima',focus:[0,60,1280,300],rings:[{box:'flt',at:.45}]},
 {say:'E o Termômetro das gravações mostra a última postagem de cada modalidade de aulas coletivas, para saber o que precisa gravar.',shot:'m-hub',focus:'funcionarios|marketing',rings:[{box:'marketing',at:.45,label:'Termômetro'}]},
 {say:'No Banco de funcionários ficam o cadastro e a foto da equipe, que aparecem na Hierarquia e na Qualidade dos professores.',shot:'m-func',focus:[0,180,1280,560],rings:[{box:'stats',at:.4}]}
 ]},
{id:'manuais',type:'tour',chapter:'Manuais',short:'Os três manuais ficam aqui',
 text:'No módulo Manuais você vê todos os tutoriais: o do marketing, o do gerente e o da recepção. Quando o sistema ganhar algo novo, um novo manual aparece ali.',
 beats:[
 {say:'No módulo Manuais você vê todos os tutoriais: o seu, o do gerente e o da recepção.',shot:'m-manuais',focus:'shelf',rings:[{box:'shelf',at:.4}]},
 {say:'Quando o sistema ganhar algo novo, um novo manual vai aparecer aqui.',focus:'shelf'}
 ]},
{id:'outro',type:'card',kind:'outro',chapter:'Resumo',short:'A rotina do marketing em cinco passos',
 items:['Atenda os pedidos no quadro','Mantenha o Acervo e o Mural em dia','Planeje no Calendário e nos Mapas','Registre o Instagram toda semana','Acompanhe as pesquisas'],bye:'Bom<br>trabalho!',
 text:'Atenda os pedidos no quadro, mantenha o Acervo e o Mural em dia, planeje no Calendário e nos Mapas, registre o Instagram toda semana e acompanhe as pesquisas.',
 beats:[
 {say:'Resumindo: atenda os pedidos no quadro, mantenha o Acervo e o Mural em dia, e planeje no Calendário e nos Mapas.'},
 {say:'Registre o Instagram toda semana, acompanhe as pesquisas, e qualquer dúvida fale com o administrador. Bom trabalho!'}
 ]}
]};
if(typeof module!=='undefined')module.exports=S;else window.SCENES=S;
})();
