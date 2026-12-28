// A sorte que a Madame Ratô lê para quem pega um bicho do The Animals Game. A cada captura ela sorteia uma.
export const SORTES = {
  avestruz: [
    'Olho gordo pode causar dor de barriga. Reflita melhor antes de julgar a vida alheia.',
    'Vejo um olho imenso sobre o seu destino. Pense menos e repare mais.',
  ],
  aguia: [
    'O que você procura já apareceu no horizonte. Procure com os olhos da alma.',
    'Uma bênção vem vindo a três quilômetros. A pé.',
    'Até a águia descansa a vista. Tire os olhos da tela e olhe bem longe.',
  ],
  burro: [
    'Quando seu corpo empacar, obedeça. É um guia espiritual botando a mão no seu ombro.',
    'Os astros pedem uma pausa. Aproveite para beber uma água.',
    'Sua intuição fincou os cascos. Não assine nada hoje.',
  ],
  borboleta: [
    'Pise descalço no novo ciclo. Seus pés vão saber o sabor verdadeiro.',
    'Onde você pousar, prove antes de ficar.',
    'Seu caminho tem gosto de mel. Mas olhe o chão mesmo assim.',
    'Seus pés sustentam sua missão na Terra. Seque bem entre os dedos.',
  ],
  cachorro: [
    'Uma boa alma já farejou você. Deixe a porta encostada.',
    'Sua marca no universo não se repete. Brilhe como a estrela única que você é.',
    'Os astros mandam passear. Meia hora de caminhada e a aura volta abanando o rabo.',
  ],
  cabra: [
    'Passado, presente e futuro na mesma vista. Só não olhe para trás.',
    'Nada chega pelas suas costas nesta lua. Nem o que você pediu.',
    'Olhe para os lados e gire o pescoço devagar. Tem energia parada aí desde terça.',
  ],
  carneiro: [
    'Um rosto antigo vai cruzar seu caminho. Ele lembra de você. Finja que também lembra.',
    'Cinquenta almas guardam o seu rosto. Uma delas vai chamar você hoje.',
    'Conte carneirinhos, não notificações. Deixe o celular longe da cama.',
  ],
  camelo: [
    'Vem poeira por aí. Feche dois olhos e confie no terceiro.',
    'No meio da tempestade, só você vai enxergar a saída.',
    'Você não é um camelo, então beba mais água.',
  ],
  cobra: [
    'O ar guarda um segredo. Respire fundo e segure a língua.',
    'Estique a coluna como quem troca de pele. O universo não fez você em formato de cadeira.',
  ],
  coelho: [
    'A fartura cresce em silêncio. Continue roendo pelas beiradas.',
    'Mastigue devagar. A pressa também desce pela garganta.',
  ],
  cavalo: [
    'A resposta vem em sonho. Pode ser na fila do banco.',
    'Você está há muito tempo na mesma posição. Levante e dê um trote até a janela.',
  ],
  elefante: [
    'Alguém distante chamou você. Seu pé já formigou.',
    'O chão pede gentileza. Use um sapato confortável e perdoe o bonito.',
  ],
  galo: [
    'Ainda está escuro, mas algo em você já sabe que amanheceu.',
    'Durma e acorde no mesmo horário. Seu galo interior agradece.',
  ],
  gato: [
    'Um cochilo de vinte minutos vai realinhar seus chakras. De duas horas, desalinha.',
  ],
  jacare: [
    'O jacaré troca de dente, você não. Passe o fio dental.',
  ],
  leao: [
    'Poupe a voz e beba água. Até o rei da selva descansa entre um rugido e outro.',
  ],
  macaco: [
    'No trabalho, só solte este galho quando o próximo chamar pelo seu nome.',
    'Vejo uma banana no seu caminho. Coma a fruta e cuidado com a casca.',
  ],
  porco: [
    'O que parece lama é proteção. A fartura vem logo atrás.',
    'O porco usa barro contra o sol. Você pode usar protetor solar.',
  ],
  pavao: [
    'Sua cor verdadeira só aparece na luz certa. Mude de cadeira.',
    'Abra a cauda e endireite os ombros. A coluna também quer ser admirada.',
  ],
  peru: [
    'Seu rosto vai revelar o segredo antes da boca.',
    'Sua aura ficou vermelha. Solte o ar bem devagar até ela voltar ao azul.',
  ],
  touro: [
    'O pano que balança na sua frente é ilusão. Não corra atrás.',
    'Conte até dez antes de bufar. Seu coração também está ouvindo.',
  ],
  tigre: [
    'Li as suas listras. Nenhum outro caminho no mundo é igual.',
    'Sua pele guarda mensagens. Se surgir uma pinta nova, mostre para o dermatologista.',
  ],
  urso_pardo: [
    'Recolha-se sem culpa. Sua força está guardada na caverna.',
    'Você não precisa hibernar, mas oito horas por noite já impressionam os astros.',
  ],
  veado: [
    'Deixe cair o que pesa na sua cabeça. Na primavera nasce maior.',
    'Você carrega uma galhada invisível. Solte os ombros e desencoste a língua do céu da boca.',
  ],
  vaca: [
    'Uma alma gêmea pasta perto de você. Leve um lanche.',
    'Ligue para uma amizade antiga. Conversa boa também é remédio, só não substitui o médico.',
  ],
};
export const sorteDe = t => { const l = SORTES[t] || ['']; return l[Math.floor(Math.random() * l.length)]; };
