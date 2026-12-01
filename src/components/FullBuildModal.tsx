import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ShieldAlert, X } from 'lucide-react';
import type { QuoteItem } from '../types';
import { formatCurrency } from '../utils/format';

export const FullBuildModal: React.FC<{
  onClose: () => void;
  onConvertToQuote: (items: QuoteItem[], title: string) => void;
}> = ({ onClose, onConvertToQuote }) => {
  const [tipo, setTipo] = useState<'casa' | 'salao' | 'muro'>('casa');
  const [largura, setLargura] = useState(7);
  const [comprimento, setComprimento] = useState(9);
  const [peDireito, setPeDireito] = useState<2.6 | 2.8 | 3.0>(2.8);
  const [quartos, setQuartos] = useState(2);
  const [banheiros, setBanheiros] = useState(1);
  const [cobertura, setCobertura] = useState<'laje-telha' | 'telha-madeira' | 'so-laje'>('laje-telha');
  const [piso, setPiso] = useState<'ceramico' | 'porcelanato'>('porcelanato');
  const [pintura, setPintura] = useState(true);
  const [eletricaHidraulica, setEletricaHidraulica] = useState(true);
  const [showMeasured, setShowMeasured] = useState(false);

  const area = Math.max(4, largura * comprimento);
  const perimetro = 2 * (largura + comprimento);
  const areaParedes =
    tipo === 'muro'
      ? perimetro * peDireito
      : (perimetro + quartos * 7 + banheiros * 4) * peDireito * 0.85;

  const generatedItems: QuoteItem[] =
    tipo === 'muro'
      ? [
          {
            id: 'fb-fund',
            serviceId: 'sapata-fundacao',
            variantId: 'baldrame',
            name: 'Viga baldrame completa',
            clientLabel: `Alicerce / viga baldrame do muro (${perimetro} m)`,
            unit: 'm',
            quantity: perimetro,
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: 102,
            totalPrice: perimetro * 102,
            estimatedDays: Math.ceil(perimetro / 6),
          },
          {
            id: 'fb-muro',
            serviceId: 'levantar-parede',
            variantId: 'bloco-concreto-14',
            name: 'Alvenaria do muro',
            clientLabel: `Alvenaria em bloco (${areaParedes.toFixed(0)} m²)`,
            unit: 'm²',
            quantity: Math.round(areaParedes),
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: 56,
            totalPrice: Math.round(areaParedes) * 56,
            estimatedDays: Math.ceil(areaParedes / 9),
          },
          {
            id: 'fb-reb',
            serviceId: 'reboco',
            variantId: 'reboco-externo',
            name: 'Chapisco e reboco do muro',
            clientLabel: `Chapisco + reboco externo (${Math.round(areaParedes * 2)} m²)`,
            unit: 'm²',
            quantity: Math.round(areaParedes * 2),
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: 43,
            totalPrice: Math.round(areaParedes * 2) * 43,
            estimatedDays: Math.ceil((areaParedes * 2) / 10),
          },
        ]
      : [
          {
            id: 'fb-fund',
            serviceId: 'sapata-fundacao',
            variantId: 'baldrame',
            name: 'Fundação / baldrame',
            clientLabel: `Fundação e viga baldrame (${perimetro + quartos * 5} m)`,
            unit: 'm',
            quantity: perimetro + quartos * 5,
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: 102,
            totalPrice: (perimetro + quartos * 5) * 102,
            estimatedDays: 5,
          },
          {
            id: 'fb-alv',
            serviceId: 'levantar-parede',
            variantId: 'tijolo-8f',
            name: 'Alvenaria das paredes',
            clientLabel: `Levantar paredes (${Math.round(areaParedes)} m²)`,
            unit: 'm²',
            quantity: Math.round(areaParedes),
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: 51,
            totalPrice: Math.round(areaParedes) * 51,
            estimatedDays: Math.ceil(areaParedes / 8),
          },
          {
            id: 'fb-cob',
            serviceId: 'laje-concreto',
            variantId: 'laje-trelicada',
            name: cobertura === 'telha-madeira' ? 'Telhado de madeira' : 'Laje + cobertura',
            clientLabel:
              cobertura === 'laje-telha'
                ? `Laje pré-moldada + telhado (${area} m²)`
                : cobertura === 'so-laje'
                  ? `Laje pré-moldada (${area} m²)`
                  : `Telhado cerâmico completo (${area} m²)`,
            unit: 'm²',
            quantity: area,
            difficulty: 'Normal',
            above3m: true,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: cobertura === 'laje-telha' ? 145 : cobertura === 'so-laje' ? 78 : 96,
            totalPrice: area * (cobertura === 'laje-telha' ? 145 : cobertura === 'so-laje' ? 78 : 96),
            estimatedDays: 6,
          },
          {
            id: 'fb-reb',
            serviceId: 'reboco',
            variantId: 'reboco-interno',
            name: 'Chapisco e reboco completo',
            clientLabel: `Chapisco e reboco interno/externo (${Math.round(areaParedes * 1.8)} m²)`,
            unit: 'm²',
            quantity: Math.round(areaParedes * 1.8),
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: 38,
            totalPrice: Math.round(areaParedes * 1.8) * 38,
            estimatedDays: 10,
          },
          {
            id: 'fb-contra',
            serviceId: 'contrapiso',
            variantId: 'contrapiso-comum',
            name: 'Contrapiso geral',
            clientLabel: `Contrapiso sarrafeado (${area} m²)`,
            unit: 'm²',
            quantity: area,
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: 34,
            totalPrice: area * 34,
            estimatedDays: 4,
          },
          {
            id: 'fb-piso',
            serviceId: 'assentar-piso',
            variantId: piso === 'porcelanato' ? 'porcelanato-medio' : 'piso-ceramico',
            name: `Assentar ${piso === 'porcelanato' ? 'porcelanato' : 'piso cerâmico'}`,
            clientLabel: `Assentamento de ${piso} (${area} m²)`,
            unit: 'm²',
            quantity: area,
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: piso === 'porcelanato' ? 65 : 48,
            totalPrice: area * (piso === 'porcelanato' ? 65 : 48),
            estimatedDays: 7,
          },
          {
            id: 'fb-azul',
            serviceId: 'azulejo-parede',
            variantId: 'azulejo-padrao',
            name: 'Revestimento cozinha e banheiros',
            clientLabel: `Azulejo banheiro(s) e cozinha (${banheiros * 18 + 14} m²)`,
            unit: 'm²',
            quantity: banheiros * 18 + 14,
            difficulty: 'Normal',
            above3m: false,
            urgent: false,
            hardAccess: false,
            tier: 'Recomendado',
            unitPrice: 56,
            totalPrice: (banheiros * 18 + 14) * 56,
            estimatedDays: 4,
          },
          ...(eletricaHidraulica
            ? [
                {
                  id: 'fb-hid',
                  serviceId: 'ponto-hidraulico',
                  variantId: 'ponto-agua-fria',
                  name: 'Pontos hidráulicos e esgoto',
                  clientLabel: `Instalação hidráulica completa (${banheiros * 5 + 4} pontos)`,
                  unit: 'ponto',
                  quantity: banheiros * 5 + 4,
                  difficulty: 'Normal' as const,
                  above3m: false,
                  urgent: false,
                  hardAccess: false,
                  tier: 'Recomendado' as const,
                  unitPrice: 160,
                  totalPrice: (banheiros * 5 + 4) * 160,
                  estimatedDays: 4,
                },
                {
                  id: 'fb-ele',
                  serviceId: 'ponto-eletrico',
                  variantId: 'ponto-tomada',
                  name: 'Pontos elétricos',
                  clientLabel: `Pontos elétricos e quadro (${12 + quartos * 4} pontos)`,
                  unit: 'ponto',
                  quantity: 12 + quartos * 4,
                  difficulty: 'Normal' as const,
                  above3m: false,
                  urgent: false,
                  hardAccess: false,
                  tier: 'Recomendado' as const,
                  unitPrice: 115,
                  totalPrice: (12 + quartos * 4) * 115,
                  estimatedDays: 4,
                },
              ]
            : []),
          ...(pintura
            ? [
                {
                  id: 'fb-pint',
                  serviceId: 'pintura',
                  variantId: 'pintura-acrilica',
                  name: 'Pintura completa (massa + 2 demãos)',
                  clientLabel: `Pintura interna e externa (${Math.round(areaParedes * 1.6)} m²)`,
                  unit: 'm²',
                  quantity: Math.round(areaParedes * 1.6),
                  difficulty: 'Normal' as const,
                  above3m: false,
                  urgent: false,
                  hardAccess: false,
                  tier: 'Recomendado' as const,
                  unitPrice: 24,
                  totalPrice: Math.round(areaParedes * 1.6) * 24,
                  estimatedDays: 7,
                },
              ]
            : []),
        ];

  const totalGeral = generatedItems.reduce((s, i) => s + i.totalPrice, 0);

  return (
    <div className="fixed inset-0 z-50 bg-[#F4F6F8] overflow-y-auto">
      <div className="bg-[#0B2A3C] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <button
          type="button"
          onClick={() => (showMeasured ? setShowMeasured(false) : onClose())}
          className="flex items-center gap-1.5 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
        <span className="titulo text-lg tracking-wide">
          {showMeasured ? 'Obra medida' : 'Monte a sua obra'}
        </span>
        <button type="button" onClick={onClose} aria-label="Fechar">
          <X className="w-5 h-5 text-gray-300" />
        </button>
      </div>
      
      <div className="max-w-lg mx-auto p-4 pb-28 space-y-4">
        {!showMeasured ? (
          <>
            <div className="card-obra p-4 space-y-3">
              <p className="titulo text-lg">1. O QUE VAI CONSTRUIR?</p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['casa', 'Casa / kitnet'],
                    ['salao', 'Salão / depósito'],
                    ['muro', 'Muro'],
                  ] as const
                ).map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTipo(k)}
                    className={`rounded-xl py-2.5 text-xs font-bold border ${
                      tipo === k
                        ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]'
                        : 'bg-white border-[#DCE3EA]'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="card-obra p-4 space-y-3">
              <p className="titulo text-lg">2. MEDIDAS PRINCIPAIS</p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">Largura (m)</label>
                  <input
                    type="number"
                    className="campo"
                    value={largura}
                    onChange={(e) => setLargura(Math.max(1, Number(e.target.value)))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">Comprim. (m)</label>
                  <input
                    type="number"
                    className="campo"
                    value={comprimento}
                    onChange={(e) => setComprimento(Math.max(1, Number(e.target.value)))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">Altura (m)</label>
                  <select
                    className="campo"
                    value={peDireito}
                    onChange={(e) => setPeDireito(Number(e.target.value) as 2.6 | 2.8 | 3.0)}
                  >
                    <option value={2.6}>2,6 m</option>
                    <option value={2.8}>2,8 m</option>
                    <option value={3.0}>3,0 m</option>
                  </select>
                </div>
              </div>
              <p className="text-xs text-[#5A6068]">
                Área total estimada: <strong>{area} m²</strong> · Perímetro: <strong>{perimetro} m</strong>
              </p>
            </div>

            {tipo === 'casa' && (
              <div className="card-obra p-4 space-y-3">
                <p className="titulo text-lg">3. CÔMODOS E ACABAMENTO</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5A6068] mb-1">Quartos</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuartos(Math.max(1, quartos - 1))}
                        className="w-9 h-9 rounded-lg border border-[#DCE3EA] font-bold"
                      >
                        -
                      </button>
                      <span className="font-bold w-6 text-center">{quartos}</span>
                      <button
                        type="button"
                        onClick={() => setQuartos(quartos + 1)}
                        className="w-9 h-9 rounded-lg border border-[#DCE3EA] font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5A6068] mb-1">Banheiros</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBanheiros(Math.max(1, banheiros - 1))}
                        className="w-9 h-9 rounded-lg border border-[#DCE3EA] font-bold"
                      >
                        -
                      </button>
                      <span className="font-bold w-6 text-center">{banheiros}</span>
                      <button
                        type="button"
                        onClick={() => setBanheiros(banheiros + 1)}
                        className="w-9 h-9 rounded-lg border border-[#DCE3EA] font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">Cobertura</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['laje-telha', 'Laje + telha'],
                        ['telha-madeira', 'Só telhado'],
                        ['so-laje', 'Só laje'],
                      ] as const
                    ).map(([k, l]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setCobertura(k)}
                        className={`rounded-xl py-2 text-xs font-semibold border ${
                          cobertura === k ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]' : 'bg-white border-[#DCE3EA]'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">Piso</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['porcelanato', 'ceramico'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPiso(p)}
                        className={`rounded-xl py-2 text-xs font-semibold border ${
                          piso === p ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]' : 'bg-white border-[#DCE3EA]'
                        }`}
                      >
                        {p === 'porcelanato' ? 'Porcelanato' : 'Cerâmico'}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={eletricaHidraulica}
                    onChange={(e) => setEletricaHidraulica(e.target.checked)}
                    className="h-4 w-4 accent-[#F47B20]"
                  />
                  Incluir pontos elétricos e hidráulicos
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={pintura}
                    onChange={(e) => setPintura(e.target.checked)}
                    className="h-4 w-4 accent-[#F47B20]"
                  />
                  Incluir pintura completa
                </label>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowMeasured(true)}
              className="btn-principal w-full py-3.5 text-base"
            >
              Ver a obra medida →
            </button>
          </>
        ) : (
          <>
            {/* Dynamic SVG Floor Plan */}
            <div className="card-obra p-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="titulo text-lg">PLANTA ESQUEMÁTICA ({largura} × {comprimento} m)</p>
                <span className="text-xs font-bold bg-[#F47B20]/20 text-[#F47B20] px-2.5 py-1 rounded-full">
                  {area} m²
                </span>
              </div>
              <div className="bg-[#F4F6F8] border border-[#DCE3EA] rounded-xl p-3 flex justify-center">
                <svg viewBox="0 0 280 180" className="w-full max-w-[320px]">
                  <rect x="20" y="15" width="240" height="145" fill="#FFFDF8" stroke="#0B2A3C" strokeWidth="4" />
                  {tipo === 'casa' && (
                    <>
                      <line x1="140" y1="15" x2="140" y2="160" stroke="#0B2A3C" strokeWidth="2.5" />
                      <line x1="140" y1="88" x2="260" y2="88" stroke="#0B2A3C" strokeWidth="2.5" />
                      <text x="80" y="90" textAnchor="middle" fontSize="10" fill="#4A5058" fontWeight="600">
                        Sala / Cozinha
                      </text>
                      <text x="200" y="55" textAnchor="middle" fontSize="10" fill="#4A5058" fontWeight="600">
                        {quartos} Quarto(s)
                      </text>
                      <text x="200" y="128" textAnchor="middle" fontSize="10" fill="#4A5058" fontWeight="600">
                        {banheiros} Banheiro(s)
                      </text>
                    </>
                  )}
                  {tipo === 'salao' && (
                    <text x="140" y="92" textAnchor="middle" fontSize="11" fill="#4A5058" fontWeight="600">
                      Salão livre · {area} m²
                    </text>
                  )}
                  {tipo === 'muro' && (
                    <text x="140" y="92" textAnchor="middle" fontSize="11" fill="#4A5058" fontWeight="600">
                      Perímetro do muro: {perimetro} m × {peDireito} m
                    </text>
                  )}
                  <text x="140" y="174" textAnchor="middle" fontSize="9" fill="#6E757C">
                    {largura} m × {comprimento} m
                  </text>
                </svg>
              </div>
            </div>

            <div className="rounded-xl bg-orange-50 border border-orange-200 p-3 flex gap-2.5 text-xs text-orange-950">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#F47B20]" />
              <span>
                Estimativa de mão de obra baseada na tabela regional. Trabalhos acima de 2 m exigem
                EPI/cinto (NR-35) e conferência estrutural por engenheiro responsável.
              </span>
            </div>

            <div className="card-obra p-4 space-y-2.5">
              <p className="titulo text-lg">SERVIÇOS MEDIDOS ({generatedItems.length})</p>
              {generatedItems.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between border-b border-[#E2E8F0] pb-2 last:border-none last:pb-0 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#0B2A3C]">{it.clientLabel}</p>
                    <p className="text-xs text-[#6E757C]">
                      {it.quantity} {it.unit} · {formatCurrency(it.unitPrice)}/{it.unit}
                    </p>
                  </div>
                  <span className="font-bold text-[#0B2A3C]">{formatCurrency(it.totalPrice)}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onConvertToQuote(
                  generatedItems,
                  `${tipo === 'casa' ? 'Construção' : tipo === 'salao' ? 'Salão' : 'Muro'} ${largura}×${comprimento} m`
                )
              }
              className="btn-principal w-full py-3.5 text-base flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              Virar orçamento · {formatCurrency(totalGeral)}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
