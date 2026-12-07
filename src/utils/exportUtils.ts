import { jsPDF } from 'jspdf';
import { MOOD_MAP, PROMPT_LABELS, TEMPLATE_MAP } from '../data/constants';
import type { JournalEntry, ScrapbookPage, UserPreferences } from '../types/diary';
import { formatReadableDate } from './dateUtils';
import { downloadDataUrl, stripHtml } from './imageUtils';

export async function exportEntryToPdf(entry: JournalEntry) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      doc.setFillColor(253, 248, 245);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      y = 54;
    }
  };

  // Soft cream background
  doc.setFillColor(253, 248, 245);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top decorative bar
  doc.setFillColor(244, 214, 224);
  doc.rect(0, 0, pageWidth, 14, 'F');

  // Date & Template badge
  const tpl = TEMPLATE_MAP[entry.template];
  const mood = MOOD_MAP[entry.mood];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(145, 102, 112);
  doc.text(
    `${formatReadableDate(entry.date)} (${entry.dayOfWeek})  •  Mood: ${mood?.label || entry.mood}  •  Template: ${tpl?.name || entry.template}`,
    margin,
    y
  );
  y += 24;

  // Title
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(74, 49, 56);
  const titleLines = doc.splitTextToSize(entry.title || 'Untitled Diary Entry', maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 26 + 6;

  // Metadata row
  const metaParts: string[] = [];
  if (entry.weather) metaParts.push(`Weather: ${entry.weather}`);
  if (entry.location) metaParts.push(`Location: ${entry.location}`);
  if (entry.tags.length > 0) metaParts.push(`Tags: ${entry.tags.map((t) => `#${t}`).join(', ')}`);
  if (metaParts.length > 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(135, 105, 113);
    const metaLines = doc.splitTextToSize(metaParts.join('   |   '), maxWidth);
    doc.text(metaLines, margin, y);
    y += metaLines.length * 14 + 8;
  }

  // Divider
  doc.setDrawColor(235, 200, 212);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Free writing body
  const plainBody = stripHtml(entry.contentHtml);
  if (plainBody) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11.5);
    doc.setTextColor(65, 45, 52);
    const bodyLines = doc.splitTextToSize(plainBody, maxWidth);
    for (const line of bodyLines) {
      ensureSpace(18);
      doc.text(line, margin, y);
      y += 17;
    }
    y += 14;
  }

  // Answered Prompts
  const answered = PROMPT_LABELS.filter((p) => entry.prompts[p.key]?.trim());
  if (answered.length > 0) {
    ensureSpace(34);
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(180, 95, 118);
    doc.text('Journal Reflections', margin, y);
    y += 18;

    for (const p of answered) {
      const answer = entry.prompts[p.key].trim();
      const qLines = doc.splitTextToSize(p.label, maxWidth);
      const aLines = doc.splitTextToSize(answer, maxWidth - 12);
      ensureSpace(qLines.length * 14 + aLines.length * 15 + 14);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(135, 92, 104);
      doc.text(qLines, margin, y);
      y += qLines.length * 14;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(70, 50, 56);
      doc.text(aLines, margin + 10, y);
      y += aLines.length * 15 + 10;
    }
  }

  // Handwritten note
  if (entry.handwrittenNote?.trim()) {
    ensureSpace(44);
    doc.setFillColor(252, 236, 241);
    doc.roundedRect(margin, y, maxWidth, 38, 6, 6, 'F');
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(156, 77, 99);
    doc.text(`Note: "${entry.handwrittenNote.trim()}"`, margin + 12, y + 23);
    y += 52;
  }

  // Photos
  for (const photo of entry.photos) {
    try {
      ensureSpace(220);
      const format = photo.dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(photo.dataUrl, format, margin, y, 220, 165, undefined, 'MEDIUM');
      if (photo.caption) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9.5);
        doc.setTextColor(120, 90, 100);
        doc.text(photo.caption, margin, y + 180);
      }
      y += 200;
    } catch {
      // Skip unsupported image formats gracefully
    }
  }

  const safeTitle = (entry.title || 'entry').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30);
  doc.save(`dear-diary-${entry.date}-${safeTitle}.pdf`);
}

