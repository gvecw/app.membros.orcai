export type TabId = 'orcar' | 'orcamentos' | 'contratos' | 'financeiro' | 'mais';

export type QuoteStatus = 'Rascunho' | 'Pronto' | 'Enviado' | 'Aprovado' | 'Recusado';

export type HeaderTheme = 'Grafite' | 'Azul obra' | 'Tijolo' | 'Verde';

export type DifficultyLevel = 'Fácil' | 'Normal' | 'Difícil' | 'Muito difícil';

export type PriceTier = 'Mínimo' | 'Recomendado' | 'Premium' | 'Outro valor';

export interface ServiceVariant {
  id: string;
  name: string;
  unit: string;
  min: number;
  fair: number;
  premium: number;
  prodPerDay: number;
}

export interface ServiceDefinition {
  id: string;
  category: string;
  name: string;
  description?: string;
  variants: ServiceVariant[];
  isCustom?: boolean;
}

export interface QuoteItem {
  id: string;
  serviceId: string;
  variantId: string;
  name: string;
  clientLabel: string;
  unit: string;
  quantity: number;
  difficulty: DifficultyLevel;
  above3m: boolean;
  urgent: boolean;
  hardAccess: boolean;
  specialLayout?: boolean;
  tier: PriceTier;
  unitPrice: number;
  totalPrice: number;
  estimatedDays: number;
  hiddenFromPdf?: boolean;
}

export interface MaterialCalcEntry {
  id: string;
  title: string;
  summary: string;
}

export interface Quote {
  id: string;
  number: number;
  createdAt: string;
  updatedAt: string;
  status: QuoteStatus;
  clientName: string;
  clientWhatsapp: string;
  clientAddress: string;
  items: QuoteItem[];
  travelMode: 'none' | 'fixed' | 'km';
  travelFixed: number;
  travelKm: number;
  debrisRemoval: number;
  helperEnabled?: boolean;
  helperDailyRate?: number;
  helperDays?: number;
  materialMode: 'client' | 'contractor';
  materialAdminFeePct: number;
  materialCostEstimate: number;
  materialNotes: MaterialCalcEntry[];
  paymentTerms: 'À vista' | 'Entrada de 30%' | 'Entrada de 50%' | 'Por etapa' | 'A combinar';
  paymentMethods: string[];
  executionDays: number;
  validityDays: 7 | 15 | 30;
  warranty: string;
  notes: string;
  globalAdjustPct: number;
  headerTheme: HeaderTheme;
  pdfShowItemPrice: boolean;
  pdfShowUnitPrice: boolean;
  pdfShowDeadline: boolean;
  pdfShowQr: boolean;
  pdfShowSignature: boolean;
}

export interface DailyRateConfig {
  targetMonthlyNet: number;
  workingDaysPerMonth: number;
  transportMonthly: number;
  toolsMonthly: number;
  phoneMonthly: number;
  includeMei: boolean;
  otherMonthly: number;
  reservePct: number;
}

export interface MultiplierSettings {
  facil: number;
  normal: number;
  dificil: number;
  muitoDificil: number;
  baseTorta: number;
  acima3m: number;
  paginacaoEspecial: number;
  urgente: number;
  acessoDificil: number;
}

export interface UserSettings {
  name: string;
  whatsapp: string;
  state: string;
  city: string;
  tradeTitle: string;
  instagramOrSite: string;
  cpf: string;
  cnpj: string;
  pixKey: string;
  citySize: 'Capital' | 'Cidade média' | 'Cidade pequena';
  experience: 'Comecei há pouco' | 'Experiente' | 'Especialista';
  hasHelper: boolean;
  avatarIcon: number;
  dailyRateConfig: DailyRateConfig;
  multipliers: MultiplierSettings;
  defaultValidityDays: 7 | 15 | 30;
  defaultWarranty: string;
  defaultNotes: string;
  defaultHeaderTheme: HeaderTheme;
  kmRate: number;
  defaultMaterialFeePct: number;
  cashDiscountPct: number;
  cardFeePct: number;
  showMadeWithBadge: boolean;
  disabledServiceIds: string[];
  customPriceOverrides: Record<string, number>;
}

export interface Receipt {
  id: string;
  number: number;
  clientName: string;
  amount: number;
  description: string;
  date: string;
  paymentMethod: string;
}

export interface FinanceEntry {
  id: string;
  type: 'entrada' | 'saida';
  description: string;
  amount: number;
  date: string;
  category: string;
}

export interface TrashItem {
  id: string;
  kind: 'orcamento' | 'recibo';
  label: string;
  deletedAt: string;
  data: Quote | Receipt;
}
