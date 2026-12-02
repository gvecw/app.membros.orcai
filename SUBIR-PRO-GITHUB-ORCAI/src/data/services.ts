import type { ServiceDefinition, UserSettings } from '../types';

export const SERVICE_CATEGORIES = [
  'Estrutura',
  'Carpintaria',
  'Portas e janelas',
  'Reboco',
  'Piso e porcelanato',
  'Azulejo e revestimento',
  'Louças e instalações',
  'Hidráulica',
  'Elétrica',
  'Demolição',
  'Pintura e massa',
  'Forro e drywall',
  'Impermeabilização',
  'Área externa',
  'Instalações e reparos',
  'Diárias',
  'Empreitada',
] as const;

export const DEFAULT_SERVICES: ServiceDefinition[] = [
  // Estrutura
  {
    id: 'levantar-parede',
    category: 'Estrutura',
    name: 'Levantar parede',
    variants: [
      { id: 'tijolo-8f', name: 'Tijolo cerâmico 8 furos (meia vez)', unit: 'm²', min: 38, fair: 51, premium: 68, prodPerDay: 8 },
      { id: 'bloco-concreto-14', name: 'Bloco de concreto 14×19×39', unit: 'm²', min: 42, fair: 56, premium: 74, prodPerDay: 9 },
      { id: 'tijolo-macico', name: 'Tijolo maciço / à vista', unit: 'm²', min: 65, fair: 88, premium: 118, prodPerDay: 5 },
      { id: 'parede-dobrada', name: 'Parede dobrada (uma vez)', unit: 'm²', min: 62, fair: 82, premium: 108, prodPerDay: 5.5 },
    ],
  },
  {
    id: 'sapata-fundacao',
    category: 'Estrutura',
    name: 'Sapata / fundação corrida',
    variants: [
      { id: 'sapata-isolada', name: 'Sapata isolada (escavação, ferragem e concreto)', unit: 'un', min: 190, fair: 260, premium: 340, prodPerDay: 2 },
      { id: 'baldrame', name: 'Viga baldrame completa', unit: 'm', min: 75, fair: 102, premium: 135, prodPerDay: 6 },
      { id: 'broca-manual', name: 'Broca / estaca manual até 3 m', unit: 'un', min: 95, fair: 130, premium: 170, prodPerDay: 4 },
    ],
  },
  {
    id: 'pilar-viga',
    category: 'Estrutura',
    name: 'Pilar e viga de concreto',
    variants: [
      { id: 'pilar-concreto', name: 'Pilar armado (forma, ferro e concretagem)', unit: 'm', min: 95, fair: 128, premium: 165, prodPerDay: 4 },
      { id: 'viga-aerea', name: 'Viga aérea / cinta de amarração', unit: 'm', min: 85, fair: 115, premium: 150, prodPerDay: 5 },
    ],
  },
  {
    id: 'laje-concreto',
    category: 'Estrutura',
    name: 'Montagem e concretagem de laje',
    variants: [
      { id: 'laje-trelicada', name: 'Laje pré-moldada treliçada completa', unit: 'm²', min: 58, fair: 78, premium: 102, prodPerDay: 12 },
      { id: 'laje-macica', name: 'Laje maciça armada', unit: 'm²', min: 85, fair: 115, premium: 150, prodPerDay: 8 },
    ],
  },
  {
    id: 'escada-concreto',
    category: 'Estrutura',
    name: 'Escada de concreto armado',
    variants: [
      { id: 'escada-reta', name: 'Escada reta (forma, ferragem e concreto)', unit: 'degrau', min: 145, fair: 195, premium: 255, prodPerDay: 2 },
      { id: 'escada-leque', name: 'Escada em L ou U / cascata', unit: 'degrau', min: 185, fair: 245, premium: 320, prodPerDay: 1.5 },
    ],
  },
  {
    id: 'muro-arrimo',
    category: 'Estrutura',
    name: 'Muro de arrimo',
    variants: [
      { id: 'arrimo-bloco', name: 'Muro de arrimo em bloco estrutural preenchido', unit: 'm²', min: 95, fair: 128, premium: 168, prodPerDay: 4.5 },
      { id: 'arrimo-concreto', name: 'Muro de arrimo em concreto armado / pedra', unit: 'm²', min: 140, fair: 185, premium: 245, prodPerDay: 3 },
    ],
  },

  // Carpintaria
  {
    id: 'telhado-madeira',
    category: 'Carpintaria',
    name: 'Estrutura de telhado e cobertura',
    variants: [
      { id: 'telhado-ceramico', name: 'Telhado completo (madeiramento + telha cerâmica)', unit: 'm²', min: 72, fair: 96, premium: 128, prodPerDay: 8 },
      { id: 'telhado-fibrocimento', name: 'Cobertura com telha fibrocimento / zinco', unit: 'm²', min: 48, fair: 65, premium: 88, prodPerDay: 12 },
      { id: 'beiral-forro', name: 'Beiral / pergolado de madeira', unit: 'm²', min: 85, fair: 115, premium: 150, prodPerDay: 5 },
    ],
  },
  {
    id: 'caixaria-madeira',
    category: 'Carpintaria',
    name: 'Caixaria e escoramento',
    variants: [
      { id: 'caixaria-simples', name: 'Forma de madeira para vigas/pilares', unit: 'm²', min: 45, fair: 62, premium: 82, prodPerDay: 8 },
    ],
  },

  // Portas e janelas
  {
    id: 'instalar-porta',
    category: 'Portas e janelas',
    name: 'Assentar / instalar porta',
    variants: [
      { id: 'porta-madeira', name: 'Porta de madeira com batente e fechadura', unit: 'un', min: 165, fair: 220, premium: 290, prodPerDay: 2 },
      { id: 'porta-aluminio', name: 'Porta de alumínio / ferro chumbada', unit: 'un', min: 150, fair: 200, premium: 265, prodPerDay: 2 },
      { id: 'porta-correr', name: 'Porta de correr (embutida ou trilho)', unit: 'un', min: 220, fair: 295, premium: 380, prodPerDay: 1.5 },
    ],
  },
  {
    id: 'instalar-janela',
    category: 'Portas e janelas',
    name: 'Chumbar janela / vitrô',
    variants: [
      { id: 'janela-padrao', name: 'Janela padrão (até 1,50 m) com requadro', unit: 'un', min: 140, fair: 185, premium: 245, prodPerDay: 2 },
      { id: 'janela-grande', name: 'Janela / porta-balcão grande', unit: 'un', min: 210, fair: 280, premium: 365, prodPerDay: 1.5 },
    ],
  },

  // Reboco
  {
    id: 'chapisco',
    category: 'Reboco',
    name: 'Chapisco',
    variants: [
      { id: 'chapisco-comum', name: 'Chapisco comum em parede', unit: 'm²', min: 10, fair: 14, premium: 19, prodPerDay: 35 },
      { id: 'chapisco-teto', name: 'Chapisco em teto / laje', unit: 'm²', min: 14, fair: 19, premium: 25, prodPerDay: 25 },
    ],
  },
  {
    id: 'reboco',
    category: 'Reboco',
    name: 'Reboco / emboço paulista',
    variants: [
      { id: 'reboco-interno', name: 'Reboco interno desempenado', unit: 'm²', min: 26, fair: 35, premium: 47, prodPerDay: 12 },
      { id: 'reboco-externo', name: 'Reboco externo / fachada', unit: 'm²', min: 32, fair: 43, premium: 57, prodPerDay: 10 },
      { id: 'reboco-teto', name: 'Reboco em teto / laje', unit: 'm²', min: 38, fair: 50, premium: 66, prodPerDay: 8 },
    ],
  },
  {
    id: 'contrapiso',
    category: 'Reboco',
    name: 'Contrapiso / regularização',
    variants: [
      { id: 'contrapiso-comum', name: 'Contrapiso sarrafeado (até 4 cm)', unit: 'm²', min: 25, fair: 34, premium: 45, prodPerDay: 14 },
      { id: 'contrapiso-caimento', name: 'Contrapiso com caimento (box / área externa)', unit: 'm²', min: 32, fair: 43, premium: 56, prodPerDay: 10 },
    ],
  },

  // Piso e porcelanato
  {
    id: 'assentar-piso',
    category: 'Piso e porcelanato',
    name: 'Assentar piso / porcelanato',
    variants: [
      { id: 'piso-ceramico', name: 'Piso cerâmico comum (até 60×60)', unit: 'm²', min: 36, fair: 48, premium: 64, prodPerDay: 10 },
      { id: 'porcelanato-medio', name: 'Porcelanato retificado (60×60 a 80×80)', unit: 'm²', min: 48, fair: 65, premium: 86, prodPerDay: 8 },
      { id: 'porcelanato-grande', name: 'Porcelanato grande formato (acima de 90×90)', unit: 'm²', min: 68, fair: 92, premium: 122, prodPerDay: 5.5 },
      { id: 'piso-sobre-piso', name: 'Assentamento piso sobre piso', unit: 'm²', min: 45, fair: 60, premium: 80, prodPerDay: 8 },
    ],
  },
  {
    id: 'rodape',
    category: 'Piso e porcelanato',
    name: 'Instalar rodapé',
    variants: [
      { id: 'rodape-ceramico', name: 'Rodapé cerâmico / porcelanato comum', unit: 'm', min: 14, fair: 19, premium: 26, prodPerDay: 22 },
      { id: 'rodape-embutido', name: 'Rodapé embutido (com recorte na parede)', unit: 'm', min: 28, fair: 38, premium: 50, prodPerDay: 10 },
    ],
  },
  {
    id: 'soleira-pingadeira',
    category: 'Piso e porcelanato',
    name: 'Soleira, peitoril e pingadeira',
    variants: [
      { id: 'soleira-granito', name: 'Soleira ou peitoril de granito/mármore', unit: 'm', min: 45, fair: 62, premium: 82, prodPerDay: 8 },
    ],
  },
  {
    id: 'rejunte',
    category: 'Piso e porcelanato',
    name: 'Rejunte',
    variants: [
      { id: 'rejuntar-novo', name: 'Rejuntar piso ou revestimento novo', unit: 'm²', min: 10, fair: 14, premium: 19, prodPerDay: 25 },
      { id: 'trocar-rejunte', name: 'Trocar rejunte antigo (raspar e rejuntar)', unit: 'm²', min: 18, fair: 25, premium: 34, prodPerDay: 14 },
    ],
  },

  // Azulejo e revestimento
  {
    id: 'azulejo-parede',
    category: 'Azulejo e revestimento',
    name: 'Assentar azulejo / revestimento de parede',
    variants: [
      { id: 'azulejo-padrao', name: 'Revestimento cerâmico parede (banheiro/cozinha)', unit: 'm²', min: 42, fair: 56, premium: 74, prodPerDay: 8 },
      { id: 'revestimento-3d', name: 'Revestimento 3D / tijolinho / pedra', unit: 'm²', min: 65, fair: 88, premium: 118, prodPerDay: 5 },
      { id: 'meia-esquadria', name: 'Acabamento em meia-esquadria (45°)', unit: 'm', min: 38, fair: 52, premium: 68, prodPerDay: 8 },
    ],
  },
  {
    id: 'nicho-banheiro',
    category: 'Azulejo e revestimento',
    name: 'Fazer e instalar nicho embutido',
    variants: [
      { id: 'nicho-pronto', name: 'Recorte e instalação de nicho pronto', unit: 'un', min: 130, fair: 175, premium: 230, prodPerDay: 2 },
      { id: 'nicho-porcelanato', name: 'Nicho esculpido em porcelanato no local', unit: 'un', min: 260, fair: 350, premium: 460, prodPerDay: 1 },
    ],
  },

  // Louças e instalações
  {
    id: 'loucas-banheiro',
    category: 'Louças e instalações',
    name: 'Instalar vaso, pia, tanque e bancada',
    variants: [
      { id: 'vaso-sanitario', name: 'Instalar vaso sanitário com caixa acoplada', unit: 'un', min: 110, fair: 150, premium: 195, prodPerDay: 3 },
      { id: 'bancada-pia', name: 'Chumbar bancada / pia de granito com cuba', unit: 'un', min: 160, fair: 215, premium: 280, prodPerDay: 2 },
      { id: 'box-banheiro', name: 'Instalar lavatório / tanque de coluna', unit: 'un', min: 95, fair: 130, premium: 170, prodPerDay: 3 },
    ],
  },

  // Hidráulica
  {
    id: 'ponto-hidraulico',
    category: 'Hidráulica',
    name: 'Ponto hidráulico (água fria / esgoto)',
    variants: [
      { id: 'ponto-agua-fria', name: 'Ponto de água fria (rasgo, tubulação e fechamento)', unit: 'ponto', min: 120, fair: 160, premium: 210, prodPerDay: 3 },
      { id: 'ponto-esgoto', name: 'Ponto de esgoto / ralo com caixa sifonada', unit: 'ponto', min: 135, fair: 180, premium: 240, prodPerDay: 2.5 },
      { id: 'caixa-dagua', name: 'Instalar caixa d’água (até 1.000 L)', unit: 'un', min: 240, fair: 320, premium: 420, prodPerDay: 1.5 },
    ],
  },
  {
    id: 'fossa-caixas',
    category: 'Hidráulica',
    name: 'Fossa, caixa de gordura e caixa de inspeção',
    variants: [
      { id: 'caixa-gordura-inspecao', name: 'Caixa de gordura / inspeção em alvenaria', unit: 'un', min: 220, fair: 295, premium: 390, prodPerDay: 1.5 },
      { id: 'fossa-alvenaria', name: 'Fossa séptica / sumidouro em alvenaria', unit: 'un', min: 850, fair: 1150, premium: 1500, prodPerDay: 0.35 },
      { id: 'fossa-pre-moldada', name: 'Instalação de fossa / caixa pré-moldada', unit: 'un', min: 320, fair: 430, premium: 560, prodPerDay: 1 },
    ],
  },

  // Elétrica
  {
    id: 'ponto-eletrico',
    category: 'Elétrica',
    name: 'Ponto elétrico (tomada / interruptor / luz)',
    variants: [
      { id: 'ponto-tomada', name: 'Ponto de tomada / interruptor (conduíte + fiação)', unit: 'ponto', min: 85, fair: 115, premium: 150, prodPerDay: 4 },
      { id: 'quadro-disjuntor', name: 'Montagem de quadro de distribuição', unit: 'un', min: 280, fair: 380, premium: 490, prodPerDay: 1 },
      { id: 'chuveiro-eletrico', name: 'Instalar chuveiro elétrico / torneira elétrica', unit: 'un', min: 85, fair: 115, premium: 150, prodPerDay: 4 },
    ],
  },

  // Demolição
  {
    id: 'demolicao',
    category: 'Demolição',
    name: 'Demolição e remoção de revestimento',
    variants: [
      { id: 'demolir-parede', name: 'Demolir parede de alvenaria', unit: 'm²', min: 24, fair: 33, premium: 44, prodPerDay: 15 },
      { id: 'arrancar-piso', name: 'Arrancar piso ou azulejo antigo', unit: 'm²', min: 22, fair: 30, premium: 40, prodPerDay: 14 },
      { id: 'quebrar-concreto', name: 'Quebrar piso/calçada de concreto', unit: 'm²', min: 38, fair: 52, premium: 68, prodPerDay: 8 },
    ],
  },

  // Pintura e massa
  {
    id: 'pintura',
    category: 'Pintura e massa',
    name: 'Pintura e preparação de parede',
    variants: [
      { id: 'pintura-acrilica', name: 'Pintura acrílica interna (2 demãos)', unit: 'm²', min: 15, fair: 20, premium: 27, prodPerDay: 28 },
      { id: 'pintura-externa', name: 'Pintura externa / fachada', unit: 'm²', min: 20, fair: 27, premium: 36, prodPerDay: 20 },
      { id: 'massa-corrida', name: 'Aplicação de massa corrida (2 demãos + lixa)', unit: 'm²', min: 18, fair: 25, premium: 33, prodPerDay: 20 },
      { id: 'massa-acrilica', name: 'Aplicação de massa acrílica externa', unit: 'm²', min: 24, fair: 32, premium: 43, prodPerDay: 16 },
      { id: 'textura-grafiato', name: 'Aplicação de textura ou grafiato', unit: 'm²', min: 25, fair: 34, premium: 45, prodPerDay: 16 },
      { id: 'selador', name: 'Aplicação de selador / fundo preparador', unit: 'm²', min: 7, fair: 10, premium: 14, prodPerDay: 45 },
      { id: 'pintura-teto', name: 'Pintura de teto', unit: 'm²', min: 18, fair: 24, premium: 32, prodPerDay: 22 },
      { id: 'pintura-porta', name: 'Pintura / verniz em porta ou janela', unit: 'un', min: 110, fair: 150, premium: 195, prodPerDay: 3 },
      { id: 'pintura-grade', name: 'Pintura de portão ou grade metálica', unit: 'm²', min: 28, fair: 38, premium: 50, prodPerDay: 12 },
    ],
  },

  // Forro e drywall
  {
    id: 'forro-drywall',
    category: 'Forro e drywall',
    name: 'Forro e parede de drywall / PVC',
    variants: [
      { id: 'forro-pvc', name: 'Instalar forro de PVC completo', unit: 'm²', min: 32, fair: 44, premium: 58, prodPerDay: 14 },
      { id: 'forro-drywall', name: 'Forro de gesso acartonado (drywall)', unit: 'm²', min: 48, fair: 65, premium: 85, prodPerDay: 10 },
      { id: 'parede-drywall', name: 'Parede divisória em drywall', unit: 'm²', min: 55, fair: 74, premium: 98, prodPerDay: 9 },
    ],
  },

  // Impermeabilização
  {
    id: 'impermeabilizacao',
    category: 'Impermeabilização',
    name: 'Impermeabilização',
    variants: [
      { id: 'argamassa-polimerica', name: 'Argamassa polimérica (banheiro / baldrame)', unit: 'm²', min: 24, fair: 33, premium: 44, prodPerDay: 18 },
      { id: 'manta-asfaltica', name: 'Manta asfáltica em laje / calha', unit: 'm²', min: 45, fair: 62, premium: 82, prodPerDay: 10 },
      { id: 'manta-liquida', name: 'Manta líquida / resina acrílica em laje', unit: 'm²', min: 22, fair: 30, premium: 40, prodPerDay: 20 },
    ],
  },

  // Área externa
  {
    id: 'area-externa',
    category: 'Área externa',
    name: 'Calçada e muro completo',
    variants: [
      { id: 'calcada-concreto', name: 'Calçada de concreto desempenado', unit: 'm²', min: 38, fair: 52, premium: 68, prodPerDay: 12 },
      { id: 'muro-completo', name: 'Muro completo (alicerce + alvenaria + chapisco)', unit: 'm²', min: 65, fair: 88, premium: 116, prodPerDay: 6 },
    ],
  },
  {
    id: 'piso-intertravado-svc',
    category: 'Área externa',
    name: 'Piso intertravado / bloquete',
    variants: [
      { id: 'bloquete-padrao', name: 'Piso intertravado / bloquete padrão (calçada ou quintal)', unit: 'm²', min: 36, fair: 48, premium: 64, prodPerDay: 14 },
      { id: 'bloquete-pesado', name: 'Piso intertravado pesado (garagem / veículos)', unit: 'm²', min: 44, fair: 58, premium: 78, prodPerDay: 11 },
    ],
  },
  {
    id: 'churrasqueira-alvenaria',
    category: 'Área externa',
    name: 'Churrasqueira de alvenaria',
    variants: [
      { id: 'churrasqueira-simples', name: 'Churrasqueira simples de tijolo à vista', unit: 'un', min: 750, fair: 1000, premium: 1350, prodPerDay: 0.4 },
      { id: 'churrasqueira-bancada', name: 'Churrasqueira com bancada / pia integrada', unit: 'un', min: 1200, fair: 1600, premium: 2100, prodPerDay: 0.25 },
      { id: 'churrasqueira-trio', name: 'Churrasqueira com forno e fogão a lenha', unit: 'un', min: 1900, fair: 2550, premium: 3350, prodPerDay: 0.16 },
    ],
  },

  // Instalações e reparos
  {
    id: 'reparos-gerais',
    category: 'Instalações e reparos',
    name: 'Pequenos reparos e instalações',
    variants: [
      { id: 'trocar-registro', name: 'Trocar registro / torneira / sifão', unit: 'un', min: 75, fair: 100, premium: 135, prodPerDay: 4 },
      { id: 'chumbar-portao', name: 'Chumbar portão / grade metálica', unit: 'un', min: 190, fair: 260, premium: 340, prodPerDay: 1.5 },
      { id: 'limpeza-pos-obra', name: 'Limpeza grossa de obra', unit: 'm²', min: 8, fair: 11, premium: 15, prodPerDay: 40 },
    ],
  },

  // Diárias
  {
    id: 'diarias',
    category: 'Diárias',
    name: 'Diária de mão de obra',
    variants: [
      { id: 'diaria-pedreiro', name: 'Diária de pedreiro (8 horas)', unit: 'dia', min: 220, fair: 280, premium: 350, prodPerDay: 1 },
      { id: 'diaria-pedreiro-ajudante', name: 'Diária dupla (pedreiro + ajudante)', unit: 'dia', min: 350, fair: 440, premium: 550, prodPerDay: 1 },
      { id: 'hora-tecnica', name: 'Hora técnica / visita avulsa', unit: 'hora', min: 55, fair: 75, premium: 100, prodPerDay: 8 },
    ],
  },

  // Empreitada
  {
    id: 'empreitada',
    category: 'Empreitada',
    name: 'Empreitada por ambiente / reforma',
    variants: [
      { id: 'reforma-banheiro', name: 'Reforma completa de banheiro padrão', unit: 'un', min: 2400, fair: 3200, premium: 4200, prodPerDay: 0.14 },
      { id: 'reforma-cozinha', name: 'Reforma de cozinha (piso, azulejo e pontos)', unit: 'un', min: 2900, fair: 3900, premium: 5100, prodPerDay: 0.11 },
      { id: 'construcao-m2', name: 'Construção alvenaria completa (mão de obra/m²)', unit: 'm²', min: 780, fair: 1050, premium: 1380, prodPerDay: 0.35 },
    ],
  },
];

