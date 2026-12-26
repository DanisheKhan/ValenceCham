/**
 * Renders branded Valence Chem cards into crisp 2x-DPR PNG data URLs
 * so WebGL shaders like <FlexCarousel /> can bend, disperse, and animate
 * real typography, motifs, chips, and metrics with zero CORS issues.
 */

const FONT_FAMILY = '"Inter", ui-sans-serif, system-ui, -apple-system, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Append remaining words & ellipsis if overflowing
        const rest = words.slice(i + 1).join(" ");
        let tail = rest ? `${current} ${rest}` : current;
        while (ctx.measureText(tail).width > maxWidth && tail.length > 3) {
          tail = `${tail.slice(0, -2)}…`;
        }
        lines.push(tail);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function drawCardBase(ctx, w, h, tone = "white", accent = false) {
  // Subtle crisp card backdrop with gentle emerald-white studio wash
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (tone === "tint") {
    bg.addColorStop(0, "#FFFFFF");
    bg.addColorStop(0.55, "#F6FCF9");
    bg.addColorStop(1, "#EAF7F1");
  } else {
    bg.addColorStop(0, "#FFFFFF");
    bg.addColorStop(0.65, "#F9FDFB");
    bg.addColorStop(1, "#EEF9F4");
  }
  roundRect(ctx, 2, 2, w - 4, h - 4, 24);
  ctx.fillStyle = bg;
  ctx.fill();

  // Top-right soft radial mint glow for unmistakable refraction under FlexCarousel lens
  const glow = ctx.createRadialGradient(w * 0.88, h * 0.14, 4, w * 0.88, h * 0.14, w * 0.56);
  glow.addColorStop(0, accent ? "rgba(115, 228, 191, 0.34)" : "rgba(115, 228, 191, 0.24)");
  glow.addColorStop(0.6, "rgba(217, 245, 232, 0.14)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.save();
  roundRect(ctx, 2, 2, w - 4, h - 4, 24);
  ctx.clip();
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Architectural hairline grid accent (top right corner)
  ctx.strokeStyle = "rgba(15, 107, 79, 0.065)";
  ctx.lineWidth = 1;
  for (let gx = w * 0.58; gx < w; gx += 26) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h * 0.42);
    ctx.stroke();
  }
  for (let gy = 26; gy < h * 0.42; gy += 26) {
    ctx.beginPath();
    ctx.moveTo(w * 0.58, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp outer border
  roundRect(ctx, 2, 2, w - 4, h - 4, 24);
  ctx.strokeStyle = accent ? "rgba(15, 107, 79, 0.38)" : "#C3E5D5";
  ctx.lineWidth = accent ? 2.2 : 1.6;
  ctx.stroke();
}

function drawTopAccentBar(ctx, w, colors = ["#73E4BF", "#0F6B4F"]) {
  const bar = ctx.createLinearGradient(28, 0, w - 28, 0);
  bar.addColorStop(0, colors[0]);
  bar.addColorStop(1, colors[1]);
  ctx.fillStyle = bar;
  roundRect(ctx, 28, 22, 46, 5, 2.5);
  ctx.fill();
}

function drawArrowBadge(ctx, cx, cy, filled = false) {
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fillStyle = filled ? "#0F6B4F" : "#F1FBF6";
  ctx.fill();
  ctx.strokeStyle = filled ? "#0F6B4F" : "#CFEBDD";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.strokeStyle = filled ? "#FFFFFF" : "#0F6B4F";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy + 5);
  ctx.lineTo(cx + 5, cy - 5);
  ctx.moveTo(cx - 2, cy - 5);
  ctx.lineTo(cx + 5, cy - 5);
  ctx.lineTo(cx + 5, cy + 2);
  ctx.stroke();
}

