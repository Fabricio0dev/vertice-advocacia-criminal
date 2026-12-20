/**
 * VÉRTICE | ADVOCACIA CRIMINAL — conteúdo central do site.
 *
 * IMPORTANTE: marca, profissionais, registros, endereços, telefones, e-mails,
 * redes sociais e textos são 100% FICTÍCIOS e DEMONSTRATIVOS.
 * Edite este arquivo para adaptar textos sem tocar nos componentes.
 */

export type FaceMode =
  | 'monogram'
  | 'axes'
  | 'area'
  | 'tension'
  | 'method';

export type AreaGlyph =
  | 'defesa'
  | 'economicos'
  | 'juri'
  | 'habeas'
  | 'investigacao'
  | 'patrimonio'
  | 'digitais'
  | 'execucao';

export interface PracticeArea {
  id: AreaGlyph;
  index: string;
  title: string;
  summary: string;
  overview: string;
  fronts: string[];
  posture: string;
}

export const brand = {
  name: 'VÉRTICE',
  full: 'VÉRTICE | ADVOCACIA CRIMINAL',
  eyebrow: 'Advocacia criminal estratégica',
  tagline: 'Estratégia, precisão e defesa.',
  heroSubtitle:
    'Defesa técnica, discrição e precisão em cenários criminais de alta complexidade.',
  footerLine: 'Estrutura silenciosa para decisões irreversíveis.',
};