export async function exportJournalToPdf(entries: JournalEntry[], diaryTitle: string, userName: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;

  // Cover Page
  doc.setFillColor(253, 240, 244);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  doc.setDrawColor(225, 165, 184);
  doc.setLineWidth(2);
  doc.roundedRect(36, 36, pageWidth - 72, pageHeight - 72, 18, 18, 'S');

  doc.setFont('times', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(166, 86, 109);
  doc.text(diaryTitle || 'Dear Diary', pageWidth / 2, 260, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(16);
  doc.setTextColor(125, 92, 100);
  doc.text(`Personal Journal Archive of ${userName || 'Me'}`, pageWidth / 2, 298, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`${entries.length} Journal ${entries.length === 1 ? 'Entry' : 'Entries'}  •  Exported ${new Date().toLocaleDateString()}`, pageWidth / 2, 340, { align: 'center' });

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  for (const entry of sorted) {
    doc.addPage();
    doc.setFillColor(253, 248, 245);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    let y = 56;

    const mood = MOOD_MAP[entry.mood];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(145, 102, 112);
    doc.text(`${formatReadableDate(entry.date)} • ${entry.dayOfWeek} • Mood: ${mood?.label || entry.mood}`, margin, y);
    y += 24;

    doc.setFont('times', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(74, 49, 56);
    const titleLines = doc.splitTextToSize(entry.title || 'Untitled Entry', maxWidth);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 24 + 10;

    const plainBody = stripHtml(entry.contentHtml);
    if (plainBody) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(65, 45, 52);
      const bodyLines = doc.splitTextToSize(plainBody, maxWidth);
      for (const line of bodyLines) {
        if (y > pageHeight - 56) {
          doc.addPage();
          doc.setFillColor(253, 248, 245);
          doc.rect(0, 0, pageWidth, pageHeight, 'F');
          y = 54;
        }
        doc.text(line, margin, y);
        y += 16;
      }
      y += 10;
    }

    const answered = PROMPT_LABELS.filter((p) => entry.prompts[p.key]?.trim());
    for (const p of answered) {
      const qLines = doc.splitTextToSize(`${p.label}: ${entry.prompts[p.key].trim()}`, maxWidth);
      if (y + qLines.length * 14 > pageHeight - 54) {
        doc.addPage();
        doc.setFillColor(253, 248, 245);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
        y = 54;
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(115, 85, 95);
      doc.text(qLines, margin, y);
      y += qLines.length * 14 + 6;
    }
  }

  doc.save(`dear-diary-complete-journal.pdf`);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function exportScrapbookPageToPng(page: ScrapbookPage) {
  const width = 900;
  const height = 620;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = page.backgroundColor || '#FFF4F7';
  ctx.fillRect(0, 0, width, height);

  // Subtle pattern
  if (page.pattern === 'dots') {
    ctx.fillStyle = 'rgba(190, 140, 155, 0.25)';
    for (let x = 20; x < width; x += 24) {
      for (let y = 20; y < height; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (page.pattern === 'grid') {
    ctx.strokeStyle = 'rgba(190, 140, 155, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  } else if (page.pattern === 'lined') {
    ctx.strokeStyle = 'rgba(190, 140, 155, 0.22)';
    ctx.lineWidth = 1;
    for (let y = 40; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  const sorted = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);

  for (const el of sorted) {
    ctx.save();
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate((el.rotation * Math.PI) / 180);

    if (el.type === 'photo' && el.imageDataUrl) {
      // Polaroid frame
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(80, 45, 55, 0.18)';
      ctx.shadowBlur = 12;
      ctx.fillRect(-el.width / 2, -el.height / 2, el.width, el.height);
      ctx.shadowBlur = 0;
      try {
        const img = await loadImage(el.imageDataUrl);
        const pad = 10;
        const bottomPad = el.caption ? 34 : 14;
        ctx.drawImage(img, -el.width / 2 + pad, -el.height / 2 + pad, el.width - pad * 2, el.height - pad - bottomPad);
        if (el.caption) {
          ctx.fillStyle = '#5B3E45';
          ctx.font = '16px Caveat, cursive';
          ctx.textAlign = 'center';
          ctx.fillText(el.caption, 0, el.height / 2 - 12);
        }
      } catch {
        // ignore broken image
      }
    } else if (el.type === 'text') {
      if (el.bgColor && el.bgColor !== 'transparent') {
        ctx.fillStyle = el.bgColor;
        ctx.shadowColor = 'rgba(80, 45, 55, 0.1)';
        ctx.shadowBlur = 8;
        ctx.fillRect(-el.width / 2, -el.height / 2, el.width, el.height);
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = el.textColor || '#4A3138';
      const fontSize = el.fontSize || 22;
      const fontName =
        el.fontFamily === 'script'
          ? 'Dancing Script, cursive'
          : el.fontFamily === 'hand'
          ? 'Caveat, cursive'
          : el.fontFamily === 'serif'
          ? 'Playfair Display, serif'
          : 'Quicksand, sans-serif';
      ctx.font = `${fontSize}px ${fontName}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = (el.text || '').split('\n');
      const lineHeight = fontSize * 1.25;
      const startY = -((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, 0, startY + idx * lineHeight);
      });
    } else if (el.type === 'tape') {
      ctx.fillStyle =
        el.tapePattern === 'sage-stripes'
          ? 'rgba(216, 232, 220, 0.85)'
          : el.tapePattern === 'lavender-stars'
          ? 'rgba(230, 221, 245, 0.88)'
          : el.tapePattern === 'kraft-tape'
          ? 'rgba(226, 202, 170, 0.88)'
          : 'rgba(250, 205, 218, 0.85)';
      ctx.fillRect(-el.width / 2, -el.height / 2, el.width, el.height);
    } else if (el.type === 'sticker' || el.type === 'doodle' || el.type === 'frame') {
      const emojiMap: Record<string, string> = {
        bow: '🎀',
        heart: '🩷',
        letter: '💌',
        ribbon: '🎗️',
        blossom: '🌸',
        daisy: '🌼',
        butterfly: '🦋',
        strawberry: '🍓',
        star: '⭐',
        sparkle: '✨',
        cloud: '☁️',
        moon: '🌙',
        smiley: '😊',
        coffee: '🧋',
        stamp: '📮',
        cherries: '🍒',
      };
      if (el.type === 'frame') {
        ctx.strokeStyle = '#D96B8A';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(-el.width / 2, -el.height / 2, el.width, el.height);
        ctx.setLineDash([]);
      } else {
        const icon = emojiMap[el.stickerId || ''] || '✨';
        ctx.font = `${Math.min(el.width, el.height) * 0.72}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icon, 0, 0);
      }
    }

    ctx.restore();
  }

  const dataUrl = canvas.toDataURL('image/png');
  const safeName = (page.title || 'scrapbook').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadDataUrl(dataUrl, `${safeName}.png`);
}

export function exportJsonBackup(payload: {
  preferences: UserPreferences;
  data: Record<string, unknown[]>;
}) {
  const counts: Record<string, number> = {};
  for (const [key, val] of Object.entries(payload.data)) {
    counts[key] = Array.isArray(val) ? val.length : 0;
  }

  const json = JSON.stringify(
    {
      app: 'Dear Diary Digital Scrapbook',
      version: 3,
      exportedAt: new Date().toISOString(),
      includedCollections: counts,
      ...payload,
    },
    null,
    2
  );
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dear-diary-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
