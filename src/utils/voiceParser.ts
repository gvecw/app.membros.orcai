import type { QuoteItem, ServiceDefinition, ServiceVariant } from '../types';

export interface VoiceParseResult {
  clientName?: string;
  items: QuoteItem[];
  unrecognized: string[];
}

interface RawChunk {
  text: string;
  service: ServiceDefinition;
  variant: ServiceVariant;
  explicitQty: number | null;
  hasBothSides: boolean;
  isWallOrMuro: boolean;
  isWallFinish: boolean;
}

const KEYWORD_MATCHERS: {
  keywords: string[];
  serviceId: string;
  variantId?: string;
  isWallOrMuro?: boolean;
  isWallFinish?: boolean;
}[] = [
  { keywords: ['muro'], serviceId: 'area-externa', variantId: 'muro-completo', isWallOrMuro: true },
  { keywords: ['levantar parede', 'parede'], serviceId: 'levantar-parede', variantId: 'tijolo-8f', isWallOrMuro: true },
  { keywords: ['chapisco'], serviceId: 'chapisco', variantId: 'chapisco-comum', isWallFinish: true },
  { keywords: ['massa corrida'], serviceId: 'pintura', variantId: 'massa-corrida', isWallFinish: true },
  { keywords: ['reboco', 'emboço', 'emboco', 'massa'], serviceId: 'reboco', variantId: 'reboco-interno', isWallFinish: true },
  { keywords: ['contrapiso'], serviceId: 'contrapiso', variantId: 'contrapiso-comum' },
  { keywords: ['porcelanato'], serviceId: 'assentar-piso', variantId: 'porcelanato-medio' },
  { keywords: ['piso', 'cerâmica', 'ceramica'], serviceId: 'assentar-piso', variantId: 'piso-ceramico' },
  { keywords: ['rodapé', 'rodape'], serviceId: 'rodape' },
  { keywords: ['azulejo', 'revestimento'], serviceId: 'azulejo-parede', isWallFinish: true },
  { keywords: ['pintura', 'pintar', 'tinta'], serviceId: 'pintura', variantId: 'pintura-acrilica', isWallFinish: true },
  { keywords: ['forro', 'drywall', 'pvc'], serviceId: 'forro-drywall' },
  { keywords: ['impermeabiliz'], serviceId: 'impermeabilizacao' },
  { keywords: ['demolir', 'demolição', 'demolicao', 'arrancar'], serviceId: 'demolicao' },
  { keywords: ['telhado', 'cobertura'], serviceId: 'telhado-madeira' },
  { keywords: ['laje'], serviceId: 'laje-concreto', variantId: 'laje-trelicada' },
  { keywords: ['sapata', 'baldrame', 'fundação', 'fundacao'], serviceId: 'sapata-fundacao' },
  { keywords: ['pilar', 'viga'], serviceId: 'pilar-viga' },
  { keywords: ['escada'], serviceId: 'escada-concreto' },
  { keywords: ['porta'], serviceId: 'instalar-porta' },
  { keywords: ['janela', 'vitrô', 'vitro'], serviceId: 'instalar-janela' },
  { keywords: ['tomada', 'elétrica', 'eletrica', 'interruptor', 'chuveiro'], serviceId: 'ponto-eletrico' },
  { keywords: ['hidráulica', 'hidraulica', 'esgoto', 'água', 'agua', 'cano'], serviceId: 'ponto-hidraulico' },
  { keywords: ['vaso', 'pia', 'bancada'], serviceId: 'loucas-banheiro' },
  { keywords: ['calçada', 'calcada'], serviceId: 'area-externa', variantId: 'calcada-concreto' },
  { keywords: ['diária', 'diaria'], serviceId: 'diarias' },
];

const UNITS_WORDS: Record<string, number> = {
  zero: 0,
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  três: 3,
  tres: 3,
  quatro: 4,
  cinco: 5,
  seis: 6,
  meia: 6,
  sete: 7,
  oito: 8,
  nove: 9,
  dez: 10,
  onze: 11,
  doze: 12,
  treze: 13,
  quatorze: 14,
  catorze: 14,
  quinze: 15,
  dezesseis: 16,
  dezessete: 17,
  dezoito: 18,
  dezenove: 19,
};

const TENS_WORDS: Record<string, number> = {
  vinte: 20,
  trinta: 30,
  quarenta: 40,
  cinquenta: 50,
  cinqüenta: 50,
  sessenta: 60,
  setenta: 70,
  oitenta: 80,
  noventa: 90,
};

