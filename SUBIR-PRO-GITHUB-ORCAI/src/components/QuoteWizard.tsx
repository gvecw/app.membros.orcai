import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BrickWall,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Droplets,
  Hammer,
  Layers,
  Mic,
  PaintRoller,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { getStatePriceFactor, SERVICE_CATEGORIES } from '../data/services';
import type {
  DifficultyLevel,
  HeaderTheme,
  PriceTier,
  Quote,
  QuoteItem,
  ServiceDefinition,
  ServiceVariant,
  UserSettings,
} from '../types';
import {
  addDaysFormatted,
  buildQuoteTextSummary,
  formatCurrency,
  formatFullDate,
  formatPhoneBR,
  formatServiceItemLabel,
  formatWholeDays,
  getQuoteTotals,
  HEADER_THEMES,
  padQuoteNumber,
} from '../utils/format';
import { MaterialCalculators } from './MaterialCalculators';
import { PdfPreviewModal } from './PdfPreviewModal';
import { parseVoiceQuoteText } from '../utils/voiceParser';

interface QuoteWizardProps {
  quote: Quote;
  settings: UserSettings;
  services: ServiceDefinition[];
  guidedMode?: boolean;
  onSkipTutorial?: () => void;
  onFinishTutorial?: () => void;
  onChange: (updated: Quote) => void;
  onSaveAndExit: (updated: Quote, asSent?: boolean) => void;
  onDiscard: () => void;
  onDuplicate: (quote: Quote) => void;
  onCreateCustomService: (name: string, unit: string, price: number) => void;
  onOpenFullBuild: () => void;
}

function getCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes('pintura')) return PaintRoller;
  if (c.includes('elétrica')) return Zap;
  if (c.includes('hidráulica') || c.includes('louças') || c.includes('impermeabilização'))
    return Droplets;
  if (c.includes('piso') || c.includes('azulejo') || c.includes('forro')) return Layers;
  if (c.includes('carpintaria') || c.includes('portas') || c.includes('demolição')) return Hammer;
  if (c.includes('reparos') || c.includes('diárias')) return Wrench;
  return BrickWall;
}

function prioritizeCategoriesByTrade(trade: string): string[] {
  const t = trade.toLowerCase();
  const all = [...SERVICE_CATEGORIES] as string[];
  const priorityMap: Record<string, string[]> = {
    pintor: ['Pintura e massa', 'Forro e drywall', 'Reboco'],
    eletricista: ['Elétrica', 'Instalações e reparos', 'Forro e drywall'],
    encanador: ['Hidráulica', 'Louças e instalações', 'Impermeabilização', 'Instalações e reparos'],
    pedreiro: ['Estrutura', 'Reboco', 'Piso e porcelanato', 'Azulejo e revestimento'],
    gesseiro: ['Forro e drywall', 'Pintura e massa', 'Reboco'],
    azulejista: ['Piso e porcelanato', 'Azulejo e revestimento', 'Impermeabilização'],
    mestre: ['Estrutura', 'Empreitada', 'Reboco', 'Piso e porcelanato'],
    carpinteiro: ['Carpintaria', 'Portas e janelas', 'Estrutura'],
  };
  const top = Object.entries(priorityMap).find(([k]) => t.includes(k))?.[1] || [];
  return [...top, ...all.filter((c) => !top.includes(c))];
}

export const QuoteWizard: React.FC<QuoteWizardProps> = ({
  quote,
  settings,
  services,
  guidedMode = false,
  onSkipTutorial,
  onFinishTutorial,
  onChange,
  onSaveAndExit,
  onDiscard,
  onCreateCustomService,
  onOpenFullBuild,
}) => {
  // Screens 1..8: 1 Client, 2 Service, 3 Size, 4 Difficulty, 5 Price, 6 Add More?, 7 Material & Extras, 8 Final Review
  const [screen, setScreen] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>(
    quote.items.length > 0 && quote.clientName ? 8 : 1
  );
  const [showExitModal, setShowExitModal] = useState(false);
  const [showStepHelp, setShowStepHelp] = useState(false);
  const [showOptionalClient, setShowOptionalClient] = useState(
    Boolean(quote.clientWhatsapp || quote.clientAddress)
  );

  // Voice / Mic modal & "Entendi isso:" review
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [micListening, setMicListening] = useState(false);
  const [micErrorMsg, setMicErrorMsg] = useState('');
  const voiceTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [showVoiceReview, setShowVoiceReview] = useState(false);
  const [voiceReviewItems, setVoiceReviewItems] = useState<QuoteItem[]>([]);
  const [voiceReviewClient, setVoiceReviewClient] = useState<string | undefined>(undefined);
  const [voiceUnrecognized, setVoiceUnrecognized] = useState<string[]>([]);
  const [pickingUnrecognizedIdx, setPickingUnrecognizedIdx] = useState<number | null>(null);

  // Catalog & selected service/variant
  const [searchTerm, setSearchTerm] = useState('');
  const [variantPickerService, setVariantPickerService] = useState<ServiceDefinition | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceDefinition | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ServiceVariant | null>(null);
  const [editingItem, setEditingItem] = useState<QuoteItem | null>(null);

  // Screen 3, 4, 5 state
  const [measureMode, setMeasureMode] = useState<'area' | 'measure'>('area');
  const [qtyInput, setQtyInput] = useState<string>('');
  const [walls, setWalls] = useState<{ id: string; w: number; h: number }[]>([
    { id: 'w-1', w: 5, h: 3 },
  ]);
  const [deductions, setDeductions] = useState<{ id: string; w: number; h: number }[]>([]);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Normal');
  const [above3m, setAbove3m] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [hardAccess, setHardAccess] = useState(false);
  const [tier, setTier] = useState<PriceTier>('Recomendado');
  const [customTotal, setCustomTotal] = useState<number>(0);

  // Custom service modal
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customSvcName, setCustomSvcName] = useState('');
  const [customSvcUnit, setCustomSvcUnit] = useState('m²');
  const [customSvcPrice, setCustomSvcPrice] = useState(50);

  // Screen 7 & 8
  const [showMatCalc, setShowMatCalc] = useState(false);
  const [showMoreExtras, setShowMoreExtras] = useState(false);
  const [showAdjustments, setShowAdjustments] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  const totals = getQuoteTotals(quote, settings);
  const orderedCategories = useMemo(
    () => prioritizeCategoriesByTrade(settings.tradeTitle),
    [settings.tradeTitle]
  );

  const activeServices = useMemo(
    () => services.filter((s) => !settings.disabledServiceIds.includes(s.id)),
    [services, settings.disabledServiceIds]
  );

