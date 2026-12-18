function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const pairs = [
  ["green-900 text on white", "#12332B", "#FFFFFF"],
  ["green-700 link/heading on white", "#0F6B4F", "#FFFFFF"],
  ["muted-aa text on white", "#4A685E", "#FFFFFF"],
  ["green-900 text on green-50", "#12332B", "#F1FBF6"],
  ["green-700 link/heading on green-50", "#0F6B4F", "#F1FBF6"],
  ["muted-aa text on green-50", "#4A685E", "#F1FBF6"],
  ["green-900 text on green-100", "#12332B", "#D9F5E8"],
  ["green-700 text on green-100", "#0F6B4F", "#D9F5E8"],
  ["muted-aa text on green-100", "#4A685E", "#D9F5E8"],
  ["raw --muted on green-50 (reference)", "#5B7A70", "#F1FBF6"],
  ["green-900 text on mint", "#12332B", "#73E4BF"],
  ["white text on green-700 button", "#FFFFFF", "#0F6B4F"],
  ["white text on green-800 hover", "#FFFFFF", "#0B523C"],
  ["white text on green-900 footer", "#FFFFFF", "#12332B"],
  ["mint text on green-900 footer", "#73E4BF", "#12332B"],
  ["white/75 approx on green-900 footer", "#C4CCC9", "#12332B"],
  ["error text on error bg", "#7A271A", "#FEF3F2"],
  ["inline error on white", "#B42318", "#FFFFFF"],
  ["inline error on green-50", "#B42318", "#F1FBF6"],
  ["white text on error StatefulButton", "#FFFFFF", "#B42318"],
];

let failed = false;
for (const [label, fg, bg] of pairs) {
  const ratio = contrastRatio(fg, bg);
  const pass = ratio >= 4.5;
  const note = label.includes("(reference)") ? "INFO" : pass ? "PASS" : "FAIL";
  if (note === "FAIL") failed = true;
  console.log(`${note.padEnd(4)}  ${ratio.toFixed(2)}:1  ${label} (${fg} / ${bg})`);
}
if (failed) {
  process.exitCode = 1;
}
