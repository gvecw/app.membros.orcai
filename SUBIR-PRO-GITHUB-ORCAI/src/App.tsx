import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calculator,
  CheckCircle2,
  FileSignature,
  FileText,
  Home,
  Menu,
  MessageCircle,
  Mic,
  MoreVertical,
  Plus,
  Search,
  Table,
  X,
} from 'lucide-react';
import { AccessGate } from './components/AccessGate';
import { FullBuildModal } from './components/FullBuildModal';
import { HardHatLogo } from './components/Logo';
import { MoreModals, type MoreSubScreen } from './components/MoreModals';
import { OnboardingSetup } from './components/OnboardingSetup';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { QuoteWizard } from './components/QuoteWizard';
import { DEFAULT_SERVICES, DEFAULT_USER_SETTINGS } from './data/services';
import type {
  FinanceEntry,
  Quote,
  QuoteItem,
  QuoteStatus,
  Receipt,
  ServiceDefinition,
  TabId,
  TrashItem,
  UserSettings,
} from './types';
import {
  buildQuoteTextSummary,
  formatCurrency,
  formatPhoneBR,
  formatShortDate,
  formatWholeDays,
  getGreeting,
  getQuoteTotals,
  getSupportWhatsappUrl,
  padQuoteNumber,
} from './utils/format';

const STORAGE_KEY = 'orcai_v1';
const DEMO_STORAGE_KEY = 'orcai_demo';
const IS_DEMO_MODE =
  typeof window !== 'undefined' && /^\/demo\/?$/i.test(window.location.pathname);
const ACTIVE_STORAGE_KEY = IS_DEMO_MODE ? DEMO_STORAGE_KEY : STORAGE_KEY;

