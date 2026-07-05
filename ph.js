export const phColorTable = [
  // Adjust these RGB values to match the exact pH strip or reagent chart you are using.
  { ph: 0, rgb: { r: 157, g: 30, b: 51 } },
  { ph: 1, rgb: { r: 184, g: 48, b: 47 } },
  { ph: 2, rgb: { r: 214, g: 86, b: 48 } },
  { ph: 3, rgb: { r: 229, g: 127, b: 52 } },
  { ph: 4, rgb: { r: 235, g: 173, b: 55 } },
  { ph: 5, rgb: { r: 221, g: 205, b: 63 } },
  { ph: 6, rgb: { r: 166, g: 196, b: 68 } },
  { ph: 7, rgb: { r: 82, g: 170, b: 93 } },
  { ph: 8, rgb: { r: 37, g: 151, b: 130 } },
  { ph: 9, rgb: { r: 34, g: 132, b: 164 } },
  { ph: 10, rgb: { r: 44, g: 105, b: 178 } },
  { ph: 11, rgb: { r: 69, g: 78, b: 171 } },
  { ph: 12, rgb: { r: 94, g: 62, b: 151 } },
  { ph: 13, rgb: { r: 116, g: 50, b: 132 } },
  { ph: 14, rgb: { r: 133, g: 43, b: 111 } }
];

export const phInfoTable = [
  { ph: 0, category: "Extremely acidic", meaning: "Very strong acid range. Handle unknown samples with caution.", examples: ["battery acid"] },
  { ph: 1, category: "Highly acidic", meaning: "Strong acid range.", examples: ["stomach acid", "strong acid cleaners"] },
  { ph: 2, category: "Highly acidic", meaning: "Strongly sour and corrosive for many materials.", examples: ["lemon juice", "vinegar"] },
  { ph: 3, category: "Acidic", meaning: "Clearly acidic, but weaker than strong mineral acids.", examples: ["orange juice", "soft drinks"] },
  { ph: 4, category: "Mildly acidic", meaning: "Mild acid range often found in foods.", examples: ["tomato juice", "acid rain"] },
  { ph: 5, category: "Mildly acidic", meaning: "Slightly acidic range.", examples: ["black coffee", "bananas"] },
  { ph: 6, category: "Weakly acidic", meaning: "Close to neutral, slightly on the acidic side.", examples: ["milk", "saliva"] },
  { ph: 7, category: "Neutral", meaning: "Balanced between acidic and basic.", examples: ["pure water"] },
  { ph: 8, category: "Mildly basic", meaning: "Close to neutral, slightly on the basic side.", examples: ["sea water", "egg whites"] },
  { ph: 9, category: "Mildly basic", meaning: "Noticeably basic but not extreme.", examples: ["baking soda solution", "toothpaste"] },
  { ph: 10, category: "Basic", meaning: "Basic range common in some household cleaners.", examples: ["milk of magnesia", "mild soap"] },
  { ph: 11, category: "Strongly basic", meaning: "Strong base range. Avoid skin and eye contact with unknown samples.", examples: ["ammonia solution"] },
  { ph: 12, category: "Highly basic", meaning: "Very alkaline and potentially caustic.", examples: ["soapy water", "bleach"] },
  { ph: 13, category: "Highly basic", meaning: "Very strong base range.", examples: ["oven cleaner"] },
  { ph: 14, category: "Extremely basic", meaning: "Extreme alkaline range. Treat unknown samples as hazardous.", examples: ["drain cleaner", "sodium hydroxide solution"] }
];

export function findClosestPh(averageRgb, table = phColorTable) {
  return table.reduce((bestMatch, candidate) => {
    const distance = rgbDistance(averageRgb, candidate.rgb);

    if (!bestMatch || distance < bestMatch.distance) {
      return { ...candidate, distance };
    }

    return bestMatch;
  }, null);
}

export function getPhInfo(ph, table = phInfoTable) {
  return table.find((entry) => entry.ph === ph) || {
    category: "Unknown range",
    meaning: "No description is configured for this pH.",
    examples: []
  };
}

function rgbDistance(first, second) {
  return Math.hypot(first.r - second.r, first.g - second.g, first.b - second.b);
}
