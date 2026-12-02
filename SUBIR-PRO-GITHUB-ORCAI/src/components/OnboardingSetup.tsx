import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Calculator } from 'lucide-react';
import { BRAZILIAN_STATES } from '../data/services';
import type { UserSettings } from '../types';
import { calculateMinimumDailyRate, formatCurrency } from '../utils/format';
import { HardHatLogo } from './Logo';

interface OnboardingSetupProps {
  settings: UserSettings;
  onComplete: (finalSettings: UserSettings) => void;
}

const TRADES = [
  'Pedreiro',
  'Pintor',
  'Eletricista',
  'Encanador',
  'Gesseiro / Drywall',
  'Azulejista / Assentador',
  'Mestre de obras',
  'Carpinteiro',
  'Faço de tudo',
] as const;

export const OnboardingSetup: React.FC<OnboardingSetupProps> = ({
  settings,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [name, setName] = useState(settings.name || '');
  const [tradeTitle, setTradeTitle] = useState(settings.tradeTitle || 'Pedreiro');
  const [stateUf, setStateUf] = useState(settings.state || '');
  const [city, setCity] = useState(settings.city || '');
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp || '');
  const [dailyTarget, setDailyTarget] = useState('250');
  const [showDailyHelper, setShowDailyHelper] = useState(false);
  const [usedHelper, setUsedHelper] = useState(false);

  // Daily helper inputs
  const [monthlyNet, setMonthlyNet] = useState(settings.dailyRateConfig.targetMonthlyNet || 3500);
  const [workDays, setWorkDays] = useState(settings.dailyRateConfig.workingDaysPerMonth || 20);
  const [monthlyExpenses, setMonthlyExpenses] = useState(
    settings.dailyRateConfig.transportMonthly +
      settings.dailyRateConfig.toolsMonthly +
      settings.dailyRateConfig.phoneMonthly
  );

  const helperResult = calculateMinimumDailyRate({
    ...settings.dailyRateConfig,
    targetMonthlyNet: monthlyNet,
    workingDaysPerMonth: Math.max(1, workDays),
    transportMonthly: monthlyExpenses,
    toolsMonthly: 0,
    phoneMonthly: 0,
  });

  const canAdvance =
    step === 1
      ? name.trim().length > 0
      : step === 2
        ? tradeTitle.trim().length > 0
        : step === 3
          ? stateUf.trim().length > 0 && city.trim().length > 0
          : step === 4
            ? whatsapp.trim().length > 0
            : step === 5
              ? Number(dailyTarget) > 0
              : true;

  const handleFinish = () => {
    const desiredDaily = Math.max(50, Number(dailyTarget) || 250);
    const days = Math.max(1, workDays || 20);
    const fixedCosts =
      settings.dailyRateConfig.transportMonthly +
      settings.dailyRateConfig.toolsMonthly +
      settings.dailyRateConfig.phoneMonthly +
      (settings.dailyRateConfig.includeMei ? 86.05 : 0) +
      settings.dailyRateConfig.otherMonthly;
    const reserveFactor = 1 + settings.dailyRateConfig.reservePct / 100;

    const updatedConfig = usedHelper
      ? {
          ...settings.dailyRateConfig,
          targetMonthlyNet: monthlyNet,
          workingDaysPerMonth: days,
          transportMonthly: monthlyExpenses,
          toolsMonthly: 0,
          phoneMonthly: 0,
        }
      : {
          ...settings.dailyRateConfig,
          targetMonthlyNet: Math.max(
            0,
            Number(((desiredDaily * days) / reserveFactor - fixedCosts).toFixed(2))
          ),
          workingDaysPerMonth: days,
        };

    const finalDaily = usedHelper
      ? Math.round(calculateMinimumDailyRate(updatedConfig).dailyRate)
      : Math.round(desiredDaily);

    onComplete({
      ...settings,
      name: name.trim(),
      tradeTitle: tradeTitle.trim(),
      state: stateUf.trim(),
      city: city.trim(),
      whatsapp: whatsapp.trim(),
      dailyRateConfig: updatedConfig,
      customPriceOverrides: {
        ...settings.customPriceOverrides,
        'diaria-pedreiro': finalDaily,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F4F6F8] flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#0B2A3C] text-white px-4 py-3.5 shrink-0">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((step - 1) as 1 | 2 | 3 | 4 | 5)}
              className="flex items-center gap-1.5 text-base font-semibold text-white min-h-[40px]"
            >
              <ArrowLeft className="w-5 h-5" />
              Voltar
            </button>
          ) : (
            <span className="text-base font-bold text-[#F47B20]">Orçaí</span>
          )}
          <span className="text-sm font-semibold text-slate-200">
            Passo {step} de 6
          </span>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-2 bg-[#0B2A3C]/20 shrink-0">
        <div
          className="h-full bg-[#F47B20] transition-all duration-300"
          style={{ width: `${(step / 6) * 100}%` }}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6 flex flex-col justify-between">
        <div className="max-w-lg mx-auto w-full space-y-5">
          {step === 1 && (
            <div className="card-obra p-6 space-y-4">
              <div className="flex justify-center">
                <HardHatLogo size={48} />
              </div>
              <h1 className="titulo text-2xl text-[#0B2A3C] text-center">
                Como você se chama?
              </h1>
              <p className="text-base text-[#5A6068] text-center">
                Seu nome aparece no início do app e nos orçamentos que você mandar pro cliente.
              </p>
              <input
                type="text"
                className="campo text-lg"
                placeholder="Digite seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
          )}

          {step === 2 && (
            <div className="card-obra p-6 space-y-4">
              <h1 className="titulo text-2xl text-[#0B2A3C]">Qual é o seu serviço?</h1>
              <p className="text-base text-[#5A6068]">
                Escolha o que você mais faz no dia a dia.
              </p>
              <div className="space-y-2.5">
                {TRADES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTradeTitle(t)}
                    className={`w-full min-h-[52px] rounded-xl px-4 text-left text-base font-bold border-2 transition ${
                      tradeTitle === t
                        ? 'bg-[#0B2A3C] text-white border-[#0B2A3C]'
                        : 'bg-white text-[#0B2A3C] border-[#DCE3EA]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="card-obra p-6 space-y-4">
              <h1 className="titulo text-2xl text-[#0B2A3C]">Onde você trabalha?</h1>
              <p className="text-base text-[#5A6068]">
                O estado ajusta os preços da tabela para a sua região.
              </p>
              <div>
                <label className="block text-base font-bold text-[#0B2A3C] mb-1.5">
                  Em que estado você trabalha?
                </label>
                <select
                  className="campo"
                  value={stateUf}
                  onChange={(e) => setStateUf(e.target.value)}
                >
                  <option value="">Escolha o estado</option>
                  {BRAZILIAN_STATES.map((st) => (
                    <option key={st.uf} value={st.uf}>
                      {st.name} ({st.uf})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-base font-bold text-[#0B2A3C] mb-1.5">
                  Qual sua cidade?
                </label>
                <input
                  type="text"
                  className="campo"
                  placeholder="Ex.: Campinas, Goiânia, Recife..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="card-obra p-6 space-y-4">
              <h1 className="titulo text-2xl text-[#0B2A3C]">Qual seu WhatsApp?</h1>
              <p className="text-base text-[#5A6068]">
                Vai no orçamento pro cliente te chamar.
              </p>
              <input
                type="tel"
                className="campo text-lg"
                placeholder="(00) 90000-0000"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                autoFocus
              />
            </div>
          )}

          {step === 5 && (
            <div className="card-obra p-6 space-y-4">
              <h1 className="titulo text-2xl text-[#0B2A3C]">
                Quanto você quer ganhar por dia de trabalho?
              </h1>
              <p className="text-base text-[#5A6068]">
                Exemplo: R$ 250 por dia. Isso ajuda o app a não deixar você cobrar barato demais.
              </p>
              <input
                type="number"
                className="campo text-lg"
                placeholder="Ex.: 250"
                value={dailyTarget}
                onChange={(e) => {
                  setDailyTarget(e.target.value);
                  setUsedHelper(false);
                }}
              />

              <button
                type="button"
                onClick={() => setShowDailyHelper(!showDailyHelper)}
                className="w-full min-h-[48px] rounded-xl border border-[#DCE3EA] bg-[#F4F6F8] px-4 text-base font-bold text-[#0B2A3C] flex items-center justify-center gap-2"
              >
                <Calculator className="w-5 h-5 text-[#F47B20]" />
                Não sei, me ajuda a calcular
              </button>

              {showDailyHelper && (
                <div className="rounded-xl bg-[#F4F6F8] border border-[#DCE3EA] p-4 space-y-3">
                  <div>
                    <label className="block text-sm font-bold text-[#0B2A3C] mb-1">
                      Quanto quer tirar limpo no mês (R$)
                    </label>
                    <input
                      type="number"
                      className="campo"
                      value={monthlyNet}
                      onChange={(e) => setMonthlyNet(Number(e.target.value))}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-bold text-[#0B2A3C] mb-1">
                        Dias no mês
                      </label>
                      <input
                        type="number"
                        className="campo"
                        value={workDays}
                        onChange={(e) => setWorkDays(Math.max(1, Number(e.target.value)))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#0B2A3C] mb-1">
                        Gastos do mês (R$)
                      </label>
                      <input
                        type="number"
                        className="campo"
                        value={monthlyExpenses}
                        onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#0B2A3C] text-white p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-slate-300">Sua diária calculada:</p>
                        <p className="text-xl font-extrabold text-[#F47B20]">
                          {formatCurrency(helperResult.dailyRate)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDailyTarget(String(Math.round(helperResult.dailyRate)));
                          setUsedHelper(true);
                          setShowDailyHelper(false);
                        }}
                        className="rounded-xl bg-[#F47B20] text-white px-4 py-2 text-sm font-bold shrink-0"
                      >
                        Usar esse valor
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      Conta: ({formatCurrency(monthlyNet)} limpo + {formatCurrency(monthlyExpenses)}{' '}
                      gastos
                      {settings.dailyRateConfig.includeMei ? ' + R$ 86,05 MEI' : ''} +{' '}
                      {settings.dailyRateConfig.reservePct}% reserva) ÷ {workDays} dias ={' '}
                      {formatCurrency(helperResult.dailyRate)}/dia
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="card-obra p-6 space-y-5 text-center">
              <div className="flex justify-center">
                <HardHatLogo size={56} />
              </div>
              <h1 className="titulo text-3xl text-[#0B2A3C]">
                Pronto, {name.trim()}! Seu Orçaí está configurado.
              </h1>
              <p className="text-base text-[#5A6068]">
                {tradeTitle} em {city}/{stateUf}. Você pode mudar qualquer dado depois em Mais &gt; Ajustes.
              </p>
              <button
                type="button"
                onClick={handleFinish}
                className="btn-principal w-full py-4 text-lg"
              >
                Fazer meu primeiro orçamento
              </button>
            </div>
          )}
        </div>

        {step < 6 && (
          <div className="max-w-lg mx-auto w-full pt-6">
            <button
              type="button"
              disabled={!canAdvance}
              onClick={() => setStep((step + 1) as 2 | 3 | 4 | 5 | 6)}
              className="btn-principal w-full py-4 text-lg flex items-center justify-center gap-2"
            >
              Continuar
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