function loadState<T>(key: string, fallback: T): T {
  try {
    if (IS_DEMO_MODE) return fallback;
    const raw = localStorage.getItem(`${ACTIVE_STORAGE_KEY}_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveState<T>(key: string, value: T) {
  try {
    localStorage.setItem(`${ACTIVE_STORAGE_KEY}_${key}`, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

const DEMO_SETTINGS: UserSettings = {
  ...DEFAULT_USER_SETTINGS,
  name: 'Valdir Souza',
  whatsapp: '(62) 99999-0000',
  state: 'GO',
  city: 'Anápolis',
  tradeTitle: 'Pedreiro',
};

const DEMO_QUOTES: Quote[] = [
  {
    id: 'demo-q-1',
    number: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'Pronto',
    clientName: 'Dona Cida',
    clientWhatsapp: '(62) 99811-2233',
    clientAddress: 'Bairro Jundiaí - Anápolis/GO',
    items: [
      {
        id: 'demo-i-1',
        serviceId: 'levantar-parede',
        variantId: 'tijolo-8f',
        name: 'Tijolo cerâmico 8 furos (meia vez)',
        clientLabel: 'Levantar parede (tijolo 8 furos)',
        unit: 'm²',
        quantity: 25,
        difficulty: 'Normal',
        above3m: false,
        urgent: false,
        hardAccess: false,
        tier: 'Recomendado',
        unitPrice: 52,
        totalPrice: 1300,
        estimatedDays: 3.1,
      },
      {
        id: 'demo-i-2',
        serviceId: 'chapisco',
        variantId: 'chapisco-comum',
        name: 'Chapisco comum em parede',
        clientLabel: 'Chapisco comum em parede',
        unit: 'm²',
        quantity: 25,
        difficulty: 'Normal',
        above3m: false,
        urgent: false,
        hardAccess: false,
        tier: 'Recomendado',
        unitPrice: 14,
        totalPrice: 350,
        estimatedDays: 0.7,
      },
      {
        id: 'demo-i-3',
        serviceId: 'reboco',
        variantId: 'reboco-interno',
        name: 'Reboco interno desempenado',
        clientLabel: 'Reboco interno desempenado',
        unit: 'm²',
        quantity: 25,
        difficulty: 'Normal',
        above3m: false,
        urgent: false,
        hardAccess: false,
        tier: 'Recomendado',
        unitPrice: 36,
        totalPrice: 900,
        estimatedDays: 2.1,
      },
    ],
    travelMode: 'none',
    travelFixed: 0,
    travelKm: 0,
    debrisRemoval: 0,
    materialMode: 'client',
    materialAdminFeePct: 10,
    materialCostEstimate: 0,
    materialNotes: [],
    paymentTerms: 'Entrada de 30%',
    paymentMethods: ['Pix', 'Dinheiro'],
    executionDays: 6,
    validityDays: 15,
    warranty: '90 dias sobre a mão de obra',
    notes: 'Valores sem material',
    globalAdjustPct: 0,
    headerTheme: 'Grafite',
    pdfShowItemPrice: true,
    pdfShowUnitPrice: false,
    pdfShowDeadline: true,
    pdfShowQr: false,
    pdfShowSignature: true,
  },
  {
    id: 'demo-q-2',
    number: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'Aprovado',
    clientName: 'Seu João',
    clientWhatsapp: '(62) 99744-5566',
    clientAddress: 'Vila Jaiara - Anápolis/GO',
    items: [
      {
        id: 'demo-i-4',
        serviceId: 'assentar-piso',
        variantId: 'piso-ceramico',
        name: 'Piso cerâmico comum (até 60×60)',
        clientLabel: 'Assentar piso cerâmico',
        unit: 'm²',
        quantity: 30,
        difficulty: 'Normal',
        above3m: false,
        urgent: false,
        hardAccess: false,
        tier: 'Recomendado',
        unitPrice: 49,
        totalPrice: 1470,
        estimatedDays: 3,
      },
    ],
    travelMode: 'none',
    travelFixed: 0,
    travelKm: 0,
    debrisRemoval: 0,
    materialMode: 'client',
    materialAdminFeePct: 10,
    materialCostEstimate: 0,
    materialNotes: [],
    paymentTerms: 'À vista',
    paymentMethods: ['Pix'],
    executionDays: 3,
    validityDays: 15,
    warranty: '90 dias sobre a mão de obra',
    notes: '',
    globalAdjustPct: 0,
    headerTheme: 'Grafite',
    pdfShowItemPrice: true,
    pdfShowUnitPrice: false,
    pdfShowDeadline: true,
    pdfShowQr: false,
    pdfShowSignature: true,
  },
];

const INITIAL_SAMPLE_QUOTE: Quote = {
  id: 'q-sample-1',
  number: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  status: 'Rascunho',
  clientName: '',
  clientWhatsapp: '',
  clientAddress: '',
  items: [],
  travelMode: 'none',
  travelFixed: 0,
  travelKm: 0,
  debrisRemoval: 0,
  materialMode: 'client',
  materialAdminFeePct: 10,
  materialCostEstimate: 0,
  materialNotes: [],
  paymentTerms: 'Entrada de 30%',
  paymentMethods: ['Pix', 'Dinheiro'],
  executionDays: 2,
  validityDays: 15,
  warranty: '90 dias sobre a mão de obra',
  notes: '',
  globalAdjustPct: 0,
  headerTheme: 'Grafite',
  pdfShowItemPrice: true,
  pdfShowUnitPrice: false,
  pdfShowDeadline: true,
  pdfShowQr: false,
  pdfShowSignature: true,
};

export function App() {
  const [accessUnlocked, setAccessUnlocked] = useState<boolean>(() =>
    IS_DEMO_MODE ? true : loadState('access_unlocked', false)
  );
  const [activeTab, setActiveTab] = useState<TabId>('orcar');
  const [settings, setSettings] = useState<UserSettings>(() =>
    IS_DEMO_MODE ? DEMO_SETTINGS : loadState('settings', DEFAULT_USER_SETTINGS)
  );
  const [services, setServices] = useState<ServiceDefinition[]>(() => {
    if (IS_DEMO_MODE) return DEFAULT_SERVICES;
    const saved = loadState<ServiceDefinition[]>('services', DEFAULT_SERVICES);
    const savedIds = new Set(saved.map((s) => s.id));
    const missing = DEFAULT_SERVICES.filter((d) => !savedIds.has(d.id));
    return missing.length > 0 ? [...saved, ...missing] : saved;
  });
  const [quotes, setQuotes] = useState<Quote[]>(() =>
    IS_DEMO_MODE
      ? DEMO_QUOTES
      : loadState<Quote[]>('quotes', []).filter(
          (q) => !(q.status === 'Rascunho' && q.items.length === 0)
        )
  );
  const [onboardingDone, setOnboardingDone] = useState<boolean>(() => {
    if (IS_DEMO_MODE) return true;
    const savedFlag = loadState<boolean | null>('onboarding_done', null);
    if (savedFlag !== null) return savedFlag;
    const savedSettings = loadState<UserSettings>('settings', DEFAULT_USER_SETTINGS);
    return Boolean(savedSettings.name && savedSettings.city && savedSettings.state);
  });
  const [tutorialSeen, setTutorialSeen] = useState<boolean>(() =>
    IS_DEMO_MODE ? true : loadState('tutorial_done', false)
  );
  const [guidedMode, setGuidedMode] = useState(false);
  const [receipts, setReceipts] = useState<Receipt[]>(() => loadState('receipts', []));
  const [financeEntries, setFinanceEntries] = useState<FinanceEntry[]>(() =>
    loadState('finance', [])
  );
  const [trash, setTrash] = useState<TrashItem[]>(() => loadState('trash', []));

  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);
  const [showMoreModal, setShowMoreModal] = useState(false);
  const [moreInitialScreen, setMoreInitialScreen] = useState<MoreSubScreen>('menu');
  const [showFullBuild, setShowFullBuild] = useState(false);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [dismissedDraftBanner, setDismissedDraftBanner] = useState(false);

  // Orçamentos tab filters
  const [quoteSearch, setQuoteSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | QuoteStatus>('Todos');
  const [openMenuQuoteId, setOpenMenuQuoteId] = useState<string | null>(null);
  const [pdfPreviewQuote, setPdfPreviewQuote] = useState<Quote | null>(null);

  // Financeiro new entry
  const [finDesc, setFinDesc] = useState('');
  const [finAmount, setFinAmount] = useState('');
  const [finType, setFinType] = useState<'entrada' | 'saida'>('entrada');

  useEffect(() => saveState('settings', settings), [settings]);
  useEffect(() => saveState('services', services), [services]);
  useEffect(() => saveState('quotes', quotes), [quotes]);
  useEffect(() => saveState('receipts', receipts), [receipts]);
  useEffect(() => saveState('finance', financeEntries), [financeEntries]);
  useEffect(() => saveState('trash', trash), [trash]);
  useEffect(() => saveState('tutorial_done', tutorialSeen), [tutorialSeen]);
  useEffect(() => saveState('onboarding_done', onboardingDone), [onboardingDone]);
  useEffect(() => saveState('access_unlocked', accessUnlocked), [accessUnlocked]);

  useEffect(() => {
    if (!IS_DEMO_MODE) return;
    const clearDemo = () => {
      for (const k of [
        'settings',
        'services',
        'quotes',
        'receipts',
        'finance',
        'trash',
        'tutorial_done',
        'onboarding_done',
        'access_unlocked',
      ]) {
        localStorage.removeItem(`${DEMO_STORAGE_KEY}_${k}`);
      }
    };
    window.addEventListener('beforeunload', clearDemo);
    window.addEventListener('pagehide', clearDemo);
    return () => {
      clearDemo();
      window.removeEventListener('beforeunload', clearDemo);
      window.removeEventListener('pagehide', clearDemo);
    };
  }, []);

  const nonEmptyQuotes = useMemo(
    () => quotes.filter((q) => q.items.length > 0),
    [quotes]
  );

  const editingQuote = quotes.find((q) => q.id === editingQuoteId) || null;
  const latestDraft = quotes.find((q) => q.status === 'Rascunho' && q.items.length > 0);

  const approvedThisMonth = useMemo(() => {
    const now = new Date();
    return quotes
      .filter((q) => {
        const d = new Date(q.createdAt);

  return (
          q.status === 'Aprovado' &&
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      })
      .reduce((sum, q) => sum + getQuoteTotals(q, settings).finalTotal, 0);
  }, [quotes, settings]);

  const approvalRate = useMemo(() => {
    const decided = quotes.filter((q) => q.status === 'Aprovado' || q.status === 'Recusado');
    if (decided.length === 0) return '—';
    const approved = decided.filter((q) => q.status === 'Aprovado').length;
    return `${Math.round((approved / decided.length) * 100)}%`;
  }, [quotes]);

  const createNewQuote = (prefillItems?: QuoteItem[], prefillClient?: string) => {
    const nextNum = quotes.reduce((m, q) => Math.max(m, q.number), 0) + 1;
    const newQ: Quote = {
      ...INITIAL_SAMPLE_QUOTE,
      id: `q-${Date.now()}`,
      number: nextNum,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      clientName: prefillClient || '',
      items: prefillItems || [],
      executionDays: prefillItems
        ? Math.max(1, Math.ceil(prefillItems.reduce((s, i) => s + i.estimatedDays, 0)))
        : 1,
      validityDays: settings.defaultValidityDays,
      warranty: settings.defaultWarranty,
      notes: settings.defaultNotes,
      headerTheme: settings.defaultHeaderTheme,
      materialAdminFeePct: settings.defaultMaterialFeePct,
    };
    setQuotes([newQ, ...quotes]);
    setEditingQuoteId(newQ.id);
    setDismissedDraftBanner(false);
  };

  const duplicateQuote = (source: Quote, isAdditional = false) => {
    const nextNum = quotes.reduce((m, q) => Math.max(m, q.number), 0) + 1;
    const copy: Quote = {
      ...source,
      id: `q-${Date.now()}`,
      number: nextNum,
      status: 'Rascunho',
      clientName: isAdditional ? `${source.clientName} (Adicional)` : source.clientName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setQuotes([copy, ...quotes]);
    setEditingQuoteId(copy.id);
    setOpenMenuQuoteId(null);
  };

  const moveQuoteToTrash = (q: Quote) => {
    setQuotes(quotes.filter((x) => x.id !== q.id));
    setTrash([
      {
        id: `tr-${Date.now()}`,
        kind: 'orcamento' as const,
        label: `Orçamento nº ${padQuoteNumber(q.number)} · ${q.clientName || 'Sem nome'}`,
        deletedAt: new Date().toISOString(),
        data: q,
      },
      ...trash,
    ].slice(0, 40));
    setOpenMenuQuoteId(null);
  };

  const filteredQuotes = useMemo(() => {
    const search = quoteSearch.trim().toLowerCase();
    return nonEmptyQuotes.filter((q) => {
      if (statusFilter !== 'Todos' && q.status !== statusFilter) return false;
      if (!search) return true;

      return (
        q.clientName.toLowerCase().includes(search) ||
        padQuoteNumber(q.number).includes(search) ||
        q.items.some((it) => it.name.toLowerCase().includes(search))
      );
    });
  }, [nonEmptyQuotes, quoteSearch, statusFilter]);

  const headerTitle =
    activeTab === 'orcar'
      ? settings.name
        ? `${getGreeting()}, ${settings.name.toUpperCase()}`
        : getGreeting()
      : activeTab === 'orcamentos'
        ? 'MEUS ORÇAMENTOS'
        : activeTab === 'contratos'
          ? 'CONTRATOS DE OBRA'
          : 'FINANCEIRO DA OBRA';

  const headerSub =
    activeTab === 'orcar'
      ? 'Tem cliente esperando preço?'
      : activeTab === 'orcamentos'
        ? `${quotes.length} orçamento(s) salvos`
        : activeTab === 'contratos'
          ? 'Segurança jurídica para você e o cliente'
          : 'Controle de entradas e gastos';

  if (!accessUnlocked) {
    return <AccessGate onUnlock={() => setAccessUnlocked(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col pb-32">
      {IS_DEMO_MODE && (
        <div className="bg-[#0E2A3C] text-white text-center text-xs font-bold py-1.5 px-4 tracking-wide">
          Modo demonstração
        </div>
      )}
      {/* Top Banner */}
      <header className="bg-[#0B2A3C] text-white px-4 py-3.5">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="titulo text-xl leading-tight">{headerTitle}</h1>
            <p className="text-xs text-gray-300">{headerSub}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewsModal(true)}
            aria-label="Novidades"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center relative"
          >
            <Bell className="w-4 h-4 text-white" />
            <span className="w-2 h-2 rounded-full bg-[#F47B20] absolute top-2 right-2" />
          </button>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 px-4 py-5">
        <div className="max-w-lg mx-auto space-y-4">
          {/* TAB 1: INÍCIO */}
          {activeTab === 'orcar' && (
            <div className="space-y-5">
              {latestDraft && (
                <button
                  type="button"
                  onClick={() => setEditingQuoteId(latestDraft.id)}
                  className="w-full rounded-2xl bg-[#0B2A3C] text-white px-4 py-3 text-left text-base font-semibold flex items-center justify-between gap-2 shadow-sm"
                >
                  <span>Você tem um orçamento sem terminar.</span>
                  <span className="text-[#F47B20] font-bold underline shrink-0">Continuar?</span>
                </button>
              )}

              {/* Giant Primary CTA */}
              <button
                type="button"
                onClick={() => createNewQuote()}
                className="btn-principal w-full rounded-3xl py-7 px-6 flex flex-col items-center justify-center gap-3 text-center shadow-md"
              >
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                  <Mic className="w-9 h-9 text-white" />
                </div>
                <span className="titulo text-2xl text-white">Novo orçamento</span>
              </button>

              {/* 3 Big Icon Shortcuts */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('orcamentos')}
                  className="card-obra p-4 min-h-[108px] flex flex-col items-center justify-center gap-2.5 text-center hover:ring-2 hover:ring-[#F47B20] transition"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#F47B20]/15 text-[#F47B20] flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm leading-tight text-[#0B2A3C]">
                    Meus orçamentos
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreInitialScreen('material');
                    setShowMoreModal(true);
                  }}
                  className="card-obra p-4 min-h-[108px] flex flex-col items-center justify-center gap-2.5 text-center hover:ring-2 hover:ring-[#F47B20] transition"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#F47B20]/15 text-[#F47B20] flex items-center justify-center">
                    <Calculator className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm leading-tight text-[#0B2A3C]">
                    Calcular material
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreInitialScreen('tabela');
                    setShowMoreModal(true);
                  }}
                  className="card-obra p-4 min-h-[108px] flex flex-col items-center justify-center gap-2.5 text-center hover:ring-2 hover:ring-[#F47B20] transition"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#F47B20]/15 text-[#F47B20] flex items-center justify-center">
                    <Table className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm leading-tight text-[#0B2A3C]">
                    Minha tabela
                  </span>
                </button>
              </div>

              {/* Single-Strip Monthly Summary */}
              <div className="card-obra px-5 py-4 text-center">
                <p className="text-base font-bold text-[#0B2A3C]">
                  Este mês: {nonEmptyQuotes.length}{' '}
                  {nonEmptyQuotes.length === 1 ? 'orçamento' : 'orçamentos'} ·{' '}
                  <span className="text-[#F47B20]">{formatCurrency(approvedThisMonth)} fechados</span>
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 text-base text-[#2E7D4F] font-medium pt-1">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Seus orçamentos ficam salvos neste celular</span>
              </div>

              <a
                href={getSupportWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] rounded-2xl bg-[#25D366] text-white p-3.5 font-bold text-base flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                Precisa de ajuda? Fale com a gente no WhatsApp
              </a>
            </div>
          )}

          {/* TAB 2: ORÇAMENTOS */}
          {activeTab === 'orcamentos' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="card-obra p-3.5">
                  <p className="text-[10px] font-bold uppercase text-[#6E757C]">Aprovado este mês</p>
                  <p className="titulo text-2xl mt-0.5">{formatCurrency(approvedThisMonth)}</p>
                </div>
                <div className="card-obra p-3.5">
                  <p className="text-[10px] font-bold uppercase text-[#6E757C]">Orçamentos que fecharam</p>
                  <p className="titulo text-2xl mt-0.5">{approvalRate}</p>
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#6E757C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  className="campo !pl-10"
                  placeholder="Procurar por nome ou serviço"
                  value={quoteSearch}
                  onChange={(e) => setQuoteSearch(e.target.value)}
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {(['Todos', 'Rascunho', 'Pronto', 'Enviado', 'Aprovado', 'Recusado'] as const).map((st) => {
                  const count =
                    st === 'Todos'
                      ? nonEmptyQuotes.length
                      : nonEmptyQuotes.filter((q) => q.status === st).length;

  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
                        statusFilter === st
                          ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]'
                          : 'bg-white text-[#4A5058] border-[#DCE3EA]'
                      }`}
                    >
                      {st} ({count})
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => createNewQuote()}
                className="btn-principal w-full py-3 text-sm flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Novo orçamento
              </button>

              <div className="space-y-2.5">
                {filteredQuotes.map((q) => {
                  const t = getQuoteTotals(q, settings);

  return (
                    <div key={q.id} className="card-obra p-4 space-y-2.5 relative">
                      <div
                        className="flex items-start justify-between cursor-pointer"
                        onClick={() => setEditingQuoteId(q.id)}
                      >
                        <div>
                          <p className="font-bold text-base text-[#0B2A3C]">
                            {q.clientName || 'Sem nome'}
                          </p>
                          <p className="text-xs text-[#6E757C]">
                            nº {padQuoteNumber(q.number)} · {formatShortDate(q.createdAt)} ·{' '}
                            {q.items.length} {q.items.length === 1 ? 'serviço' : 'serviços'}
                          </p>
                        </div>
                        <span className="font-bold text-base text-[#0B2A3C]">
                          {formatCurrency(t.finalTotal)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setQuotes(
                              quotes.map((x) =>
                                x.id === q.id ? { ...x, status: 'Aprovado' } : x
                              )
                            )
                          }
                          className={`min-h-[48px] rounded-2xl font-bold text-base transition ${
                            q.status === 'Aprovado'
                              ? 'bg-[#2E7D4F] text-white'
                              : 'bg-[#F4F6F8] text-[#0B2A3C]'
                          }`}
                        >
                          Fechou ✅
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setQuotes(
                              quotes.map((x) =>
                                x.id === q.id ? { ...x, status: 'Recusado' } : x
                              )
                            )
                          }
                          className={`min-h-[48px] rounded-2xl font-bold text-base transition ${
                            q.status === 'Recusado'
                              ? 'bg-red-600 text-white'
                              : 'bg-[#F4F6F8] text-[#0B2A3C]'
                          }`}
                        >
                          Não fechou ❌
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-bold bg-[#F4F6F8] text-[#5A6068] px-3 py-1 rounded-full">
                          {q.status}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuQuoteId(openMenuQuoteId === q.id ? null : q.id)
                          }
                          className="flex items-center gap-1 text-sm font-semibold text-[#5A6068] px-2.5 py-1.5 rounded-xl hover:bg-[#F4F6F8]"
                        >
                          <MoreVertical className="w-4 h-4" />
                          opções
                        </button>
                      </div>

                      {openMenuQuoteId === q.id && (
                        <div className="absolute right-4 bottom-12 z-20 bg-white border border-[#DCE3EA] rounded-2xl shadow-lg py-1.5 w-56 text-sm font-semibold">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingQuoteId(q.id);
                              setOpenMenuQuoteId(null);
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#F4F6F8]"
                          >
                            Abrir e editar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPdfPreviewQuote(q);
                              setOpenMenuQuoteId(null);
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#F4F6F8]"
                          >
                            Ver PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const summary = buildQuoteTextSummary(q, settings, services);
                              const phone = q.clientWhatsapp.replace(/\D/g, '');
                              const url = phone
                                ? `https://wa.me/55${phone}?text=${encodeURIComponent(summary)}`
                                : `https://wa.me/?text=${encodeURIComponent(summary)}`;
                              window.open(url, '_blank', 'noopener,noreferrer');
                              setQuotes(
                                quotes.map((x) =>
                                  x.id === q.id ? { ...x, status: 'Enviado' } : x
                                )
                              );
                              setOpenMenuQuoteId(null);
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#F4F6F8]"
                          >
                            Mandar de novo no WhatsApp
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateQuote(q, true)}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#F4F6F8]"
                          >
                            + Fazer um adicional
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateQuote(q, false)}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#F4F6F8]"
                          >
                            Duplicar
                          </button>
                          <button
                            type="button"
                            onClick={() => moveQuoteToTrash(q)}
                            className="w-full text-left px-3.5 py-2 text-red-600 hover:bg-red-50"
                          >
                            Mandar pra lixeira
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* TAB 3: CONTRATOS */}
          {activeTab === 'contratos' && (
            <div className="card-obra p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#F47B20]/20 text-[#F47B20] flex items-center justify-center">
                  <FileSignature className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="titulo text-2xl">CONTRATO SIMPLES DE OBRA</h2>
                  <p className="text-xs text-[#6E757C]">
                    Gere um termo de prestação de serviço com base em qualquer orçamento.
                  </p>
                </div>
              </div>
              {quotes.length === 0 ? (
                <p className="text-sm text-[#6E757C]">Crie um orçamento primeiro para gerar o contrato.</p>
              ) : (
                <div className="space-y-2">
                  {quotes.map((q) => {
                    const tot = getQuoteTotals(q, settings).finalTotal;

  return (
                      <div
                        key={q.id}
                        className="flex items-center justify-between border border-[#E2E8F0] rounded-xl p-3"
                      >
                        <div>
                          <p className="font-bold text-sm">
                            Orçamento nº {padQuoteNumber(q.number)} · {q.clientName || 'Sem nome'}
                          </p>
                          <p className="text-xs text-[#6E757C]">
                            {formatCurrency(tot)} · {q.paymentTerms}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const texto = `CONTRATO DE PRESTAÇÃO DE SERVIÇOS\n\nCONTRATADO: ${settings.name} (${settings.tradeTitle}) - ${formatPhoneBR(settings.whatsapp)}\nCONTRATANTE: ${q.clientName || 'Cliente'}\nLOCAL: ${q.clientAddress || 'A definir'}\n\nOBJETO: Execução dos serviços descritos no Orçamento nº ${padQuoteNumber(q.number)}, no valor total de ${formatCurrency(tot)}.\nPRAZO ESTIMADO: ${formatWholeDays(q.executionDays)}.\nPAGAMENTO: ${q.paymentTerms} (${q.paymentMethods.join(', ')}).\nGARANTIA: ${q.warranty}.\n\n${settings.city}/${settings.state}, ${new Date().toLocaleDateString('pt-BR')}.`;
                            navigator.clipboard.writeText(texto);
                            alert('Contrato copiado para a área de transferência!');
                          }}
                          className="rounded-xl bg-[#0B2A3C] text-white px-3 py-2 text-xs font-bold"
                        >
                          Copiar contrato
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: FINANCEIRO */}
          {activeTab === 'financeiro' && (
            <>
              {(() => {
                const entradas = financeEntries
                  .filter((f) => f.type === 'entrada')
                  .reduce((s, f) => s + f.amount, 0);
                const saidas = financeEntries
                  .filter((f) => f.type === 'saida')
                  .reduce((s, f) => s + f.amount, 0);

  return (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="card-obra p-3">
                      <p className="text-[10px] font-bold uppercase text-[#6E757C]">Entradas</p>
                      <p className="font-bold text-sm text-[#2E7D4F] mt-0.5">{formatCurrency(entradas)}</p>
                    </div>
                    <div className="card-obra p-3">
                      <p className="text-[10px] font-bold uppercase text-[#6E757C]">Gastos</p>
                      <p className="font-bold text-sm text-red-600 mt-0.5">{formatCurrency(saidas)}</p>
                    </div>
                    <div className="card-obra p-3">
                      <p className="text-[10px] font-bold uppercase text-[#6E757C]">Saldo</p>
                      <p className="font-bold text-sm text-[#0B2A3C] mt-0.5">
                        {formatCurrency(entradas - saidas)}
                      </p>
                    </div>
                  </div>
                );
              })()}

              <div className="card-obra p-4 space-y-3">
                <p className="titulo text-lg">LANÇAR MOVIMENTAÇÃO</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['entrada', 'saida'] as const).map((tp) => (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => setFinType(tp)}
                      className={`rounded-xl py-2 text-xs font-bold border ${
                        finType === tp
                          ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]'
                          : 'bg-white border-[#DCE3EA]'
                      }`}
                    >
                      {tp === 'entrada' ? '+ Entrada (recebi)' : '- Gasto (paguei)'}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  className="campo"
                  placeholder="Descrição (ex.: Diária ajudante, Pagamento Dona Maria)"
                  value={finDesc}
                  onChange={(e) => setFinDesc(e.target.value)}
                />
                <input
                  type="number"
                  className="campo"
                  placeholder="Valor (R$)"
                  value={finAmount}
                  onChange={(e) => setFinAmount(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!finDesc.trim() || !Number(finAmount)) return;
                    setFinanceEntries([
                      {
                        id: `fin-${Date.now()}`,
                        type: finType,
                        description: finDesc.trim(),
                        amount: Number(finAmount),
                        date: new Date().toISOString(),
                        category: 'Obra',
                      },
                      ...financeEntries,
                    ]);
                    setFinDesc('');
                    setFinAmount('');
                  }}
                  className="btn-principal w-full py-3 text-sm"
                >
                  Salvar lançamento
                </button>
              </div>

              <div className="space-y-2">
                {financeEntries.map((f) => (
                  <div key={f.id} className="card-obra p-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{f.description}</p>
                      <p className="text-xs text-[#6E757C]">{formatShortDate(f.date)}</p>
                    </div>
                    <span
                      className={`font-bold text-sm ${
                        f.type === 'entrada' ? 'text-[#2E7D4F]' : 'text-red-600'
                      }`}
                    >
                      {f.type === 'entrada' ? '+' : '-'} {formatCurrency(f.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Floating Draft Reminder Pill */}
      {latestDraft && !dismissedDraftBanner && activeTab !== 'orcar' && !editingQuote && (
        <div className="fixed bottom-20 inset-x-4 z-30 max-w-lg mx-auto">
          <div className="rounded-2xl bg-[#0B2A3C] text-white px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
            <div
              className="min-w-0 cursor-pointer"
              onClick={() => setEditingQuoteId(latestDraft.id)}
            >
              <p className="text-[11px] font-bold text-[#F47B20]">Não terminou o orçamento</p>
              <p className="text-xs truncate">
                {latestDraft.clientName || 'Sem nome'} · {latestDraft.items.length} serviço(s) ·{' '}
                <span className="underline font-semibold">Continuar</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDismissedDraftBanner(true)}
              aria-label="Dispensar"
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom 3-Tab Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#0B2A3C] px-4 py-2">
        <div className="max-w-lg mx-auto grid grid-cols-3 gap-2">
          {(
            [
              { id: 'orcar' as const, label: 'Início', icon: Home },
              { id: 'orcamentos' as const, label: 'Orçamentos', icon: FileText, badge: nonEmptyQuotes.length },
              { id: 'mais' as const, label: 'Mais', icon: Menu },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id && !showMoreModal;

  return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === 'mais') {
                    setMoreInitialScreen('menu');
                    setShowMoreModal(true);
                  } else {
                    setShowMoreModal(false);
                    setActiveTab(tab.id);
                  }
                }}
                className="flex flex-col items-center justify-center py-1 relative"
              >
                <div
                  className={`px-5 py-1.5 rounded-full transition ${
                    isActive ? 'bg-[#F47B20] text-[#FFFFFF]' : 'text-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                {'badge' in tab && tab.badge > 0 && (
                  <span className="absolute top-0.5 right-6 bg-[#F47B20] text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#0B2A3C]">
                    {tab.badge}
                  </span>
                )}
                <span
                  className={`text-xs mt-1 ${
                    isActive ? 'font-bold text-[#F47B20]' : 'font-medium text-slate-300'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active Quote Wizard */}
      {editingQuote && (
        <QuoteWizard
          quote={editingQuote}
          settings={settings}
          services={services}
          guidedMode={guidedMode}
          onSkipTutorial={() => {
            setGuidedMode(false);
            setTutorialSeen(true);
          }}
          onFinishTutorial={() => {
            setGuidedMode(false);
            setTutorialSeen(true);
          }}
          onChange={(updated) =>
            setQuotes(quotes.map((q) => (q.id === updated.id ? updated : q)))
          }
          onSaveAndExit={(updated) => {
            if (updated.status === 'Rascunho' && updated.items.length === 0) {
              setQuotes(quotes.filter((q) => q.id !== updated.id));
            } else {
              setQuotes(quotes.map((q) => (q.id === updated.id ? updated : q)));
            }
            setEditingQuoteId(null);
          }}
          onDiscard={() => {
            setQuotes(quotes.filter((q) => q.id !== editingQuote.id));
            setEditingQuoteId(null);
          }}
          onDuplicate={(q) => duplicateQuote(q, false)}
          onCreateCustomService={(name, unit, price) => {
            const newSvc: ServiceDefinition = {
              id: `custom-${Date.now()}`,
              category: 'Estrutura',
              name,
              isCustom: true,
              variants: [
                {
                  id: `cv-${Date.now()}`,
                  name,
                  unit,
                  min: Math.round(price * 0.8),
                  fair: price,
                  premium: Math.round(price * 1.3),
                  prodPerDay: 8,
                },
              ],
            };
            setServices([newSvc, ...services]);
          }}
          onOpenFullBuild={() => setShowFullBuild(true)}
        />
      )}

      {/* More Modal */}
      {showMoreModal && (
        <MoreModals
          initialScreen={moreInitialScreen}
          onClose={() => setShowMoreModal(false)}
          onOpenFullBuild={() => setShowFullBuild(true)}
          settings={settings}
          onUpdateSettings={setSettings}
          services={services}
          receipts={receipts}
          onAddReceipt={(r) =>
            setReceipts([
              { ...r, id: `rec-${Date.now()}`, number: receipts.length + 1 },
              ...receipts,
            ])
          }
          trash={trash}
          onRestoreTrash={(id) => {
            const item = trash.find((t) => t.id === id);
            if (!item) return;
            if (item.kind === 'orcamento') {
              setQuotes([item.data as Quote, ...quotes]);
            }
            setTrash(trash.filter((t) => t.id !== id));
          }}
          onDeleteTrashForever={(id) => setTrash(trash.filter((t) => t.id !== id))}
          onExportBackup={() => {
            const blob = new Blob(
              [JSON.stringify({ settings, services, quotes, receipts, financeEntries }, null, 2)],
              { type: 'application/json' }
            );
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `orcai-copia-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          onImportBackup={(json) => {
            try {
              const parsed = JSON.parse(json);
              if (parsed.settings) setSettings(parsed.settings);
              if (parsed.services) setServices(parsed.services);
              if (parsed.quotes) setQuotes(parsed.quotes);
              if (parsed.receipts) setReceipts(parsed.receipts);
              if (parsed.financeEntries) setFinanceEntries(parsed.financeEntries);
              alert('Backup restaurado com sucesso!');
            } catch {
              alert('Arquivo de backup inválido.');
            }
          }}
          onResetAll={() => {
            for (const k of [
              'settings',
              'services',
              'quotes',
              'receipts',
              'finance',
              'trash',
              'tutorial_done',
              'onboarding_done',
            ]) {
              localStorage.removeItem(`${ACTIVE_STORAGE_KEY}_${k}`);
            }
            setSettings(DEFAULT_USER_SETTINGS);
            setServices(DEFAULT_SERVICES);
            setQuotes([]);
            setReceipts([]);
            setFinanceEntries([]);
            setTrash([]);
            setTutorialSeen(false);
            setGuidedMode(false);
            setOnboardingDone(false);
            setShowMoreModal(false);
            setEditingQuoteId(null);
            setActiveTab('orcar');
          }}
        />
      )}

      {/* Full Build Configurator */}
      {showFullBuild && (
        <FullBuildModal
          onClose={() => setShowFullBuild(false)}
          onConvertToQuote={(items, title) => {
            setShowFullBuild(false);
            if (editingQuote) {
              setQuotes(
                quotes.map((q) =>
                  q.id === editingQuote.id
                    ? { ...q, items: [...q.items, ...items] }
                    : q
                )
              );
            } else {
              createNewQuote(items, title);
            }
          }}
        />
      )}

      {/* Mandatory First-Time Onboarding Setup */}
      {!onboardingDone && (
        <OnboardingSetup
          settings={settings}
          onComplete={(finalSettings) => {
            setSettings(finalSettings);
            setOnboardingDone(true);
            setTutorialSeen(true);
            setGuidedMode(true);
            createNewQuote();
          }}
        />
      )}

      {/* First-use Guided Welcome Screen (if onboarding was done without tutorial) */}
      {onboardingDone && !tutorialSeen && !editingQuote && (
        <div className="fixed inset-0 z-50 bg-[#0B2A3C] text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-sm w-full space-y-6">
            <div className="flex justify-center">
              <div className="bg-white rounded-3xl p-4 shadow-lg">
                <HardHatLogo size={56} />
              </div>
            </div>
            <div className="space-y-3">
              <h2 className="titulo text-3xl text-white">Bem-vindo ao Orçaí</h2>
              <p className="text-lg text-slate-200 leading-relaxed">
                Vamos fazer seu primeiro orçamento juntos
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setTutorialSeen(true);
                  setGuidedMode(true);
                  createNewQuote();
                }}
                className="btn-principal w-full py-4 text-lg"
              >
                Começar
              </button>
              <button
                type="button"
                onClick={() => {
                  setTutorialSeen(true);
                  setGuidedMode(false);
                }}
                className="w-full py-3 text-base text-slate-300 hover:text-white font-medium"
              >
                Pular
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-App PDF Viewer from Meus orçamentos */}
      {pdfPreviewQuote && (
        <PdfPreviewModal
          quote={pdfPreviewQuote}
          settings={settings}
          services={services}
          onClose={() => setPdfPreviewQuote(null)}
          onSendWhatsApp={() => {
            const summary = buildQuoteTextSummary(pdfPreviewQuote, settings, services);
            const phone = pdfPreviewQuote.clientWhatsapp.replace(/\D/g, '');
            const url = phone
              ? `https://wa.me/55${phone}?text=${encodeURIComponent(summary)}`
              : `https://wa.me/?text=${encodeURIComponent(summary)}`;
            window.open(url, '_blank', 'noopener,noreferrer');
            setQuotes(
              quotes.map((x) =>
                x.id === pdfPreviewQuote.id ? { ...x, status: 'Enviado' } : x
              )
            );
            setPdfPreviewQuote(null);
          }}
        />
      )}

      {/* Novidades Modal */}
      {showNewsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-[#F4F6F8] rounded-2xl w-full max-w-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="titulo text-xl">NOVIDADES</h3>
              <button type="button" onClick={() => setShowNewsModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-[#4A5058]">
              <p className="card-obra p-3">
                <strong>Monte a sua obra:</strong> Agora com planta baixa automática e cálculo de
                serviços medidos direto para o orçamento.
              </p>
              <p className="card-obra p-3">
                <strong>Conta de material:</strong> 8 calculadoras completas (Piso, Blocos, Reboco,
                Contrapiso, Massa, Concreto, Ferro e Tinta).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
