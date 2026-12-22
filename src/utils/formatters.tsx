import React from 'react';

function limparHtmlParaTextoFormatado(texto: string): string {
  if (!/<[a-z][\s\S]*>/i.test(texto)) return texto;

  return texto
    .replace(/<(strong|b)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<(em|i)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi, '_$2_')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(div|p|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function formatarTexto(texto: string) {
  if (!texto) return texto;
  if (typeof texto !== 'string') return String(texto);

  const textoLimpo = limparHtmlParaTextoFormatado(texto);

  // Divide o texto onde encontrar *texto* ou _texto_
  const parts = textoLimpo.split(/(\*[^*]+\*|_[^_]+_)/g);

  return parts.map((part, index) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <strong key={index} className="font-bold text-zinc-200">{part.slice(1, -1)}</strong>;
    }
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return <em key={index} className="italic">{part.slice(1, -1)}</em>;
    }
    return part;
  });
}
