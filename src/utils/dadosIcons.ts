export type DadoLados = 4 | 6 | 8 | 10 | 12 | 20;

export interface DadoSpec {
  shape: 'polygon' | 'rect';
  points?: string;
  strokeWidth?: number;
  numClass: 'op-dado-num-1' | 'op-dado-num-2';
  paddingTop?: string;
  paddingBottom?: string;
  paddingRight?: string;
}

export const DADO_SPECS: Record<DadoLados, DadoSpec> = {
  4: {
    shape: 'polygon',
    points: '12,1.2 23.2,21.8 0.8,21.8',
    strokeWidth: 1.1,
    numClass: 'op-dado-num-1',
    paddingTop: '3.5px',
  },
  6: {
    shape: 'rect',
    numClass: 'op-dado-num-1',
    paddingTop: '2px',
  },
  8: {
    shape: 'polygon',
    points: '12,0.8 23.2,12 12,23.2 0.8,12',
    strokeWidth: 0.9,
    numClass: 'op-dado-num-1',
    paddingTop: '2px',
  },
  10: {
    shape: 'polygon',
    points: '12,0.8 23.0,10.4 20.4,15.8 12,23.2 3.6,15.8 1.0,10.4',
    strokeWidth: 0.9,
    numClass: 'op-dado-num-2',
    paddingTop: '2.5px',
    paddingRight: '0.5px',
  },
  12: {
    shape: 'polygon',
    points: '12,0.8 23.2,9 19,22.2 5,22.2 0.8,9',
    strokeWidth: 0.9,
    numClass: 'op-dado-num-2',
    paddingTop: '1.5px',
  },
  20: {
    shape: 'polygon',
    points: '12,0.6 22.4,6.4 22.4,17.6 12,23.4 1.6,17.6 1.6,6.4',
    strokeWidth: 0.8,
    numClass: 'op-dado-num-2',
    paddingTop: '2px',
  },
};

export const DADO_REGEX_SOURCE =
  '(?:(?<![a-zA-Z0-9_#])(\\d+)?|(?<![a-zA-Z])([+\\-\\u2212\\u2013]\\d*))[dD](20|12|10|8|6|4)(?![a-zA-Z0-9_])';

/** Gera o badge HTML inline da silhueta geométrica de um dado com seu número nítido sobreposto. */
export function gerarDadoBadgeHtml(lados: DadoLados, spaced?: boolean): string {
  const spec = DADO_SPECS[lados];
  const shapeHtml =
    spec.shape === 'rect'
      ? '<rect x="2" y="2" width="20" height="20" rx="2.5" fill="currentColor" />'
      : `<polygon points="${spec.points}" fill="currentColor" stroke="currentColor" stroke-width="${spec.strokeWidth ?? 1}" stroke-linejoin="round" />`;
  const styleParts: string[] = [];
  if (spec.paddingTop) styleParts.push(`padding-top:${spec.paddingTop}`);
  if (spec.paddingBottom) styleParts.push(`padding-bottom:${spec.paddingBottom}`);
  if (spec.paddingRight) styleParts.push(`padding-right:${spec.paddingRight}`);
  const styleAttr = styleParts.length > 0 ? ` style="${styleParts.join(';')}"` : '';
  const badgeClass = spaced ? 'op-dado-badge op-dado-badge-spaced' : 'op-dado-badge';

  return `<span class="${badgeClass}" aria-hidden="true"><svg class="op-dado-svg" viewBox="0 0 24 24">${shapeHtml}</svg><span class="op-dado-num ${spec.numClass}"${styleAttr}>${lados}</span></span>`;
}

/** Substitui notações de dados (d4..d20) mantendo a quantidade como texto normal e trocando o dado pelo ícone. */
export function substituirDadosNoHtml(html: string): string {
  if (!html || typeof html !== 'string') return html;

  const chunks = html.split(/(<[^>]+>)/g);
  return chunks
    .map(chunk => {
      if (!chunk || chunk.startsWith('<')) return chunk;
      const regex = new RegExp(DADO_REGEX_SOURCE, 'g');
      return chunk.replace(regex, (match, g1, g2, g3) => {
        const qty = g1 ?? g2 ?? '';
        const lados = Number(g3) as DadoLados;
        const spaced = Boolean(qty) && !qty.endsWith('1');
        return `<span class="op-dado-wrap" title="${match}">${qty}${gerarDadoBadgeHtml(lados, spaced)}</span>`;
      });
    })
    .join('');
}
