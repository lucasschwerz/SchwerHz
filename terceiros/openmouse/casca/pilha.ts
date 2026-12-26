// Mouses que usam pilha comum (AA ou AAA). Neles o nível lido engana: a pilha segura quase a mesma tensão até perto do fim e cai de uma vez,
// e pilha recarregável ou de lítio tem outra tensão. Por isso a tela avisa que é estimativa e não mostra tempo restante.
const MODELOS: Record<string, RegExp> = {
  Logitech: /\bG(30[459]|60[234])\b/i,
  Razer: /\b(Orochi|Atheris|Pro Click Mini|(Viper V3|Basilisk (V3 )?X|DeathAdder V2 X|Naga V2) HyperSpeed)\b/i,
  SteelSeries: /\bRival 3 (Gen 2 )?Wireless\b/i,
  HyperX: /\bHaste 2 Core Wireless\b/i,
};
type Lido = { brand: string; name: string; batteryVoltageMv?: number | null };
// bateria recarregável de mouse trabalha acima de 3,3 V. Abaixo disso, é pilha, mesmo em modelo fora da lista
export const usaPilha = (s: Lido | null | undefined): boolean => !!s && (!!MODELOS[s.brand]?.test(s.name) || (!!s.batteryVoltageMv && s.batteryVoltageMv >= 800 && s.batteryVoltageMv <= 3300));
(globalThis as any).__lbPilha = usaPilha;