export const nav = [
  { id: 'escritorio', label: 'O Escritório' },
  { id: 'atuacao', label: 'Atuação' },
  { id: 'abordagem', label: 'Abordagem' },
  { id: 'equipe', label: 'Equipe' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contato', label: 'Contato' },
] as const;

export const office = {
  eyebrow: '01 / O Escritório',
  title: 'Atuação criminal conduzida com rigor arquitetônico e absoluto sigilo.',
  body:
    'A VÉRTICE (marca fictícia) foi concebida como uma boutique de defesa criminal de alta complexidade. Cada caso recebe defesa individualizada, leitura minuciosa da prova, contenção de riscos à imagem e compromisso inegociável com as garantias constitucionais.',
  values: ['Discrição', 'Técnica', 'Independência'],
};

export const practiceIntro = {
  eyebrow: '02 / Áreas de Atuação',
  title: 'Defesa estruturada em todas as instâncias.',
};

export const practiceAreas: PracticeArea[] = [
  {
    id: 'defesa',
    index: '01',
    title: 'Defesa Criminal',
    summary: 'Representação integral em inquéritos e ações penais de alta complexidade.',
    overview:
      'Condução completa da defesa desde a primeira notícia de investigação até o trânsito em julgado, com leitura integral dos autos e estratégia revisada a cada fase processual.',
    fronts: ['Inquéritos policiais e procedimentos investigatórios', 'Ações penais em primeira instância', 'Recursos e sustentações em tribunais', 'Medidas cautelares diversas da prisão'],
    posture: 'Defesa técnica, sóbria e documentada — cada movimento processual tem um porquê.',
  },
  {
    id: 'economicos',
    index: '02',
    title: 'Crimes Econômicos',
    summary: 'Estratégia técnica em delitos financeiros, tributários, societários e ambientais.',
    overview:
      'Atuação em imputações que exigem compreensão contábil, societária e regulatória, com articulação entre a defesa penal e as frentes administrativas correlatas.',
    fronts: ['Delitos contra o sistema financeiro', 'Crimes tributários e previdenciários', 'Imputações societárias e falimentares', 'Responsabilidade penal ambiental'],
    posture: 'Tradução técnica de operações complexas em argumentos claros e verificáveis.',
  },
  {
    id: 'juri',
    index: '03',
    title: 'Tribunal do Júri',
    summary: 'Preparação probatória rigorosa e sustentação oral em crimes dolosos contra a vida.',
    overview:
      'Preparação de plenário com reconstrução cronológica dos fatos, estudo das provas periciais e construção de narrativa defensiva sólida para o conselho de sentença.',
    fronts: ['Fase de pronúncia e recursos', 'Preparação de plenário', 'Sustentação oral', 'Quesitação e impugnações'],
    posture: 'Rigor probatório e retórica contida: convencer pela consistência.',
  },
  {
    id: 'habeas',
    index: '04',
    title: 'Habeas Corpus',
    summary: 'Medidas urgentes para tutela imediata da liberdade e correção de ilegalidades.',
    overview:
      'Impetrações preventivas e liberatórias em todas as instâncias, com redação objetiva e identificação precisa do constrangimento ilegal.',
    fronts: ['Habeas corpus preventivo e liberatório', 'Revogação de prisões cautelares', 'Trancamento de investigações sem justa causa', 'Atuação em tribunais superiores'],
    posture: 'Velocidade com precisão — urgência nunca justifica imprecisão.',
  },
  {
    id: 'investigacao',
    index: '05',
    title: 'Investigação Criminal',
    summary: 'Acompanhamento defensivo e atuação preventiva em investigações e diligências.',
    overview:
      'Presença técnica desde as primeiras diligências: acompanhamento de depoimentos, buscas, perícias e produção de elementos defensivos próprios.',
    fronts: ['Acompanhamento de oitivas e interrogatórios', 'Buscas e apreensões', 'Investigação defensiva', 'Atuação preventiva corporativa'],
    posture: 'Antecipar cenários para que a investigação não defina sozinha a narrativa.',
  },
  {
    id: 'patrimonio',
    index: '06',
    title: 'Crimes contra o Patrimônio',
    summary: 'Condução técnica em litígios patrimoniais complexos e imputações correlatas.',
    overview:
      'Defesa em imputações patrimoniais com análise documental minuciosa, delimitação de responsabilidades e diálogo com eventuais frentes cíveis.',
    fronts: ['Estelionato e fraudes', 'Apropriação indébita', 'Receptação e imputações correlatas', 'Composição e reparação de danos'],
    posture: 'Delimitar fatos com exatidão para evitar imputações expandidas.',
  },
  {
    id: 'digitais',
    index: '07',
    title: 'Crimes Digitais',
    summary: 'Defesa em incidentes cibernéticos, fraudes eletrônicas e preservação de evidência digital.',
    overview:
      'Atuação que combina técnica penal e compreensão de evidência digital: cadeia de custódia, integridade de dados e limites legais de acesso a informações.',
    fronts: ['Fraudes eletrônicas', 'Incidentes e invasões de sistemas', 'Cadeia de custódia digital', 'Crimes contra a honra em meio digital'],
    posture: 'A prova digital é frágil — sua integridade é questão central da defesa.',
  },
  {
    id: 'execucao',
    index: '08',
    title: 'Execução Penal',
    summary: 'Acompanhamento contínuo de garantias, progressões, benefícios e incidentes executórios.',
    overview:
      'Monitoramento permanente da execução para garantir que prazos, direitos e benefícios sejam reconhecidos no tempo correto.',
    fronts: ['Progressão de regime', 'Livramento condicional e indulto', 'Remição e incidentes', 'Unificação de penas'],
    posture: 'Constância e atenção a prazos: na execução, o tempo é o próprio direito.',
  },
];

export const tension = {
  eyebrow: 'Contenção & Estratégia',
  title: 'Entre o risco e a decisão.',
  body: 'Filtramos complexidade, preservamos provas e transformamos urgência em arquitetura defensiva.',
  states: ['Tensão', 'Contenção', 'Estratégia Ativa'],
};

export const approach = {
  eyebrow: '03 / Nossa Abordagem',
  title: 'Método antes da urgência.',
  marquee: 'PRECISÃO EM CADA DETALHE',
  steps: [
    { index: '01', title: 'Análise Técnica do Caso', text: 'Leitura integral dos autos, identificação de nulidades e mapeamento de riscos.' },
    { index: '02', title: 'Estudo Estratégico', text: 'Avaliação cenarizada, pesquisa jurisprudencial e definição de prioridades imediatas.' },
    { index: '03', title: 'Definição da Linha de Defesa', text: 'Construção da tese central, seleção de provas e calibragem de medidas cabíveis.' },
    { index: '04', title: 'Acompanhamento Jurídico', text: 'Atuação contínua em audiências, recursos, sustentações e monitoramento processual.' },
  ],
};

export const architecture = {
  eyebrow: '04 / Arquitetura da Defesa',
  callouts: [
    { index: '01', title: 'Sigilo & Discernimento', text: 'Blindagem reputacional e comunicação reservada.', layer: 0, side: 'left' },
    { index: '02', title: 'Direção Estratégica', text: 'Condução executiva e tomada de decisão calma.', layer: 1, side: 'left' },
    { index: '03', title: 'Rigor Técnico-Processual', text: 'Atenção milimétrica a prazos, ritos e nulidades.', layer: 2, side: 'left' },
    { index: '04', title: 'Inteligência Probatória', text: 'Reconstrução analítica de fatos e evidências.', layer: 3, side: 'right' },
    { index: '05', title: 'Garantias Fundamentais', text: 'Defesa firme do devido processo e da liberdade.', layer: 4, side: 'right' },
  ] as const,
  closingLabel: 'Arquitetura Institucional',
  closing: 'Estrutura silenciosa para decisões irreversíveis.',
};

export interface Attorney {
  id: string;
  initials: string;
  name: string;
  role: string;
  focus: string;
  registry: string;
  bio: string;
  education: string[];
  quote: string;
  /** Ângulo da luz lateral simulada no retrato SVG */
  light: 'left' | 'right';
}

// Substitua por fotografia de estúdio real: adicione um campo `photo` (ex.: '/team/henrique.jpg')
// e troque o componente <PortraitPlaceholder/> por <img> em TeamSection.tsx.
export const team: Attorney[] = [
  {
    id: 'hv',
    initials: 'HV',
    name: 'Dr. Henrique Valença',
    role: 'Sócio Fundador (exemplo fictício)',
    focus: 'Direito Penal Econômico & Estratégia',
    registry: 'Registro OAB demonstrativo (exemplo)',
    bio: 'Perfil demonstrativo. Concentra a direção estratégica dos casos de maior complexidade econômica, coordenando equipes multidisciplinares e a interlocução com assistentes técnicos.',
    education: ['Formação acadêmica demonstrativa em Direito', 'Especialização demonstrativa em Direito Penal Econômico'],
    quote: 'Estratégia é a arte de decidir o que não fazer.',
    light: 'left',
  },
  {
    id: 'bn',
    initials: 'BN',
    name: 'Dra. Beatriz Nogueira',
    role: 'Sócia (exemplo fictício)',
    focus: 'Tribunal do Júri & Garantias Fundamentais',
    registry: 'Registro OAB demonstrativo (exemplo)',
    bio: 'Perfil demonstrativo. Responsável pela preparação de plenário e pela linha de garantias fundamentais, com ênfase em prova pericial e sustentação oral.',
    education: ['Formação acadêmica demonstrativa em Direito', 'Pós-graduação demonstrativa em Processo Penal'],
    quote: 'A forma do processo é a forma da liberdade.',
    light: 'right',
  },
  {
    id: 'rm',
    initials: 'RM',
    name: 'Dr. Rafael Monteiro',
    role: 'Sócio (exemplo fictício)',
    focus: 'Investigações Complexas & Habeas Corpus',
    registry: 'Registro OAB demonstrativo (exemplo)',
    bio: 'Perfil demonstrativo. Atua no acompanhamento de investigações e em medidas urgentes perante tribunais, com foco em precisão redacional e velocidade de resposta.',
    education: ['Formação acadêmica demonstrativa em Direito', 'Mestrado demonstrativo em Ciências Criminais'],
    quote: 'Urgência pede calma, não pressa.',
    light: 'left',
  },
  {
    id: 'hf',
    initials: 'HF',
    name: 'Dra. Helena Ferraz',
    role: 'Advogada Sênior (exemplo fictício)',
    focus: 'Crimes Digitais & Execução Penal',
    registry: 'Registro OAB demonstrativo (exemplo)',
    bio: 'Perfil demonstrativo. Dedica-se à defesa envolvendo evidência digital e ao acompanhamento contínuo da execução penal, com atenção rigorosa a prazos e cadeia de custódia.',
    education: ['Formação acadêmica demonstrativa em Direito', 'Especialização demonstrativa em Direito Digital'],
    quote: 'Todo dado tem uma origem. Toda origem pode ser questionada.',
    light: 'right',
  },
];

export const differentials = [
  { index: '01', title: 'Condução Direta', text: 'Casos analisados e acompanhados diretamente por profissionais responsáveis, sem terceirização genérica.' },
  { index: '02', title: 'Sigilo Estrito', text: 'Fluxos de comunicação desenhados para preservar informações sensíveis e reputações.' },
  { index: '03', title: 'Defesa Sob Medida', text: 'Rejeição a teses padronizadas; cada estratégia nasce da prova concreta do caso.' },
  { index: '04', title: 'Resposta em Cenários Críticos', text: 'Estrutura preparada para demandas urgentes e decisões sob pressão (exemplo institucional).' },
];

export const faqs = [
  {
    q: 'Como funciona o primeiro contato confidencial?',
    a: 'Neste modelo demonstrativo, o primeiro contato seria uma triagem reservada: uma conversa inicial para compreender o contexto em linhas gerais, avaliar a urgência e indicar os próximos passos, sempre sob dever de sigilo profissional.',
  },
  {
    q: 'O escritório atua em situações de urgência ou flagrante?',
    a: 'Resposta ilustrativa: uma estrutura real desse tipo normalmente prevê um canal de triagem para demandas urgentes. Como este site é demonstrativo, nenhum canal de plantão real está ativo aqui.',
  },
  {
    q: 'Qual é o nível de sigilo das informações compartilhadas?',
    a: 'O sigilo profissional é pilar da advocacia criminal. Em um escritório real, as informações seriam tratadas sob dever legal de confidencialidade e fluxos internos restritos. Este formulário demonstrativo não transmite dados a terceiros.',
  },
  {
    q: 'Vocês atuam desde a fase de investigação/inquérito policial?',
    a: 'O modelo apresentado prevê atuação desde as primeiras diligências, pois decisões tomadas na fase investigativa costumam repercutir em todo o processo.',
  },
  {
    q: 'Há acompanhamento em instâncias superiores e Habeas Corpus?',
    a: 'Sim, no modelo demonstrativo: a atuação abrangeria recursos, sustentações e impetrações de habeas corpus em diferentes instâncias.',
  },
  {
    q: 'O atendimento é presencial ou também remoto?',
    a: 'Um escritório real com este posicionamento costuma oferecer ambos os formatos, priorizando canais seguros. Os dados de contato deste site são fictícios.',
  },
  {
    q: 'As informações deste site substituem consulta jurídica formal?',
    a: 'Não. Todo o conteúdo é informativo e demonstrativo, e não constitui aconselhamento jurídico. Situações concretas exigem consulta com profissional habilitado.',
  },
];

export const contact = {
  title: 'Inicie uma conversa reservada.',
  address: 'Av. Exemplo Institucional, 0000 — 18º andar · São Paulo/SP (endereço demonstrativo)',
  email: 'contato@vertice-exemplo.adv.br',
  phone: '(00) 00000-0000 (número demonstrativo)',
  hours: 'Horário ilustrativo: segunda a sexta, 9h às 19h.',
  // Para produção, substitua pelo link real (ex.: 'https://wa.me/55XXXXXXXXXXX') em src/data/siteContent.ts
  whatsappUrl: null as string | null,
  socials: [
    { label: 'LinkedIn (exemplo)', href: '#' },
    { label: 'Instagram (exemplo)', href: '#' },
  ],
};

export const subjectOptions = [...practiceAreas.map((a) => a.title), 'Outro assunto'];

export const legal = {
  demo:
    'Conteúdo demonstrativo: a marca VÉRTICE, os profissionais, registros, endereços, contatos, redes sociais e textos deste site são fictícios e existem apenas para fins de demonstração de design.',
  privacy:
    'Confidencialidade & privacidade: este site demonstrativo não coleta, armazena nem transmite dados pessoais. O formulário apenas valida campos localmente no seu navegador.',
};
