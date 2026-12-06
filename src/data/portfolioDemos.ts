export const PORTFOLIO_DEMOS = [
  {
    id: 'cora-valadares',
    title: 'Cora Valadares',
    type: 'Site institucional · Nutrição',
    description:
      'Um site para consultório de nutrição que apresenta a abordagem de atendimento, responde a dúvidas frequentes e demonstra o fluxo de agendamento.',
    image: '/portfolio/cora-valadares/assets/img/og.jpg',
    link: '/portfolio/cora-valadares/index.html',
  },
  {
    id: 'manha-solar',
    title: 'Manhã Solar',
    type: 'Site institucional · Energia solar',
    description: 'Página para uma empresa de energia solar residencial, com apresentação da instalação, simulador de economia e pedido de visita técnica simulado.',
    image: '/portfolio/manha-solar/assets/img/abertura-fim.webp',
    link: '/portfolio/manha-solar/index.html',
  },
  {
    id: 'estudio-mola',
    title: 'Estúdio Mola',
    type: 'Site institucional · Fisioterapia e Pilates',
    description: 'Página para um estúdio de fisioterapia e Pilates, com detalhes da primeira avaliação, opções de atendimento e formulário de agendamento simulado.',
    image: '/portfolio/estudio-mola/assets/video/abertura-fim.jpg',
    link: '/portfolio/estudio-mola/index.html',
  },
  {
    id: 'estudio-cal',
    title: 'Estúdio Cal',
    type: 'Site institucional · Arquitetura de interiores',
    description: 'Portfólio de arquitetura de interiores com galeria de ambientes, visualização 3D e formulário de briefing simulado.',
    image: '/portfolio/estudio-cal/assets/img/abertura-fim.webp',
    link: '/portfolio/estudio-cal/index.html',
  },
] as const;

export const PORTFOLIO_DEMO_FEATURES: Record<(typeof PORTFOLIO_DEMOS)[number]['id'], string[]> = {
  'cora-valadares': ['Atendimento e perguntas frequentes', 'Agendamento simulado'],
  'manha-solar': ['Apresentação da instalação', 'Simulador de economia', 'Visita técnica simulada'],
  'estudio-mola': ['Avaliação e modalidades', 'Agendamento simulado'],
  'estudio-cal': ['Galeria de ambientes', 'Visualização 3D', 'Briefing simulado'],
};
