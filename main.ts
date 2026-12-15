// Entry for make.fun's "One Formula, Same Face: A Reusable AI Image
// Recipe". The formula treats a character like a contract: two blocks are
// pasted verbatim into every prompt (the face, then the style and light),
// and everything a scene is allowed to change lives in named slots with
// defaults. Mara Venn is carried through three scenes to prove the lock,
// and the checklist at the end is written as pass/fail so a stranger can
// audit a render without taste or guesswork.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const FORMULA = [
  "FACE LOCK (verbatim): Mara Venn, 34 — oval face, wide-set hazel eyes, straight low brows, scar through left brow, narrow nose, full lower lip, chin dimple, warm olive skin, black center-part bob, hairline peak left.",
  "STYLE+LIGHT LOCK: soft 3D cel-shaded anime, clean ink edges, matte skin; palette coral/teal/cream only; warm 3200K key 45° camera-left, cool teal rim camera-right, soft shadows.",
  'TEMPLATE: "[FACE LOCK] + [STYLE+LIGHT LOCK], wearing [WARDROBE=cream sweater], [POSE=relaxed standing], in [SCENE=sunlit market], [CAMERA=50mm waist-up], same woman, no redesign."',
  "SCENES (locks unchanged): 1) dawn bakery, holding bread; 2) rainy tram stop, coral umbrella; 3) rooftop garden at dusk, watering tomatoes.",
  "REUSE: swap name + FACE LOCK only; keep style, light, slots, defaults word-for-word.",
  "CHECK — reroll on any FAIL: scar on left brow? eye spacing/brows/bob unchanged? key left, teal rim right? palette coral/teal/cream only? hands five-fingered, no text/extra props?",
].join("\n");

// Sealed gate: /output/entry.txt, UTF-8, 1 to 1000 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 1000;

function checkFormula(text: string): void {
  const chars = [...text].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(`formula is ${chars} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  // The judge's brief, as structure: both locks, a slotted template,
  // three scenes, a reuse rule and a checklist must all be present.
  for (const required of [
    "FACE LOCK",
    "STYLE+LIGHT LOCK",
    "TEMPLATE:",
    "[WARDROBE=",
    "[POSE=",
    "[SCENE=",
    "[CAMERA=",
    "SCENES",
    "1)",
    "2)",
    "3)",
    "REUSE:",
    "CHECK",
  ]) {
    if (!text.includes(required)) {
      throw new Error(`formula is missing "${required}"`);
    }
  }
}

// Per-block budget: the gate is 1000 characters for six blocks, so no
// single block may sprawl and starve the checklist at the end.
for (const block of FORMULA.split("\n")) {
  if ([...block].length > 260) {
    throw new Error(`block overruns its budget: "${block.slice(0, 32)}..."`);
  }
}
// Checklist coverage: likeness drift, light mismatch and palette creep
// each need a named, checkable failure, or the audit is just vibes.
for (const failure of ["scar on left brow", "key left", "palette"]) {
  if (!FORMULA.includes(failure)) {
    throw new Error(`checklist does not test "${failure}"`);
  }
}

checkFormula(FORMULA);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), FORMULA, "utf8");
