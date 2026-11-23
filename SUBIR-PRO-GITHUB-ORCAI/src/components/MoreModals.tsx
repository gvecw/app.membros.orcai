import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  Copy,
  Download,
  FileSignature,
  Hammer,
  HardHat,
  HelpCircle,
  Lock,
  MessageCircle,
  MessageSquare,
  Plus,
  Receipt as ReceiptIcon,
  RotateCcw,
  Settings,
  Table,
  Trash2,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { BRAZILIAN_STATES, getStatePriceFactor, OBJECTION_SCRIPTS, SERVICE_CATEGORIES } from '../data/services';
import type {
  HeaderTheme,
  Receipt,
  ServiceDefinition,
  ServiceVariant,
  TrashItem,
  UserSettings,
} from '../types';
import {
  calculateMinimumDailyRate,
  formatCurrency,
  getSupportWhatsappUrl,
  HEADER_THEMES,
} from '../utils/format';
import { MaterialCalculators } from './MaterialCalculators';

export type MoreSubScreen =
  | 'menu'
  | 'tabela'
  | 'material'
  | 'extras'
  | 'recibos'
  | 'diaria'
  | 'respostas'
  | 'ajustes'
  | 'meus-dados'
  | 'servicos-faco'
  | 'multiplicadores'
  | 'padrao-orcamento'
  | 'backup'
  | 'lixeira';

interface MoreModalsProps {
  initialScreen?: MoreSubScreen;
  onClose: () => void;
  onOpenFullBuild: () => void;
  settings: UserSettings;
  onUpdateSettings: (s: UserSettings) => void;
  services: ServiceDefinition[];
  receipts: Receipt[];
  onAddReceipt: (r: Omit<Receipt, 'id' | 'number'>) => void;
  trash: TrashItem[];
  onRestoreTrash: (id: string) => void;
  onDeleteTrashForever: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => void;
  onResetAll: () => void;
}