const HUNDREDS_WORDS: Record<string, number> = {
  cem: 100,
  cento: 100,
  duzentos: 200,
  trezentos: 300,
  quatrocentos: 400,
  quinhentos: 500,
  seiscentos: 600,
  setecentos: 700,
  oitocentos: 800,
  novecentos: 900,
};

function replacePortugueseNumberWords(text: string): string {
  // 1. Compound hundreds + tens + units (e.g., "cento e vinte e cinco", "vinte e cinco")
  const allTens = Object.keys(TENS_WORDS).join('|');
  const allUnits = Object.keys(UNITS_WORDS).join('|');
  const allHundreds = Object.keys(HUNDREDS_WORDS).join('|');

  let out = text;

  // Hundreds + (e tens)? + (e units)?
  const hRegex = new RegExp(
    `\\b(${allHundreds})(?:\\s+e\\s+(${allTens}))?(?:\\s+e\\s+(${allUnits}))?\\b`,
    'gi'
  );
  out = out.replace(hRegex, (_, h, t, u) => {
    const val =
      (HUNDREDS_WORDS[h.toLowerCase()] || 0) +
      (t ? TENS_WORDS[t.toLowerCase()] || 0 : 0) +
      (u ? UNITS_WORDS[u.toLowerCase()] || 0 : 0);
    return String(val);
  });

  // Tens + (e units)?
  const tRegex = new RegExp(`\\b(${allTens})(?:\\s+e\\s+(${allUnits}))?\\b`, 'gi');
  out = out.replace(tRegex, (_, t, u) => {
    const val =
      (TENS_WORDS[t.toLowerCase()] || 0) +
      (u ? UNITS_WORDS[u.toLowerCase()] || 0 : 0);
    return String(val);
  });

  // Standalone units (avoid replacing article "um"/"uma" before nouns unless followed by por/x/metros/m²)
  const uRegex = new RegExp(`\\b(${allUnits})\\b`, 'gi');
  out = out.replace(uRegex, (match, u, offset, full) => {
    const lower = u.toLowerCase();
    if (lower === 'um' || lower === 'uma') {
      const after = full.slice(offset + match.length).trim().toLowerCase();
      if (!/^(?:por|x|×|m\b|m2|m²|metro|metros|ponto|pontos|dia|dias)/.test(after)) {
        return match;
      }
    }
    return String(UNITS_WORDS[lower]);
  });

  return out;
}

function parseBrNumber(raw: string): number {
  return Number(raw.replace(',', '.'));
}

function extractExplicitQuantity(chunk: string): number | null {
  // 1. Dimensions: "12 por 2", "12x2", "12 x 2", "5 m por 3 m"
  const dimMatch = chunk.match(
    /(\d+(?:[.,]\d+)?)\s*(?:m|metros?)?\s*(?:por|x|×)\s*(\d+(?:[.,]\d+)?)/i
  );
  if (dimMatch) {
    const a = parseBrNumber(dimMatch[1]);
    const b = parseBrNumber(dimMatch[2]);
    if (a > 0 && b > 0) return Number((a * b).toFixed(2));
  }

  // 2. Explicit quantity with unit: "30 metros", "25 m²", "4 pontos", "3 dias"
  const unitMatch = chunk.match(
    /(\d+(?:[.,]\d+)?)\s*(?:m2|m²|metros?\s*quadrados?|metros?|m\b|un(?:idades?)?|pontos?|dias?|degraus?)/i
  );
  if (unitMatch) {
    const val = parseBrNumber(unitMatch[1]);
    if (val > 0) return val;
  }

  // 3. Standalone number (avoid "8 furos" or "45°")
  const standaloneMatch = chunk.match(/(\d+(?:[.,]\d+)?)(?!\s*(?:furos?|°|mm|cm))/i);
  if (standaloneMatch) {
    const val = parseBrNumber(standaloneMatch[1]);
    if (val > 0) return val;
  }

  return null;
}

function matchServiceInChunk(
  chunk: string,
  services: ServiceDefinition[]
): {
  service: ServiceDefinition;
  variant: ServiceVariant;
  isWallOrMuro: boolean;
  isWallFinish: boolean;
} | null {
  const lower = chunk.toLowerCase();

  for (const rule of KEYWORD_MATCHERS) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      const svc = services.find((s) => s.id === rule.serviceId);
      if (svc) {
        const vr =
          (rule.variantId && svc.variants.find((v) => v.id === rule.variantId)) ||
          svc.variants[0];
        if (vr) {
          return {
            service: svc,
            variant: vr,
            isWallOrMuro: Boolean(rule.isWallOrMuro),
            isWallFinish: Boolean(rule.isWallFinish),
          };
        }
      }
    }
  }

  for (const svc of services) {
    const words = svc.name
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    if (words.some((w) => lower.includes(w))) {
      return {
        service: svc,
        variant: svc.variants[0],
        isWallOrMuro: svc.id === 'levantar-parede',
        isWallFinish: ['chapisco', 'reboco', 'pintura', 'azulejo-parede'].includes(svc.id),
      };
    }
  }

  return null;
}

