// movimento.ts - o mesmo movimento do resto do programa (visual.js): o fundo da opção escolhida desliza da antiga para a nova, e a parte aberta entra pelo lado para onde você foi.
// Olha a classe mudar, e não o clique: vale também para o teclado e para "Descartar". Com as animações desligadas em Configurações, nada se mexe.
const GRUPO = ".lb-abas,.segmented,.rate-slider-buttons,.dpi-view-toggle", LIGADO = /(^| )(on|selected|is-on)( |$)/, MOLA = "cubic-bezier(.22,1,.36,1)";
const calmo = () => document.documentElement.classList.contains("reduce-interface-motion");
new MutationObserver((l) => {
  if (calmo()) return; const g = new Map<Element, { de?: Element; para?: Element }>();
  for (const m of l) { const b = m.target as Element; if (b.tagName !== "BUTTON") continue; const p = b.parentElement; if (!p?.matches(GRUPO)) continue; const era = LIGADO.test(m.oldValue || ""), e = LIGADO.test(b.className); if (era === e) continue; const x = g.get(p) ?? {}; if (era) x.de = b; else x.para = b; g.set(p, x); }
  for (const [p, { de, para }] of g) {
    if (!de || !para) continue; const a = de.getBoundingClientRect(), b = para.getBoundingClientRect(); if (!a.width || !b.width) continue;
    para.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scaleX(${a.width / b.width})` }, { transform: "none" }], { duration: 260, easing: MOLA, pseudoElement: "::before" });
    if (p.matches(".lb-abas")) document.querySelector(".lb-corpo")?.animate([{ opacity: 0, translate: `${b.left > a.left ? 16 : -16}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: MOLA });
  }
}).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