export const MoreModals: React.FC<MoreModalsProps> = ({
  initialScreen = 'menu',
  onClose,
  onOpenFullBuild,
  settings,
  onUpdateSettings,
  services,
  receipts,
  onAddReceipt,
  trash,
  onRestoreTrash,
  onDeleteTrashForever,
  onExportBackup,
  onImportBackup,
  onResetAll,
}) => {
  const [screen, setScreen] = useState<MoreSubScreen>(initialScreen);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [selectedVariantDetail, setSelectedVariantDetail] = useState<{
    serviceName: string;
    variant: ServiceVariant;
  } | null>(null);
  const [customPriceInput, setCustomPriceInput] = useState('');
  const [showHowWeCalc, setShowHowWeCalc] = useState(false);

  // Receipts
  const [showNewReceipt, setShowNewReceipt] = useState(false);
  const [recClient, setRecClient] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recDesc, setRecDesc] = useState('Mão de obra de construção/reforma');
  const [recMethod, setRecMethod] = useState('Pix');

  // Objection scripts
  const [scriptIdxMap, setScriptIdxMap] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const dailyInfo = calculateMinimumDailyRate(settings.dailyRateConfig);

  const goBack = () => {
    if (screen === 'menu') onClose();
    else if (['recibos', 'diaria', 'respostas'].includes(screen)) setScreen('extras');
    else if (
      ['meus-dados', 'servicos-faco', 'multiplicadores', 'padrao-orcamento', 'backup', 'lixeira'].includes(
        screen
      )
    )
      setScreen('ajustes');
    else setScreen('menu');
  };

  const titles: Record<MoreSubScreen, string> = {
    menu: 'Mais opções',
    tabela: `Tabela · ${settings.city}/${settings.state}`,
    material: 'Conta de material',
    extras: 'Seus extras',
    recibos: 'Recibos',
    diaria: 'Calculadora da sua diária',
    respostas: 'Respostas pro “tá caro”',
    ajustes: 'Ajustes',
    'meus-dados': 'Meus dados',
    'servicos-faco': 'Serviços que eu faço',
    multiplicadores: 'Quanto cobrar a mais',
    'padrao-orcamento': 'Padrão do orçamento',
    backup: 'Cópia de segurança',
    lixeira: 'Lixeira',
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F4F6F8] flex flex-col">
      <header className="bg-[#0B2A3C] text-white px-4 py-3 flex items-center justify-between shrink-0">
        <button type="button" onClick={goBack} className="flex items-center gap-1.5 text-sm font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
        <span className="titulo text-lg tracking-wide">{titles[screen]}</span>
        <button type="button" onClick={onClose} aria-label="Fechar">
          <X className="w-5 h-5 text-gray-300" />
        </button>
      </header>
      
      <main className="flex-1 overflow-y-auto p-4 pb-16">
        <div className="max-w-lg mx-auto space-y-3">
          {/* MENU */}
          {screen === 'menu' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'tabela' as const, icon: Table, title: 'Tabela', sub: `${settings.city}/${settings.state}` },
                  { id: 'obra' as const, icon: Hammer, title: 'Obra inteira', sub: 'Monte e meça' },
                  { id: 'material' as const, icon: Calculator, title: 'Calculadora de material', sub: '8 calculadoras' },
                  { id: 'extras' as const, icon: BookOpen, title: 'Extras', sub: 'Recibos, diária e respostas' },
                  { id: 'ajustes' as const, icon: Settings, title: 'Ajustes', sub: 'Seus dados e preços' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.id === 'obra') {
                          onClose();
                          onOpenFullBuild();
                        } else {
                          setScreen(item.id);
                        }
                      }}
                      className="card-obra p-4 min-h-[48px] text-left hover:border-[#F47B20] transition space-y-2"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#F47B20]/20 text-[#F47B20] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-base">{item.title}</p>
                        <p className="text-sm text-[#6E757C]">{item.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Contratos e Financeiro (Em breve) */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: FileSignature, title: 'Contratos' },
                  { icon: Wallet, title: 'Financeiro' },
                ].map((locked) => {
                  const Icon = locked.icon;
                  return (
                    <div
                      key={locked.title}
                      className="card-obra p-4 space-y-2 opacity-80"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#0B2A3C] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F47B20]/15 text-[#F47B20] px-2.5 py-1 text-xs font-bold">
                          <Lock className="w-3 h-3" />
                          Em breve
                        </span>
                      </div>
                      <p className="font-bold text-base text-[#0B2A3C]">{locked.title}</p>
                    </div>
                  );
                })}
              </div>

              {/* Cópia de segurança */}
              <div className="card-obra p-4 space-y-3">
                <div>
                  <p className="font-bold text-base text-[#0B2A3C]">Cópia dos seus orçamentos</p>
                  <p className="text-base text-[#5A6068]">
                    Vai trocar de celular? Guarde a cópia antes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="btn-principal w-full py-3 px-4 text-base flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Guardar cópia dos meus orçamentos
                </button>
                <label className="w-full min-h-[48px] rounded-xl border border-[#DCE3EA] bg-white py-3 px-4 text-base font-bold text-[#0B2A3C] flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-5 h-5" />
                  Recuperar meus orçamentos
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      file.text().then(onImportBackup);
                    }}
                  />
                </label>
              </div>

              {/* Suporte WhatsApp */}
              <a
                href={getSupportWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] rounded-2xl bg-[#25D366] text-white p-4 font-bold text-base flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                Precisa de ajuda? Fale com a gente no WhatsApp
              </a>
            </>
          )}

          {/* TABELA DA REGIÃO */}
          {screen === 'tabela' && (
            <>
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#5A6068]">
                  Valores de mão de obra para <strong>{settings.city}/{settings.state}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setShowHowWeCalc(true)}
                  className="flex items-center gap-1 text-xs font-bold text-[#F47B20]"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Como calculamos
                </button>
              </div>
              {SERVICE_CATEGORIES.map((cat) => {
                const list = services.filter((s) => s.category === cat);
                if (!list.length) return null;
                return (
                  <div key={cat} className="space-y-1.5">
                    <p className="text-xs font-bold uppercase text-[#6E757C] pt-2">{cat}</p>
                    {list.map((svc) =>
                      svc.variants.map((v) => {
                        const stateFactor = getStatePriceFactor(settings.state);
                        const fairAdj = Math.round(v.fair * stateFactor);
                        const minAdj = Math.round(v.min * stateFactor);
                        const premAdj = Math.round(v.premium * stateFactor);
                        const myPrice = settings.customPriceOverrides[v.id] ?? fairAdj;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setSelectedVariantDetail({ serviceName: svc.name, variant: v });
                              setCustomPriceInput(String(myPrice));
                            }}
                            className="w-full card-obra p-3 flex items-center justify-between text-left"
                          >
                            <div className="min-w-0 pr-2">
                              <p className="font-semibold text-sm truncate">{v.name}</p>
                              <p className="text-[11px] text-[#6E757C]">
                                Mín {formatCurrency(minAdj)} · Prem {formatCurrency(premAdj)} / {v.unit}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-bold text-sm text-[#0B2A3C]">
                                {formatCurrency(myPrice)}
                              </span>
                              <p className="text-[10px] text-[#F47B20] font-semibold">seu preço</p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </>
          )}

          {/* CALCULADORA DE MATERIAL */}
          {screen === 'material' && <MaterialCalculators />}

          {/* EXTRAS */}
          {screen === 'extras' && (
            <div className="space-y-2.5">
              {[
                { id: 'recibos' as const, icon: ReceiptIcon, title: 'Recibos', sub: 'Emitir e guardar recibos' },
                { id: 'diaria' as const, icon: Calculator, title: 'Calculadora da sua diária', sub: `Sua diária mínima: ${formatCurrency(dailyInfo.dailyRate)}` },
                { id: 'material' as const, icon: HardHat, title: 'Calculadora de material', sub: 'Piso, bloco, reboco, concreto, ferro, tinta' },
                { id: 'respostas' as const, icon: MessageSquare, title: 'Respostas pro “tá caro”', sub: 'Scripts prontos para WhatsApp' },
              ].map((it) => {
                const Icon = it.icon;
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => setScreen(it.id)}
                    className="w-full card-obra p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F47B20]/20 text-[#F47B20] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-sm">{it.title}</p>
                        <p className="text-xs text-[#6E757C]">{it.sub}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </button>
                );
              })}
            </div>
          )}

          {/* RECIBOS */}
          {screen === 'recibos' && (
            <>
              <button
                type="button"
                onClick={() => setShowNewReceipt(true)}
                className="btn-principal w-full py-3 text-sm flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Novo recibo
              </button>
              {receipts.length === 0 ? (
                <div className="card-obra p-6 text-center text-sm text-[#6E757C]">
                  Nenhum recibo emitido ainda.
                </div>
              ) : (
                receipts.map((r) => (
                  <div key={r.id} className="card-obra p-4 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">
                        Recibo nº {String(r.number).padStart(4, '0')} · {r.clientName}
                      </p>
                      <p className="text-xs text-[#6E757C]">
                        {r.description} · {r.paymentMethod}
                      </p>
                    </div>
                    <span className="font-bold text-sm">{formatCurrency(r.amount)}</span>
                  </div>
                ))
              )}
            </>
          )}

          {/* CALCULADORA DA SUA DIÁRIA */}
          {screen === 'diaria' && (
            <>
              <div className="rounded-2xl bg-[#0B2A3C] text-white p-5 space-y-2">
                <p className="text-xs uppercase font-bold text-[#F47B20]">Sua diária mínima</p>
                <p className="titulo text-4xl">{formatCurrency(dailyInfo.dailyRate)}</p>
                <p className="text-xs text-gray-300">
                  Valor hora (8 h): <strong>{formatCurrency(dailyInfo.hourlyRate)}/h</strong> · Meta mensal
                  bruta: <strong>{formatCurrency(dailyInfo.monthlyTotalNeeded)}</strong>
                </p>
              </div>
              <div className="card-obra p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5A6068] mb-1">
                      Quanto quer tirar limpo/mês
                    </label>
                    <input
                      type="number"
                      className="campo"
                      value={settings.dailyRateConfig.targetMonthlyNet}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          dailyRateConfig: {
                            ...settings.dailyRateConfig,
                            targetMonthlyNet: Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5A6068] mb-1">
                      Dias trabalhados/mês
                    </label>
                    <input
                      type="number"
                      className="campo"
                      value={settings.dailyRateConfig.workingDaysPerMonth}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          dailyRateConfig: {
                            ...settings.dailyRateConfig,
                            workingDaysPerMonth: Math.max(1, Number(e.target.value)),
                          },
                        })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5A6068] mb-1">Transporte</label>
                    <input
                      type="number"
                      className="campo"
                      value={settings.dailyRateConfig.transportMonthly}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          dailyRateConfig: {
                            ...settings.dailyRateConfig,
                            transportMonthly: Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5A6068] mb-1">Ferramentas</label>
                    <input
                      type="number"
                      className="campo"
                      value={settings.dailyRateConfig.toolsMonthly}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          dailyRateConfig: {
                            ...settings.dailyRateConfig,
                            toolsMonthly: Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5A6068] mb-1">Celular/Net</label>
                    <input
                      type="number"
                      className="campo"
                      value={settings.dailyRateConfig.phoneMonthly}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          dailyRateConfig: {
                            ...settings.dailyRateConfig,
                            phoneMonthly: Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={settings.dailyRateConfig.includeMei}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        dailyRateConfig: {
                          ...settings.dailyRateConfig,
                          includeMei: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#F47B20]"
                  />
                  Incluir DAS MEI (R$ 86,05/mês)
                </label>
                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">
                    Reserva para imprevistos / férias ({settings.dailyRateConfig.reservePct}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    value={settings.dailyRateConfig.reservePct}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        dailyRateConfig: {
                          ...settings.dailyRateConfig,
                          reservePct: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-[#F47B20]"
                  />
                </div>
              </div>
            </>
          )}

          {/* RESPOSTAS PRO "TÁ CARO" */}
          {screen === 'respostas' && (
            <div className="space-y-3">
              {OBJECTION_SCRIPTS.map((sc) => {
                const idx = scriptIdxMap[sc.id] ?? 0;
                const text = sc.variations[idx]
                  .replace(/\{cliente\}/g, 'cliente')
                  .replace(/\{validade\}/g, String(settings.defaultValidityDays))
                  .replace(/\{numero\}/g, '0001')
                  .replace(/\{valorDesconto\}/g, 'um valor especial');
                return (
                  <div key={sc.id} className="card-obra p-4 space-y-2.5">
                    <div>
                      <p className="font-bold text-sm">{sc.title}</p>
                      <p className="text-xs text-[#6E757C]">{sc.subtitle}</p>
                    </div>
                    <p className="text-sm bg-[#F4F6F8] rounded-xl p-3 border border-[#E2E8F0]">
                      “{text}”
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(text);
                          setCopiedId(sc.id);
                          setTimeout(() => setCopiedId(null), 1600);
                        }}
                        className="flex-1 rounded-xl bg-[#0B2A3C] text-white py-2 text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        {copiedId === sc.id ? <Check className="w-3.5 h-3.5 text-[#25D366]" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === sc.id ? 'Copiado!' : 'Copiar'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setScriptIdxMap({
                            ...scriptIdxMap,
                            [sc.id]: (idx + 1) % sc.variations.length,
                          })
                        }
                        className="rounded-xl border border-[#DCE3EA] px-3.5 py-2 text-xs font-semibold"
                      >
                        Outro jeito ({idx + 1}/{sc.variations.length})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* AJUSTES */}
          {screen === 'ajustes' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl bg-[#0B2A3C] text-white p-4">
                <p className="titulo text-xl">{settings.name}</p>
                <p className="text-xs text-gray-300">
                  {settings.city}/{settings.state} · {settings.whatsapp}
                </p>
              </div>
              {(
                [
                  ['meus-dados', 'Meus dados', 'Nome, WhatsApp, cidade, Pix, CPF/CNPJ'],
                  ['diaria', 'Minhas contas', `Diária mínima: ${formatCurrency(dailyInfo.dailyRate)}`],
                  ['tabela', 'Meus preços', 'Tabela regional e preços personalizados'],
                  ['servicos-faco', 'Serviços que eu faço', 'Ativar ou desativar serviços do catálogo'],
                  ['multiplicadores', 'Quanto cobrar a mais', 'Dificuldade, altura, urgência e acesso'],
                  ['padrao-orcamento', 'Padrão do orçamento', 'Validade, garantia, cor e taxas'],
                  ['backup', 'Cópia de segurança', 'Exportar ou restaurar dados em arquivo'],
                  ['lixeira', 'Lixeira', `${trash.length} item(ns) guardados`],
                ] as [MoreSubScreen, string, string][]
              ).map(([id, t, s]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setScreen(id)}
                  className="w-full card-obra p-3.5 flex items-center justify-between text-left"
                >
                  <div>
                    <p className="font-bold text-sm">{t}</p>
                    <p className="text-xs text-[#6E757C]">{s}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </button>
              ))}
              <p className="text-center text-sm text-[#6E757C] pt-2">
                Orçaí · Seus dados ficam neste celular
              </p>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="w-full py-3 text-sm font-semibold text-red-600 hover:underline"
                >
                  Apagar tudo e começar do zero
                </button>
              </div>
            </div>
          )}

          {/* MEUS DADOS */}
          {screen === 'meus-dados' && (
            <div className="card-obra p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">Seu nome</label>
                <input
                  type="text"
                  className="campo"
                  value={settings.name}
                  onChange={(e) => onUpdateSettings({ ...settings, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">WhatsApp</label>
                <input
                  type="tel"
                  className="campo"
                  value={settings.whatsapp}
                  onChange={(e) => onUpdateSettings({ ...settings, whatsapp: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">Estado (UF)</label>
                <select
                  className="campo"
                  value={settings.state}
                  onChange={(e) => onUpdateSettings({ ...settings, state: e.target.value })}
                >
                  <option value="">Escolha o estado</option>
                  {BRAZILIAN_STATES.map((st) => (
                    <option key={st.uf} value={st.uf}>
                      {st.name} ({st.uf})
                    </option>
                  ))}
                </select>
              </div>
              {(
                [
                  ['city', 'Cidade'],
                  ['tradeTitle', 'Profissão / serviço'],
                  ['pixKey', 'Chave Pix'],
                  ['cpf', 'CPF (opcional)'],
                  ['cnpj', 'CNPJ / MEI (opcional)'],
                ] as const
              ).map(([k, label]) => (
                <div key={k}>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">{label}</label>
                  <input
                    type="text"
                    className="campo"
                    value={settings[k]}
                    onChange={(e) => onUpdateSettings({ ...settings, [k]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          )}

          {/* SERVIÇOS QUE EU FAÇO */}
          {screen === 'servicos-faco' && (
            <div className="space-y-2">
              {services.map((s) => {
                const enabled = !settings.disabledServiceIds.includes(s.id);
                return (
                  <label
                    key={s.id}
                    className="card-obra p-3 flex items-center justify-between text-sm cursor-pointer"
                  >
                    <div>
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-xs text-[#6E757C]">{s.category}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() =>
                        onUpdateSettings({
                          ...settings,
                          disabledServiceIds: enabled
                            ? [...settings.disabledServiceIds, s.id]
                            : settings.disabledServiceIds.filter((x) => x !== s.id),
                        })
                      }
                      className="h-4 w-4 accent-[#F47B20]"
                    />
                  </label>
                );
              })}
            </div>
          )}

          {/* MULTIPLICADORES */}
          {screen === 'multiplicadores' && (
            <div className="card-obra p-4 space-y-3">
              {(
                [
                  ['facil', 'Fácil'],
                  ['normal', 'Normal'],
                  ['dificil', 'Difícil'],
                  ['muitoDificil', 'Muito difícil'],
                  ['acima3m', 'Acima de 3 m'],
                  ['urgente', 'Urgente'],
                  ['acessoDificil', 'Acesso difícil'],
                ] as const
              ).map(([k, label]) => (
                <div key={k} className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{label}</span>
                  <input
                    type="number"
                    step="0.05"
                    className="campo w-28 text-right"
                    value={settings.multipliers[k]}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        multipliers: { ...settings.multipliers, [k]: Number(e.target.value) },
                      })
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {/* PADRÃO DO ORÇAMENTO */}
          {screen === 'padrao-orcamento' && (
            <div className="card-obra p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">Garantia padrão</label>
                <input
                  type="text"
                  className="campo"
                  value={settings.defaultWarranty}
                  onChange={(e) => onUpdateSettings({ ...settings, defaultWarranty: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">Valor por km (R$)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="campo"
                    value={settings.kmRate}
                    onChange={(e) => onUpdateSettings({ ...settings, kmRate: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">Taxa compra mat. (%)</label>
                  <input
                    type="number"
                    className="campo"
                    value={settings.defaultMaterialFeePct}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, defaultMaterialFeePct: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">Cor padrão do cabeçalho</label>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.keys(HEADER_THEMES) as HeaderTheme[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, defaultHeaderTheme: t })}
                      className={`rounded-xl py-2 text-[11px] font-bold text-white border-2 ${
                        settings.defaultHeaderTheme === t ? 'border-[#F47B20]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: HEADER_THEMES[t].bg }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={settings.showMadeWithBadge}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, showMadeWithBadge: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#F47B20]"
                />
                Mostrar “Feito com Orçaí” no PDF
              </label>
            </div>
          )}

          {/* BACKUP */}
          {screen === 'backup' && (
            <div className="card-obra p-4 space-y-3">
              <p className="text-base text-[#5A6068]">
                Vai trocar de celular? Guarde a cópia antes.
              </p>
              <button
                type="button"
                onClick={onExportBackup}
                className="btn-principal w-full py-3 px-4 text-base flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Guardar cópia dos meus orçamentos
              </button>
              <label className="w-full min-h-[48px] rounded-xl border border-[#DCE3EA] py-3 px-4 text-base font-bold text-[#0B2A3C] flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-5 h-5" />
                Recuperar meus orçamentos
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    file.text().then(onImportBackup);
                  }}
                />
              </label>
            </div>
          )}

          {/* LIXEIRA */}
          {screen === 'lixeira' && (
            <div className="space-y-2">
              {trash.length === 0 ? (
                <div className="card-obra p-6 text-center text-sm text-[#6E757C]">
                  Lixeira vazia. Itens apagados ficam aqui por 30 dias.
                </div>
              ) : (
                trash.map((t) => (
                  <div key={t.id} className="card-obra p-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">{t.label}</p>
                      <p className="text-xs text-[#6E757C]">Apagado em {new Date(t.deletedAt).toLocaleDateString('pt-BR')}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onRestoreTrash(t.id)}
                        className="p-2 rounded-lg bg-[#F4F6F8]"
                        title="Restaurar"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTrashForever(t.id)}
                        className="p-2 rounded-lg bg-red-50 text-red-600"
                        title="Apagar para sempre"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>

      {/* Variant Price Detail Modal */}
      {selectedVariantDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-[#F4F6F8] rounded-2xl w-full max-w-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">{selectedVariantDetail.variant.name}</h3>
              <button type="button" onClick={() => setSelectedVariantDetail(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-2.5 rounded-full bg-gradient-to-r from-[#94A3B8] via-[#F47B20] to-[#0B2A3C]" />
            <div className="flex justify-between text-xs font-semibold">
              <span>Mín: {formatCurrency(selectedVariantDetail.variant.min)}</span>
              <span>Justo: {formatCurrency(selectedVariantDetail.variant.fair)}</span>
              <span>Prem: {formatCurrency(selectedVariantDetail.variant.premium)}</span>
            </div>
            <p className="text-xs text-[#5A6068]">
              Produtividade média: ~{selectedVariantDetail.variant.prodPerDay}{' '}
              {selectedVariantDetail.variant.unit}/dia ={' '}
              <strong>
                {formatCurrency(
                  selectedVariantDetail.variant.prodPerDay * selectedVariantDetail.variant.fair
                )}
                /dia
              </strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">
                Usar meu preço (R$/{selectedVariantDetail.variant.unit})
              </label>
              <input
                type="number"
                className="campo"
                value={customPriceInput}
                onChange={(e) => setCustomPriceInput(e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const val = Number(customPriceInput);
                if (val > 0) {
                  onUpdateSettings({
                    ...settings,
                    customPriceOverrides: {
                      ...settings.customPriceOverrides,
                      [selectedVariantDetail.variant.id]: val,
                    },
                  });
                }
                setSelectedVariantDetail(null);
              }}
              className="btn-principal w-full py-3 text-sm"
            >
              Salvar meu preço
            </button>
          </div>
        </div>
      )}

      {/* Como Calculamos Modal */}
      {showHowWeCalc && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-[#F4F6F8] rounded-2xl w-full max-w-sm p-5 space-y-3">
            <h3 className="titulo text-xl">COMO CALCULAMOS</h3>
            <p className="text-xs text-[#4A5058] leading-relaxed">
              Os valores partem da referência nacional de composições (IBGE/SINAPI e PNAD), ajustados
              pelo índice estadual ({settings.state}) e porte da cidade ({settings.citySize}), além da
              produtividade média diária de cada serviço.
            </p>
            <button type="button" onClick={() => setShowHowWeCalc(false)} className="btn-principal w-full py-2.5 text-sm">
              Entendi
            </button>
          </div>
        </div>
      )}

      {/* Reset All Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 space-y-4">
            <h3 className="titulo text-xl text-[#0B2A3C]">APAGAR TUDO E COMEÇAR DO ZERO?</h3>
            <p className="text-base text-[#5A6068]">
              Isso apaga todos os seus orçamentos, recibos e dados salvos neste celular e volta para a configuração inicial.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetAll();
                }}
                className="w-full min-h-[48px] rounded-xl bg-red-600 text-white font-bold text-base"
              >
                Sim, apagar tudo
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="w-full min-h-[48px] rounded-xl border border-[#DCE3EA] bg-white text-[#0B2A3C] font-bold text-base"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Receipt Modal */}
      {showNewReceipt && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-[#F4F6F8] rounded-2xl w-full max-w-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="titulo text-xl">NOVO RECIBO</h3>
              <button type="button" onClick={() => setShowNewReceipt(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              className="campo"
              placeholder="Nome do cliente"
              value={recClient}
              onChange={(e) => setRecClient(e.target.value)}
            />
            <input
              type="number"
              className="campo"
              placeholder="Valor recebido (R$)"
              value={recAmount}
              onChange={(e) => setRecAmount(e.target.value)}
            />
            <input
              type="text"
              className="campo"
              placeholder="Referente a..."
              value={recDesc}
              onChange={(e) => setRecDesc(e.target.value)}
            />
            <select
              className="campo"
              value={recMethod}
              onChange={(e) => setRecMethod(e.target.value)}
            >
              <option value="Pix">Pix</option>
              <option value="Dinheiro">Dinheiro</option>
              <option value="Transferência">Transferência</option>
              <option value="Cartão">Cartão</option>
            </select>
            <button
              type="button"
              onClick={() => {
                if (!recClient.trim() || !Number(recAmount)) return;
                onAddReceipt({
                  clientName: recClient.trim(),
                  amount: Number(recAmount),
                  description: recDesc,
                  date: new Date().toISOString(),
                  paymentMethod: recMethod,
                });
                setShowNewReceipt(false);
                setRecClient('');
                setRecAmount('');
              }}
              className="btn-principal w-full py-3 text-sm"
            >
              Salvar recibo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
