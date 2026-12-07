import React from 'react';
import { DADO_SPECS, DADO_REGEX_SOURCE, type DadoLados } from '../utils/dadosIcons';

/** Ícone SVG da silhueta de um dado do sistema (d4, d6, d8, d10, d12 ou d20). */
export const DadoIcon: React.FC<{ lados: DadoLados; className?: string }> = ({ lados, className }) => {
  const spec = DADO_SPECS[lados];
  return (
    <svg
      className={className ? `op-dado-svg ${className}` : 'op-dado-svg'}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {spec.shape === 'rect' ? (
        <rect x="2.5" y="2.5" width="19" height="19" rx="2.4" fill="currentColor" />
      ) : (
        <polygon
          points={spec.points}
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={spec.strokeWidth ?? 1}
          strokeLinejoin="round"
        />
      )}
      <text
        x="12"
        y={spec.textY}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#09090b"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontWeight="900"
        fontSize={spec.fontSize}
        letterSpacing={spec.letterSpacing}
      >
        {lados}
      </text>
    </svg>
  );
};

/** Converte notações de dados (d4..d20) dentro de um texto em elementos React com o ícone correspondente. */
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
    nodes.push(
      <span key={`dado-${keyIdx++}`} className="op-dado-inline" title={match[0]}>
        {qty && <span className="tabular-nums">{qty}</span>}
        <DadoIcon lados={lados} />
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
