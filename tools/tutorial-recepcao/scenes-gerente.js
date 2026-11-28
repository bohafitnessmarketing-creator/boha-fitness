// Roteiro do vídeo "Sistema Boha — Tutorial do gerente". Mesmas regras de scenes.js.
(function(){
const S={
voice:'coral',
instructions:'Fale em português do Brasil, com sotaque brasileiro natural. Tom caloroso, claro e animado, ritmo moderado, como uma colega de equipe ensinando uma pessoa nova com paciência e simpatia. Faça pausas curtas entre as frases.',
title:'Sistema Boha · Tutorial do gerente',
scenes:[
{id:'intro',type:'card',kind:'intro',chapter:'Boas-vindas',short:'O que você vai ver neste tutorial',
 cardTitle:'Tutorial do <b>sistema</b><br><b style="color:#fff">do gerente</b>',cardSub:'Equipe, escala, rotina e pedidos da sua unidade',
 chips:['Rotina','Central Recepção','Escalas','Banco de funcionários','Hierarquia','Banco de talentos','Compras','Marketing'],
 text:'Este tutorial mostra como o gerente acompanha a equipe, a escala e os pedidos da unidade pelo sistema da Boha.',
 beats:[
 {say:'Oi! Este tutorial é para você, gerente de unidade. Em poucos minutos você vai ver como acompanhar a sua equipe, a escala e os pedidos pelo sistema da Boha.'},
 {say:'Vamos passar pelas áreas que você usa no dia a dia, uma por uma.'}
 ]},
{id:'entrar',type:'tour',chapter:'Como entrar e visão geral',short:'Acesso, tela inicial, avisos e A fazer',
 text:'O acesso é pelo site da Boha, no menu Mais, em Área da equipe, com o e-mail e a senha liberados pelo administrador. A tela inicial mostra as áreas do gerente, cada uma com um resumo ao vivo. O sininho traz os avisos e, quem cuida de mais de uma unidade, escolhe qual ver. Em A fazer fica a sua lista pessoal.',
 beats:[
 {say:'O acesso é pelo site da Boha: menu Mais, Área da equipe. Você entra com o e-mail e a senha que o administrador liberou para você.',shot:'site-2',focus:[0,0,1280,330],rings:[{box:'link',at:.55,label:'Área da equipe'}],cursor:{to:'link',at:.62},click:{at:.75}},
 {say:'Esta é a sua tela inicial, com as áreas do gerente. Cada cartão já mostra um resumo ao vivo, como os pedidos em aberto de compras.',shot:'g-hub',focus:'resultados|compras|escalas|rotina',rings:[{box:'compras',at:.5,label:'Resumo ao vivo'}]},
 {say:'No sininho você recebe os avisos, como quando a recepção faz uma anotação numa tarefa da rotina.',focus:[0,0,1280,330],rings:[{box:'bell',at:.4,label:'Avisos'}],cursor:{to:'bell',at:.5}},
 {say:'Se você cuida de mais de uma unidade, aparece um seletor para escolher qual ver, ou todas ao mesmo tempo.',focus:[0,0,1280,330]},
 {say:'E em A fazer fica a sua lista pessoal de tarefas, com aviso na hora marcada. Só você vê a sua.',focus:'checklist|hierarquia',rings:[{box:'checklist',at:.5}]}
 ]},
{id:'rotina',type:'tour',chapter:'Rotina da recepção',short:'Painel ao vivo, anotações e checklists por função',
 text:'Na Rotina, o Painel de hoje mostra ao vivo o checklist de cada recepcionista: quantas pessoas têm checklist, a média da equipe e quem ainda não marcou nada. Abra Ver tarefas de hoje para conferir o que foi feito, a que horas e as respostas Sim ou Não. Em Anotações você registra observações que só você e o administrador veem. Pelo seletor de data, volte aos dias anteriores. Em Checklists por função ficam as tarefas de cada função, que você pode editar.',
 beats:[
 {say:'Na Rotina, o Painel de hoje mostra, ao vivo, como está o checklist de cada recepcionista da sua unidade.',shot:'g-rotina-1',focus:[0,230,1280,560],rings:[{box:'tabs',at:.5}]},
 {say:'No topo, você vê quantas pessoas têm checklist, a média da equipe hoje e quem ainda não marcou nada.',focus:'stats',rings:[{box:'k1',at:.25,until:.5},{box:'k3',at:.55,label:'Ainda sem marcação'}]},
 {say:'Cada pessoa aparece com a barra de progresso por bloco: abertura, atendimento, administrativo e fechamento.',focus:[28,560,1224,260],rings:[{box:[47,579,1186,185],at:.4}]},
 {say:'Clique em Ver tarefas de hoje para conferir o que foi feito, a que horas, e as respostas Sim ou Não.',focus:[28,560,1224,330],cursor:{to:'ver',at:.3},click:{at:.42},swap:{to:'g-rotina-2',at:.46},rings:[{box:'ver',at:.15,until:.46},{box:'det',at:.62}]},
 {say:'Em Anotações, você registra observações sobre a pessoa. Só você e o administrador enxergam.',focus:'notes',rings:[{box:'notes',at:.35,label:'Só você e o administrador'}]},
 {say:'Se a pessoa saiu da equipe, dá para excluir a recepcionista do painel.',focus:'del',rings:[{box:'del',at:.4}]},
 {say:'Pelo seletor de data, você volta aos dias anteriores e vê também a média dos últimos sete dias.',shot:'g-rotina-1',focus:[0,230,1280,560],rings:[{box:'dnav',at:.4,label:'Dias anteriores'}]},
 {say:'Em Checklists por função ficam as tarefas de cada função. Toda pessoa recebe o checklist da função dela: a recepção pelo acesso, e as demais pela posição na Hierarquia.',shot:'g-rotina-3',focus:[0,230,1280,560],rings:[{box:'tab2',at:.25,label:'Por função'},{box:'list',at:.6}]},
 {say:'Você pode editar cada tarefa e criar novas com o botão Nova tarefa.',focus:[28,230,1224,300],rings:[{box:'newtask',at:.4,label:'Nova tarefa'}]}
 ]},
{id:'central',type:'tour',chapter:'Central Recepção',short:'Recados da recepção: responder, resolver e excluir',
 text:'A Central Recepção funciona igual para o gerente: veja o recado que a recepção deixou para o próximo turno. Você pode responder, marcar como resolvido e excluir qualquer registro da unidade, e buscar pelo ID do aluno para ver o histórico dele.',
 beats:[
 {say:'A Central Recepção funciona igual para você: veja o que a recepção deixou de recado para o próximo turno.',shot:'g-central',focus:[0,640,1280,520],rings:[{box:'post1',at:.5}]},
 {say:'Você pode responder, marcar como resolvido e também excluir qualquer registro da sua unidade.',focus:'btns|post1',rings:[{box:'reply',at:.2,until:.45},{box:'resolve',at:.45,until:.7},{box:'del',at:.7,label:'Só gerente exclui'}]},
 {say:'E pela busca você encontra tudo pelo ID do aluno, com o histórico dele.',focus:[0,560,1280,360],rings:[{box:'search',at:.4,label:'ID do aluno'}]}
 ]},
{id:'escalas',type:'tour',chapter:'Escalas',short:'Escala de hoje, da semana e do mês, com Excel',
 text:'Em Escalas, a aba Hoje mostra quem está em cada turno, com a foto do Banco de funcionários, e o filtro de função mostra só uma área. Na Escala da semana você define manhã, tarde, noite ou folga de cada pessoa, copia a semana anterior e imprime. Na Escala do mês você enxerga o mês inteiro e exporta para Excel.',
 beats:[
 {say:'Em Escalas, a aba Hoje mostra quem está em cada turno, com a foto que vem do Banco de funcionários.',shot:'g-esc-1',focus:[0,200,1280,560],rings:[{box:'quem',at:.5}]},
 {say:'Use o filtro de função para ver só recepcionistas, professores ou outra área.',focus:[0,200,1280,300],rings:[{box:'funcs',at:.4,label:'Filtro de função'}]},
 {say:'Na Escala da semana você define o turno de cada pessoa: manhã, tarde, noite ou folga, e acompanha as horas.',shot:'g-esc-2',focus:[0,200,1280,580],rings:[{box:'tabs',at:.3}]},
 {say:'Para ganhar tempo, copie a semana anterior com um clique, ou imprima a escala.',focus:[600,300,680,200],rings:[{box:'copy',at:.4,label:'Copiar semana anterior'}]},
 {say:'Na Escala do mês você enxerga o mês inteiro, e pode exportar tudo para Excel.',shot:'g-esc-3',focus:[0,200,1280,580],rings:[{box:'exp',at:.5,label:'Exportar Excel'}],cursor:{to:'exp',at:.6}}
 ]},
{id:'funcionarios',type:'tour',chapter:'Banco de funcionários',short:'Cadastro da equipe, função exata, duplicar e modalidades',
 text:'O Banco de funcionários é o cadastro oficial da equipe por unidade, e dele saem escalas, Hierarquia e fotos. Em Adicionar pessoa, informe o nome, a função exata e a foto. Use Duplicar para quem tem outra função ou trabalha em outra unidade; quem atende as três unidades fica em Todas as unidades. Professores de aulas coletivas têm modalidades, e quem sai vai para Ex-funcionários.',
 beats:[
 {say:'O Banco de funcionários é o cadastro oficial da equipe, por unidade. Escalas, Hierarquia e fotos nascem dele.',shot:'g-func-1',focus:[0,180,1280,560],rings:[{box:'stats',at:.5}]},
 {say:'Para cadastrar, clique em Adicionar pessoa, escreva o nome, escolha a função exata na lista e, se quiser, coloque a foto.',focus:'add|stats',focus2:{to:'form',at:.3},cursor:{to:'add',at:.15},click:{at:.22},swap:{to:'g-func-2',at:.28},rings:[{box:'add',at:.1,until:.28},{box:'name',at:.4,until:.55},{box:'title',at:.55,until:.8,label:'Função exata'},{box:'photo',at:.8}]},
 {say:'Quem trabalha em outra função ou em outra unidade? Use Duplicar. E quem atende as três unidades fica em Todas as unidades.',shot:'g-func-1',focus:[28,420,1224,380],rings:[{box:'dup',at:.35,label:'Duplicar'}]},
 {say:'Professores de aulas coletivas ganham também as modalidades que dão aula, como zumba ou funcional.',focus:'fabi',rings:[{box:'fabi',at:.4,label:'Modalidades'}]},
 {say:'Quem sai da equipe vai para Ex-funcionários, sem perder o histórico.',focus:[0,180,1280,300],rings:[{box:'tabs',at:.4,label:'Ex-funcionários'}]}
 ]},
{id:'hierarquia',type:'tour',chapter:'Hierarquia',short:'Organograma ligado ao Banco de funcionários',
 text:'A Hierarquia mostra o organograma da sua unidade, montado a partir do Banco de funcionários. Para incluir alguém ou trocar de função, edite no Banco; na Hierarquia você define quem lidera cada área. A posição de cada pessoa define o checklist de rotina que ela recebe.',
 beats:[
 {say:'A Hierarquia mostra o organograma da sua unidade, montado a partir do Banco de funcionários.',shot:'g-hier',focus:[0,500,1280,560],rings:[{box:'org',at:.5}]},
 {say:'Para incluir alguém ou trocar de função, você edita no Banco. Aqui, na Hierarquia, você define quem lidera cada área.',focus:[0,200,1280,200],rings:[{box:'banner',at:.4,label:'Equipe vem do Banco'}]},
 {say:'E a posição de cada pessoa aqui define o checklist de rotina que ela recebe.',focus:[0,1050,1280,500],rings:[{box:[28,1090,1224,400],at:.45}]}
 ]},
{id:'talentos',type:'tour',chapter:'Banco de talentos',short:'Candidatos do processo seletivo, nota e etapas',
 text:'No Banco de talentos chegam os candidatos que respondem ao processo seletivo pelo celular, e você vê só a sua unidade. O botão Link do formulário copia o link para enviar por WhatsApp. Cada candidato recebe nota automática e você avalia as respostas abertas. Depois, mova o candidato de etapa: entrevista, banco de talentos ou contratado.',
 beats:[
 {say:'No Banco de talentos chegam os candidatos que respondem ao processo seletivo pelo celular. Você vê só a sua unidade.',shot:'g-tal',focus:[0,120,1280,560],rings:[{box:'stats',at:.5}]},
 {say:'Clique em Link do formulário para copiar o link da sua unidade e mandar por WhatsApp.',focus:[28,120,1224,420],rings:[{box:'link',at:.4,label:'Link por unidade'}],cursor:{to:'link',at:.5}},
 {say:'Cada candidato recebe uma nota automática. Falta você ler as respostas abertas e dar a nota delas.',focus:[0,300,1280,360],rings:[{box:'card',at:.4}]},
 {say:'Depois, mova o candidato de etapa: entrevista, banco de talentos ou contratado.',focus:[0,300,1280,360],rings:[{box:'tabs',at:.4,label:'Etapas'}]}
 ]},
{id:'compras',type:'tour',chapter:'Compras e Resultados',short:'Pedidos de compra e manutenção, e os números do EVO',
 text:'Em Compras e Manutenção, a unidade registra o que precisa comprar ou consertar; o painel mostra o que está em aberto, o que é urgente e o valor conhecido, e o checklist por área acompanha cada pedido até o recebimento. Em Resultados você acompanha clientes, vendas e financeiro com os dados do EVO importados uma vez por mês.',
 beats:[
 {say:'Em Compras e Manutenção, a sua unidade registra o que precisa comprar ou consertar.',shot:'g-compras',focus:[0,100,1280,560],rings:[{box:'newb',at:.5,label:'Nova solicitação'}]},
 {say:'O painel mostra o que está em aberto, o que é urgente e o valor já conhecido.',focus:'stats',rings:[{box:'stats',at:.4}]},
 {say:'O checklist por área acompanha o andamento de cada pedido, de pendente até recebido.',focus:[118,680,1044,520],rings:[{box:[118,687,1044,500],at:.4}]},
 {say:'E em Resultados você acompanha clientes, vendas e financeiro, com os dados do EVO importados uma vez por mês.',shot:'g-hub',focus:'resultados|compras',rings:[{box:'resultados',at:.45,label:'Números do EVO'}]}
 ]},
{id:'marketing',type:'tour',chapter:'Marketing: pedidos, artes e acervo',short:'Solicitações, Criação de artes e Acervo, igual à recepção',
 text:'Solicitações ao marketing, Criação de artes e Acervo funcionam igual ao da recepção: peça algo em Nova solicitação, crie a arte do seu post com a identidade da Boha (até cinco por dia) e baixe as artes prontas das campanhas no Acervo.',
 beats:[
 {say:'Pedidos ao marketing, Criação de artes e Acervo funcionam igual ao da recepção. Para pedir algo, abra Solicitações e clique em Nova solicitação.',shot:'sol-1',focus:[0,100,1280,576],rings:[{box:'newbtn',at:.65,label:'Nova solicitação'}],cursor:{to:'newbtn',at:.75}},
 {say:'Em Criação de artes, você escreve o texto e a Boha monta a arte com a identidade da marca. São até cinco por dia.',shot:'artes-2',focus:[0,150,1280,640],rings:[{box:'quota',at:.6,label:'Suas artes de hoje'}]},
 {say:'E no Acervo você baixa as artes prontas das campanhas de cada mês, com a legenda sugerida.',shot:'acervo-1',focus:[0,150,1280,576],rings:[{box:'months',at:.5,label:'Escolha o mês'}]}
 ]},
{id:'manuais',type:'tour',chapter:'Manuais',short:'Vídeos para todos os perfis',
 text:'Todos os perfis têm o módulo Manuais, onde ficam vídeos como este. Quando o sistema ganhar algo novo, um novo manual aparece ali.',
 beats:[
 {say:'Todos os perfis têm o módulo Manuais. É aqui que ficam vídeos como este.',shot:'g-manuais-2',focus:'shelf',rings:[{box:'shelf',at:.4}]},
 {say:'Quando o sistema ganhar algo novo, um novo manual vai aparecer aqui.',focus:'shelf'}
 ]},
{id:'outro',type:'card',kind:'outro',chapter:'Resumo',short:'A rotina do gerente em cinco passos',
 items:['Acompanhe rotina e central','Mantenha escala e equipe em dia','Cuide da hierarquia e dos talentos','Registre compras e manutenção','Peça ao marketing quando precisar'],bye:'Boa<br>gestão!',
 text:'Acompanhe a rotina e a central, mantenha a escala e a equipe em dia, e use compras e marketing quando precisar. Em caso de dúvida, fale com o administrador.',
 beats:[
 {say:'Resumindo: acompanhe a rotina e a central, mantenha a escala e a equipe em dia, e use compras e marketing quando precisar.'},
 {say:'Qualquer dúvida, fale com o administrador. Boa gestão!'}
 ]}
]};
if(typeof module!=='undefined')module.exports=S;else window.SCENES=S;
})();
