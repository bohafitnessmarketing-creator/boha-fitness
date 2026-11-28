// Roteiro e direção do vídeo "Tutorial do sistema Boha — Recepção".
// say = texto falado (sem acentos especiais de sigla), cap = legenda (se diferente).
// Tempos "at" são frações (0 a 1) da duração da narração daquela cena.
// focus: nome de caixa da tela atual ('a|b' une caixas), [x,y,w,h] ou 'top'.
(function(){
const S={
voice:'coral',
instructions:'Fale em português do Brasil, com sotaque brasileiro natural. Tom caloroso, claro e animado, ritmo moderado, como uma colega de equipe ensinando uma pessoa nova com paciência e simpatia. Faça pausas curtas entre as frases.',
title:'Sistema Boha · Tutorial da recepção',
scenes:[
{id:'intro',type:'card',kind:'intro',chapter:'Boas-vindas',short:'O que é o sistema e para que ele serve',
 text:'O sistema interno da Boha reúne, em um só lugar, a rotina do seu turno, o recado para o próximo turno, a criação de artes e os pedidos ao marketing.',
 beats:[
 {say:'Oi! Eu vou te mostrar, em poucos minutos, como funciona o sistema interno da Boha no dia a dia da recepção.'},
 {say:'É por ele que você organiza o seu turno, passa recado para o próximo turno e fala com o marketing, tudo em um só lugar.'}
 ]},
{id:'entrar',type:'tour',chapter:'Como entrar',short:'Acesso pelo site e visão geral das áreas',
 text:'No menu do site da Boha, clique em Mais e depois em Área da equipe. Entre com o e-mail e a senha liberados pelo gerente. No primeiro acesso, use Criar meu primeiro acesso e confirme o e-mail recebido. Na tela inicial, cada cartão é uma área e o sininho mostra os avisos.',
 beats:[
 {say:'Para entrar, abra o site da Boha. No menu lá em cima, clique em Mais e depois em Área da equipe.',shot:'site-1',focus:[0,0,1280,330],rings:[{box:'mais',at:.4,until:.62,label:'Mais'},{box:'link',at:.78,label:'Área da equipe'}],cursor:{to:'mais',at:.45},click:{at:.55},swap:{to:'site-2',at:.6},cursor2:{to:'link',at:.85},click2:{at:.93}},
 {say:'Digite o e-mail e a senha que o seu gerente liberou para você, e clique em Entrar.',shot:'login',focus:'form',rings:[{box:'email',at:.2,until:.45},{box:'pass',at:.45,until:.7},{box:'enter',at:.7,label:'Entrar'}],cursor:{to:'enter',at:.78},click:{at:.88}},
 {say:'Se for o seu primeiro acesso, clique em Criar meu primeiro acesso e confirme o e-mail que você vai receber.',focus:'form',rings:[{box:'first',at:.4,label:'Primeiro acesso'}],cursor:{to:'first',at:.5}},
 {say:'Pronto! Esta é a tela inicial. Cada cartão é uma área do sistema, e você vê só as áreas liberadas para a recepção.',shot:'hub',focus:'checklist|hierarquia|rotina|central',rings:[{box:'checklist|hierarquia|rotina|central',at:.3,until:.55},{box:'artes|solicitacoes|acervo|manuais',at:.62}],focus2:{to:'artes|solicitacoes|acervo|manuais',at:.55}},
 {say:'No sininho, no canto de cima, aparecem os avisos importantes, como a resposta do marketing ou do seu gerente.',focus:[0,0,1280,120],rings:[{box:'bell',at:.35,label:'Avisos'}],cursor:{to:'bell',at:.45}},
 {say:'Para abrir uma área, é só clicar no cartão. Vamos ver uma por uma?',focus:'rotina|central',cursor:{to:'rotina',at:.55},click:{at:.78}}
 ]},
{id:'rotina',type:'tour',chapter:'Rotina da recepção',short:'Seu checklist do dia, com Sim ou Não e anotações',
 text:'A Rotina é o seu checklist do dia, da abertura ao fechamento. Marque cada tarefa na hora, e o horário fica registrado. Em tarefas com pergunta, responda Sim ou Não: com Sim, informe o ID do aluno e a anotação; com Não, a tarefa já fica concluída. O botão Anotação avisa o gerente da unidade.',
 beats:[
 {say:'Na Rotina da recepção fica o seu checklist do dia, da abertura até o fechamento do expediente.',shot:'rotina-1',focus:[0,0,1280,576]},
 {say:'A barra amarela mostra o quanto do seu dia já foi feito, e o gerente acompanha tudo ao vivo.',focus:'hoje',rings:[{box:'hoje',at:.35}]},
 {say:'Fez a tarefa? Marque a caixinha na hora, que o horário fica registrado.',focus:'chkOpen',cursor:{to:'chkOpen',at:.5},click:{at:.65},swap:{to:'rotina-chk',at:.7},rings:[{box:'chkOpen',at:.3,until:.7}]},
 {say:'Algumas tarefas fazem uma pergunta, com resposta Sim ou Não. Por exemplo: há aluno com pagamento pendente?',shot:'rotina-chk',focus:[28,1120,1224,300],rings:[{box:'yn',at:.55,label:'Sim ou Não'}]},
 {say:'Se a resposta for Sim, informe o I D do aluno e escreva a anotação do que aconteceu. Depois é só salvar.',cap:'Se a resposta for Sim, informe o ID do aluno e escreva a anotação do que aconteceu. Depois é só salvar.',cursor:{to:'simA',at:.1},click:{at:.16},swap:{to:'rotina-2',at:.2},focus:'dlg',rings:[{box:'id',at:.3,until:.5,label:'ID do aluno'},{box:'obs',at:.5,until:.72,label:'Anotação'},{box:'save',at:.72}],swap2:{to:'rotina-3',at:.45}},
 {say:'Se a resposta for Não, a tarefa já fica concluída na hora. Simples assim.',swap:{to:'rotina-4',at:.1},focus:'answers',rings:[{box:'answers',at:.4}]},
 {say:'E em qualquer tarefa dá para usar o botão Anotação. Quando você anota, o gerente da sua unidade recebe um aviso.',swap:{to:'rotina-5',at:.05},focus:'tin|tsave',rings:[{box:'tin',at:.25,label:'Gerente é avisado'}]}
 ]},
{id:'central',type:'tour',chapter:'Central Recepção',short:'Recado entre turnos: ID do aluno, plano e tratativa',
 text:'A Central Recepção passa o bastão entre os turnos. Informe o ID do aluno, escolha o plano e escreva a tratativa: o que o aluno pediu, o que você fez e o que ficou combinado. O registro aparece para a recepção da unidade, que pode responder e marcar como resolvido. Só a recepção e o gerente da unidade veem.',
 beats:[
 {say:'A Central Recepção serve para passar o bastão entre os turnos. O que ficou pendente do dia anterior, o próximo turno já vê aqui.',shot:'central-1',focus:[0,0,1280,576],rings:[{box:'form',at:.5}]},
 {say:'Para registrar, informe o I D do aluno e escolha o plano dele.',cap:'Para registrar, informe o ID do aluno e escolha o plano dele.',focus:'id|plan',rings:[{box:'id',at:.25,until:.55,label:'ID do aluno'},{box:'plan',at:.55,label:'Plano do aluno'}]},
 {say:'Depois escreva a tratativa: o que o aluno pediu, o que você fez e o que ficou combinado.',swap:{to:'central-2',at:.1},focus:'form',rings:[{box:'act',at:.3,label:'Tratativa'}]},
 {say:'Clique em Registrar e pronto. O registro aparece na lista para toda a recepção da unidade.',focus:'form',cursor:{to:'reg',at:.35},click:{at:.45},swap:{to:'central-3',at:.5},rings:[{box:'reg',at:.2,until:.48}]},
 {say:'Quem chegar depois pode responder no próprio registro, e quando o assunto acabar, é só marcar como resolvido.',shot:'central-4',focus:'post',rings:[{box:'rf',at:.3,label:'Responder'}]},
 {say:'Só a recepção e o gerente da sua unidade enxergam esses registros.',shot:'central-1',focus:'foot',rings:[{box:'foot',at:.3}]}
 ]},
{id:'artes',type:'tour',chapter:'Criação de artes',short:'Crie arte para o seu post, com a marca da Boha',
 text:'Em Criação de artes, escreva o texto do post, escolha o objetivo e o formato (story ou feed). A Boha monta o fundo, coloca o logo e a identidade visual, e o texto fica exatamente como você escreveu. São cinco artes por dia, e ajustar texto e posição não gasta nenhuma. Depois é só baixar.',
 beats:[
 {say:'Na Criação de artes, você mesma cria a arte do seu post. Escreva o texto, escolha o objetivo e o formato, como story ou feed.',shot:'artes-1',focus:'form',rings:[{box:'text',at:.3,until:.5,label:'Texto do post'},{box:'obj',at:.5,until:.7},{box:'fmts',at:.72,label:'Formato'}]},
 {say:'Clique em Gerar arte. A Boha monta o fundo, coloca o logo e a identidade visual da marca, e o seu texto fica exatamente como você escreveu.',focus:'go',cursor:{to:'go',at:.2},click:{at:.3},swap:{to:'artes-2',at:.4},rings:[{box:'go',at:.1,until:.4}]},
 {say:'Aqui está a prévia da arte, no formato escolhido.',focus:[0,200,1280,576],rings:[{box:'prev',at:.3}]},
 {say:'Gostou? Clique em Baixar. Você tem cinco artes por dia, e ajustar texto e posição não gasta nenhuma.',focus:'quota|dl',rings:[{box:'quota',at:.55,label:'Suas artes de hoje'},{box:'dl',at:.2,until:.55,label:'Baixar'}],cursor:{to:'dl',at:.3}}
 ]},
{id:'acervo',type:'tour',chapter:'Acervo de marketing',short:'Artes prontas das campanhas de cada mês',
 text:'No Acervo, o marketing deixa as artes prontas das campanhas de cada mês. Escolha o mês, abra a arte e baixe no formato que precisar. Cada arte tem a legenda sugerida, pronta para copiar e colar.',
 beats:[
 {say:'No Acervo de marketing, o time de marketing deixa as artes prontas das campanhas de cada mês.',shot:'acervo-1',focus:[0,150,1280,576],rings:[{box:'months',at:.55,label:'Escolha o mês'}]},
 {say:'Encontrou a arte? Baixe no formato que você precisar, como feed ou story.',focus:'card1',rings:[{box:'card1',at:.3},{box:'dl1',at:.6}],cursor:{to:'dl1',at:.5}},
 {say:'Abrindo a arte, você ainda encontra a legenda sugerida, pronta para copiar e colar.',swap:{to:'acervo-2',at:.05},focus:'modal',rings:[{box:'cap',at:.5,label:'Copiar legenda'}],cursor:{to:'cap',at:.55}},
 {say:'Antes de pedir ou criar algo novo, dê uma olhada aqui. Talvez já esteja pronto.',shot:'acervo-1',focus:'grid'}
 ]},
{id:'solic',type:'tour',chapter:'Solicitações ao marketing',short:'Peça arte, vídeo, flyer ou cartaz e acompanhe',
 text:'Em Solicitações ao marketing, clique em Nova solicitação, escolha o tipo (arte, vídeo, flyer, cartaz, depoimento), dê um título, descreva o pedido e informe o prazo. Se for urgente, marque a opção. O pedido vai direto para o marketing, e você acompanha de Nova até Concluída.',
 beats:[
 {say:'Precisa de algo do marketing? Em Solicitações ao marketing, clique em Nova solicitação.',shot:'sol-1',focus:[0,100,1280,576],rings:[{box:'newbtn',at:.5,label:'Nova solicitação'}],cursor:{to:'newbtn',at:.6},click:{at:.8}},
 {say:'Escolha o que você precisa: arte, vídeo, flyer, cartaz ou depoimento.',swap:{to:'sol-2',at:.0},focus:'kinds',rings:[{box:'kinds',at:.3}]},
 {say:'Dê um título, descreva o pedido e diga para quando precisa. Se for urgente, marque a opção.',swap:{to:'sol-3',at:.1},focus:'dlg',rings:[{box:'title',at:.18,until:.38},{box:'desc',at:.38,until:.6},{box:'date',at:.6,until:.8,label:'Prazo'},{box:'urg',at:.8,label:'Urgente'}]},
 {say:'Clique em Enviar solicitação. O pedido vai direto para o marketing e já aparece na lista do time.',focus:'send',rings:[{box:'send',at:.45}],cursor:{to:'send',at:.4},click:{at:.55}},
 {say:'Você acompanha tudo por aqui, de nova até concluída, e se o marketing tiver alguma dúvida, responde no próprio pedido.',shot:'sol-1',focus:'list',rings:[{box:'list',at:.35}]}
 ]},
{id:'manuais',type:'tour',chapter:'Manuais',short:'Onde ficam vídeos como este',
 text:'Em Manuais ficam os vídeos como este. Sempre que o sistema ganhar algo novo, um novo manual aparece ali.',
 beats:[
 {say:'E por fim, os Manuais. É aqui que ficam vídeos como este.',shot:'manuais-1',focus:'video|chap',rings:[{box:'video',at:.4}]},
 {say:'Sempre que o sistema ganhar algo novo, um novo manual vai aparecer aqui para você.',focus:'chap',rings:[{box:'chap',at:.3,label:'Capítulos'}]}
 ]},
{id:'outro',type:'card',kind:'outro',chapter:'Resumo',short:'O dia da recepção em cinco passos',
 text:'Faça a sua rotina, registre na Central, crie artes, procure no Acervo e peça ao marketing quando precisar. Em caso de dúvida, fale com o seu gerente.',
 beats:[
 {say:'Resumindo: faça a sua rotina, registre na Central, crie artes, procure no Acervo e peça ao marketing quando precisar.'},
 {say:'Qualquer dúvida, fale com o seu gerente. Bom trabalho!'}
 ]}
]};
if(typeof module!=='undefined')module.exports=S;else window.SCENES=S;
})();
