import { getCertificateCitation } from '../data/letters';
import type { FocusSession, ThemeMode } from '../types';
import { formatShortDate } from './storage';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
  }
  return currY;
}

export async function downloadCertificatePng(
  session: FocusSession,
  theme: ThemeMode,
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1200;
  const height = 840;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDark = theme === 'dark';
  const bg = isDark ? '#091324' : '#F9F9FF';
  const card = isDark ? '#121C2C' : '#F0F3FF';
  const gold = isDark ? '#E7C26E' : '#765A0F';
  const hairline = isDark ? '#44474D' : '#C5C6CE';
  const textPrimary = isDark ? '#D9E3FA' : '#121C2C';
  const textMuted = isDark ? '#C5C6CE' : '#44474D';

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  drawRoundedRect(ctx, 72, 64, width - 144, height - 128, 20);
  ctx.fillStyle = card;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = gold;
  ctx.stroke();

  // Inner hairline matting
  drawRoundedRect(ctx, 108, 100, width - 216, height - 200, 14);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = hairline;
  ctx.stroke();

  // Header brand
  ctx.textAlign = 'center';
  ctx.fillStyle = gold;
  ctx.font = '600 22px "Playfair", Georgia, serif';
  ctx.fillText('Vesper Study', width / 2, 178);

  // Kicker
  ctx.fillStyle = gold;
  ctx.font = '500 18px "Poppins", sans-serif';
  ctx.fillText('CERTIFICATE OF SUSTAINED FOCUS', width / 2, 240);

  // Presented to
  ctx.fillStyle = textMuted;
  ctx.font = '400 20px "Poppins", sans-serif';
  ctx.fillText('Proudly presented to', width / 2, 304);

  // Recipient name
  ctx.fillStyle = textPrimary;
  ctx.font = '600 66px "Playfair", Georgia, serif';
  ctx.fillText(session.recipientName, width / 2, 388);

  // Citation
  ctx.fillStyle = textMuted;
  ctx.font = '400 22px "Poppins", sans-serif';
  const citation = getCertificateCitation(session.mode, session.intention);
  wrapText(ctx, citation, width / 2, 456, 720, 34);

  // Metrics divider
  ctx.beginPath();
  ctx.moveTo(200, 560);
  ctx.lineTo(width - 200, 560);
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 1;
  ctx.stroke();

  const metrics = [
    { label: 'Duration', value: `${session.durationMinutes} min`, accent: true },
    {
      label: 'Streak',
      value: `${session.streakAtCompletion} ${session.streakAtCompletion === 1 ? 'day' : 'days'}`,
      accent: true,
    },
    { label: 'Date', value: formatShortDate(session.completedAt), accent: false },
  ];

  metrics.forEach((item, index) => {
    const cx = 320 + index * 280;
    ctx.fillStyle = textMuted;
    ctx.font = '500 18px "Poppins", sans-serif';
    ctx.fillText(item.label, cx, 608);

    ctx.fillStyle = item.accent ? gold : textPrimary;
    ctx.font = '600 28px "Poppins", sans-serif';
    ctx.fillText(item.value, cx, 648);
  });

  // Footer divider
  ctx.beginPath();
  ctx.moveTo(160, 684);
  ctx.lineTo(width - 160, 684);
  ctx.strokeStyle = hairline;
  ctx.stroke();

  // Serial number and verified seal
  ctx.textAlign = 'left';
  ctx.fillStyle = textMuted;
  ctx.font = '400 18px "Spline Sans Mono", monospace';
  ctx.fillText(session.serialNumber, 160, 722);

  ctx.textAlign = 'right';
  ctx.fillStyle = gold;
  ctx.font = '500 18px "Poppins", sans-serif';
  ctx.fillText('✓ Verified', width - 160, 722);

  const link = document.createElement('a');
  link.download = `${session.serialNumber.replace(/[^a-zA-Z0-9-]/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
