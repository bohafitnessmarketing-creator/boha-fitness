/* Passos do tutorial interativo (ver tour.js).
   Cada tutorial tem: version (suba o número para mostrar de novo a todo mundo) e steps.
   Passo: { sel, title, text, pos, pad, wait:'click', roles:[...], skipRoles:[...], desktopOnly, late }.
   Sem "sel" o passo é um aviso no centro. Se o alvo não existe na tela da pessoa (ex.: botão só do gerente),
   o passo é pulado sozinho. */
(function(){
'use strict';
var $=function(s){return function(){return document.querySelector(s)}};
// primeiro elemento visível de "sel" cujo texto contém "t"
var T=function(sel,t){return function(){var a=document.querySelectorAll(sel);for(var i=0;i<a.length;i++){var e=a[i];if(e.textContent.toLowerCase().indexOf(t.toLowerCase())>=0&&e.getBoundingClientRect().width>1)return e}return null}};
// sobe "n" níveis a partir do primeiro elemento que casa com sel e contém o texto t
var UPT=function(sel,t,n){return function(){var e=T(sel,t)();while(e&&n-->0)e=e.parentElement;return e}};
// sobe até achar um contêiner largo (ex.: a faixa inteira dos meses)
var WIDE=function(sel,min){return function(){var e=document.querySelector(sel);for(var i=0;e&&i<6;i++){if(e.getBoundingClientRect().width>=(min||500))return e;e=e.parentElement}return e}};
var UP=function(sel,n){return function(){var e=document.querySelector(sel);while(e&&n-->0)e=e.parentElement;return e}};

/* ---------- tela inicial ---------- */
var HL={
 recepcao:[['rotina','Rotina da recepção','O seu checklist do dia, da abertura ao fechamento. Marque cada tarefa na hora, e o gerente acompanha.'],['central','Central Recepção','O recado entre os turnos: ID do aluno, plano e o que foi feito, para o próximo turno continuar de onde você parou.'],['acervo','Acervo de marketing','Artes e vídeos prontos de cada mês. Escolha, baixe e poste.'],['manuais','Manuais','Vídeos que ensinam a usar o sistema. Comece pelo da recepção.'],['artes','Criação de artes','Crie a arte do seu post com a identidade da Boha, em segundos.'],['solicitacoes','Solicitações ao marketing','Precisa de uma arte, vídeo, flyer ou cartaz? Peça por aqui e acompanhe a resposta.']],
 gerente:[['rotina','Rotina','O painel ao vivo do checklist de cada recepcionista da sua unidade.'],['central','Central Recepção','O recado da recepção para o próximo turno. Você responde, resolve e acompanha.'],['escalas','Escalas','Quem trabalha em cada turno, a escala da semana e do mês, com exportação para Excel.'],['solicitacoes','Solicitações ao marketing','Peça material ao marketing e acompanhe a resposta.'],['adm','Solicitações ao ADM','Fale com o Financeiro, o ADM ou o RH marcando o assunto.'],['reunioes','Reuniões','O calendário de reuniões do mês, com pauta e aviso no sino.']],
 marketing:[['solicitacoes','Solicitações ao marketing','O quadro com os pedidos das unidades. Os novos já chegam para o responsável padrão.'],['acervo','Acervo de marketing','Suba as artes e vídeos prontos de cada mês. As unidades baixam direto daqui.'],['instagram','Crescimento do Instagram','Toda sexta, registre 4 números de cada conta.'],['calendario','Calendário editorial','Organize as pautas e publicações por data, canal e responsável.']],
 dono:[['resultados','Resultados','Clientes, vendas e financeiro, comparando com o mesmo mês do ano passado.'],['compras','Compras & Manutenção','O que cada unidade precisa comprar ou consertar.'],['hierarquia','Hierarquia','O organograma da equipe.'],['manuais','Manuais','Vídeos que ensinam cada área do sistema.']],
 admin:[['acessos','Gestão de acessos','Libere, ajuste ou remova o acesso de cada pessoa. Só administradores veem esta área.'],['rotina','Rotina','O painel do checklist de cada unidade.'],['solicitacoes','Solicitações ao marketing','O quadro de pedidos das unidades.'],['manuais','Manuais','Os vídeos de todos os perfis.']]
};
function hubSteps(role){
 var c=function(k){return '#modules .card[data-key="'+k+'"]'};
 var st=[
  {title:'Bem-vindo ao sistema Boha!',text:'Vou te mostrar, em poucos passos, como a tela inicial funciona. Dá para sair quando quiser, e rever depois pelo botão ? no topo.'},
  {sel:'#modules .card',title:'Suas áreas',text:'Cada cartão é uma área do sistema. Você vê só as liberadas para o seu perfil, e o rodapé do cartão mostra um resumo ao vivo.',pos:'bottom'}
 ];
 (HL[role]||[['manuais','Manuais','Vídeos que ensinam a usar o sistema.']]).forEach(function(h){st.push({sel:c(h[0]),title:h[1],text:h[2],pos:'bottom'})});
 st.push({sel:'#catBar',title:'Por área',text:'"Todos" é o padrão. Clique numa área, como Gestão ou Equipe, para ver só os módulos dela. Os escondidos continuam atrás do botão de mostrar outras áreas.',pos:'bottom'});
 st.push({sel:'#moreBtn',title:'Outras áreas',text:'As áreas que você usa menos ficam escondidas aqui. Clique na seta para mostrá-las logo abaixo, e de novo para esconder.',pos:'top'});
 st.push({sel:c('checklist'),title:'A fazer',text:'Sua lista pessoal de tarefas, com aviso na hora marcada. Só você vê a sua.',pos:'bottom'});
 st.push({sel:'#hub [data-bell]',title:'Avisos',text:'O sininho avisa quando chega algo para você: um pedido, uma resposta ou um material novo.',pos:'bottom'});
 st.push({sel:'#hub .user',title:'Seu perfil',text:'Aqui aparecem o seu nome e o seu perfil de acesso. O botão Sair fica ao lado.',pos:'bottom'});
 st.push({sel:'#preview',title:'Prévia',text:'Passe o mouse sobre um cartão para ver aqui o que tem dentro dele.',pos:'left',desktopOnly:true});
 var first=(HL[role]||[['manuais']])[0];
 st.push({sel:c(first[0]),title:'Agora é com você!',text:'Clique em '+(first[1]||'uma área')+' para abrir. Na primeira vez em cada área aparece um tutorial como este. Para rever, use o botão ? no topo.',wait:'click',hint:'Clique no cartão destacado.',last:'Começar',pos:'bottom'});
 return st;
}

var TOURS={
hub:{version:1,steps:hubSteps},

/* ---------- módulos ---------- */
rotina:{version:1,steps:[
 {sel:'.hd',title:'Rotina',text:'As prioridades do dia, em blocos, da abertura ao fechamento. Cada pessoa vê o checklist da função dela.'},
 {sel:UP('.prog',1),title:'Seu progresso',text:'A barra mostra quanto do dia você já cumpriu. O gerente acompanha em tempo real.',pos:'bottom'},
 {sel:UP('[data-chk]',1),title:'Marque na hora',text:'Fez a tarefa? Marque a caixinha. O horário fica registrado.',pos:'bottom'},
 {sel:'.yn',title:'Sim ou Não',text:'Algumas tarefas fazem uma pergunta. Com Sim, informe o ID do aluno e a anotação. Com Não, a tarefa já fica concluída.',pos:'left'},
 {sel:T('.lnk','Anotação'),title:'Anotações',text:'Use + Anotação para registrar algo importante em qualquer tarefa. O gerente da unidade recebe um aviso.',pos:'top'},
 {sel:'.kpis',title:'Números do dia',text:'Quantas pessoas têm checklist, a média da equipe hoje e quem ainda não marcou nada.',pos:'bottom',roles:['gerente','admin','dono','marketing']},
 {sel:'.pcard',title:'Cada pessoa, ao vivo',text:'A barra mostra o progresso por bloco. Clique em Ver tarefas de hoje para conferir o que foi feito e a que horas.',pos:'top',roles:['gerente','admin','dono','marketing']},
 {sel:UP('input[type=date]',2),title:'Dias anteriores',text:'Pelo seletor de data você volta aos dias anteriores e vê o histórico dos últimos sete dias.',pos:'bottom',roles:['gerente','admin','dono','marketing']},
 {sel:T('[role=tab]','Checklists por função'),title:'Checklists por função',text:'Aqui ficam as tarefas de cada função. Cada pessoa recebe a lista da função dela.',pos:'bottom',roles:['gerente','admin','marketing']}
]},

central:{version:1,steps:[
 {sel:'.hd',title:'Central Recepção',text:'O recado entre os turnos da recepção. Só a recepção e o gerente da unidade veem.'},
 {sel:'#n_id',title:'ID do aluno',text:'Comece pelo ID do aluno, o número dele no Evo.',pos:'bottom'},
 {sel:'#n_plan',title:'Plano do aluno',text:'Escolha o plano: Boha Fit, Boha VIP Anual ou Boha Básico.',pos:'bottom'},
 {sel:'#n_act',title:'Tratativa',text:'Conte o que o aluno pediu, o que você fez e o que ficou combinado, para o próximo turno continuar.',pos:'top'},
 {sel:'.seg',title:'Abertos e resolvidos',text:'Veja o que está em aberto, o que já foi resolvido, ou tudo.',pos:'bottom'},
 {sel:'#q',title:'Busca',text:'Procure pelo ID do aluno, pela tratativa ou por quem registrou, e veja o histórico dele.',pos:'bottom'},
 {sel:'.post .btns',title:'Responder e resolver',text:'Responda no próprio registro e, quando o assunto acabar, marque como resolvido.',pos:'top'}
]},

artes:{version:1,steps:[
 {sel:'.hd',title:'Criação de artes',text:'Você escreve o texto, a Boha cria o fundo e aplica o logo e a identidade da marca.'},
 {sel:'#f_text',title:'Texto do post',text:'O texto sai na arte exatamente como você escrever, com os acentos.',pos:'right'},
 {sel:'#f_obj',title:'Objetivo',text:'Escolha o objetivo do post, como promoção, aviso ou divulgação.',pos:'right'},
 {sel:'.fmts',title:'Formato',text:'Stories e Reels (9:16), feed (4:3) ou TV e telas (16:9).',pos:'right'},
 {sel:'#go',title:'Gerar arte',text:'Clique para gerar. Cada geração usa 1 das suas artes do dia. Ajustar texto e posição não gasta.',pos:'right'},
 {sel:'[class*=quota]',title:'Suas artes de hoje',text:'Aqui você vê quantas artes ainda pode criar hoje. O limite volta amanhã.',pos:'bottom'}
]},

acervo:{version:1,steps:[
 {sel:'.hd',title:'Acervo de marketing',text:'Artes, vídeos e impressos prontos, separados por mês. Escolha, baixe e poste.'},
 {sel:WIDE('.mb',500),title:'Escolha o mês',text:'Clique no mês para ver o material daquele período. O ponto amarelo mostra que tem novidade.',pos:'bottom'},
 {sel:UP('#f_q',1),title:'Filtros e busca',text:'Filtre por tipo (artes, vídeos, impressos) e por unidade, ou busque pelo título ou campanha.',pos:'bottom'},
 {sel:'.card',title:'O material',text:'Cada cartão é um material. Clique nele para ver todos os arquivos e a legenda sugerida.',pos:'right'},
 {sel:'.card .dl',title:'Baixar',text:'Um clique baixa o formato que você precisar: feed, story ou 16:9.',pos:'top'},
 {sel:'[data-new]',title:'Novo material',text:'Para o marketing: suba um material, publique e avise gerentes e recepção no sino.',pos:'bottom'}
]},

solicitacoes:{version:1,steps:[
 {sel:'.hd',title:'Solicitações ao marketing',text:'Peça arte, vídeo, flyer, cartaz ou depoimento ao marketing e acompanhe a resposta.'},
 {sel:'[data-new]',title:'Nova solicitação',text:'Clique aqui para pedir. Seu nome e sua unidade entram sozinhos. Você escolhe o tipo, descreve e informa o prazo.',pos:'bottom'},
 {sel:'.kpis',title:'Números',text:'Um resumo dos pedidos: novos, em andamento, atrasados e concluídos.',pos:'bottom'},
 {sel:'.board',title:'O quadro',text:'Os pedidos andam por quatro colunas: novas, em andamento, aguardando solicitante e concluídas. Clique num pedido para abrir.',pos:'top',roles:['marketing','admin']},
 {sel:'.mygrid',title:'Seus pedidos',text:'Aqui ficam os seus pedidos. Clique em um para ver a conversa com o marketing e o andamento.',pos:'top',skipRoles:['marketing','admin']},
 {sel:UP('#f_kind',1),title:'Filtros',text:'Filtre por situação, tipo ou busque por título.',pos:'bottom'},
 {sel:'[data-new]',title:'Vamos ver o formulário',text:'Clique em Nova solicitação para ver como se faz um pedido. Nada é enviado: é só um passeio.',wait:'click',hint:'Clique em Nova solicitação.',pos:'bottom'},
 {sel:'#n_kinds',title:'O que você precisa?',text:'Escolha o tipo: arte, vídeo, flyer, cartaz, depoimento ou outro.',pos:'bottom',late:true},
 {sel:'#n_title',title:'Título e descrição',text:'Dê um título e descreva o pedido: texto, medidas, onde será usado, referências.',pos:'bottom',late:true},
 {sel:'#n_date',title:'Para quando?',text:'Informe o prazo. Se não puder esperar, marque É urgente.',pos:'top',late:true},
 {sel:'#n_send',title:'Enviar',text:'Quando estiver pronto, clique em Enviar solicitação. O marketing recebe na hora. Agora vamos fechar este formulário.',pos:'top',late:true,last:'Fechar formulário',cleanup:function(){var d=document.getElementById('ndlg');if(d&&d.open)d.close()}}
]},

escalas:{version:1,steps:[
 {sel:'.hd',title:'Escalas',text:'Quem trabalha em cada turno, a escala da semana e do mês, as horas e a cobertura.'},
 {sel:'.seg',title:'Hoje, semana e mês',text:'Troque entre a escala de hoje, a da semana e a do mês.',pos:'bottom'},
 {sel:'.panel',title:'Quem está hoje',text:'Veja quem está em cada turno, com a foto que vem do Banco de funcionários.',pos:'top'},
 {sel:T('[role=tab]','Escala da semana'),title:'Veja a semana',text:'Agora clique em Escala da semana para ver como se monta a escala.',wait:'click',hint:'Clique em Escala da semana.',pos:'bottom'},
 {sel:'[data-copyprev]',title:'Copiar a semana anterior',text:'Para ganhar tempo, copie a semana anterior com um clique.',pos:'bottom',late:true},
 {sel:'[data-export]',title:'Exportar para Excel',text:'Baixe a escala em Excel ou imprima.',pos:'bottom',late:true}
]},

funcionarios:{version:1,steps:[
 {sel:'.hd, h1',title:'Banco de funcionários',text:'O cadastro oficial da equipe, por unidade. Escalas, Hierarquia e fotos nascem daqui.'},
 {sel:T('button','Adicionar pessoa'),title:'Adicionar pessoa',text:'Cadastre nome, função exata, unidade e foto. Quem atende as três unidades fica em Todas as unidades.',pos:'bottom'},
 {sel:'.card',title:'Cada pessoa',text:'Clique em Editar para mudar cadastro, função ou foto.',pos:'bottom'},
 {sel:'[data-dup]',title:'Duplicar',text:'Quem trabalha em outra função ou outra unidade? Duplique o cadastro e ajuste.',pos:'bottom'},
 {sel:T('button','Ex-funcionários'),title:'Ex-funcionários',text:'Quem sai da equipe vai para cá, sem perder o histórico.',pos:'bottom'}
]},

talentos:{version:1,steps:[
 {sel:'.hd, h1',title:'Banco de talentos',text:'Os candidatos respondem ao processo seletivo pelo celular e as respostas chegam aqui.'},
 {sel:'[data-links]',title:'Link do formulário',text:'Copie o link da sua unidade e mande por WhatsApp.',pos:'bottom'},
 {sel:'.kpis, .stats',title:'Etapas em números',text:'Novos, entrevista, banco de talentos e contratados.',pos:'bottom'},
 {sel:'#grid > *',title:'Cada candidato',text:'A nota automática já vem calculada. Falta você ler as respostas abertas e dar a nota delas.',pos:'right'},
 {sel:'.seg',title:'Mova de etapa',text:'Depois, mova o candidato: entrevista, banco de talentos, contratado ou descartado.',pos:'bottom'}
]},

compras:{version:1,steps:[
 {sel:'h1, .hd',title:'Compras & Manutenção',text:'O que cada unidade precisa comprar ou consertar, com foto, link, valor e prioridade.'},
 {sel:T('button','Nova solicitação'),title:'Nova solicitação',text:'Registre o item, a área, a prioridade e, se quiser, foto e link.',pos:'bottom'},
 {sel:'.kpis',title:'O painel',text:'O que está em aberto, o que é urgente e o valor já conhecido.',pos:'bottom'},
 {sel:UPT('h2, h3','Checklist por área',2),title:'Checklist por área',text:'Cada área da academia mostra o andamento dos pedidos: pendente, comprado, recebido.',pos:'top',late:true}
]},

mural:{version:1,steps:[
 {sel:'.hd, h1',title:'Mural do mês',text:'O quadro de avisos da rede em versão digital: uma folha para cada porta-folha.'},
 {sel:'.board',title:'As folhas',text:'Anexe a foto de cada folha: arraste a imagem para ela ou toque na folha.',pos:'right'},
 {sel:'.slot',title:'Nota da folha',text:'Em cada folha você pode escrever uma nota para lembrar o que falta produzir.',pos:'right'},
 {sel:'.nav',title:'Mudar de mês',text:'Use as setas para ver o mês anterior ou planejar o próximo.',pos:'bottom'}
]},

'calendario-editorial':{version:1,steps:[
 {sel:'.hd, h1',title:'Calendário editorial',text:'Organize pautas e publicações por data, canal e responsável.'},
 {sel:T('button','Nova pauta'),title:'Nova pauta',text:'Crie uma pauta aqui, ou toque no + de um dia do calendário.',pos:'bottom'},
 {sel:'.ideas',title:'Ideias',text:'Guarde links e ideias soltas e transforme em pauta quando fizer sentido.',pos:'left'},
 {sel:'.month',title:'O calendário',text:'Feriados e datas especiais já aparecem marcados. Clique num dia para ver ou criar pautas.',pos:'top'}
]},

instagram:{version:3,steps:[
 {sel:'.hd, h1',title:'Crescimento do Instagram',text:'Toda sexta-feira, 4 números de cada conta: visualizações, interações, atividade do perfil e seguidores.'},
 {sel:'.wk',title:'Situação da semana',text:'Verde: em dia, com a data do próximo registro. Amarelo: hoje é sexta. Vermelho: passou da semana e não foi preenchido.',pos:'bottom'},
 {sel:'#how',title:'Passo a passo',text:'Pelo computador: Instagram da unidade → Painel profissional → nas 4 seções, selecione Últimos 7 dias e copie os números.',pos:'bottom'},
 {sel:T('button','Registrar sexta'),title:'Registrar sexta',text:'Digite aqui os 4 números copiados do Instagram.',pos:'bottom'},
 {sel:'.kpis',title:'Os números',text:'Cada cartão compara com o mês anterior.',pos:'bottom'},
 {sel:'.chartbox',title:'O gráfico',text:'A evolução semana a semana. Dá para trocar o indicador, o mês e o ano.',pos:'top'}
]},

relatorio:{version:1,steps:[
 {sel:'.hd, h1',title:'Relatório diário',text:'Aqui você registra, no dia, o que vendeu e o que conseguiu: contratos, avaliações e indicações.'},
 {sel:'.kpis',title:'Seu dia em números',text:'Cada cartão mostra quantos você já registrou e quantos a equipe da unidade registrou. Clique num cartão para registrar.',pos:'bottom'},
 {sel:'.panel [data-new]',title:'Registrar',text:'Contrato: nome, ID, telefone, idade, se é rematrícula (com plano antigo e motivo), se é ex-aluno e por onde conheceu. Avaliação: ID, nome e quem fez. Indicação: quem indicou e os indicados com telefone.',pos:'left'},
 {sel:'.items, .empty',title:'Registros do dia',text:'Você vê os registros das colegas para se acompanharem, mas só edita os seus.',pos:'top'},
 {sel:'[data-mytag]',title:'Minha etiqueta',text:'Escolha seu nome curto e sua cor. Ela aparece nos seus registros e agendamentos.',pos:'bottom'}
]},
agenda:{version:1,steps:[
 {sel:'.hd, h1',title:'Agendamentos',text:'O calendário do mês com quem vai à unidade. Todo mundo vê todos os agendamentos.'},
 {sel:'.leg',title:'Etiquetas',text:'Cada consultora tem uma cor. Clique numa etiqueta para ver só os agendamentos dela.',pos:'bottom'},
 {sel:'.cal',title:'O mês',text:'Clique num dia para ver os agendamentos dele ao lado. Cada faixa mostra o horário e o nome.',pos:'right'},
 {sel:'.hd [data-new]',title:'Agendar',text:'Informe nome, telefone, dia, horário e a consultora que agendou. Depois marque compareceu, faltou ou cancelado.',pos:'bottom'}
]},
relcentral:{version:1,steps:[
 {sel:'.hd, h1',title:'Central de relatórios',text:'Quanto cada recepcionista da unidade registrou, por dia, semana ou mês.'},
 {sel:'.kpis',title:'Totais do período',text:'Contratos, avaliações, indicações e pontos da equipe, comparados com o período anterior.',pos:'bottom'},
 {sel:'.rank',title:'Ranking da equipe',text:'Posição, barras e variação de cada pessoa. Troque entre Geral, Contratos, Avaliações e Indicações. Empates dividem a posição.',pos:'top'},
 {sel:'table',title:'Por recepcionista',text:'Toque numa linha para ver cada registro dela, com telefone e detalhes.',pos:'top'}
]},
agcentral:{version:1,steps:[
 {sel:'.hd, h1',title:'Central de agendamentos',text:'Todos os agendamentos da unidade, por consultora, com o comparecimento.'},
 {sel:'.kpis',title:'Números do período',text:'Agendados, compareceram, faltaram e a taxa de comparecimento.',pos:'bottom'},
 {sel:'.rank',title:'Por consultora',text:'Quem mais agendou e quantos vieram.',pos:'top'}
]},

checklist:{version:1,steps:[
 {sel:'.hd, h1',title:'A fazer',text:'Sua lista pessoal de tarefas. Só você vê a sua.'},
 {sel:'#nTitle',title:'Anote a tarefa',text:'Escreva o que precisa fazer e clique em Adicionar.',pos:'bottom'},
 {sel:'#addForm',title:'Quando fazer',text:'Escolha hoje, amanhã, outro dia ou sem data, e uma hora para receber o aviso.',pos:'bottom'},
 {sel:'.task',title:'Suas tarefas',text:'Marque ao concluir. Tarefas vindas de pedidos ao marketing aparecem aqui com o prazo do pedido.',pos:'bottom'}
]},

manuais:{version:1,steps:[
 {sel:'.man, .back',title:'Manuais',text:'Os vídeos de como usar o sistema. Os do seu perfil aparecem primeiro.',pos:'bottom'},
 {sel:'.chap',title:'Capítulos',text:'Clique num capítulo para pular direto para o assunto.',pos:'left'},
 {sel:'video',title:'O vídeo',text:'As legendas já estão no vídeo, dá para assistir sem som.',pos:'right'}
]},

mapas:{version:1,steps:[
 {sel:'.hd, h1',title:'Mapas mentais',text:'Planeje campanhas, pautas e estratégias em equipe. Todo o marketing edita os mesmos mapas.'},
 {sel:T('button','Novo mapa'),title:'Novo mapa',text:'Comece do zero ou use um modelo pronto: campanha, funil, SWOT e 5W2H.',pos:'bottom'},
 {sel:T('button','Backup'),title:'Backup e lixeira',text:'Faça backup de um mapa. O que você apagar fica 30 dias na lixeira.',pos:'top'}
]},

'pesquisa-nps':{version:1,steps:[
 {sel:'.hd, h1',title:'Pesquisa de NPS',text:'O quanto os alunos recomendam a Boha, por unidade.'},
 {sel:'#unitFilter',title:'Filtros',text:'Veja todas as unidades ou uma só, e escolha o período.',pos:'bottom'},
 {sel:T('button','Registrar resposta'),title:'Registrar resposta',text:'Lance as respostas anônimas, sem nome nem contato.',pos:'bottom'}
]},

adm:{version:1,steps:[
 {sel:'.hd',title:'Solicitações ao ADM',text:'Fale com o Financeiro, o ADM ou o RH. Você marca o assunto, descreve o pedido e acompanha a resposta por aqui.'},
 {sel:'.tabs',title:'Uma aba para cada assunto',text:'O painel separa os pedidos em Financeiro, ADM e RH. Clique na aba para ver só aquele assunto.',pos:'bottom'},
 {sel:'.kpis',title:'Os números',text:'O resumo dos pedidos: o que está em aberto e o que já foi concluído. Quem atende vê também as atrasadas e as urgentes, e os números seguem a aba escolhida.',pos:'bottom'},
 {sel:'.board',title:'O quadro',text:'Os pedidos andam por quatro colunas: novas, em andamento, aguardando solicitante e concluídas. Quem é editor arrasta o cartão ou abre o pedido para responder.',pos:'top'},
 {sel:'.mygrid',title:'Seus pedidos',text:'Aqui ficam os seus pedidos. Clique em um para ver a conversa e o andamento.',pos:'top'},
 {sel:'details.eq',title:'Equipe de atendimento',text:'Só o administrador vê esta área: escolha quem atende cada assunto e quem tem acesso de editor (atende) ou de visualizador (só vê).',pos:'top'},
 {sel:'[data-new]',title:'Vamos ver o formulário',text:'Clique em Nova solicitação para ver como se faz um pedido. Nada é enviado: é só um passeio.',wait:'click',hint:'Clique em Nova solicitação.',pos:'bottom'},
 {sel:'#n_kinds',title:'Marque o assunto',text:'Financeiro, ADM ou RH. É a etiqueta que leva o pedido para a aba certa.',pos:'bottom',late:true},
 {sel:'#n_who2',title:'Quem vai atender',text:'Ao marcar o assunto, aparece o nome de quem recebe o pedido. Ela já recebe o aviso e a tarefa no A fazer.',pos:'bottom',late:true},
 {sel:'#n_title',title:'Título e descrição',text:'Dê um título e descreva o pedido: o que aconteceu, valores, datas e o que precisa ser feito.',pos:'bottom',late:true},
 {sel:'#n_send',title:'Enviar',text:'Pode anexar imagem, PDF, Excel ou Word. Quando estiver pronto, clique em Enviar solicitação. Agora vamos fechar este formulário.',pos:'top',late:true,last:'Fechar formulário',cleanup:function(){var d=document.getElementById('ndlg');if(d&&d.open)d.close()}}
]},

reunioes:{version:1,steps:[
 {sel:'.hd',title:'Reuniões',text:'O calendário de reuniões do mês, com dia, horário, local e pauta.'},
 {sel:'.next',title:'A próxima reunião',text:'Fica sempre no topo. A etiqueta mostra se é hoje, amanhã ou em quantos dias, e fica laranja quando está chegando.',pos:'bottom'},
 {sel:'.cal',title:'O mês',text:'Cada reunião aparece no seu dia, com o horário. Use as setas para mudar de mês e Hoje para voltar. Clique no dia para ver a pauta.',pos:'right',desktopOnly:true},
 {sel:'#daybox',title:'O dia escolhido',text:'Aqui aparecem as reuniões do dia que você clicou, com a pauta resumida.',pos:'left',desktopOnly:true},
 {sel:'#upbox',title:'Próximas reuniões',text:'A lista das próximas, em ordem. O sino também avisa no dia anterior e no dia da reunião.',pos:'left'},
 {sel:'[data-new]',title:'Vamos ver o formulário',text:'Clique em Nova reunião para ver como se marca. Nada é salvo: é só um passeio.',wait:'click',hint:'Clique em Nova reunião.',pos:'bottom'},
 {sel:'#m_title',title:'Título, dia e horário',text:'Escreva o título e escolha a data e o horário de início e de fim.',pos:'bottom',late:true},
 {sel:'#m_agenda',title:'Pauta',text:'Um assunto por linha. Quem abrir a reunião vê a pauta numerada.',pos:'top',late:true},
 {sel:'#m_save',title:'Salvar',text:'Ao salvar, administradores, donos e gerentes recebem o aviso. Depois da reunião, volte aqui para marcar como realizada e escrever a ata. Agora vamos fechar este formulário.',pos:'top',late:true,last:'Fechar formulário',cleanup:function(){var d=document.getElementById('mdlg');if(d&&d.open)d.close()}}
]},

'avaliacao-professores':{version:1,steps:[
 {sel:'.hd, h1',title:'Qualidade dos professores',text:'Como os alunos avaliaram cada professor, por unidade.'},
 {sel:'#surveyMonth',title:'Pesquisa do mês',text:'Escolha o mês da pesquisa.',pos:'bottom'},
 {sel:'#search',title:'Busca',text:'Procure um professor pelo nome.',pos:'bottom'}
]}
};
window.BOHA_TOURS=TOURS;
})();
