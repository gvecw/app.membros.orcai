import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus } from 'lucide-react';
import type { QuoteItem } from '../types';

type MaterialTab =
  | 'piso'
  | 'blocos'
  | 'reboco'
  | 'contrapiso'
  | 'massa'
  | 'concreto'
  | 'ferro'
  | 'tinta';

const TABS: { id: MaterialTab; label: string }[] = [
  { id: 'piso', label: 'Piso / revestimento' },
  { id: 'blocos', label: 'Blocos' },
  { id: 'reboco', label: 'Chapisco / reboco' },
  { id: 'contrapiso', label: 'Contrapiso' },
  { id: 'massa', label: 'Massa corrida' },
  { id: 'concreto', label: 'Concreto' },
  { id: 'ferro', label: 'Ferro' },
  { id: 'tinta', label: 'Tinta' },
];

function mapQuoteItemToTab(item: QuoteItem): {
  tab: MaterialTab;
  blocoTipo?: '14x19x39' | '9x19x19';
  rebocoTipo?: 'chapisco' | 'reboco';
} | null {
  if (
    item.serviceId === 'levantar-parede' ||
    item.variantId === 'muro-completo'
  ) {
    return {
      tab: 'blocos',
      blocoTipo: item.variantId === 'tijolo-8f' ? '9x19x19' : '14x19x39',
    };
  }
  if (item.serviceId === 'chapisco') {
    return { tab: 'reboco', rebocoTipo: 'chapisco' };
  }
  if (item.serviceId === 'reboco') {
    return { tab: 'reboco', rebocoTipo: 'reboco' };
  }
  if (item.serviceId === 'contrapiso') {
    return { tab: 'contrapiso' };
  }
  if (item.serviceId === 'assentar-piso' || item.serviceId === 'azulejo-parede') {
    return { tab: 'piso' };
  }
  if (item.variantId === 'massa-corrida' || item.variantId === 'massa-acrilica') {
    return { tab: 'massa' };
  }
  if (item.serviceId === 'pintura') {
    return { tab: 'tinta' };
  }
  if (item.serviceId === 'laje-concreto' || item.variantId === 'calcada-concreto') {
    return { tab: 'concreto' };
  }
  return null;
}

