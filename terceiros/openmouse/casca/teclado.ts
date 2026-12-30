// teclado.ts - separa teclado de mouse antes de o OpenMouse ver os aparelhos. A aba é só de mouses, e o OpenMouse aceita como mouse:
// 1. qualquer aparelho do fabricante 0x3151, que faz chip para várias marcas (Akko, MonsGeek, Attack Shark, Fantech); 2. os teclados da Logitech.
// "O Windows vê um mouse nele" não basta para dizer que é mouse: muito teclado gamer também se apresenta como mouse. Testado em test/teclado.test.js.
import { SUPPORTED_HID_FILTERS as MOUSES } from "@openmouse/protocol/drivers/vendors";
import { SUPPORTED_HID_FILTERS as TECLADOS } from "@openmouse/keyboard-protocol/drivers/vendors";
import { LOGITECH_RECEIVER_PRODUCT_IDS } from "@openmouse/keyboard-protocol/logitech";
type Filtro = { vendorId?: number; productId?: number };
type Aparelho = { vendorId: number; productId: number; productName: string };
const LOGITECH = 0x046d, VARIAS_MARCAS = 0x3151, chave = (d: Filtro) => `${d.vendorId}:${d.productId}`;
const exatos = (l: readonly Filtro[]) => new Set(l.filter((f) => f.vendorId && f.productId).map(chave));
const mouses = exatos(MOUSES), teclados = exatos(TECLADOS);
for (const p of LOGITECH_RECEIVER_PRODUCT_IDS) teclados.delete(chave({ vendorId: LOGITECH, productId: p })); // o receptor serve aos dois
export const nomeDeTeclado = (n: string) => /keyboard|teclado/i.test(n) && !/mouse|mice/i.test(n);
// ratos: "fabricante:modelo" do que o Windows lista como mouse. null: ele não respondeu, e aí nada é escondido por isso
export function ehTeclado(d: Aparelho, ratos: Set<string> | null): boolean {
  const k = chave(d), varias = d.vendorId === VARIAS_MARCAS;
  if (teclados.has(k) && !mouses.has(k)) return true;
  if (nomeDeTeclado(d.productName ?? "") && (varias || !mouses.has(k))) return true;
  return varias && ratos !== null && !ratos.has(k);
}