function drawMotifEmblem(ctx, cx, cy, slug) {
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fillStyle = "#F1FBF6";
  ctx.fill();
  ctx.strokeStyle = "#BFE5D3";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const dot = (x, y, r, color) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  ctx.lineCap = "round";
  if (slug === "fuel-additives") {
    ctx.strokeStyle = "#73E4BF";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.stroke();
    ctx.strokeStyle = "rgba(15,107,79,0.28)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx, cy + 12);
    ctx.stroke();
    dot(cx - 11, cy, 3.8, "#0F6B4F");
    dot(cx, cy, 2.8, "#73E4BF");
    dot(cx + 11, cy, 3.8, "#0F6B4F");
    dot(cx, cy - 11, 2.8, "#73E4BF");
  } else if (slug === "refinery-chemicals") {
    ctx.strokeStyle = "#73E4BF";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      const px = cx + Math.cos(a) * 13;
      const py = cy + Math.sin(a) * 13;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    dot(cx, cy - 13, 3.1, "#0F6B4F");
    dot(cx + 11.2, cy + 6.5, 3.1, "#0F6B4F");
    dot(cx - 11.2, cy + 6.5, 3.1, "#0F6B4F");
    dot(cx, cy, 3.2, "#73E4BF");
  } else if (slug === "organometallic-catalysts-crosslinkers") {
    ctx.strokeStyle = "#73E4BF";
    ctx.lineWidth = 2.1;
    const legs = [
      [-12, -9],
      [12, -9],
      [-12, 9],
      [12, 9],
    ];
    legs.forEach(([lx, ly]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + lx, cy + ly);
      ctx.stroke();
    });
    dot(cx, cy, 4.8, "#0F6B4F");
    legs.forEach(([lx, ly]) => dot(cx + lx, cy + ly, 3.1, "#73E4BF"));
  } else {
    // Generic diamond molecular emblem
    ctx.strokeStyle = "#73E4BF";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.stroke();
    dot(cx, cy - 12, 3.2, "#0F6B4F");
    dot(cx + 12, cy, 3.0, "#73E4BF");
    dot(cx, cy + 12, 3.2, "#0F6B4F");
    dot(cx - 12, cy, 3.0, "#73E4BF");
  }
}

function drawNumberBadge(ctx, cx, cy, label, filled = false) {
  roundRect(ctx, cx - 26, cy - 18, 52, 36, 12);
  ctx.fillStyle = filled ? "#0F6B4F" : "#E6F7EE";
  ctx.fill();
  ctx.strokeStyle = filled ? "#0F6B4F" : "#BCE5D2";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.font = `700 15px ${FONT_FAMILY}`;
  ctx.fillStyle = filled ? "#FFFFFF" : "#0F6B4F";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, cx, cy + 1);
}

/**
 * Generates a crisp PNG data URL for any Valence Chem carousel card.
 * @param {object} opts
 * @param {"industry"|"family"|"standard"|"stage"|"product"} opts.kind
 */
