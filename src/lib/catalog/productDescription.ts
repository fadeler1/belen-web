export type DescriptionBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: { label: string; text: string }[] };

const LABEL_LINE = /^([^:.]{2,45}):\s+(.+)$/;
const ENDS_WITH_PUNCTUATION = /[.:;,!?…)]$/;

function isHeadingLine(line: string): boolean {
  return line.length <= 70 && !ENDS_WITH_PUNCTUATION.test(line) && !line.includes(":");
}

/**
 * Convierte la descripción en texto plano del catálogo en bloques semánticos.
 * Convención del texto: bloques separados por línea en blanco; la primera línea
 * corta sin puntuación es subtítulo; las líneas "Etiqueta: texto" forman listas.
 */
export function parseProductDescription(raw: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = [];

  for (const chunk of raw.replace(/\r\n?/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (!lines.length) continue;

    if (lines.length > 1 && isHeadingLine(lines[0])) {
      blocks.push({ type: "heading", text: lines.shift()! });
    }

    for (const line of lines) {
      const match = LABEL_LINE.exec(line);
      if (match) {
        const last = blocks[blocks.length - 1];
        const item = { label: match[1].trim(), text: match[2].trim() };
        if (last?.type === "list") last.items.push(item);
        else blocks.push({ type: "list", items: [item] });
      } else {
        blocks.push({ type: "paragraph", text: line });
      }
    }
  }

  return blocks;
}

/** Texto apto para meta description: sin saltos y cortado en palabra completa. */
export function toMetaDescription(
  text: string | undefined | null,
  maxLength = 155
): string | undefined {
  const clean = text?.replace(/\s+/g, " ").trim();
  if (!clean) return undefined;

  const cutMidSentence = !/[.!?…]$/.test(clean) && clean.length >= maxLength - 20;
  if (clean.length <= maxLength && !cutMidSentence) return clean;

  let cut = clean.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  if (lastSpace > maxLength * 0.6) cut = cut.slice(0, lastSpace);
  return `${cut.replace(/[\s,;:(\-–]+$/, "")}…`;
}