export const MaterialCalculators: React.FC<{
  onAddToQuote?: (title: string, summary: string) => void;
  defaultArea?: number;
  quoteItems?: QuoteItem[];
}> = ({ onAddToQuote, defaultArea = 20, quoteItems = [] }) => {
  const initialMapping = useMemo(() => {
    let firstTab: MaterialTab = 'piso';
    let foundFirst = false;
    let initPiso = defaultArea;
    let initBloco = defaultArea;
    let initBlocoTipo: '14x19x39' | '9x19x19' = '14x19x39';
    let initReboco = defaultArea;
    let initRebocoTipo: 'chapisco' | 'reboco' = 'reboco';
    let initContra = defaultArea;
    let initMassa = defaultArea;
    let initTinta = defaultArea;

    for (const item of quoteItems) {
      const m = mapQuoteItemToTab(item);
      if (!m) continue;
      if (!foundFirst) {
        firstTab = m.tab;
        foundFirst = true;
      }
      if (m.tab === 'piso') initPiso = item.quantity;
      if (m.tab === 'blocos') {
        initBloco = item.quantity;
        if (m.blocoTipo) initBlocoTipo = m.blocoTipo;
      }
      if (m.tab === 'reboco') {
        initReboco = item.quantity;
        if (m.rebocoTipo) initRebocoTipo = m.rebocoTipo;
      }
      if (m.tab === 'contrapiso') initContra = item.quantity;
      if (m.tab === 'massa') initMassa = item.quantity;
      if (m.tab === 'tinta') initTinta = item.quantity;
    }

    return {
      firstTab,
      initPiso,
      initBloco,
      initBlocoTipo,
      initReboco,
      initRebocoTipo,
      initContra,
      initMassa,
      initTinta,
    };
  }, [quoteItems, defaultArea]);

  const [tab, setTab] = useState<MaterialTab>(initialMapping.firstTab);
  const [copied, setCopied] = useState(false);

  // Piso
  const [pisoArea, setPisoArea] = useState(initialMapping.initPiso);
  const [m2Caixa, setM2Caixa] = useState(2.2);
  const [diagonal, setDiagonal] = useState(false);
  const [juntaMm, setJuntaMm] = useState(3);

  // Blocos
  const [blocoArea, setBlocoArea] = useState(initialMapping.initBloco);
  const [blocoTipo, setBlocoTipo] = useState<'14x19x39' | '9x19x19'>(initialMapping.initBlocoTipo);

  // Chapisco / Reboco
  const [rebocoArea, setRebocoArea] = useState(initialMapping.initReboco);
  const [rebocoTipo, setRebocoTipo] = useState<'chapisco' | 'reboco'>(initialMapping.initRebocoTipo);
  const [rebocoEspessura, setRebocoEspessura] = useState<1 | 1.75 | 2.5 | 3.5>(2.5);
  const [semCal, setSemCal] = useState(false);

  // Contrapiso
  const [contraArea, setContraArea] = useState(initialMapping.initContra);
  const [contraEspessura, setContraEspessura] = useState(3);

  // Massa corrida
  const [massaArea, setMassaArea] = useState(initialMapping.initMassa);
  const [massaDemaos, setMassaDemaos] = useState<1 | 2 | 3>(2);
  const [massaEmbalagem, setMassaEmbalagem] = useState<'lata' | 'galao' | 'saco'>('lata');

  // Concreto
  const [concTipo, setConcTipo] = useState<'laje' | 'viga' | 'pilar' | 'sapata' | 'broca'>('laje');
  const [concL1, setConcL1] = useState(4);
  const [concL2, setConcL2] = useState(5);
  const [concEsp, setConcEsp] = useState(0.1);
  const [concMargem, setConcMargem] = useState<0 | 5 | 10>(5);

  // Ferro
  const [ferroBitola, setFerroBitola] = useState<'4.2' | '5.0' | '6.3' | '8.0' | '10.0' | '12.5' | '16.0' | '20.0'>('8.0');
  const [ferroMetros, setFerroMetros] = useState(60);
  const [ferroPrecoKg, setFerroPrecoKg] = useState(0);

  // Tinta
  const [tintaArea, setTintaArea] = useState(initialMapping.initTinta);
  const [tintaDemaos, setTintaDemaos] = useState<1 | 2 | 3>(2);
  const [tintaEmb, setTintaEmb] = useState<'18' | '3.6' | '0.9'>('18');
  const [tintaMargem, setTintaMargem] = useState<0 | 10 | 20>(10);

  const computeResult = (): { title: string; lines: string[]; summary: string } => {
    switch (tab) {
      case 'piso': {
        const perda = diagonal ? 1.15 : 1.1;
        const areaComPerda = pisoArea * perda;
        const caixas = Math.ceil(areaComPerda / Math.max(0.5, m2Caixa));
        const argamassaSacos = Math.ceil((pisoArea * 5) / 20);
        const rejunteKg = Math.ceil(pisoArea * (0.25 + juntaMm * 0.08));
        const lines = [
          `Piso/revestimento: ${caixas} caixas (${areaComPerda.toFixed(1)} m² com ${diagonal ? '15%' : '10%'} de perda)`,
          `Argamassa colante (20 kg): ${argamassaSacos} sacos`,
          `Rejunte (junta ${juntaMm} mm): ${rejunteKg} kg`,
        ];
        return {
          title: `Piso / revestimento (${pisoArea} m²)`,
          lines,
          summary: lines.join(' · '),
        };
      }
      case 'blocos': {
        const porM2 = blocoTipo === '14x19x39' ? 12.5 : 25;
        const blocos = Math.ceil(blocoArea * porM2 * 1.05);
        const argamassaSacos = Math.ceil((blocoArea * (blocoTipo === '14x19x39' ? 16 : 20)) / 20);
        const lines = [
          `Blocos ${blocoTipo}: ${blocos} un (já com 5% de perda)`,
          `Argamassa de assentamento (20 kg): ${argamassaSacos} sacos`,
        ];
        return {
          title: `Blocos (${blocoArea} m²)`,
          lines,
          summary: lines.join(' · '),
        };
      }
      case 'reboco': {
        if (rebocoTipo === 'chapisco') {
          const cimentoSacos = Math.ceil((rebocoArea * 2.2) / 50);
          const areiaM3 = +(rebocoArea * 0.005).toFixed(2);
          const lines = [
            `Cimento (50 kg): ${cimentoSacos} saco(s)`,
            `Areia grossa: ${areiaM3} m³`,
          ];
          return { title: `Chapisco (${rebocoArea} m²)`, lines, summary: lines.join(' · ') };
        }
        const vol = rebocoArea * (rebocoEspessura / 100) * 1.05;
        const cimentoSacos = Math.ceil((vol * 180) / 50);
        const calSacos = semCal ? 0 : Math.ceil((vol * 150) / 20);
        const areiaM3 = +(vol * 1.1).toFixed(2);
        const lines = [
          `Cimento (50 kg): ${cimentoSacos} saco(s)`,
          semCal ? `Aditivo plastificante: ${Math.ceil(cimentoSacos * 0.2)} L` : `Cal hidratada (20 kg): ${calSacos} saco(s)`,
          `Areia média/fina: ${areiaM3} m³`,
        ];
        return {
          title: `Reboco ${rebocoEspessura} cm (${rebocoArea} m²)`,
          lines,
          summary: lines.join(' · '),
        };
      }
      case 'contrapiso': {
        const vol = contraArea * (contraEspessura / 100) * 1.05;
        const cimentoSacos = Math.ceil((vol * 320) / 50);
        const areiaM3 = +(vol * 1.05).toFixed(2);
        const lines = [
          `Volume de argamassa (1:4): ${vol.toFixed(2)} m³`,
          `Cimento (50 kg): ${cimentoSacos} saco(s)`,
          `Areia grossa: ${areiaM3} m³`,
        ];
        return {
          title: `Contrapiso ${contraEspessura} cm (${contraArea} m²)`,
          lines,
          summary: lines.join(' · '),
        };
      }
      case 'massa': {
        const rendPorEmbalagem = massaEmbalagem === 'lata' ? 40 : massaEmbalagem === 'galao' ? 10 : 30;
        const totalArea = massaArea * massaDemaos;
        const qtd = Math.ceil(totalArea / rendPorEmbalagem);
        const label =
          massaEmbalagem === 'lata'
            ? 'Latas/baldes (25 kg)'
            : massaEmbalagem === 'galao'
              ? 'Galões (5,5 kg)'
              : 'Sacos (20 kg)';
        const lines = [
          `Área total (${massaDemaos} demão(s)): ${totalArea} m²`,
          `${label}: ${qtd} un`,
        ];
        return { title: `Massa corrida (${massaArea} m²)`, lines, summary: lines.join(' · ') };
      }
      case 'concreto': {
        const volBase =
          concTipo === 'broca'
            ? Math.PI * Math.pow(concL1 / 2, 2) * concL2 * concEsp
            : concL1 * concL2 * concEsp;
        const vol = volBase * (1 + concMargem / 100);
        const cimentoSacos = Math.ceil((vol * 340) / 50);
        const areiaM3 = +(vol * 0.56).toFixed(2);
        const britaM3 = +(vol * 0.82).toFixed(2);
        const lines = [
          `Volume total (+${concMargem}%): ${vol.toFixed(2)} m³`,
          `Cimento (50 kg): ${cimentoSacos} saco(s)`,
          `Areia média: ${areiaM3} m³`,
          `Brita 1: ${britaM3} m³`,
        ];
        return { title: `Concreto (${concTipo})`, lines, summary: lines.join(' · ') };
      }
      case 'ferro': {
        const kgPorMetro: Record<string, number> = {
          '4.2': 0.109,
          '5.0': 0.154,
          '6.3': 0.245,
          '8.0': 0.395,
          '10.0': 0.617,
          '12.5': 0.963,
          '16.0': 1.578,
          '20.0': 2.466,
        };
        const pesoTotal = ferroMetros * (kgPorMetro[ferroBitola] || 0.395);
        const barras12m = Math.ceil(ferroMetros / 12);
        const lines = [
          `Bitola ${ferroBitola} mm (NBR 7480): ${barras12m} barra(s) de 12 m`,
          `Peso estimado: ${pesoTotal.toFixed(1)} kg`,
          ...(ferroPrecoKg > 0 ? [`Custo estimado: R$ ${(pesoTotal * ferroPrecoKg).toFixed(2)}`] : []),
        ];
        return { title: `Ferro ${ferroBitola} mm`, lines, summary: lines.join(' · ') };
      }
      case 'tinta': {
        const areaTotal = tintaArea * tintaDemaos * (1 + tintaMargem / 100);
        const litros = areaTotal / 10;
        const cap = Number(tintaEmb);
        const latas = Math.ceil(litros / cap);
        const nomeEmb =
          tintaEmb === '18' ? 'Lata 18 L' : tintaEmb === '3.6' ? 'Galão 3,6 L' : 'Quarto 0,9 L';
        const lines = [
          `Rendimento estimado (${tintaDemaos} demãos): ${litros.toFixed(1)} L`,
          `${nomeEmb}: ${latas} unidade(s)`,
        ];
        return { title: `Tinta (${tintaArea} m²)`, lines, summary: lines.join(' · ') };
      }
    }
  };

  const result = computeResult();

  const handleCopy = () => {
    navigator.clipboard.writeText(`${result.title}\n${result.lines.join('\n')}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      {quoteItems.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {quoteItems.map((it) => {
            const m = mapQuoteItemToTab(it);
            if (!m) return null;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => {
                  setTab(m.tab);
                  if (m.tab === 'blocos') {
                    setBlocoArea(it.quantity);
                    if (m.blocoTipo) setBlocoTipo(m.blocoTipo);
                  } else if (m.tab === 'reboco') {
                    setRebocoArea(it.quantity);
                    if (m.rebocoTipo) setRebocoTipo(m.rebocoTipo);
                  } else if (m.tab === 'contrapiso') {
                    setContraArea(it.quantity);
                  } else if (m.tab === 'piso') {
                    setPisoArea(it.quantity);
                  } else if (m.tab === 'massa') {
                    setMassaArea(it.quantity);
                  } else if (m.tab === 'tinta') {
                    setTintaArea(it.quantity);
                  }
                }}
                className="shrink-0 rounded-full bg-[#F47B20]/15 text-[#0B2A3C] px-3 py-1.5 text-xs font-bold"
              >
                {it.clientLabel} · {it.quantity} {it.unit}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-[#0B2A3C] text-white'
                : 'bg-white text-[#4A5058] border border-[#DCE3EA]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Inputs per tab */}
      <div className="card-obra p-4 space-y-3">
        {tab === 'piso' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">Área (m²)</label>
                <input
                  type="number"
                  className="campo"
                  value={pisoArea}
                  onChange={(e) => setPisoArea(Math.max(0, Number(e.target.value)))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">m² por caixa</label>
                <input
                  type="number"
                  step="0.1"
                  className="campo"
                  value={m2Caixa}
                  onChange={(e) => setM2Caixa(Math.max(0.5, Number(e.target.value)))}
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={diagonal}
                  onChange={(e) => setDiagonal(e.target.checked)}
                  className="h-4 w-4 accent-[#F47B20]"
                />
                Paginação diagonal / espinha (+15% perda)
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">
                Espessura da junta ({juntaMm} mm)
              </label>
              <input
                type="range"
                min={1}
                max={7}
                value={juntaMm}
                onChange={(e) => setJuntaMm(Number(e.target.value))}
                className="w-full accent-[#F47B20]"
              />
            </div>
          </>
        )}

        {tab === 'blocos' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Área da parede (m²)</label>
              <input
                type="number"
                className="campo"
                value={blocoArea}
                onChange={(e) => setBlocoArea(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Tipo de bloco</label>
              <select
                className="campo"
                value={blocoTipo}
                onChange={(e) => setBlocoTipo(e.target.value as '14x19x39' | '9x19x19')}
              >
                <option value="14x19x39">Bloco 14×19×39</option>
                <option value="9x19x19">Tijolo 9×19×19</option>
              </select>
            </div>
          </div>
        )}

        {tab === 'reboco' && (
          <>
            <div className="flex gap-2">
              {(['reboco', 'chapisco'] as const).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setRebocoTipo(tp)}
                  className={`flex-1 rounded-xl py-2 text-xs font-semibold border ${
                    rebocoTipo === tp
                      ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]'
                      : 'bg-white text-[#4A5058] border-[#DCE3EA]'
                  }`}
                >
                  {tp === 'reboco' ? 'Reboco / emboço' : 'Chapisco'}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Área (m²)</label>
              <input
                type="number"
                className="campo"
                value={rebocoArea}
                onChange={(e) => setRebocoArea(Math.max(0, Number(e.target.value)))}
              />
            </div>
            {rebocoTipo === 'reboco' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#5A6068] mb-1">Espessura</label>
                  <div className="grid grid-cols-4 gap-2">
                    {([1, 1.75, 2.5, 3.5] as const).map((esp) => (
                      <button
                        key={esp}
                        type="button"
                        onClick={() => setRebocoEspessura(esp)}
                        className={`rounded-xl py-1.5 text-xs font-semibold border ${
                          rebocoEspessura === esp
                            ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]'
                            : 'bg-white border-[#DCE3EA]'
                        }`}
                      >
                        {esp} cm
                      </button>
                    ))}
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={semCal}
                    onChange={(e) => setSemCal(e.target.checked)}
                    className="h-4 w-4 accent-[#F47B20]"
                  />
                  Sem cal (usar aditivo plastificante)
                </label>
              </>
            )}
          </>
        )}

        {tab === 'contrapiso' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Área (m²)</label>
              <input
                type="number"
                className="campo"
                value={contraArea}
                onChange={(e) => setContraArea(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Espessura (cm)</label>
              <input
                type="number"
                min={2}
                max={10}
                className="campo"
                value={contraEspessura}
                onChange={(e) => setContraEspessura(Math.max(1, Number(e.target.value)))}
              />
            </div>
          </div>
        )}

        {tab === 'massa' && (
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Área (m²)</label>
              <input
                type="number"
                className="campo"
                value={massaArea}
                onChange={(e) => setMassaArea(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Demãos</label>
              <select
                className="campo"
                value={massaDemaos}
                onChange={(e) => setMassaDemaos(Number(e.target.value) as 1 | 2 | 3)}
              >
                <option value={1}>1 demão</option>
                <option value={2}>2 demãos</option>
                <option value={3}>3 demãos</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Embalagem</label>
              <select
                className="campo"
                value={massaEmbalagem}
                onChange={(e) => setMassaEmbalagem(e.target.value as 'lata' | 'galao' | 'saco')}
              >
                <option value="lata">Lata 25 kg</option>
                <option value="galao">Galão 5,5 kg</option>
                <option value="saco">Saco 20 kg</option>
              </select>
            </div>
          </div>
        )}

        {tab === 'concreto' && (
          <>
            <div className="flex gap-1.5 flex-wrap">
              {(
                [
                  ['laje', 'Laje / piso'],
                  ['viga', 'Viga / baldrame'],
                  ['pilar', 'Pilar'],
                  ['sapata', 'Sapata'],
                  ['broca', 'Broca'],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setConcTipo(k)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                    concTipo === k
                      ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]'
                      : 'bg-white border-[#DCE3EA]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">
                  {concTipo === 'broca' ? 'Diâmetro (m)' : 'Largura (m)'}
                </label>
                <input
                  type="number"
                  step="0.05"
                  className="campo"
                  value={concL1}
                  onChange={(e) => setConcL1(Math.max(0, Number(e.target.value)))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">
                  {concTipo === 'broca' ? 'Profund. (m)' : 'Comprim. (m)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  className="campo"
                  value={concL2}
                  onChange={(e) => setConcL2(Math.max(0, Number(e.target.value)))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A6068] mb-1">
                  {concTipo === 'broca' ? 'Qtd estacas' : 'Espess./Alt (m)'}
                </label>
                <input
                  type="number"
                  step="0.01"
                  className="campo"
                  value={concEsp}
                  onChange={(e) => setConcEsp(Math.max(0, Number(e.target.value)))}
                />
              </div>
            </div>
            <div className="flex gap-2">
              {([0, 5, 10] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setConcMargem(m)}
                  className={`flex-1 rounded-xl py-1.5 text-xs font-semibold border ${
                    concMargem === m
                      ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]'
                      : 'bg-white border-[#DCE3EA]'
                  }`}
                >
                  Margem {m}%
                </button>
              ))}
            </div>
          </>
        )}

        {tab === 'ferro' && (
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Bitola</label>
              <select
                className="campo"
                value={ferroBitola}
                onChange={(e) => setFerroBitola(e.target.value as typeof ferroBitola)}
              >
                {['4.2', '5.0', '6.3', '8.0', '10.0', '12.5', '16.0', '20.0'].map((b) => (
                  <option key={b} value={b}>
                    {b} mm
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Metros</label>
              <input
                type="number"
                className="campo"
                value={ferroMetros}
                onChange={(e) => setFerroMetros(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">R$/kg (opc.)</label>
              <input
                type="number"
                step="0.5"
                className="campo"
                value={ferroPrecoKg}
                onChange={(e) => setFerroPrecoKg(Math.max(0, Number(e.target.value)))}
              />
            </div>
          </div>
        )}

        {tab === 'tinta' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Área (m²)</label>
              <input
                type="number"
                className="campo"
                value={tintaArea}
                onChange={(e) => setTintaArea(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Demãos</label>
              <select
                className="campo"
                value={tintaDemaos}
                onChange={(e) => setTintaDemaos(Number(e.target.value) as 1 | 2 | 3)}
              >
                <option value={1}>1 demão</option>
                <option value={2}>2 demãos</option>
                <option value={3}>3 demãos</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Embalagem</label>
              <select
                className="campo"
                value={tintaEmb}
                onChange={(e) => setTintaEmb(e.target.value as '18' | '3.6' | '0.9')}
              >
                <option value="18">Lata 18 L</option>
                <option value="3.6">Galão 3,6 L</option>
                <option value="0.9">Quarto 0,9 L</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6068] mb-1">Margem</label>
              <select
                className="campo"
                value={tintaMargem}
                onChange={(e) => setTintaMargem(Number(e.target.value) as 0 | 10 | 20)}
              >
                <option value={0}>0%</option>
                <option value={10}>+10%</option>
                <option value={20}>+20%</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Result */}
      <div className="rounded-2xl bg-[#0B2A3C] text-white p-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#F47B20]">{result.title}</p>
        <ul className="space-y-1 text-sm">
          {result.lines.map((line, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-[#F47B20]">•</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
        <div className="pt-2 flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 py-2 text-xs font-semibold"
          >
            {copied ? <Check className="w-4 h-4 text-[#25D366]" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copiado!' : 'Copiar lista'}
          </button>
          {onAddToQuote && (
            <button
              type="button"
              onClick={() => onAddToQuote(result.title, result.summary)}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#F47B20] text-[#FFFFFF] py-2 text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              Pôr no orçamento
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