export const OBJECTION_SCRIPTS: {
  id: string;
  title: string;
  subtitle: string;
  variations: string[];
}[] = [
  {
    id: 'ta-caro',
    title: '“Tá muito caro”',
    subtitle: 'Quando o cliente reclama do valor total logo de cara',
    variations: [
      'Entendo, {cliente}! Esse valor já considera trabalho alinhado no nível e prumo, sem gambiarra e com 90 dias de garantia. Se você quiser, posso ajustar o escopo por etapas pra caber melhor no seu momento.',
      'Olha, {cliente}, o barato na obra quase sempre sai caro no retrabalho — piso soltando ou parede fora de esquadro custa o dobro pra refazer. Meu preço é justo pelo capricho e pela entrega no prazo.',
      'Se precisar baixar o investimento agora, {cliente}, a gente pode dividir em duas fases: fazemos o principal primeiro e deixamos o restante combinado pra próxima etapa.',
      'Esse orçamento já inclui todo o preparo da base, limpeza organizada e garantia escrita de 90 dias. Posso rever algum item específico com você pra ver onde dá pra enxugar.',
      'Com certeza você acha quem cobre menos, {cliente}, mas trabalho com prazo cumprido, ferramenta própria e acabamento fino pra você não ter dor de cabeça depois.',
    ],
  },
  {
    id: 'fulano-menos',
    title: '“O Fulano faz por menos”',
    subtitle: 'Comparação direta com concorrente mais barato',
    variations: [
      'Que bom que você pesquisou, {cliente}! Só confere se ele incluiu exatamente os mesmos acabamentos, prazos e garantia no papel. Muitas vezes o orçamento mais baixo cobra extras no meio da obra.',
      'Cada profissional tem seu custo e seu padrão de entrega. No meu valor você sabe exatamente o que está pagando do início ao fim, sem surpresa no meio do caminho.',
      'Fique à vontade para comparar, {cliente}. Meu diferencial é entregar no combinado, no esquadro certo e com garantia de 90 dias sobre a mão de obra.',
      'Às vezes a diferença parece grande no papel, mas na prática está no acabamento, na economia de material sem desperdício e na tranquilidade de não precisar refazer.',
      'Se você fechar comigo, eu assumo o compromisso de começar e terminar na data certa. Se quiser conversar sobre parcelamento por etapa, me avisa!',
    ],
  },
  {
    id: 'vou-pensar',
    title: '“Vou pensar e te aviso”',
    subtitle: 'Quando o cliente esfria depois de receber o PDF',
    variations: [
      'Sem problema nenhum, {cliente}! Fico à disposição se surgir qualquer dúvida sobre os serviços ou medidas. Só me avisa quando puder porque minha agenda da semana que vem está quase fechando.',
      'Combinado, {cliente}! Se quiser que eu vá até o local tirar alguma dúvida técnica ou ajustar algum detalhe do orçamento, é só chamar.',
      'Tudo certo! Lembrando que esse orçamento tem validade de {validade} dias para segurar esses valores e a disponibilidade da equipe.',
      'Perfeito, {cliente}. Se o ponto for a forma de pagamento, a gente consegue combinar entrada + entrega por etapa pra ficar leve pra você.',
      'Beleza! Qualquer dúvida sobre a lista de materiais ou prazo, pode mandar mensagem por aqui mesmo.',
    ],
  },
  {
    id: 'parcelar',
    title: '“Dá pra parcelar?”',
    subtitle: 'Negociação de pagamento sem perder a margem',
    variations: [
      'Conseguimos sim, {cliente}! O jeito mais comum é entrada na confirmação e o restante dividido conforme o avanço das etapas da obra.',
      'Dá sim! No Pix ou dinheiro à vista consigo manter o melhor valor, e no cartão podemos parcelar com o repasse da taxa da maquininha.',
      'Podemos fazer entrada de 30% no início dos trabalhos, 40% na metade e 30% na entrega final conferida por você.',
      'Claro! Me diz como fica melhor pra você no mês que eu monto um cronograma por etapa que funcione pros dois lados.',
      'Se preferir, fechamos uma parte agora e programamos o pagamento da segunda etapa para o próximo mês.',
    ],
  },
  {
    id: 'comprar-material',
    title: '“Eu mesmo compro o material”',
    subtitle: 'Alinhar responsabilidade e evitar atrasos',
    variations: [
      'Perfeito, {cliente}! O orçamento já está só na mão de obra. Eu te mando a lista certinha de quantidades pra você comprar sem sobrar nem faltar.',
      'Combinado! Só peço que o material esteja na obra um dia antes de começarmos cada etapa pra gente não perder dia parado.',
      'Ótimo, você mesmo escolhe a marca e o acabamento que preferir. Se precisar de ajuda pra conferir na loja ou no aplicativo, me manda foto antes de pagar!',
      'Tranquilo! Assim você tem controle total das notas e do preço na loja, e eu cuido 100% da execução.',
      'Show! Só confirma comigo antes de pedir argamassa e rejunte pra gente garantir que seja o tipo certo pro seu piso.',
    ],
  },
  {
    id: 'sumiu',
    title: 'Cliente sumiu depois do orçamento',
    subtitle: 'Follow-up educado 2 a 3 dias depois',
    variations: [
      'Oi, {cliente}, tudo bem? Passando só pra saber se você conseguiu ver o orçamento nº {numero} e se ficou alguma dúvida.',
      'Bom dia, {cliente}! Ainda estou com uma janela livre na agenda esta semana. Você já definiu quando quer começar o serviço?',
      'Olá, {cliente}! Se precisar ajustar algum item do orçamento ou dividir em etapas pra caber no planejamento, me fala que eu refaço rapidinho.',
      'Oi, {cliente}, tudo joia? Só confirmando se recebeu certinho o PDF do orçamento. Qualquer ajuste que precisar, tô por aqui!',
      'Passando pra avisar que sua proposta continua reservada até o fim da validade. Se quiser bater o martelo, já travo os dias pra você.',
    ],
  },
  {
    id: 'desconto-avista',
    title: '“Tem desconto à vista?”',
    subtitle: 'Como responder sem queimar sua diária',
    variations: [
      'Se fecharmos com pagamento integral no início ou no Pix na entrega imediata, consigo tirar 5% sim, {cliente}!',
      'Esse valor já é bem enxuto na mão de obra, mas fechando hoje no Pix eu arredondo pra baixo pra te ajudar.',
      'Consigo dar 5% de desconto no valor à vista no Pix para fechar essa semana. Assim já travamos sua data na agenda!',
      'Mais do que baixar o preço, consigo incluir um pequeno ajuste extra sem cobrar à parte se fecharmos à vista.',
      'No Pix à vista consigo chegar em {valorDesconto} como condição especial pra fecharmos hoje.',
    ],
  },
];