export function parseVoiceQuoteText(
  rawText: string,
  services: ServiceDefinition[],
  stateFactor: number
): VoiceParseResult {
  const txt = rawText.trim();
  if (!txt) return { items: [], unrecognized: [] };

  let working = txt;
  let clientName: string | undefined;

  const clientMatch = working.match(
    /^(?:para|pra|cliente)\s+([^,.\n]+?)(?:\s*[,.:-]\s*|\s+(?=(?:levantar|fazer|assentar|reboco|chapisco|contrapiso|pintura|piso|parede|muro|laje|massa|emboço|cerâmica)\b))/i
  );
  if (clientMatch) {
    clientName = clientMatch[1].trim();
    working = working.slice(clientMatch[0].length).trim();
  }

  // Protect "dos dois lados", "frente e verso", "ambos os lados" BEFORE number words & splitting on "e"
  working = working.replace(
    /(?:dos?\s+dois\s+lados|frente\s+e\s+verso|2\s+lados|ambos\s+os?\s+lados)/gi,
    '__DOIS_LADOS__'
  );

  // Convert Portuguese number words ("doze", "trinta", "vinte e cinco") to digits
  working = replacePortugueseNumberWords(working);

  // Split by ",", "e mais", "mais", "com", "e"
  const rawSegments = working
    .split(/\s*,\s*|\s+(?:e\s+mais|mais|com|e)\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const parsedChunks: RawChunk[] = [];
  const unrecognized: string[] = [];
  for (const seg of rawSegments) {
    const cleanSeg = seg.replace(/__DOIS_LADOS__/g, '').trim();
    const matched = matchServiceInChunk(seg, services);
    if (!matched) {
      if (cleanSeg) unrecognized.push(cleanSeg);
      continue;
    }
    const hasBothSides = seg.includes('__DOIS_LADOS__');
    parsedChunks.push({
      text: cleanSeg,
      service: matched.service,
      variant: matched.variant,
      explicitQty: extractExplicitQuantity(cleanSeg),
      hasBothSides,
      isWallOrMuro: matched.isWallOrMuro,
      isWallFinish: matched.isWallFinish,
    });
  }

  // Propagate __DOIS_LADOS__ to preceding consecutive wall-finish chunks without explicit qty
  for (let i = 0; i < parsedChunks.length; i++) {
    if (parsedChunks[i].hasBothSides && parsedChunks[i].isWallFinish) {
      let j = i - 1;
      while (
        j >= 0 &&
        parsedChunks[j].isWallFinish &&
        parsedChunks[j].explicitQty === null
      ) {
        parsedChunks[j].hasBothSides = true;
        j--;
      }
    }
  }

  let lastWallArea: number | null = null;
  const now = Date.now();
  const items: QuoteItem[] = [];

  for (let i = 0; i < parsedChunks.length; i++) {
    const ch = parsedChunks[i];
    let finalQty = ch.explicitQty;

    if (ch.isWallOrMuro && finalQty !== null) {
      lastWallArea = finalQty;
    } else if (finalQty === null && ch.isWallFinish && lastWallArea !== null) {
      finalQty = ch.hasBothSides ? lastWallArea * 2 : lastWallArea;
    } else if (finalQty === null) {
      finalQty =
        ch.variant.unit === 'un' || ch.variant.unit === 'dia' || ch.variant.unit === 'ponto'
          ? 1
          : 10;
    } else if (ch.hasBothSides && ch.isWallFinish) {
      finalQty = finalQty * 2;
    }

    const unitPrice = Math.round(ch.variant.fair * stateFactor);
    const totalPrice = Math.round(unitPrice * finalQty);
    const estimatedDays = Math.max(
      0.5,
      Number((finalQty / Math.max(0.5, ch.variant.prodPerDay)).toFixed(1))
    );

    items.push({
      id: `item-${now}-${i}`,
      serviceId: ch.service.id,
      variantId: ch.variant.id,
      name: ch.variant.name,
      clientLabel: ch.variant.name,
      unit: ch.variant.unit,
      quantity: finalQty,
      difficulty: 'Normal',
      above3m: false,
      urgent: false,
      hardAccess: false,
      tier: 'Recomendado',
      unitPrice,
      totalPrice,
      estimatedDays,
    });
  }

  return { clientName, items, unrecognized };
}
