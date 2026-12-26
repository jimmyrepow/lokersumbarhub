import { BorderStyle, Document, Packer, Paragraph, TextRun } from "docx";
import { jsPDF } from "jspdf";

export type DocBlock =
  | { type: "title"; text: string }
  | { type: "subtitle"; text: string }
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bullets"; items: string[] }
  | { type: "keyValue"; label: string; value: string }
  | { type: "divider" }
  | { type: "spacer"; height?: number };

type RGB = [number, number, number];

const MARGIN_X = 18;
const MARGIN_TOP = 18;
const MARGIN_BOTTOM = 20;

const COLOR_NAVY: RGB = [16, 45, 92];
const COLOR_BRAND: RGB = [18, 85, 160];
const COLOR_BODY: RGB = [30, 41, 59];
const COLOR_MUTED: RGB = [100, 116, 139];
const COLOR_LINE: RGB = [217, 226, 239];

function cleanPdfText(value: string) {
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ");
}

export function slugForFile(value: string, fallback = "dokumen") {
  const slug = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || fallback;
}

function triggerDownload(blob: Blob, filename: string) {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function createPdfDocument(blocks: DocBlock[], options: { title?: string } = {}) {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const contentW = pageW - MARGIN_X * 2;
  let y = MARGIN_TOP;

  const ensure = (needed: number) => {
    if (y + needed > pageH - MARGIN_BOTTOM) {
      doc.addPage();
      y = MARGIN_TOP;
    }
  };

  const setStyle = (size: number, bold: boolean, color: RGB) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
  };

  const drawText = (
    text: string,
    opts: { size?: number; bold?: boolean; color?: RGB; x?: number; width?: number; after?: number } = {},
  ) => {
    const size = opts.size ?? 10.5;
    const x = opts.x ?? MARGIN_X;
    const width = opts.width ?? contentW;
    const lineHeight = size * 0.3528 * 1.45;
    setStyle(size, opts.bold ?? false, opts.color ?? COLOR_BODY);
    for (const raw of cleanPdfText(text).split("\n")) {
      if (!raw.trim()) {
        ensure(lineHeight * 0.6);
        y += lineHeight * 0.6;
        continue;
      }
      const lines = doc.splitTextToSize(raw, width) as string[];
      for (const line of lines) {
        ensure(lineHeight);
        doc.text(line, x, y, { baseline: "top" });
        y += lineHeight;
      }
    }
    y += opts.after ?? 2.5;
  };

  for (const block of blocks) {
    if (block.type === "title") {
      drawText(block.text, { size: 17, bold: true, color: COLOR_NAVY, after: 1.5 });
    } else if (block.type === "subtitle") {
      drawText(block.text, { size: 9.5, color: COLOR_MUTED, after: 4 });
    } else if (block.type === "heading") {
      y += 2;
      drawText(block.text, { size: 12.5, bold: true, color: COLOR_BRAND, after: 2.5 });
    } else if (block.type === "paragraph") {
      drawText(block.text, { size: 10.5, color: COLOR_BODY, after: 3 });
    } else if (block.type === "bullets") {
      const size = 10.5;
      const lineHeight = size * 0.3528 * 1.45;
      for (const item of block.items) {
        const lines = doc.splitTextToSize(cleanPdfText(item), contentW - 5) as string[];
        lines.forEach((line, index) => {
          ensure(lineHeight);
          setStyle(size, false, COLOR_BODY);
          if (index === 0) doc.text("\u2022", MARGIN_X, y, { baseline: "top" });
          doc.text(line, MARGIN_X + 5, y, { baseline: "top" });
          y += lineHeight;
        });
        y += 1.2;
      }
      y += 2;
    } else if (block.type === "keyValue") {
      const size = 10.5;
      const lineHeight = size * 0.3528 * 1.45;
      const label = `${cleanPdfText(block.label)}: `;
      setStyle(size, true, COLOR_NAVY);
      const labelW = Math.min(doc.getTextWidth(label), contentW * 0.55);
      const value = cleanPdfText(block.value);
      ensure(lineHeight);
      doc.text(label, MARGIN_X, y, { baseline: "top" });
      if (value.trim()) {
        const valueW = Math.max(contentW - labelW, 40);
        setStyle(size, false, COLOR_BODY);
        const lines = doc.splitTextToSize(value, valueW) as string[];
        lines.forEach((line, index) => {
          if (index > 0) ensure(lineHeight);
          doc.text(line, MARGIN_X + labelW, y, { baseline: "top" });
          y += lineHeight;
        });
      } else {
        y += lineHeight;
      }
      y += 1.6;
    } else if (block.type === "divider") {
      ensure(4);
      y += 1.5;
      doc.setDrawColor(COLOR_LINE[0], COLOR_LINE[1], COLOR_LINE[2]);
      doc.setLineWidth(0.3);
      doc.line(MARGIN_X, y, pageW - MARGIN_X, y);
      y += 4;
    } else {
      y += block.height ?? 3;
    }
  }

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(130, 140, 155);
    doc.text("Dibuat dengan LokerSumbarHub Tools", MARGIN_X, pageH - 10, { baseline: "top" });
    doc.text(`${page} / ${pageCount}`, pageW - MARGIN_X, pageH - 10, { baseline: "top", align: "right" });
  }

  if (options.title) doc.setProperties({ title: options.title, creator: "LokerSumbarHub Tools" });
  return doc;
}