export const BRAZILIAN_STATES: { uf: string; name: string; factor: number }[] = [
  { uf: 'AC', name: 'Acre', factor: 0.94 },
  { uf: 'AL', name: 'Alagoas', factor: 0.90 },
  { uf: 'AP', name: 'Amapá', factor: 0.94 },
  { uf: 'AM', name: 'Amazonas', factor: 0.96 },
  { uf: 'BA', name: 'Bahia', factor: 0.94 },
  { uf: 'CE', name: 'Ceará', factor: 0.92 },
  { uf: 'DF', name: 'Distrito Federal', factor: 1.08 },
  { uf: 'ES', name: 'Espírito Santo', factor: 1.00 },
  { uf: 'GO', name: 'Goiás', factor: 1.02 },
  { uf: 'MA', name: 'Maranhão', factor: 0.90 },
  { uf: 'MT', name: 'Mato Grosso', factor: 1.02 },
  { uf: 'MS', name: 'Mato Grosso do Sul', factor: 1.00 },
  { uf: 'MG', name: 'Minas Gerais', factor: 1.00 },
  { uf: 'PA', name: 'Pará', factor: 0.93 },
  { uf: 'PB', name: 'Paraíba', factor: 0.90 },
  { uf: 'PR', name: 'Paraná', factor: 1.04 },
  { uf: 'PE', name: 'Pernambuco', factor: 0.92 },
  { uf: 'PI', name: 'Piauí', factor: 0.89 },
  { uf: 'RJ', name: 'Rio de Janeiro', factor: 1.08 },
  { uf: 'RN', name: 'Rio Grande do Norte', factor: 0.91 },
  { uf: 'RS', name: 'Rio Grande do Sul', factor: 1.05 },
  { uf: 'RO', name: 'Rondônia', factor: 0.95 },
  { uf: 'RR', name: 'Roraima', factor: 0.95 },
  { uf: 'SC', name: 'Santa Catarina', factor: 1.06 },
  { uf: 'SP', name: 'São Paulo', factor: 1.10 },
  { uf: 'SE', name: 'Sergipe', factor: 0.91 },
  { uf: 'TO', name: 'Tocantins', factor: 0.96 },
];

