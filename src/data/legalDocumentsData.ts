import type { LegalPageId } from '../utils/legalRoutes';

export interface LegalSection {
  id: string;
  index: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  note?: string;
}

export interface LegalDocumentData {
  id: LegalPageId;
  kicker: string;
  title: string;
  subtitle: string;
  summary: string;
  updatedAt: string;
  referenceLaw: string;
  jurisdiction: string;
  companionId: LegalPageId;
  companionLabel: string;
  companionSummary: string;
  sections: LegalSection[];
}

export const LEGAL_DOCUMENTS: Record<LegalPageId, LegalDocumentData> = {
  privacidade: {
    id: 'privacidade',
    kicker: 'Governança & Proteção de Dados',
    title: 'Política de Privacidade',
    subtitle: 'Conformidade com a LGPD (Lei nº 13.709/2018)',
    summary:
      'Transparência sobre como a Agência KemaLab coleta, utiliza, armazena e protege os dados pessoais compartilhados em nosso site institucional, diagnósticos comerciais e canais de atendimento.',
    updatedAt: '29 de novembro de 2026',
    referenceLaw: 'LGPD · Lei nº 13.709/2018',
    jurisdiction: 'São Paulo, SP · Brasil',
    companionId: 'termos',
    companionLabel: 'Termos de Uso',
    companionSummary:
      'Consulte as condições de uso do site, propriedade intelectual das entregas e diretrizes de confidencialidade.',
    sections: [
      {
        id: 'controlador',
        index: '01',
        title: 'Controlador de Dados & Escopo',
        paragraphs: [
          'A Agência KemaLab, agência digital especializada em sites institucionais, landing pages de alta conversão, automação comercial e CRM sediada em São Paulo/SP, atua como Controladora dos dados pessoais tratados no âmbito deste site institucional e dos fluxos de atendimento comercial conduzidos em nossos canais oficiais.',
          'Esta Política aplica-se a visitantes do site, empresários, representantes comerciais e potenciais clientes que interagem com nossos formulários de diagnóstico, e-mail institucional ou WhatsApp oficial.',
        ],
      },
      {
        id: 'dados-coletados',
        index: '02',
        title: 'Dados Coletados no Diagnóstico e Navegação',
        paragraphs: [
          'Adotamos o princípio da minimização de dados: coletamos apenas o estritamente necessário para responder à sua solicitação comercial com precisão e garantir o funcionamento seguro da interface.',
        ],
        bullets: [
          'Dados fornecidos voluntariamente no diagnóstico: seu nome, nome da empresa ou segmento de atuação e escopo de interesse (Site Institucional, Landing Page ou Automação & CRM).',
          'Dados de comunicação direta: histórico de mensagens, informações de briefing, telefone e e-mail compartilhados voluntariamente quando você inicia contato pelo WhatsApp (11) 96652-4658 ou por contato.kemalab@gmail.com.',
          'Dados técnicos essenciais de navegação: endereço IP truncado ou de registro de servidor, tipo de navegador, resolução de tela e métricas agregadas de desempenho para segurança e estabilidade da entrega.',
        ],
      },
      {
        id: 'finalidades-bases',
        index: '03',
        title: 'Finalidades e Bases Legais (LGPD)',
        paragraphs: [
          'Todo tratamento realizado pela KemaLab apoia-se em bases legais previstas no Artigo 7º da Lei Geral de Proteção de Dados (Lei nº 13.709/2018):',
        ],
        bullets: [
          'Procedimentos preliminares de contrato (Art. 7º, V): elaborar diagnósticos comerciais, estimativas de prazo, arquiteturas técnicas e propostas sob medida mediante sua solicitação.',
          'Execução contratual (Art. 7º, V): conduzir reuniões de briefing, entregas de código, integrações e suporte pós-lançamento após a contratação formal.',
          'Legítimo interesse (Art. 7º, IX): proteger a infraestrutura contra acessos abusivos, prevenir fraudes e aprimorar a performance técnica do site.',
          'Cumprimento de obrigação legal ou regulatória (Art. 7º, II): emissão de documentos fiscais, guarda de registros obrigatórios e atendimento a ordens de autoridades competentes.',
        ],
      },
      {
        id: 'compartilhamento',
        index: '04',
        title: 'Compartilhamento & Suboperadores de Infraestrutura',
        paragraphs: [
          'A Agência KemaLab não vende, aluga ou comercializa dados pessoais de visitantes ou clientes em nenhuma hipótese.',
          'O compartilhamento ocorre estritamente com provedores de infraestrutura técnica necessários à operação segura — como hospedagem em nuvem, serviços de e-mail corporativo, plataformas de CRM contratadas pelo cliente e API oficial do WhatsApp (Meta Platforms) quando você opta por iniciar atendimento naquele canal — sempre sob compromissos contratuais de confidencialidade e segurança.',
        ],
      },
      {
        id: 'automacoes-ia',
        index: '05',
        title: 'Automações com Inteligência Artificial & WhatsApp',
        paragraphs: [
          'Quando o visitante ou cliente interage com fluxos automatizados de triagem comercial ou projetos de automação desenvolvidos pela KemaLab, os dados são utilizados exclusivamente para compreender a solicitação, qualificar o atendimento e direcionar a conversa à equipe responsável.',
          'Informações confidenciais de negócios, métricas internas e briefings enviados à KemaLab não são utilizados para treinar modelos públicos de inteligência artificial de terceiros.',
        ],
        note: 'Em projetos contratados sob medida (n8n, WhatsApp Cloud API, agentes de IA e CRM), toda a arquitetura roda em instâncias e contas de propriedade exclusiva da empresa contratante.',
      },
      {
        id: 'retencao-seguranca',
        index: '06',
        title: 'Segurança da Informação e Prazo de Retenção',
        paragraphs: [
          'Empregamos criptografia em trânsito (HTTPS/TLS), controle de acesso restrito por função e boas práticas de desenvolvimento seguro para proteger informações contra acesso não autorizado, perda ou alteração.',
          'Os dados coletados são mantidos apenas pelo período necessário ao cumprimento das finalidades descritas nesta Política ou pelo prazo exigido pela legislação fiscal, civil e regulatória brasileira. Encerrada a necessidade, os registros são eliminados de forma segura ou anonimizados.',
        ],
      },
      {
        id: 'direitos-titular',
        index: '07',
        title: 'Seus Direitos como Titular (Art. 18 da LGPD)',
        paragraphs: [
          'Você pode exercer, a qualquer momento e sem custos, todos os direitos assegurados pela Lei Geral de Proteção de Dados:',
        ],
        bullets: [
          'Confirmação da existência de tratamento e acesso integral aos seus dados pessoais mantidos pela KemaLab.',
          'Correção de dados incompletos, inexatos ou desatualizados.',
          'Anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei.',
          'Portabilidade dos dados a outro fornecedor de serviço, quando aplicável.',
          'Revogação do consentimento e informação sobre as entidades com as quais seus dados foram eventualmente compartilhados.',
        ],
      },
      {
        id: 'cookies',
        index: '08',
        title: 'Cookies e Tecnologias de Navegação',
        paragraphs: [
          'Este site foi projetado com arquitetura leve e foco em privacidade: não utilizamos redes invasivas de rastreamento publicitário ou venda de perfis comportamentais.',
          'Apenas recursos técnicos essenciais do navegador (como preferências de acessibilidade de movimento reduzido e cache de desempenho) podem ser empregados para assegurar carregamento veloz e navegação estável. Você pode gerenciar ou bloquear cookies a qualquer momento nas configurações do seu navegador.',
        ],
      },
      {
        id: 'canal-dpo',
        index: '09',
        title: 'Encarregado (DPO) e Canal de Atendimento',
        paragraphs: [
          'Para dúvidas sobre esta Política de Privacidade, solicitações de acesso, retificação ou exclusão de dados pessoais, entre em contato diretamente com a liderança e o canal de privacidade da Agência KemaLab pelo e-mail contato.kemalab@gmail.com.',
          'Todas as requisições legítimas serão confirmadas e respondidas dentro do prazo legal de até 15 (quinze) dias corridos.',
        ],
      },
    ],
  },
  termos: {
    id: 'termos',
    kicker: 'Condições Institucionais & Contratação',
    title: 'Termos de Uso',
    subtitle: 'Diretrizes de navegação, propriedade intelectual e sigilo',
    summary:
      'Regras claras que regem o acesso ao site institucional da Agência KemaLab, o uso dos canais de diagnóstico comercial, a propriedade intelectual das entregas e o compromisso de confidencialidade.',
    updatedAt: '29 de novembro de 2026',
    referenceLaw: 'Código Civil · Marco Civil da Internet',
    jurisdiction: 'Foro de São Paulo, SP · Brasil',
    companionId: 'privacidade',
    companionLabel: 'Política de Privacidade',
    companionSummary:
      'Saiba em detalhes como tratamos seus dados pessoais e garantimos conformidade total com a LGPD.',
    sections: [
      {
        id: 'aceitacao',
        index: '01',
        title: 'Aceitação e Objeto',
        paragraphs: [
          'Ao acessar e navegar pelo site institucional da Agência KemaLab, você concorda com os presentes Termos de Uso e com nossa Política de Privacidade.',
          'Este site tem finalidade institucional e comercial: apresentar nosso portfólio, serviços, método de entrega e disponibilizar canais diretos para solicitação de diagnóstico de novos projetos digitais.',
        ],
      },
      {
        id: 'escopo-servicos',
        index: '02',
        title: 'Escopo dos Serviços e Propostas Comerciais',
        paragraphs: [
          'A Agência KemaLab presta serviços especializados em criação de sites institucionais, landing pages de alta conversão, automações comerciais (WhatsApp Cloud API, n8n e IA aplicada) e implantação ou integração de CRM.',
          'Prazos médios, estimativas de performance e estudos de caso apresentados neste site têm caráter informativo e refletem resultados reais observados em clientes específicos. Valores, prazos vinculantes, SLA de suporte e entregáveis de cada projeto são definidos exclusivamente em proposta comercial aprovada e contrato de prestação de serviços firmado entre as partes.',
        ],
      },
      {
        id: 'propriedade-intelectual',
        index: '03',
        title: 'Propriedade Intelectual do Site e das Entregas',
        paragraphs: [
          'Todo o conteúdo presente neste site — incluindo marca KemaLab, logotipos, direção de arte, textos, código-fonte da interface, animações e fotografias — é de titularidade da Agência KemaLab ou utilizado sob licença, sendo protegida pela legislação brasileira de direitos autorais e propriedade industrial.',
          'Para projetos contratados sob medida, aplicamos o princípio de propriedade total do cliente: mediante cumprimento das condições contratuais e quitação prevista em proposta, o código-fonte do site ou landing page, domínio, configurações de CRM e fluxos de automação são transferidos integralmente para a titularidade da empresa contratante, sem dependência de plataformas proprietárias fechadas.',
        ],
        note: 'Bibliotecas open-source de terceiros utilizadas nos projetos seguem suas respectivas licenças públicas permissivas (como MIT e Apache 2.0).',
      },
      {
        id: 'diagnostico-whatsapp',
        index: '04',
        title: 'Diagnóstico Comercial e Canais de Contato',
        paragraphs: [
          'O preenchimento do formulário de diagnóstico no site prepara uma mensagem estruturada para envio voluntário ao WhatsApp comercial da Agência KemaLab, agilizando o entendimento do seu projeto.',
          'O envio de uma solicitação de diagnóstico não estabelece vínculo contratual, obrigação de execução imediata ou reserva automática de agenda, que só se consolidam após análise de viabilidade e aceite formal da proposta técnica e comercial.',
        ],
      },
      {
        id: 'uso-adequado',
        index: '05',
        title: 'Conduta e Uso Adequado da Plataforma',
        paragraphs: [
          'O usuário compromete-se a utilizar este site de maneira ética e em conformidade com a legislação brasileira vigente, abstendo-se de:',
        ],
        bullets: [
          'Copiar, reproduzir, redistribuir ou explorar comercialmente elementos visuais, textos ou código deste site sem autorização prévia por escrito.',
          'Executar varreduras abusivas, ataques automatizados, tentativas de intrusão ou qualquer ação capaz de comprometer a estabilidade do serviço.',
          'Inserir informações falsas, fraudulentas ou de terceiros sem autorização nos canais de diagnóstico e contato.',
        ],
      },
      {
        id: 'confidencialidade',
        index: '06',
        title: 'Confidencialidade em Briefings e Propostas',
        paragraphs: [
          'A Agência KemaLab trata como confidenciais todas as informações estratégicas, ideias de produto, métricas comerciais, acessos técnicos e documentos compartilhados por empresários e equipes durante o diagnóstico comercial ou ao longo do projeto.',
          'Sempre que solicitado pelo cliente, formalizamos Acordo de Confidencialidade (NDA) específico antes do compartilhamento de dados sensíveis de negócio ou arquitetura.',
        ],
      },
      {
        id: 'servicos-terceiros',
        index: '07',
        title: 'Links e Infraestrutura de Terceiros',
        paragraphs: [
          'Nosso site pode conter redirecionamentos para serviços externos — como o aplicativo WhatsApp — cuja disponibilidade, políticas de privacidade e termos operacionais são regidos por seus respectivos controladores.',
          'A KemaLab não se responsabiliza por indisponibilidades pontuais ou alterações promovidas unilateralmente por plataformas de terceiros.',
        ],
      },
      {
        id: 'responsabilidade',
        index: '08',
        title: 'Disponibilidade e Limitação de Responsabilidade',
        paragraphs: [
          'Empregamos padrões elevados de engenharia para manter este site continuamente disponível, rápido e livre de falhas críticas. Contudo, manutenções programadas, atualizações ou fatores externos de conectividade podem ocasionar interrupções temporárias.',
          'Na extensão máxima permitida pela lei brasileira, a Agência KemaLab não responde por perdas indiretas decorrentes de decisões tomadas exclusivamente com base no conteúdo informativo público deste site sem contratação prévia de diagnóstico técnico dedicado.',
        ],
      },
      {
        id: 'legislacao-foro',
        index: '09',
        title: 'Atualizações, Legislação Aplicável e Foro',
        paragraphs: [
          'Estes Termos de Uso podem ser atualizados periodicamente para refletir aprimoramentos em nossos serviços ou alterações regulatórias. A data da última revisão permanece sempre visível no topo deste documento.',
          'Estes Termos são regidos pelas leis da República Federativa do Brasil. Para dirimir quaisquer controvérsias oriundas deste documento, fica eleito o Foro da Comarca de São Paulo, Estado de São Paulo, com renúncia expressa a qualquer outro, por mais privilegiado que seja.',
        ],
      },
    ],
  },
};
