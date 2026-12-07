import React from 'react';
import { DADO_SPECS, DADO_REGEX_SOURCE, type DadoLados } from '../utils/dadosIcons';

/** Ícone da silhueta de um dado do sistema (d4, d6, d8, d10, d12 ou d20) com número HTML nítido sobreposto. */
export const DadoIcon: React.FC<{ lados: DadoLados; className?: string }> = ({ lados, className }) => {
  const spec = DADO_SPECS[lados];
  return (
    <span className={className ? `op-dado-badge ${className}` : 'op-dado-badge'} aria-hidden="true">
      <svg className="op-dado-svg" viewBox="0 0 24 24">
        {spec.shape === 'rect' ? (
          <rect x="2" y="2" width="20" height="20" rx="2.5" fill="currentColor" />
        ) : (
          <polygon
            points={spec.points}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={spec.strokeWidth ?? 1}
            strokeLinejoin="round"
          />
        )}
      </svg>
      <span
        className={`op-dado-num ${spec.numClass}`}
        style={{
          paddingTop: spec.paddingTop,
          paddingBottom: spec.paddingBottom,
          paddingRight: spec.paddingRight,
        }}
      >
        {lados}
      </span>
    </span>
  );
};

/** Mantém a quantidade como texto normal do parágrafo e converte apenas o dado (d4..d20) em ícone. */
export function renderizarTextoComDados(texto: string | null | undefined): React.ReactNode {
  if (!texto || typeof texto !== 'string') return texto;

  const regex = new RegExp(DADO_REGEX_SOURCE, 'g');
  let match: RegExpExecArray | null = regex.exec(texto);
  if (!match) return texto;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let keyIdx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(texto.slice(lastIndex, match.index));
    }
    const qty = match[1] ?? match[2] ?? '';
    const lados = Number(match[3]) as DadoLados;
    const spaced = Boolean(qty) && !qty.endsWith('1');
    nodes.push(
      <span key={`dado-${keyIdx++}`} className="op-dado-wrap" title={match[0]}>
        {qty}
        <DadoIcon lados={lados} className={spaced ? 'op-dado-badge-spaced' : undefined} />
      </span>
    );
    lastIndex = match.index + match[0].length;
    match = regex.exec(texto);
  }

  if (lastIndex < texto.length) {
    nodes.push(texto.slice(lastIndex));
  }

  return nodes;
}

/** Componente auxiliar para exibir qualquer string substituindo dados pelos respectivos ícones. */
export const TextoComDados: React.FC<{ texto?: string | null }> = ({ texto }) => (
  <>{renderizarTextoComDados(texto)}</>
);