export async function downloadPdf(filename: string, blocks: DocBlock[], options: { title?: string } = {}) {
  const doc = createPdfDocument(blocks, options);
  triggerDownload(doc.output("blob"), filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}

function docxRuns(text: string, opts: { size?: number; bold?: boolean; color?: string } = {}) {
  const parts = text.split("\n");
  return parts.map(
    (part, index) =>
      new TextRun({
        text: part,
        bold: opts.bold,
        size: opts.size ?? 22,
        color: opts.color ?? "1E293B",
        break: index > 0 ? 1 : undefined,
      }),
  );
}

export function createDocxDocument(blocks: DocBlock[], options: { title?: string } = {}) {
  const children: Paragraph[] = [];
  for (const block of blocks) {
    if (block.type === "title") {
      children.push(
        new Paragraph({
          children: docxRuns(block.text, { size: 34, bold: true, color: "102D5C" }),
          spacing: { after: 80 },
        }),
      );
    } else if (block.type === "subtitle") {
      children.push(
        new Paragraph({
          children: docxRuns(block.text, { size: 19, color: "64748B" }),
          spacing: { after: 120 },
        }),
      );
    } else if (block.type === "heading") {
      children.push(
        new Paragraph({
          children: docxRuns(block.text, { size: 25, bold: true, color: "1255A0" }),
          spacing: { before: 240, after: 100 },
        }),
      );
    } else if (block.type === "paragraph") {
      children.push(
        new Paragraph({
          children: docxRuns(block.text, { size: 22, color: "1E293B" }),
          spacing: { after: 140, line: 276 },
        }),
      );
    } else if (block.type === "bullets") {
      for (const item of block.items) {
        children.push(
          new Paragraph({
            children: docxRuns(item, { size: 22, color: "1E293B" }),
            bullet: { level: 0 },
            spacing: { after: 80, line: 276 },
          }),
        );
      }
    } else if (block.type === "keyValue") {
      children.push(
        new Paragraph({
          children: [
            ...docxRuns(`${block.label}: `, { size: 22, bold: true, color: "102D5C" }),
            ...docxRuns(block.value, { size: 22, color: "1E293B" }),
          ],
          spacing: { after: 100, line: 276 },
        }),
      );
    } else if (block.type === "divider") {
      children.push(
        new Paragraph({
          text: "",
          border: { bottom: { color: "D9E2EF", space: 1, style: BorderStyle.SINGLE, size: 6 } },
          spacing: { before: 80, after: 160 },
        }),
      );
    } else {
      children.push(new Paragraph({ text: "", spacing: { after: 60 } }));
    }
  }

  return new Document({
    creator: "LokerSumbarHub Tools",
    title: options.title ?? "Dokumen",
    styles: {
      default: {
        document: {
          run: { font: "Calibri", size: 22, color: "1E293B" },
          paragraph: { spacing: { after: 140, line: 276 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 },
          },
        },
        children,
      },
    ],
  });
}

export async function downloadDocx(filename: string, blocks: DocBlock[], options: { title?: string } = {}) {
  const blob = await Packer.toBlob(createDocxDocument(blocks, options));
  triggerDownload(blob, filename.endsWith(".docx") ? filename : `${filename}.docx`);
}

function csvCell(value: string | number | undefined | null) {
  let text = value === undefined || value === null ? "" : String(value);
  // Hindari formula injection saat file dibuka di spreadsheet.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function downloadCsv(filename: string, rows: Array<Array<string | number | undefined | null>>) {
  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
  triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8;" }), filename.endsWith(".csv") ? filename : `${filename}.csv`);
}