function normalizeSearchText(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const SEARCH_SYNONYMS: { terms: string[]; serviceIds: string[] }[] = [
  { terms: ['quebrar parede', 'derrubar', 'demolir', 'quebrar'], serviceIds: ['demolicao'] },
  { terms: ['rejunte', 'rejuntar'], serviceIds: ['assentar-piso', 'azulejo-parede'] },
  { terms: ['tijolo', 'bloco', 'alvenaria', 'levantar muro'], serviceIds: ['levantar-parede', 'area-externa'] },
  { terms: ['massa', 'emboco'], serviceIds: ['reboco'] },
  { terms: ['laje'], serviceIds: ['laje-concreto'] },
  { terms: ['ceramica', 'piso'], serviceIds: ['assentar-piso'] },
];

  const filteredServices = useMemo(() => {
    const q = normalizeSearchText(searchTerm);
    if (!q) return activeServices;

    const synonymServiceIds = new Set<string>();
    for (const rule of SEARCH_SYNONYMS) {
      if (rule.terms.some((t) => t.includes(q) || q.includes(t))) {
        rule.serviceIds.forEach((id) => synonymServiceIds.add(id));
      }
    }

    return activeServices.filter((s) => {
      if (synonymServiceIds.has(s.id)) return true;
      return (
        normalizeSearchText(s.name).includes(q) ||
        normalizeSearchText(s.category).includes(q) ||
        s.variants.some((v) => normalizeSearchText(v.name).includes(q))
      );
    });
  }, [activeServices, searchTerm]);

  const wallsTotal = walls.reduce((s, item) => s + item.w * item.h, 0);
  const deductionsTotal = deductions.reduce((s, item) => s + item.w * item.h, 0);
  const measuredNetArea = Math.max(0, Number((wallsTotal - deductionsTotal).toFixed(2)));

  const effectiveQty =
    measureMode === 'area' ? Math.max(0, Number(qtyInput.replace(',', '.')) || 0) : measuredNetArea;

  const startServiceConfig = (
    svc: ServiceDefinition,
    variant: ServiceVariant,
    existing?: QuoteItem
  ) => {
    setVariantPickerService(null);
    setSelectedService(svc);
    setSelectedVariant(variant);
    if (existing) {
      setEditingItem(existing);
      setMeasureMode('area');
      setQtyInput(String(existing.quantity));
      setDifficulty(existing.difficulty);
      setAbove3m(existing.above3m);
      setUrgent(existing.urgent);
      setHardAccess(existing.hardAccess);
      setTier(existing.tier);
      setCustomTotal(existing.totalPrice);
    } else {
      setEditingItem(null);
      setMeasureMode('area');
      const lastItemQty = quote.items[quote.items.length - 1]?.quantity;
      setQtyInput(lastItemQty ? String(lastItemQty) : '');
      setWalls([{ id: 'w-1', w: 5, h: 3 }]);
      setDeductions([]);
      setDifficulty('Normal');
      setAbove3m(false);
      setUrgent(false);
      setHardAccess(false);
      setTier('Recomendado');
      setCustomTotal(0);
    }
    setScreen(3);
  };

  const computeMeasurementPricing = () => {
    if (!selectedVariant) return { min: 0, rec: 0, prem: 0, chosenTotal: 0, days: 1 };
    const stateFactor = getStatePriceFactor(settings.state);
    const fairBase =
      settings.customPriceOverrides[selectedVariant.id] ??
      Math.round(selectedVariant.fair * stateFactor);
    const minBase = Math.round(selectedVariant.min * stateFactor);
    const premBase = Math.round(selectedVariant.premium * stateFactor);

    const diffMult =
      difficulty === 'Fácil'
        ? settings.multipliers.facil
        : difficulty === 'Difícil'
          ? settings.multipliers.dificil
          : difficulty === 'Muito difícil'
            ? settings.multipliers.muitoDificil
            : settings.multipliers.normal;

    const condMult =
      (above3m ? settings.multipliers.acima3m : 1) *
      (urgent ? settings.multipliers.urgente : 1) *
      (hardAccess ? settings.multipliers.acessoDificil : 1);

    const smallAreaUplift =
      selectedVariant.unit === 'm²' && effectiveQty > 0 && effectiveQty < 6 ? 1.5 : 1;

    const factor = diffMult * condMult * smallAreaUplift;
    const min = Math.round(minBase * effectiveQty * factor);
    const rec = Math.round(fairBase * effectiveQty * factor);
    const prem = Math.round(premBase * effectiveQty * factor);

    const chosenTotal =
      tier === 'Mínimo'
        ? min
        : tier === 'Premium'
          ? prem
          : tier === 'Outro valor'
            ? customTotal
            : rec;

    const days = Math.max(
      0.5,
      Number((effectiveQty / Math.max(0.5, selectedVariant.prodPerDay)).toFixed(1))
    );
    return { min, rec, prem, chosenTotal, days };
  };

  const handleConfirmService = () => {
    if (!selectedService || !selectedVariant || effectiveQty <= 0) return;
    const { chosenTotal, days } = computeMeasurementPricing();
    const newItem: QuoteItem = {
      id: editingItem?.id || `item-${Date.now()}`,
      serviceId: selectedService.id,
      variantId: selectedVariant.id,
      name: selectedVariant.name,
      clientLabel: selectedVariant.name,
      unit: selectedVariant.unit,
      quantity: effectiveQty,
      difficulty,
      above3m,
      urgent,
      hardAccess,
      tier,
      unitPrice: Number((chosenTotal / effectiveQty).toFixed(2)),
      totalPrice: chosenTotal,
      estimatedDays: days,
    };

    const updatedItems = editingItem
      ? quote.items.map((it) => (it.id === editingItem.id ? newItem : it))
      : [...quote.items, newItem];

    const totalDays = Math.max(
      1,
      Math.ceil(updatedItems.reduce((s, i) => s + i.estimatedDays, 0))
    );

    onChange({
      ...quote,
      items: updatedItems,
      executionDays: totalDays,
      updatedAt: new Date().toISOString(),
    });
    setSelectedService(null);
    setSelectedVariant(null);
    setEditingItem(null);
    setScreen(6);
  };

  const handleParseVoice = () => {
    const txt = voiceText.trim();
    if (!txt) return;
    const stateFactor = getStatePriceFactor(settings.state);
    const { clientName, items, unrecognized } = parseVoiceQuoteText(
      txt,
      activeServices,
      stateFactor
    );
    setVoiceReviewClient(clientName);
    setVoiceReviewItems(items);
    setVoiceUnrecognized(unrecognized);
    setShowVoiceModal(false);
    setShowVoiceReview(true);
  };

  const getItemTierPrices = (item: QuoteItem, quantity: number) => {
    const svc = services.find((s) => s.id === item.serviceId);
    const vr = svc?.variants.find((v) => v.id === item.variantId);
    const stateFactor = getStatePriceFactor(settings.state);
    const minUnit = vr ? Math.round(vr.min * stateFactor) : Math.round(item.unitPrice * 0.75);
    const fairUnit =
      (vr && settings.customPriceOverrides[vr.id]) ??
      (vr ? Math.round(vr.fair * stateFactor) : item.unitPrice);
    const premUnit = vr ? Math.round(vr.premium * stateFactor) : Math.round(item.unitPrice * 1.3);
    return {
      minUnit,
      fairUnit,
      premUnit,
      minTotal: Math.round(minUnit * quantity),
      fairTotal: Math.round(fairUnit * quantity),
      premTotal: Math.round(premUnit * quantity),
    };
  };

  const handleConfirmVoiceReview = () => {
    const updated = { ...quote };
    if (voiceReviewClient && !updated.clientName) {
      updated.clientName = voiceReviewClient;
    }
    if (voiceReviewItems.length > 0) {
      updated.items = [...updated.items, ...voiceReviewItems];
      updated.executionDays = Math.max(
        1,
        Math.ceil(updated.items.reduce((s, i) => s + i.estimatedDays, 0))
      );
      updated.updatedAt = new Date().toISOString();
    }
    onChange(updated);
    setShowVoiceReview(false);
    setVoiceText('');
    setVoiceReviewItems([]);
    setVoiceUnrecognized([]);
    if (updated.items.length > 0) {
      setScreen(6);
    }
  };

  const handleStartMicrophone = () => {
    setMicErrorMsg('');
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicErrorMsg('Seu celular não deixou usar o microfone. Sem problema, é só digitar.');
      setTimeout(() => voiceTextareaRef.current?.focus(), 50);
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'pt-BR';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setMicListening(true);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setVoiceText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
        setMicListening(false);
      };
      rec.onerror = () => {
        setMicListening(false);
        setMicErrorMsg('Seu celular não deixou usar o microfone. Sem problema, é só digitar.');
        setTimeout(() => voiceTextareaRef.current?.focus(), 50);
      };
      rec.onend = () => setMicListening(false);
      rec.start();
    } catch {
      setMicListening(false);
      setMicErrorMsg('Seu celular não deixou usar o microfone. Sem problema, é só digitar.');
      setTimeout(() => voiceTextareaRef.current?.focus(), 50);
    }
  };

  const handleSendWhatsApp = () => {
    const summary = buildQuoteTextSummary(quote, settings, services);
    const phone = quote.clientWhatsapp.replace(/\D/g, '');
    const url = phone
      ? `https://wa.me/55${phone}?text=${encodeURIComponent(summary)}`
      : `https://wa.me/?text=${encodeURIComponent(summary)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onSaveAndExit({ ...quote, status: 'Enviado', updatedAt: new Date().toISOString() }, true);
  };

  const stepHelpContent: Record<number, { title: string; text: string; example: string }> = {
    1: {
      title: 'Pra quem é o orçamento?',
      text: 'Escreva o nome do cliente. Se quiser, toque em "Adicionar mais informações" para colocar WhatsApp e endereço.',
      example: 'Exemplo: "Dona Maria".',
    },
    2: {
      title: 'O que vai fazer?',
      text: 'Toque no serviço que você vai executar ou use a busca e o microfone para achar mais rápido.',
      example: 'Exemplo: Toque em "Levantar parede" ou "Pintura".',
    },
    3: {
      title: 'Qual o tamanho?',
      text: 'Aqui você coloca o tamanho do serviço.',
      example: 'Se a parede tem 5 metros de comprimento e 3 de altura, coloque 5 e 3 que o app faz a conta.',
    },
    4: {
      title: 'Como é o serviço?',
      text: 'Diga se o serviço está fácil, normal ou difícil, e marque se tiver andaime alto, urgência ou acesso difícil.',
      example: 'Exemplo: Se for em lugar alto, ligue "Andaime acima de 3 m".',
    },
    5: {
      title: 'Quanto cobrar?',
      text: 'O app mostra 3 opções de preço calculadas para o seu estado. Escolha a que fizer mais sentido.',
      example: 'Exemplo: "Justo" já é o valor recomendado para a sua região.',
    },
    6: {
      title: 'Mais serviços?',
      text: 'Se o cliente pediu mais de uma coisa, toque em "Sim, colocar outro". Se já terminou, toque em "Não, terminar".',
      example: 'Exemplo: Levantar parede + Reboco no mesmo orçamento.',
    },
    7: {
      title: 'Material e pagamento',
      text: 'Escolha se o cliente vai comprar o material ou se você compra, e veja como fica o pagamento.',
      example: 'Exemplo: "O cliente compra" deixa só a sua mão de obra no total.',
    },
    8: {
      title: 'Revisão final',
      text: 'Confira o documento pronto. Você pode baixar o documento, mandar no WhatsApp ou tocar em "Pronto".',
      example: 'Exemplo: Toque em "Mandar no WhatsApp" para enviar direto pro cliente.',
    },
  };

  const guidedTips: Record<number, string> = {
    1: 'Toque aqui e escreva o nome do cliente',
    2: 'Agora escolha o serviço',
    3: 'Coloque o tamanho do serviço',
    4: 'Diga se o serviço é fácil, normal ou difícil',
    5: 'Escolha o valor que quer cobrar',
    6: 'Quer colocar outro serviço ou terminar?',
    7: 'Escolha quem compra o material',
    8: 'Pronto! Agora é só mandar pro cliente',
  };

  const goBack = () => {
    if (screen === 1) setShowExitModal(true);
    else if (screen === 6) setScreen(2);
    else if (screen === 7) setScreen(6);
    else if (screen === 8) setScreen(7);
    else setScreen((screen - 1) as 1 | 2 | 3 | 4 | 5);
  };

  const themeObj = HEADER_THEMES[quote.headerTheme] || HEADER_THEMES.Grafite;

  return (
    <div className="fixed inset-0 z-40 bg-[#F4F6F8] flex flex-col">
      {/* Top Wizard Header */}
      <header className="bg-[#0B2A3C] text-white px-4 py-3.5 shrink-0">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-1.5 text-base font-bold text-white min-h-[44px] px-2 -ml-2 rounded-xl hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar
          </button>
          <span className="text-sm font-bold text-slate-200">
            Orçamento nº {padQuoteNumber(quote.number)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowStepHelp(true)}
              aria-label="Ajuda desta etapa"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white font-extrabold text-base flex items-center justify-center"
            >
              ?
            </button>
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              aria-label="Sair do orçamento"
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-2 bg-[#0B2A3C]/15 shrink-0">
        <div
          className="h-full bg-[#F47B20] transition-all duration-300"
          style={{ width: `${(screen / 8) * 100}%` }}
        />
      </div>

      {/* Scrollable Body */}
      <main className="flex-1 overflow-y-auto px-4 py-6 pb-28">
        <div className="max-w-lg mx-auto space-y-5">
          {guidedMode && (
            <div className="rounded-3xl bg-[#F47B20] text-white p-4 shadow-md flex items-center justify-between gap-3">
              <p className="text-base font-bold leading-snug">{guidedTips[screen]}</p>
              <button
                type="button"
                onClick={onSkipTutorial}
                className="text-sm font-semibold underline shrink-0 px-2 py-1"
              >
                Pular
              </button>
            </div>
          )}

          {/* TELA 1: PRA QUEM É O ORÇAMENTO? */}
          {screen === 1 && (
            <div className="card-obra p-6 space-y-5">
              <h1 className="titulo text-2xl text-[#0B2A3C]">Pra quem é o orçamento?</h1>
              <input
                type="text"
                className="campo text-lg"
                placeholder="Nome do cliente (ex.: Dona Maria)"
                value={quote.clientName}
                onChange={(e) => onChange({ ...quote, clientName: e.target.value })}
                autoFocus
              />

              <button
                type="button"
                onClick={() => setShowOptionalClient(!showOptionalClient)}
                className="w-full min-h-[48px] rounded-2xl bg-[#F4F6F8] px-4 py-3 text-base font-bold text-[#0B2A3C] flex items-center justify-between"
              >
                <span>Adicionar mais informações (opcional)</span>
                {showOptionalClient ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>

              {showOptionalClient && (
                <div className="space-y-4 pt-1">
                  <div>
                    <label className="block text-base font-bold text-[#0B2A3C] mb-1.5">
                      WhatsApp do cliente
                    </label>
                    <input
                      type="tel"
                      className="campo"
                      placeholder="(00) 90000-0000"
                      value={quote.clientWhatsapp}
                      onChange={(e) => onChange({ ...quote, clientWhatsapp: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-base font-bold text-[#0B2A3C] mb-1.5">
                      Endereço ou bairro
                    </label>
                    <input
                      type="text"
                      className="campo"
                      placeholder="Ex.: Centro"
                      value={quote.clientAddress}
                      onChange={(e) => onChange({ ...quote, clientAddress: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={!quote.clientName.trim()}
                onClick={() => setScreen(2)}
                className="btn-principal w-full py-4 text-lg flex items-center justify-center gap-2"
              >
                Continuar
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* TELA 2: O QUE VAI FAZER? */}
          {screen === 2 && (
            <div className="space-y-4">
              <h1 className="titulo text-2xl text-[#0B2A3C]">O que vai fazer?</h1>

              {/* Search + Mic */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-[#6E757C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    className="campo !pl-11"
                    placeholder="Buscar serviço..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowVoiceModal(true)}
                  aria-label="Falar o orçamento"
                  className="min-h-[48px] px-4 rounded-2xl bg-[#F47B20] text-white font-bold text-base flex items-center gap-2 shrink-0 shadow-sm"
                >
                  <Mic className="w-5 h-5" />
                  Falar
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(true)}
                  className="flex-1 min-h-[48px] rounded-2xl bg-white px-4 py-3 text-base font-bold text-[#0B2A3C] shadow-sm flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5 text-[#F47B20]" />
                  Criar serviço meu
                </button>
                <button
                  type="button"
                  onClick={onOpenFullBuild}
                  className="min-h-[48px] rounded-2xl bg-[#0B2A3C] text-white px-4 py-3 text-sm font-bold shrink-0"
                >
                  Obra inteira
                </button>
              </div>

              {/* Empty search state */}
              {filteredServices.length === 0 && searchTerm.trim() && (
                <div className="card-obra p-6 text-center space-y-4">
                  <p className="text-base font-bold text-[#0B2A3C]">
                    Não achei &lsquo;{searchTerm.trim()}&rsquo;. Quer criar esse serviço?
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomSvcName(searchTerm.trim());
                      setShowCustomModal(true);
                    }}
                    className="btn-principal w-full py-3.5 text-base flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Criar serviço meu
                  </button>
                </div>
              )}

              {/* Big service buttons with icons, prioritized by trade */}
              <div className="space-y-5 pt-1">
                {orderedCategories.map((cat) => {
                  const list = filteredServices.filter((s) => s.category === cat);
                  if (list.length === 0) return null;
                  const Icon = getCategoryIcon(cat);
                  return (
                    <div key={cat} className="space-y-2.5">
                      <p className="text-sm font-bold uppercase tracking-wide text-[#5A6068] px-1">
                        {cat}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5">
                        {list.map((svc) => (
                          <button
                            key={svc.id}
                            type="button"
                            onClick={() => {
                              if (svc.variants.length === 1) {
                                startServiceConfig(svc, svc.variants[0]);
                              } else {
                                setVariantPickerService(svc);
                              }
                            }}
                            className="card-obra p-4 min-h-[60px] flex items-center gap-3.5 text-left hover:ring-2 hover:ring-[#F47B20] transition"
                          >
                            <div className="w-12 h-12 rounded-2xl bg-[#F47B20]/15 text-[#F47B20] flex items-center justify-center shrink-0">
                              <Icon className="w-6 h-6" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-base text-[#0B2A3C]">{svc.name}</p>
                              {svc.variants.length > 1 && (
                                <p className="text-sm text-[#6E757C]">
                                  {svc.variants.length} opções
                                </p>
                              )}
                            </div>
                            <ArrowRight className="w-5 h-5 text-[#94A3B8] shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TELA 3: QUAL O TAMANHO? */}
          {screen === 3 && selectedVariant && (
            <div className="card-obra p-6 space-y-5">
              <div>
                <p className="text-sm font-bold text-[#F47B20]">{selectedVariant.name}</p>
                <h1 className="titulo text-2xl text-[#0B2A3C] mt-1">Qual o tamanho?</h1>
              </div>

              {selectedVariant.unit === 'm²' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMeasureMode('area')}
                    className={`min-h-[52px] rounded-2xl px-3 py-2 text-base font-bold transition ${
                      measureMode === 'area'
                        ? 'bg-[#0B2A3C] text-white'
                        : 'bg-[#F4F6F8] text-[#0B2A3C]'
                    }`}
                  >
                    Já sei os metros
                  </button>
                  <button
                    type="button"
                    onClick={() => setMeasureMode('measure')}
                    className={`min-h-[52px] rounded-2xl px-3 py-2 text-base font-bold transition ${
                      measureMode === 'measure'
                        ? 'bg-[#0B2A3C] text-white'
                        : 'bg-[#F4F6F8] text-[#0B2A3C]'
                    }`}
                  >
                    Vou medir
                  </button>
                </div>
              )}

              {measureMode === 'area' ? (
                <div>
                  <label className="block text-base font-bold text-[#0B2A3C] mb-2">
                    Quantidade ({selectedVariant.unit})
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    className="campo text-xl font-bold"
                    placeholder="Digite o tamanho"
                    value={qtyInput}
                    onChange={(e) => setQtyInput(e.target.value)}
                    autoFocus
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Simple explanatory drawing */}
                  <div className="rounded-2xl bg-[#F4F6F8] p-4 flex justify-center">
                    <svg viewBox="0 0 240 130" className="w-full max-w-[240px]">
                      <rect
                        x="35"
                        y="15"
                        width="150"
                        height="80"
                        rx="6"
                        fill="#FFFFFF"
                        stroke="#0B2A3C"
                        strokeWidth="3"
                      />
                      <line x1="35" y1="108" x2="185" y2="108" stroke="#F47B20" strokeWidth="2.5" />
                      <text x="110" y="124" textAnchor="middle" fontSize="12" fill="#0B2A3C" fontWeight="700">
                        Comprimento ({walls[0]?.w ?? 0} m)
                      </text>
                      <line x1="198" y1="15" x2="198" y2="95" stroke="#F47B20" strokeWidth="2.5" />
                      <text x="206" y="58" fontSize="12" fill="#0B2A3C" fontWeight="700">
                        {walls[0]?.h ?? 0} m
                      </text>
                      <text x="110" y="60" textAnchor="middle" fontSize="14" fill="#F47B20" fontWeight="800">
                        {measuredNetArea} m²
                      </text>
                    </svg>
                  </div>

                  {/* Walls */}
                  <div className="space-y-3">
                    {walls.map((wItem, idx) => (
                      <div key={wItem.id} className="rounded-2xl bg-[#F4F6F8] p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#0B2A3C]">
                            Parede {idx + 1} ({(wItem.w * wItem.h).toFixed(2)} m²)
                          </span>
                          {walls.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setWalls(walls.filter((x) => x.id !== wItem.id))}
                              className="text-xs font-bold text-red-600"
                            >
                              Remover
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-xs font-bold text-[#5A6068] mb-1">
                              Comprimento (m)
                            </label>
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.1"
                              className="campo font-bold"
                              value={wItem.w}
                              onChange={(e) =>
                                setWalls(
                                  walls.map((x) =>
                                    x.id === wItem.id
                                      ? { ...x, w: Math.max(0, Number(e.target.value)) }
                                      : x
                                  )
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[#5A6068] mb-1">
                              Altura (m)
                            </label>
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.1"
                              className="campo font-bold"
                              value={wItem.h}
                              onChange={(e) =>
                                setWalls(
                                  walls.map((x) =>
                                    x.id === wItem.id
                                      ? { ...x, h: Math.max(0, Number(e.target.value)) }
                                      : x
                                  )
                                )
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setWalls([...walls, { id: `w-${Date.now()}`, w: 4, h: 3 }])
                      }
                      className="w-full min-h-[48px] rounded-2xl border border-[#DCE3EA] bg-white px-4 py-2.5 text-base font-bold text-[#0B2A3C]"
                    >
                      + Somar outra parede
                    </button>
                  </div>

                  {/* Deductions */}
                  <div className="space-y-2.5">
                    {deductions.map((dItem, idx) => (
                      <div key={dItem.id} className="rounded-2xl bg-red-50/70 p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-red-700">
                            Desconto {idx + 1} (−{(dItem.w * dItem.h).toFixed(2)} m²)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setDeductions(deductions.filter((x) => x.id !== dItem.id))
                            }
                            className="text-xs font-bold text-red-600"
                          >
                            Remover
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-xs font-bold text-[#5A6068] mb-1">
                              Largura (m)
                            </label>
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.1"
                              className="campo font-bold"
                              value={dItem.w}
                              onChange={(e) =>
                                setDeductions(
                                  deductions.map((x) =>
                                    x.id === dItem.id
                                      ? { ...x, w: Math.max(0, Number(e.target.value)) }
                                      : x
                                  )
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[#5A6068] mb-1">
                              Altura (m)
                            </label>
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.1"
                              className="campo font-bold"
                              value={dItem.h}
                              onChange={(e) =>
                                setDeductions(
                                  deductions.map((x) =>
                                    x.id === dItem.id
                                      ? { ...x, h: Math.max(0, Number(e.target.value)) }
                                      : x
                                  )
                                )
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setDeductions([
                          ...deductions,
                          { id: `d-${Date.now()}`, w: 0.8, h: 2.1 },
                        ])
                      }
                      className="w-full min-h-[48px] rounded-2xl border border-[#DCE3EA] bg-white px-4 py-2.5 text-base font-bold text-[#0B2A3C]"
                    >
                      − Descontar porta/janela
                    </button>
                  </div>

                  {/* Final math summary */}
                  <div className="rounded-2xl bg-[#0B2A3C] text-white p-3.5 text-center text-sm font-bold">
                    {deductionsTotal > 0
                      ? `${wallsTotal.toFixed(2)} m² − ${deductionsTotal.toFixed(2)} m² = ${measuredNetArea} m²`
                      : `Total medido: ${measuredNetArea} m²`}
                  </div>
                </div>
              )}

              {selectedVariant.unit === 'm²' && effectiveQty > 0 && effectiveQty < 6 && (
                <p className="text-base bg-orange-50 text-orange-950 rounded-2xl p-3.5">
                  Área pequena: o valor por m² sobe um pouco porque o tempo de preparo é o mesmo.
                </p>
              )}

              <button
                type="button"
                disabled={effectiveQty <= 0}
                onClick={() => setScreen(4)}
                className="btn-principal w-full py-4 text-lg flex items-center justify-center gap-2"
              >
                Continuar ({effectiveQty} {selectedVariant.unit})
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* TELA 4: COMO É O SERVIÇO? */}
          {screen === 4 && selectedVariant && (
            <div className="card-obra p-6 space-y-5">
              <h1 className="titulo text-2xl text-[#0B2A3C]">Como é o serviço?</h1>

              <div className="space-y-2.5">
                {(
                  [
                    {
                      level: 'Fácil' as DifficultyLevel,
                      note: `preço ${Math.round((1 - settings.multipliers.facil) * 100)}% menor`,
                    },
                    {
                      level: 'Normal' as DifficultyLevel,
                      note: 'preço da tabela',
                    },
                    {
                      level: 'Difícil' as DifficultyLevel,
                      note: `preço ${Math.round((settings.multipliers.dificil - 1) * 100)}% maior`,
                    },
                  ] as const
                ).map(({ level, note }) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`w-full min-h-[60px] rounded-2xl px-4 py-3 text-left transition ${
                      difficulty === level
                        ? 'bg-[#0B2A3C] text-white'
                        : 'bg-[#F4F6F8] text-[#0B2A3C]'
                    }`}
                  >
                    <p className="text-lg font-bold">{level}</p>
                    <p
                      className={`text-sm ${
                        difficulty === level ? 'text-slate-200' : 'text-[#5A6068]'
                      }`}
                    >
                      {note}
                    </p>
                  </button>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                {[
                  {
                    label: 'Andaime acima de 3 m',
                    sub: 'Precisa montar andaime ou trabalhar em altura',
                    checked: above3m,
                    toggle: () => setAbove3m(!above3m),
                  },
                  {
                    label: 'Urgente',
                    sub: 'Começar em até 2 dias ou fim de semana',
                    checked: urgent,
                    toggle: () => setUrgent(!urgent),
                  },
                  {
                    label: 'Acesso difícil',
                    sub: 'Escada estreita, longe ou sem elevador',
                    checked: hardAccess,
                    toggle: () => setHardAccess(!hardAccess),
                  },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={opt.toggle}
                    className="w-full rounded-2xl bg-[#F4F6F8] p-4 flex items-center justify-between gap-3 text-left"
                  >
                    <div>
                      <p className="font-bold text-base text-[#0B2A3C]">{opt.label}</p>
                      <p className="text-sm text-[#5A6068]">{opt.sub}</p>
                    </div>
                    <div
                      className={`w-12 h-7 rounded-full p-1 transition shrink-0 ${
                        opt.checked ? 'bg-[#F47B20]' : 'bg-slate-300'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          opt.checked ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setScreen(5)}
                className="btn-principal w-full py-4 text-lg flex items-center justify-center gap-2"
              >
                Ver quanto cobrar
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* TELA 5: QUANTO COBRAR? */}
          {screen === 5 && selectedVariant && (() => {
            const { min, rec, prem, chosenTotal, days } = computeMeasurementPricing();
            const cards: {
              tierName: PriceTier;
              val: number;
              desc: string;
              recommended?: boolean;
            }[] = [
              { tierName: 'Mínimo', val: min, desc: 'Só cobre seus custos' },
              {
                tierName: 'Justo' as unknown as PriceTier,
                val: rec,
                desc: 'Preço certo pra sua região',
                recommended: true,
              },
              {
                tierName: 'Premium',
                val: prem,
                desc: 'Pra serviço caprichado ou cliente exigente',
              },
            ];
            return (
              <div className="space-y-4">
                <div>
                  <h1 className="titulo text-2xl text-[#0B2A3C]">Quanto cobrar?</h1>
                  <p className="text-base text-[#5A6068]">
                    {selectedVariant.name} · {effectiveQty} {selectedVariant.unit} · Prazo: {formatWholeDays(days)}
                  </p>
                </div>

                <div className="space-y-3">
                  {cards.map((c) => {
                    const actualTier: PriceTier =
                      c.recommended ? 'Recomendado' : c.tierName;
                    const isSelected = tier === actualTier;
                    return (
                      <button
                        key={c.tierName}
                        type="button"
                        onClick={() => setTier(actualTier)}
                        className={`w-full card-obra p-5 text-left transition ${
                          isSelected ? 'ring-3 ring-[#F47B20]' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-lg text-[#0B2A3C]">
                              {c.recommended ? 'Justo' : c.tierName}
                            </span>
                            {c.recommended && (
                              <span className="rounded-full bg-[#F47B20] text-white px-3 py-0.5 text-xs font-bold">
                                Recomendado
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="titulo text-2xl text-[#0B2A3C] block leading-tight">
                              {formatCurrency(c.val)}
                            </span>
                            <span className="text-xs font-bold text-[#F47B20]">
                              {formatCurrency(effectiveQty > 0 ? c.val / effectiveQty : 0)}/{selectedVariant.unit}
                            </span>
                          </div>
                        </div>
                        <p className="text-base text-[#5A6068] mt-1">{c.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTier('Outro valor');
                    if (!customTotal) setCustomTotal(rec);
                  }}
                  className={`w-full min-h-[48px] rounded-2xl px-4 py-3 text-base font-bold ${
                    tier === 'Outro valor'
                      ? 'bg-[#0B2A3C] text-white'
                      : 'bg-white text-[#0B2A3C]'
                  }`}
                >
                  Digitar outro valor
                </button>

                {tier === 'Outro valor' && (
                  <input
                    type="number"
                    inputMode="decimal"
                    className="campo text-xl font-bold"
                    value={customTotal}
                    onChange={(e) => setCustomTotal(Math.max(0, Number(e.target.value)))}
                  />
                )}

                <button
                  type="button"
                  onClick={handleConfirmService}
                  className="btn-principal w-full py-4 text-lg"
                >
                  Confirmar · {formatCurrency(chosenTotal)}
                </button>
              </div>
            );
          })()}

          {/* TELA 6: QUER COLOCAR MAIS ALGUM SERVIÇO? */}
          {screen === 6 && (() => {
            const lastItem = quote.items[quote.items.length - 1];
            const showPlasterShortcut = lastItem?.serviceId === 'levantar-parede';
            const handleAddChapiscoAndReboco = () => {
              if (!lastItem) return;
              const qArea = lastItem.quantity;
              const stateFactor = getStatePriceFactor(settings.state);
              const chapSvc = services.find((s) => s.id === 'chapisco');
              const rebSvc = services.find((s) => s.id === 'reboco');
              const chapVar = chapSvc?.variants[0];
              const rebVar = rebSvc?.variants[0];
              const newItems: QuoteItem[] = [];
              const now = Date.now();
              if (chapSvc && chapVar) {
                const u = settings.customPriceOverrides[chapVar.id] ?? Math.round(chapVar.fair * stateFactor);
                newItems.push({
                  id: `item-${now}-chap`,
                  serviceId: chapSvc.id,
                  variantId: chapVar.id,
                  name: chapVar.name,
                  clientLabel: chapVar.name,
                  unit: chapVar.unit,
                  quantity: qArea,
                  difficulty: 'Normal',
                  above3m: false,
                  urgent: false,
                  hardAccess: false,
                  tier: 'Recomendado',
                  unitPrice: u,
                  totalPrice: Math.round(u * qArea),
                  estimatedDays: Math.max(0.5, Number((qArea / Math.max(0.5, chapVar.prodPerDay)).toFixed(1))),
                });
              }
              if (rebSvc && rebVar) {
                const u = settings.customPriceOverrides[rebVar.id] ?? Math.round(rebVar.fair * stateFactor);
                newItems.push({
                  id: `item-${now}-reb`,
                  serviceId: rebSvc.id,
                  variantId: rebVar.id,
                  name: rebVar.name,
                  clientLabel: rebVar.name,
                  unit: rebVar.unit,
                  quantity: qArea,
                  difficulty: 'Normal',
                  above3m: false,
                  urgent: false,
                  hardAccess: false,
                  tier: 'Recomendado',
                  unitPrice: u,
                  totalPrice: Math.round(u * qArea),
                  estimatedDays: Math.max(0.5, Number((qArea / Math.max(0.5, rebVar.prodPerDay)).toFixed(1))),
                });
              }
              if (newItems.length > 0) {
                const updatedItems = [...quote.items, ...newItems];
                onChange({
                  ...quote,
                  items: updatedItems,
                  executionDays: Math.max(
                    1,
                    Math.ceil(updatedItems.reduce((s, i) => s + i.estimatedDays, 0))
                  ),
                  updatedAt: new Date().toISOString(),
                });
              }
            };

            return (
              <div className="card-obra p-6 space-y-5">
                <h1 className="titulo text-2xl text-[#0B2A3C]">
                  Quer colocar mais algum serviço?
                </h1>

                {quote.items.length > 0 && (
                  <div className="space-y-2.5">
                    {quote.items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          const svc = services.find((s) => s.id === item.serviceId);
                          const vr = svc?.variants.find((v) => v.id === item.variantId);
                          if (svc && vr) startServiceConfig(svc, vr, item);
                        }}
                        className="rounded-2xl bg-[#F4F6F8] p-4 flex items-center justify-between gap-3 cursor-pointer hover:ring-2 hover:ring-[#F47B20] transition"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-base text-[#0B2A3C] truncate">
                            {item.clientLabel}
                          </p>
                          <p className="text-sm text-[#5A6068]">
                            {item.quantity} {item.unit} · toque para editar
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-extrabold text-base text-[#0B2A3C]">
                            {formatCurrency(item.totalPrice)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onChange({
                                ...quote,
                                items: quote.items.filter((x) => x.id !== item.id),
                              });
                            }}
                            aria-label="Remover serviço"
                            className="p-2 rounded-xl bg-red-50 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {showPlasterShortcut && (
                  <button
                    type="button"
                    onClick={handleAddChapiscoAndReboco}
                    className="w-full rounded-2xl bg-orange-50 border border-[#F47B20] p-4 text-left space-y-1 hover:bg-orange-100/70 transition"
                  >
                    <p className="text-sm font-bold text-[#F47B20]">Vai rebocar também?</p>
                    <p className="text-base font-extrabold text-[#0B2A3C]">
                      + Chapisco e reboco nos mesmos {lastItem.quantity} m²
                    </p>
                  </button>
                )}

                <div className="rounded-2xl bg-[#F4F6F8] p-4 text-center">
                  <p className="text-lg font-extrabold text-[#0B2A3C]">
                    Total até agora:{' '}
                    <span className="text-[#F47B20]">{formatCurrency(totals.finalTotal)}</span>
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setScreen(2)}
                    className="w-full min-h-[52px] rounded-2xl bg-[#0B2A3C] text-white font-bold text-lg flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Sim, colocar outro
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen(7)}
                    className="btn-principal w-full py-4 text-lg"
                  >
                    Não, terminar
                  </button>
                </div>
              </div>
            );
          })()}

          {/* TELA 7: MATERIAL E COMBINADO */}
          {screen === 7 && (
            <div className="space-y-4">
              <div className="card-obra p-6 space-y-4">
                <h1 className="titulo text-2xl text-[#0B2A3C]">Quem compra o material?</h1>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      ['client', 'O cliente compra'],
                      ['contractor', 'Eu compro'],
                    ] as const
                  ).map(([m, l]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onChange({ ...quote, materialMode: m })}
                      className={`min-h-[52px] rounded-2xl px-3 py-3 text-base font-bold transition ${
                        quote.materialMode === m
                          ? 'bg-[#0B2A3C] text-white'
                          : 'bg-[#F4F6F8] text-[#0B2A3C]'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>

                {quote.materialMode === 'contractor' && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-sm font-bold text-[#0B2A3C] mb-1">
                        Valor do material (R$)
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        className="campo"
                        value={quote.materialCostEstimate || ''}
                        onChange={(e) =>
                          onChange({ ...quote, materialCostEstimate: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#0B2A3C] mb-1">
                        Taxa compra (%)
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        className="campo"
                        value={quote.materialAdminFeePct}
                        onChange={(e) =>
                          onChange({ ...quote, materialAdminFeePct: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowMatCalc(!showMatCalc)}
                  className="w-full min-h-[48px] rounded-2xl bg-[#F4F6F8] px-4 py-3 text-base font-bold text-[#0B2A3C]"
                >
                  {showMatCalc ? 'Fechar conta de material' : 'Calcular material para o cliente'}
                </button>

                {quote.materialNotes.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-bold uppercase text-[#6E757C]">
                      Material (o cliente compra)
                    </p>
                    {quote.materialNotes.map((mn) => (
                      <div
                        key={mn.id}
                        className="rounded-2xl bg-[#F4F6F8] p-3 flex items-start justify-between gap-2 text-sm"
                      >
                        <div>
                          <p className="font-bold text-[#0B2A3C]">{mn.title}</p>
                          <p className="text-[#5A6068]">{mn.summary}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...quote,
                              materialNotes: quote.materialNotes.filter((x) => x.id !== mn.id),
                            })
                          }
                          aria-label="Remover material"
                          className="p-1 text-red-600 shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {showMatCalc && (
                <MaterialCalculators
                  defaultArea={quote.items[0]?.quantity || 20}
                  quoteItems={quote.items}
                  onAddToQuote={(title, summary) => {
                    onChange({
                      ...quote,
                      materialNotes: [
                        ...quote.materialNotes,
                        { id: `mn-${Date.now()}`, title, summary },
                      ],
                    });
                    setShowMatCalc(false);
                  }}
                />
              )}

              <button
                type="button"
                onClick={() => setShowMoreExtras(!showMoreExtras)}
                className="w-full min-h-[48px] rounded-2xl bg-white px-4 py-3 text-base font-bold text-[#0B2A3C] flex items-center justify-between shadow-sm"
              >
                <span>Deslocamento, pagamento e observações</span>
                {showMoreExtras ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>

              {showMoreExtras && (
                <div className="card-obra p-5 space-y-4">
                  <div>
                    <label className="block text-base font-bold text-[#0B2A3C] mb-1.5">
                      Deslocamento (R$)
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      className="campo"
                      placeholder="0,00"
                      value={quote.travelFixed || ''}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        onChange({
                          ...quote,
                          travelMode: v > 0 ? 'fixed' : 'none',
                          travelFixed: v,
                        });
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-base font-bold text-[#0B2A3C] mb-1.5">
                      Retirada de entulho (R$)
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      className="campo"
                      placeholder="0,00"
                      value={quote.debrisRemoval || ''}
                      onChange={(e) => onChange({ ...quote, debrisRemoval: Number(e.target.value) })}
                    />
                  </div>
                  <div className="rounded-2xl bg-[#F4F6F8] p-4 space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !quote.helperEnabled;
                        onChange({
                          ...quote,
                          helperEnabled: next,
                          helperDailyRate: quote.helperDailyRate ?? 120,
                          helperDays:
                            quote.helperDays ?? Math.max(1, Math.ceil(quote.executionDays || 1)),
                        });
                      }}
                      className="w-full flex items-center justify-between gap-3 text-left"
                    >
                      <div>
                        <p className="font-bold text-base text-[#0B2A3C]">Ajudante</p>
                        <p className="text-sm text-[#5A6068]">Somar diárias do ajudante no orçamento</p>
                      </div>
                      <div
                        className={`w-12 h-7 rounded-full p-1 transition shrink-0 ${
                          quote.helperEnabled ? 'bg-[#F47B20]' : 'bg-slate-300'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white transition-transform ${
                            quote.helperEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </div>
                    </button>

                    {quote.helperEnabled && (
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block text-sm font-bold text-[#0B2A3C] mb-1">
                            Diária (R$)
                          </label>
                          <input
                            type="number"
                            inputMode="decimal"
                            className="campo"
                            value={quote.helperDailyRate ?? 120}
                            onChange={(e) =>
                              onChange({
                                ...quote,
                                helperDailyRate: Math.max(0, Number(e.target.value)),
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-[#0B2A3C] mb-1">
                            Dias
                          </label>
                          <input
                            type="number"
                            inputMode="numeric"
                            className="campo"
                            value={
                              quote.helperDays ?? Math.max(1, Math.ceil(quote.executionDays || 1))
                            }
                            onChange={(e) =>
                              onChange({
                                ...quote,
                                helperDays: Math.max(1, Math.ceil(Number(e.target.value) || 1)),
                              })
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-base font-bold text-[#0B2A3C] mb-1.5">
                      Como o cliente paga
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          'À vista',
                          'Entrada de 30%',
                          'Entrada de 50%',
                          'Por etapa',
                          'A combinar',
                        ] as const
                      ).map((pt) => (
                        <button
                          key={pt}
                          type="button"
                          onClick={() => onChange({ ...quote, paymentTerms: pt })}
                          className={`rounded-full px-4 py-2 text-sm font-bold ${
                            quote.paymentTerms === pt
                              ? 'bg-[#0B2A3C] text-white'
                              : 'bg-[#F4F6F8] text-[#0B2A3C]'
                          }`}
                        >
                          {pt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-base font-bold text-[#0B2A3C] mb-1.5">
                      Observações
                    </label>
                    <textarea
                      rows={2}
                      className="campo"
                      placeholder="Algum detalhe importante..."
                      value={quote.notes}
                      onChange={(e) => onChange({ ...quote, notes: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  if (guidedMode && onFinishTutorial) onFinishTutorial();
                  setScreen(8);
                }}
                className="btn-principal w-full py-4 text-lg flex items-center justify-center gap-2"
              >
                Ver revisão final
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* TELA 8: REVISÃO FINAL */}
          {screen === 8 && (
            <div className="space-y-4">
              <h1 className="titulo text-2xl text-[#0B2A3C]">Revisão final</h1>

              {/* Document Preview Card */}
              <div className="card-obra overflow-hidden">
                <div
                  className="p-5 text-white flex items-start justify-between"
                  style={{ backgroundColor: themeObj.bg }}
                >
                  <div>
                    <p className="titulo text-xl leading-tight">{settings.name}</p>
                    <p className="text-sm text-slate-200">
                      {settings.tradeTitle} · {settings.city}/{settings.state}
                    </p>
                    <p className="text-sm text-slate-200">{formatPhoneBR(settings.whatsapp)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#F47B20]">
                      Nº {padQuoteNumber(quote.number)}
                    </p>
                    <p className="text-xs text-slate-200">{formatFullDate(quote.createdAt)}</p>
                    <p className="text-xs text-slate-200">
                      Validade: {addDaysFormatted(quote.createdAt, quote.validityDays)}
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-[#6E757C]">Cliente</p>
                    <p className="font-bold text-lg text-[#0B2A3C]">
                      {quote.clientName || 'Sem nome'}
                    </p>
                    {quote.clientWhatsapp && (
                      <p className="text-sm text-[#5A6068]">{formatPhoneBR(quote.clientWhatsapp)}</p>
                    )}
                    {quote.clientAddress && (
                      <p className="text-sm text-[#5A6068]">{quote.clientAddress}</p>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {quote.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-base"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0B2A3C]">
                            {formatServiceItemLabel(item, services)}
                          </p>
                          <p className="text-sm text-[#6E757C]">
                            {item.quantity} {item.unit}
                          </p>
                        </div>
                        <span className="font-bold text-[#0B2A3C] shrink-0">
                          {formatCurrency(item.totalPrice * totals.factor)}
                        </span>
                      </div>
                    ))}

                    {totals.travelCost > 0 && (
                      <div className="flex items-center justify-between gap-2 text-base">
                        <span className="font-semibold text-[#0B2A3C]">Deslocamento</span>
                        <span className="font-bold text-[#0B2A3C] shrink-0">
                          {formatCurrency(totals.travelCost * totals.factor)}
                        </span>
                      </div>
                    )}

                    {quote.debrisRemoval > 0 && (
                      <div className="flex items-center justify-between gap-2 text-base">
                        <span className="font-semibold text-[#0B2A3C]">Retirada de entulho</span>
                        <span className="font-bold text-[#0B2A3C] shrink-0">
                          {formatCurrency(quote.debrisRemoval * totals.factor)}
                        </span>
                      </div>
                    )}

                    {totals.helperCost > 0 && (
                      <div className="flex items-center justify-between gap-2 text-base">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0B2A3C]">Ajudante</p>
                          <p className="text-sm text-[#6E757C]">
                            {formatWholeDays(totals.helperDays)} ×{' '}
                            {formatCurrency(totals.helperRate * totals.factor)}
                          </p>
                        </div>
                        <span className="font-bold text-[#0B2A3C] shrink-0">
                          {formatCurrency(totals.helperCost * totals.factor)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl bg-[#F4F6F8] p-4 space-y-2">
                    <div className="flex items-center justify-between text-sm font-semibold text-[#5A6068]">
                      <span>Subtotal dos serviços</span>
                      <span>{formatCurrency(totals.servicesSubtotal * totals.factor)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base text-[#0B2A3C]">Total</span>
                      <span className="titulo text-3xl text-[#F47B20]">
                        {formatCurrency(totals.finalTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F4F6F8] p-4 text-sm text-[#0B2A3C] space-y-1.5">
                    <p>
                      <strong>Prazo estimado:</strong> {formatWholeDays(quote.executionDays)}
                    </p>
                    <p>
                      <strong>Pagamento:</strong> {quote.paymentTerms} (
                      {quote.paymentMethods.join(', ') || 'A combinar'})
                    </p>
                    <p>
                      <strong>Validade:</strong> {quote.validityDays} dias
                    </p>
                    {quote.warranty && (
                      <p>
                        <strong>Garantia:</strong> {quote.warranty}
                      </p>
                    )}
                  </div>

                  {quote.materialNotes.length > 0 && (
                    <div className="rounded-2xl bg-[#F4F6F8] p-4 text-sm text-[#0B2A3C] space-y-2">
                      <p className="font-bold text-[#0B2A3C]">Material (o cliente compra)</p>
                      {quote.materialNotes.map((mn) => (
                        <div key={mn.id}>
                          <p className="font-semibold">{mn.title}</p>
                          <p className="text-[#5A6068]">{mn.summary}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setShowPdfPreview(true)}
                  className="min-h-[52px] rounded-2xl bg-[#0B2A3C] text-white font-bold text-base flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Ver PDF
                </button>
                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="min-h-[52px] rounded-2xl bg-[#25D366] text-white px-3 font-bold text-sm sm:text-base flex items-center justify-center gap-1.5"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  Mandar no WhatsApp
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowAdjustments(!showAdjustments)}
                className="w-full min-h-[48px] rounded-2xl bg-white px-4 py-3 text-base font-bold text-[#0B2A3C] flex items-center justify-between shadow-sm"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#F47B20]" />
                  Ajustar valor ou cor do documento
                </span>
                {showAdjustments ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>

              {showAdjustments && (
                <div className="card-obra p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base">Subir ou baixar tudo</span>
                    <span className="font-bold text-base text-[#F47B20]">
                      {quote.globalAdjustPct > 0 ? `+${quote.globalAdjustPct}%` : `${quote.globalAdjustPct}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-20}
                    max={30}
                    value={quote.globalAdjustPct}
                    onChange={(e) => onChange({ ...quote, globalAdjustPct: Number(e.target.value) })}
                    className="w-full accent-[#F47B20]"
                  />
                  <div className="grid grid-cols-4 gap-2">
                    {(Object.keys(HEADER_THEMES) as HeaderTheme[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => onChange({ ...quote, headerTheme: t })}
                        className={`rounded-xl py-2.5 px-1 text-xs font-bold text-white border-2 ${
                          quote.headerTheme === t ? 'border-[#F47B20]' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: HEADER_THEMES[t].bg }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  onSaveAndExit(
                    {
                      ...quote,
                      status: quote.status === 'Rascunho' ? 'Pronto' : quote.status,
                    },
                    false
                  )
                }
                className="btn-principal w-full py-4 text-lg flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Pronto
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Variant Picker Modal */}
      {variantPickerService && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#F4F6F8] rounded-3xl w-full max-w-md p-5 space-y-3 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="titulo text-xl text-[#0B2A3C]">{variantPickerService.name}</h3>
              <button type="button" onClick={() => setVariantPickerService(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {variantPickerService.variants.map((v) => {
                const stateFactor = getStatePriceFactor(settings.state);
                const fairUnitPrice =
                  settings.customPriceOverrides[v.id] ?? Math.round(v.fair * stateFactor);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => startServiceConfig(variantPickerService, v)}
                    className="w-full card-obra p-4 min-h-[56px] text-left flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-base text-[#0B2A3C]">{v.name}</p>
                      <p className="text-sm font-bold text-[#F47B20] mt-0.5">
                        R$ {fairUnitPrice}/{v.unit}
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-[#F47B20] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Voice / Microphone Modal */}
      {showVoiceModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="titulo text-xl text-[#0B2A3C]">Falar o orçamento</h3>
              <button type="button" onClick={() => setShowVoiceModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-base text-[#5A6068]">
              Fale ou digite o serviço e o tamanho (ex.: “Levantar parede 25 m²”).
            </p>
            <button
              type="button"
              onClick={handleStartMicrophone}
              className="w-full min-h-[52px] rounded-2xl bg-[#0B2A3C] text-white font-bold text-base flex items-center justify-center gap-2"
            >
              <Mic className="w-5 h-5 text-[#F47B20]" />
              {micListening ? 'Ouvindo... pode falar' : 'Tocar para falar'}
            </button>
            {micErrorMsg && (
              <p className="text-base font-semibold bg-orange-50 text-orange-950 rounded-2xl p-3.5">
                {micErrorMsg}
              </p>
            )}
            <textarea
              ref={voiceTextareaRef}
              rows={3}
              className="campo"
              placeholder="Ex.: Levantar parede 25 m²"
              value={voiceText}
              onChange={(e) => setVoiceText(e.target.value)}
            />
            <button type="button" onClick={handleParseVoice} className="btn-principal w-full py-3.5 text-base">
              Montar orçamento
            </button>
          </div>
        </div>
      )}

      {/* "Entendi isso:" Voice Review Screen */}
      {showVoiceReview && (
        <div className="fixed inset-0 z-50 bg-[#F4F6F8] flex flex-col">
          <header className="bg-[#0B2A3C] text-white px-4 py-3.5 shrink-0">
            <div className="max-w-lg mx-auto flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setShowVoiceReview(false);
                  setShowVoiceModal(true);
                }}
                className="flex items-center gap-1.5 text-base font-bold text-white min-h-[44px]"
              >
                <ArrowLeft className="w-5 h-5" />
                Voltar
              </button>
              <span className="titulo text-lg">Entendi isso:</span>
              <button
                type="button"
                onClick={() => setShowVoiceReview(false)}
                aria-label="Fechar"
                className="p-1.5 text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto px-4 py-5 pb-28">
            <div className="max-w-lg mx-auto space-y-4">
              {voiceReviewClient && (
                <div className="card-obra p-4">
                  <p className="text-xs font-bold uppercase text-[#6E757C]">Cliente</p>
                  <p className="font-bold text-lg text-[#0B2A3C]">{voiceReviewClient}</p>
                </div>
              )}

              {/* Unrecognized segments in red */}
              {voiceUnrecognized.map((seg, idx) => (
                <button
                  key={`${seg}-${idx}`}
                  type="button"
                  onClick={() => setPickingUnrecognizedIdx(idx)}
                  className="w-full rounded-2xl bg-red-50 border border-red-300 p-4 text-left text-red-700 font-bold text-base"
                >
                  Não entendi: &lsquo;{seg}&rsquo;. Toque pra escolher o serviço
                </button>
              ))}

              {/* Recognized items with editable quantity and Mínimo / Justo / Premium */}
              {voiceReviewItems.map((item) => {
                const prices = getItemTierPrices(item, item.quantity);
                return (
                  <div key={item.id} className="card-obra p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-base text-[#0B2A3C]">{item.clientLabel}</p>
                        <p className="text-sm text-[#6E757C]">Unidade: {item.unit}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setVoiceReviewItems(voiceReviewItems.filter((x) => x.id !== item.id))
                        }
                        aria-label="Remover item"
                        className="p-2 rounded-xl bg-red-50 text-red-600 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-sm font-bold text-[#0B2A3C] shrink-0">
                        Quantidade:
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        className="campo w-28 font-bold"
                        value={item.quantity}
                        onChange={(e) => {
                          const newQty = Math.max(0, Number(e.target.value));
                          const nextPrices = getItemTierPrices(item, newQty);
                          const unitP =
                            item.tier === 'Mínimo'
                              ? nextPrices.minUnit
                              : item.tier === 'Premium'
                                ? nextPrices.premUnit
                                : nextPrices.fairUnit;
                          setVoiceReviewItems(
                            voiceReviewItems.map((x) =>
                              x.id === item.id
                                ? {
                                    ...x,
                                    quantity: newQty,
                                    unitPrice: unitP,
                                    totalPrice: Math.round(unitP * newQty),
                                  }
                                : x
                            )
                          );
                        }}
                      />
                      <span className="text-base font-bold text-[#5A6068]">{item.unit}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          ['Mínimo', 'Mínimo', prices.minUnit, prices.minTotal],
                          ['Recomendado', 'Justo', prices.fairUnit, prices.fairTotal],
                          ['Premium', 'Premium', prices.premUnit, prices.premTotal],
                        ] as const
                      ).map(([tierKey, label, unitP, totP]) => {
                        const selected = item.tier === tierKey;
                        return (
                          <button
                            key={tierKey}
                            type="button"
                            onClick={() =>
                              setVoiceReviewItems(
                                voiceReviewItems.map((x) =>
                                  x.id === item.id
                                    ? {
                                        ...x,
                                        tier: tierKey,
                                        unitPrice: unitP,
                                        totalPrice: totP,
                                      }
                                    : x
                                )
                              )
                            }
                            className={`rounded-2xl p-2.5 text-center border-2 transition ${
                              selected
                                ? 'border-[#F47B20] bg-[#F47B20]/10'
                                : 'border-[#DCE3EA] bg-white'
                            }`}
                          >
                            <p className="text-xs font-bold text-[#0B2A3C]">{label}</p>
                            <p className="text-sm font-extrabold text-[#F47B20] mt-0.5">
                              {formatCurrency(totP)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </main>

          <div className="fixed bottom-0 inset-x-0 bg-white border-t border-[#E2E8F0] px-4 py-3 z-50">
            <div className="max-w-lg mx-auto">
              <button
                type="button"
                disabled={voiceReviewItems.length === 0}
                onClick={handleConfirmVoiceReview}
                className="btn-principal w-full py-4 text-lg"
              >
                Confirmar ({voiceReviewItems.length}{' '}
                {voiceReviewItems.length === 1 ? 'serviço' : 'serviços'})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Service Picker for Unrecognized Voice Segment */}
      {pickingUnrecognizedIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#F4F6F8] rounded-3xl w-full max-w-md p-5 space-y-3 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="titulo text-lg text-[#0B2A3C]">
                Escolher serviço para &lsquo;{voiceUnrecognized[pickingUnrecognizedIdx]}&rsquo;
              </h3>
              <button type="button" onClick={() => setPickingUnrecognizedIdx(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {activeServices.map((svc) => {
                const v = svc.variants[0];
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      const segText = voiceUnrecognized[pickingUnrecognizedIdx] || '';
                      const numMatch = segText.match(/(\d+(?:[.,]\d+)?)/);
                      const q = numMatch ? Number(numMatch[1].replace(',', '.')) : 10;
                      const stateFactor = getStatePriceFactor(settings.state);
                      const unitP = Math.round(v.fair * stateFactor);
                      const newItem: QuoteItem = {
                        id: `item-${Date.now()}`,
                        serviceId: svc.id,
                        variantId: v.id,
                        name: v.name,
                        clientLabel: v.name,
                        unit: v.unit,
                        quantity: q,
                        difficulty: 'Normal',
                        above3m: false,
                        urgent: false,
                        hardAccess: false,
                        tier: 'Recomendado',
                        unitPrice: unitP,
                        totalPrice: Math.round(unitP * q),
                        estimatedDays: Math.max(1, Math.ceil(q / v.prodPerDay)),
                      };
                      setVoiceReviewItems([...voiceReviewItems, newItem]);
                      setVoiceUnrecognized(
                        voiceUnrecognized.filter((_, i) => i !== pickingUnrecognizedIdx)
                      );
                      setPickingUnrecognizedIdx(null);
                    }}
                    className="w-full card-obra p-3.5 text-left flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-base text-[#0B2A3C]">{svc.name}</p>
                      <p className="text-xs text-[#6E757C]">{v.name}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#F47B20] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Step Help "?" Modal */}
      {showStepHelp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="titulo text-xl text-[#0B2A3C]">{stepHelpContent[screen].title}</h3>
              <button type="button" onClick={() => setShowStepHelp(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-base text-[#0B2A3C] leading-relaxed">{stepHelpContent[screen].text}</p>
            <p className="text-base bg-[#F4F6F8] rounded-2xl p-3.5 font-medium text-[#0B2A3C]">
              {stepHelpContent[screen].example}
            </p>
            <button
              type="button"
              onClick={() => setShowStepHelp(false)}
              className="btn-principal w-full py-3.5 text-base"
            >
              Entendi
            </button>
          </div>
        </div>
      )}

      {/* Custom Service Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="titulo text-xl text-[#0B2A3C]">Criar serviço meu</h3>
              <button type="button" onClick={() => setShowCustomModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              className="campo"
              placeholder="Nome do serviço"
              value={customSvcName}
              onChange={(e) => setCustomSvcName(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                className="campo"
                value={customSvcUnit}
                onChange={(e) => setCustomSvcUnit(e.target.value)}
              >
                <option value="m²">Por m²</option>
                <option value="m">Por metro (m)</option>
                <option value="un">Por unidade (un)</option>
                <option value="dia">Por diária (dia)</option>
              </select>
              <input
                type="number"
                inputMode="decimal"
                className="campo"
                placeholder="Preço (R$)"
                value={customSvcPrice}
                onChange={(e) => setCustomSvcPrice(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!customSvcName.trim()) return;
                onCreateCustomService(customSvcName.trim(), customSvcUnit, customSvcPrice);
                setShowCustomModal(false);
                setCustomSvcName('');
              }}
              className="btn-principal w-full py-3.5 text-base"
            >
              Salvar serviço
            </button>
          </div>
        </div>
      )}

      {/* In-App PDF Viewer */}
      {showPdfPreview && (
        <PdfPreviewModal
          quote={quote}
          settings={settings}
          services={services}
          onClose={() => setShowPdfPreview(false)}
          onSendWhatsApp={() => {
            setShowPdfPreview(false);
            handleSendWhatsApp();
          }}
        />
      )}

      {/* Exit Modal */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 space-y-3">
            <h3 className="titulo text-xl text-[#0B2A3C]">Sair do orçamento?</h3>
            <button
              type="button"
              onClick={() => setShowExitModal(false)}
              className="btn-principal w-full py-3.5 text-base"
            >
              Continuar preenchendo
            </button>
            <button
              type="button"
              onClick={() => {
                setShowExitModal(false);
                onSaveAndExit(quote, false);
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#F4F6F8] py-3 text-base font-bold text-[#0B2A3C]"
            >
              Guardar e sair
            </button>
            <button
              type="button"
              onClick={() => {
                setShowExitModal(false);
                onDiscard();
              }}
              className="w-full min-h-[48px] rounded-2xl py-3 text-base font-bold text-red-600"
            >
              Apagar tudo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