export function getStatePriceFactor(uf: string): number {
  return BRAZILIAN_STATES.find((s) => s.uf === uf)?.factor ?? 1.0;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  name: '',
  whatsapp: '',
  state: '',
  city: '',
  tradeTitle: 'Pedreiro',
  instagramOrSite: '',
  cpf: '',
  cnpj: '',
  pixKey: '',
  citySize: 'Cidade pequena',
  experience: 'Experiente',
  hasHelper: false,
  avatarIcon: 0,
  dailyRateConfig: {
    targetMonthlyNet: 3500,
    workingDaysPerMonth: 20,
    transportMonthly: 400,
    toolsMonthly: 150,
    phoneMonthly: 60,
    includeMei: true,
    otherMonthly: 0,
    reservePct: 10,
  },
  multipliers: {
    facil: 0.9,
    normal: 1,
    dificil: 1.2,
    muitoDificil: 1.35,
    baseTorta: 1.15,
    acima3m: 1.15,
    paginacaoEspecial: 1.25,
    urgente: 1.2,
    acessoDificil: 1.1,
  },
  defaultValidityDays: 15,
  defaultWarranty: '90 dias sobre a mão de obra',
  defaultNotes: '',
  defaultHeaderTheme: 'Grafite',
  kmRate: 1.5,
  defaultMaterialFeePct: 10,
  cashDiscountPct: 5,
  cardFeePct: 5,
  showMadeWithBadge: true,
  disabledServiceIds: [],
  customPriceOverrides: {},
};
