export type DadoLados = 4 | 6 | 8 | 10 | 12 | 20;

export interface DadoSpec {
  shape: 'polygon' | 'rect';
  points?: string;
  strokeWidth?: number;
  textY: number;
  fontSize: number;
  letterSpacing?: number;
}

export const DADO_SPECS: Record<DadoLados, DadoSpec> = {
  4: {
    shape: 'polygon',
    points: '12,1.8 22.8,20.8 1.2,20.8',
    strokeWidth: 1.2,
    textY: 15.8,
    fontSize: 11.2,
  },
  6: {
    shape: 'rect',
    textY: 12.6,
    fontSize: 12.8,
  },
  8: {
    shape: 'polygon',
    points: '12,1.2 22.2,12 12,22.8 1.8,12',
    strokeWidth: 0.9,
    textY: 12.6,
    fontSize: 11.8,
  },
  10: {
    shape: 'polygon',
    points: '12,1.2 22.2,9.4 12,22.8 1.8,9.4',
    strokeWidth: 0.9,
    textY: 11.3,
    fontSize: 9.2,
    letterSpacing: -0.6,
  },
  12: {
    shape: 'polygon',
    points: '12,1.5 22.4,9.1 18.4,21.5 5.6,21.5 1.6,9.1',
    strokeWidth: 1,
    textY: 13.4,
    fontSize: 9.5,
    letterSpacing: -0.6,
  },
  20: {
    shape: 'polygon',
    points: '12,1 21.6,6.5 21.6,17.5 12,23 2.4,17.5 2.4,6.5',
    strokeWidth: 0.8,
    textY: 12.5,
    fontSize: 9.5,
    letterSpacing: -0.6,
  },
};

export const DADO_REGEX_SOURCE =
  '(?:(?<![a-zA-Z0-9_#])(\\d+)?|(?<![a-zA-Z])([+\\-\\u2212\\u2013]\\d*))[dD](20|12|10|8|6|4)(?![a-zA-Z0-9_])';

/** Gera o SVG inline da silhueta geométrica de um dado do sistema. */
export function gerarDadoSvgHtml(lados: DadoLados): string {
  const spec = DADO_SPECS[lados];
  const shapeHtml =
    spec.shape === 'rect'
      ? '<rect x="2.5" y="2.5" width="19" height="19" rx="2.4" fill="currentColor" />'
      : `<polygon points="${spec.points}" fill="currentColor" stroke="currentColor" stroke-width="${spec.strokeWidth ?? 1}" stroke-linejoin="round" />`;
  const lsAttr = spec.letterSpacing ? ` letter-spacing="${spec.letterSpacing}"` : '';

  return `<svg class="op-dado-svg" viewBox="0 0 24 24" aria-hidden="true">${shapeHtml}<text x="12" y="${spec.textY}" text-anchor="middle" dominant-baseline="central" fill="#09090b" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="900" font-size="${spec.fontSize}"${lsAttr}>${lados}</text></svg>`;
}

/** Substitui notações de dados (d4..d20) por ícones inline fora de tags HTML. */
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
        return `<span class="op-dado-inline" title="${match}">${qty}${gerarDadoSvgHtml(lados)}</span>`;
      });
    })
    .join('');
}