export function renderCardImage(opts) {
  if (typeof document === "undefined") return "";

  const width = opts.width ?? 360;
  const height = opts.height ?? 320;
  const dpr = 2;

  const canvas = document.createElement("canvas");
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.scale(dpr, dpr);
  drawCardBase(ctx, width, height, opts.tone, opts.active);

  const pad = 28;
  const innerW = width - pad * 2;

  if (opts.kind === "industry") {
    drawTopAccentBar(ctx, width);
    drawNumberBadge(ctx, pad + 26, 68, opts.indexLabel ?? "01", false);
    drawArrowBadge(ctx, width - pad - 18, 68, true);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.fillStyle = "#0F6B4F";
    ctx.fillText((opts.eyebrow ?? "SECTOR").toUpperCase(), pad, 120);

    ctx.font = `600 22px ${FONT_FAMILY}`;
    ctx.fillStyle = "#12332B";
    const titleLines = wrapText(ctx, opts.title, innerW, 3);
    titleLines.forEach((line, i) => {
      ctx.fillText(line, pad, 146 + i * 28);
    });

    // Bottom hairline + meta row
    ctx.strokeStyle = "#DCEEE5";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad, height - 62);
    ctx.lineTo(width - pad, height - 62);
    ctx.stroke();

    ctx.font = `600 14px ${FONT_FAMILY}`;
    ctx.fillStyle = "#0F6B4F";
    ctx.fillText(opts.meta ?? "", pad, height - 42);

    ctx.textAlign = "right";
    ctx.font = `600 13px ${FONT_FAMILY}`;
    ctx.fillStyle = "#4A685E";
    ctx.fillText(`${opts.cta ?? "Explore"} →`, width - pad, height - 41);
  } else if (opts.kind === "family") {
    drawMotifEmblem(ctx, pad + 26, 56, opts.slug);
    drawArrowBadge(ctx, width - pad - 18, 56, true);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `600 21px ${FONT_FAMILY}`;
    ctx.fillStyle = "#12332B";
    const titleLines = wrapText(ctx, opts.title, innerW, 2);
    titleLines.forEach((line, i) => {
      ctx.fillText(line, pad, 102 + i * 27);
    });

    // Preview chips
    let chipY = 108 + titleLines.length * 27 + 6;
    const chips = (opts.chips ?? []).slice(0, 3);
    ctx.font = `500 12px ${FONT_FAMILY}`;
    for (const chip of chips) {
      if (chipY + 26 > height - 68) break;
      let label = chip;
      while (ctx.measureText(label).width > innerW - 24 && label.length > 4) {
        label = `${label.slice(0, -2)}…`;
      }
      const cw = Math.min(innerW, ctx.measureText(label).width + 20);
      roundRect(ctx, pad, chipY, cw, 25, 8);
      ctx.fillStyle = "#ECF9F2";
      ctx.fill();
      ctx.strokeStyle = "#D4EFE2";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#3E5D52";
      ctx.fillText(label, pad + 10, chipY + 6.5);
      chipY += 32;
    }

    ctx.strokeStyle = "#DCEEE5";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad, height - 58);
    ctx.lineTo(width - pad, height - 58);
    ctx.stroke();

    ctx.font = `500 13px ${FONT_FAMILY}`;
    ctx.fillStyle = "#4A685E";
    ctx.fillText(opts.meta ?? "", pad, height - 38);

    ctx.textAlign = "right";
    ctx.font = `600 13px ${FONT_FAMILY}`;
    ctx.fillStyle = "#0F6B4F";
    ctx.fillText(`${opts.cta ?? "Explore"} →`, width - pad, height - 38);
  } else if (opts.kind === "standard" || opts.kind === "stage") {
    drawTopAccentBar(ctx, width, opts.active ? ["#0F6B4F", "#73E4BF"] : ["#73E4BF", "#0F6B4F"]);
    drawNumberBadge(ctx, pad + 26, 66, opts.num ?? "01", Boolean(opts.active));

    if (opts.badge) {
      ctx.font = `600 11px ${FONT_FAMILY}`;
      const bw = ctx.measureText(opts.badge).width + 20;
      roundRect(ctx, width - pad - bw, 54, bw, 24, 12);
      ctx.fillStyle = opts.active ? "#D9F5E8" : "#F1FBF6";
      ctx.fill();
      ctx.strokeStyle = opts.active ? "#73E4BF" : "#CFEBDD";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = opts.active ? "#0B523C" : "#4A685E";
      ctx.fillText(opts.badge, width - pad - bw / 2, 66.5);
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `600 20px ${FONT_FAMILY}`;
    ctx.fillStyle = "#12332B";
    const titleLines = wrapText(ctx, opts.title, innerW, 2);
    titleLines.forEach((line, i) => {
      ctx.fillText(line, pad, 108 + i * 26);
    });

    ctx.font = `400 14px ${FONT_FAMILY}`;
    ctx.fillStyle = "#4A685E";
    const bodyStartY = 114 + titleLines.length * 26 + 6;
    const bodyLines = wrapText(ctx, opts.body, innerW, 4);
    bodyLines.forEach((line, i) => {
      ctx.fillText(line, pad, bodyStartY + i * 21);
    });

    ctx.strokeStyle = "#DCEEE5";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad, height - 56);
    ctx.lineTo(width - pad, height - 56);
    ctx.stroke();

    ctx.font = `600 12px ${FONT_FAMILY}`;
    ctx.fillStyle = "#0F6B4F";
    ctx.fillText(opts.footer ?? "", pad, height - 36);
  } else {
    // Product card
    drawTopAccentBar(ctx, width);
    drawArrowBadge(ctx, width - pad - 18, 56, false);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `600 19px ${FONT_FAMILY}`;
    ctx.fillStyle = "#12332B";
    const titleLines = wrapText(ctx, opts.title, innerW - 36, 3);
    titleLines.forEach((line, i) => {
      ctx.fillText(line, pad, 44 + i * 25);
    });

    ctx.font = `400 14px ${FONT_FAMILY}`;
    ctx.fillStyle = "#4A685E";
    const descY = 58 + titleLines.length * 25 + 8;
    const descLines = wrapText(ctx, opts.body, innerW, 4);
    descLines.forEach((line, i) => {
      ctx.fillText(line, pad, descY + i * 21);
    });

    ctx.strokeStyle = "#DCEEE5";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad, height - 54);
    ctx.lineTo(width - pad, height - 54);
    ctx.stroke();

    ctx.font = `600 13px ${FONT_FAMILY}`;
    ctx.fillStyle = "#0F6B4F";
    ctx.fillText(`${opts.cta ?? "View details"} →`, pad, height - 34);
  }

  return canvas.toDataURL("image/png");
}
