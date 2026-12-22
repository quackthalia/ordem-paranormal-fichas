import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { Ritual } from '../types';
import { sortPorElementoENome, isRitualExclusivoTrilha99, getElementoButtonHoverClass } from '../utils/rpgRules';
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION, TAB_INDICATOR_TRANSITION } from '../utils/modalAnimations';
import { Collapse } from './Collapse';

interface ModalRituaisProps {
  getSimboloUrl?: (codigo: number, elemento?: string) => string;
  rituais: Ritual[];
  onClose: () => void;
  onSelect: (ritual: Ritual, elemento?: string) => void;
  limiteCirculo: number;
  circuloFixo?: number;
  elementoFiltro?: string;
  rituaisAprendidosIds?: number[];
  elementosPermitidosPorRitual?: Record<number, string[]>;
  elementosJaAprendidosPorRitual?: Record<number, string[]>;
}

const ELEMENTOS = ['Sangue', 'Morte', 'Conhecimento', 'Energia', 'Medo', 'Varia'];
const BANNED_RITUAIS = [10, 17, 49, 53, 64, 116];

const CORES_INDICADOR_ELEMENTO: Record<string, string> = {
  sangue: '#dc2626',
  conhecimento: '#f59e0b',
  energia: '#a855f7',
  morte: '#e4e4e7',
  medo: '#ffffff',
  varia: '#a1a1aa',
};

function getTemaModalRitual(elemento: string) {
  const l = (elemento || '').toLowerCase();
  if (l.includes('sangue')) {
    return {
      border: 'rgba(220,38,38,0.45)',
      borderHover: 'rgba(239,68,68,0.85)',
      bg: 'linear-gradient(115deg, rgba(127,29,29,0.28) 0%, rgba(12,10,10,0.97) 58%, rgba(8,9,9,0.99) 100%)',
      tagPlate: '#dc2626',
    };
  }
  if (l.includes('morte')) {
    return {
      border: 'rgba(113,113,122,0.5)',
      borderHover: 'rgba(212,212,216,0.85)',
      bg: 'linear-gradient(115deg, rgba(39,39,42,0.45) 0%, rgba(10,10,11,0.97) 58%, rgba(7,7,8,0.99) 100%)',
      tagPlate: '#52525b',
    };
  }
  if (l.includes('conhecimento')) {
    return {
      border: 'rgba(217,119,6,0.45)',
      borderHover: 'rgba(251,191,36,0.85)',
      bg: 'linear-gradient(115deg, rgba(120,53,15,0.28) 0%, rgba(12,11,9,0.97) 58%, rgba(9,9,8,0.99) 100%)',
      tagPlate: '#d97706',
    };
  }
  if (l.includes('energia')) {
    return {
      border: 'rgba(147,51,234,0.48)',
      borderHover: 'rgba(192,132,252,0.85)',
      bg: 'linear-gradient(115deg, rgba(88,28,135,0.30) 0%, rgba(11,9,13,0.97) 58%, rgba(8,8,10,0.99) 100%)',
      tagPlate: '#9333ea',
    };
  }
  if (l.includes('medo')) {
    return {
      border: 'rgba(228,228,231,0.42)',
      borderHover: 'rgba(255,255,255,0.88)',
      bg: 'linear-gradient(115deg, rgba(228,228,231,0.16) 0%, rgba(11,11,12,0.97) 58%, rgba(8,9,9,0.99) 100%)',
      tagPlate: '#d4d4d8',
    };
  }
  return {
    border: 'rgba(21,128,61,0.55)',
    borderHover: 'rgba(34,197,94,0.85)',
    bg: 'linear-gradient(115deg, rgba(20,83,45,0.22) 0%, rgba(9,12,10,0.97) 58%, rgba(8,10,9,0.99) 100%)',
    tagPlate: '#16a34a',
  };
}

function formatarDescricao(texto: string): string {
  if (!texto) return '';
  let resultado = texto;
  if (!resultado.includes('<') && !resultado.includes('&')) {
    resultado = resultado
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    resultado = resultado.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
    resultado = resultado.replace(/_(.*?)_/g, '<em>$1</em>');
  }
  resultado = resultado.replace(/\n/g, '<br />');
  return resultado;
}

export const ModalRituais: React.FC<ModalRituaisProps> = ({
  getSimboloUrl,
  rituais,
  onClose,
  onSelect,
  limiteCirculo,
  circuloFixo,
  elementoFiltro,
  rituaisAprendidosIds = [],
  elementosPermitidosPorRitual = {},
  elementosJaAprendidosPorRitual = {},
}) => {
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    const prevHtml = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = prevHtml;
    };
  }, []);

  const [abaElemento, setAbaElemento] = useState<string | null>(elementoFiltro || null);
  const [abaCirculo, setAbaCirculo] = useState<number | null>(circuloFixo !== undefined ? circuloFixo : null);

  const [escolhendoElementoId, setEscolhendoElementoId] = useState<number | null>(null);
  const [expandidos, setExpandidos] = useState<number[]>([]);
  const [busca, setBusca] = useState('');

  // Filtragem
  const listaFiltrada = useMemo(() => {
    return rituais.filter(r => {
      if (BANNED_RITUAIS.includes(r.Codigo_Ritual) || isRitualExclusivoTrilha99(r.Codigo_Ritual) || isRitualExclusivoTrilha99(r.Nome_Ritual)) return false;
      const isRitualVaria = r.Elemento_Ritual.toLowerCase() === 'lista' || r.Elemento_Ritual.toLowerCase() === 'varia';
      if (isRitualVaria) {
        const opcoesElem = elementosPermitidosPorRitual[r.Codigo_Ritual] || ['Sangue', 'Morte', 'Conhecimento', 'Energia'];
        const jaAprendidos = (elementosJaAprendidosPorRitual[r.Codigo_Ritual] || []).map(e => e.toLowerCase());
        const temElementoDisponivel = opcoesElem.some(elem => !jaAprendidos.includes(elem.toLowerCase()));
        if (!temElementoDisponivel) return false;
      } else if (rituaisAprendidosIds.includes(r.Codigo_Ritual)) {
        return false;
      }

      if (circuloFixo !== undefined) {
        if (r.Circulo_Ritual !== circuloFixo) return false;
      } else {
        if (r.Circulo_Ritual > limiteCirculo) return false;
      }

      const filtroElementoEfetivo = abaElemento || elementoFiltro;
      if (filtroElementoEfetivo) {
        const isVaria = r.Elemento_Ritual.toLowerCase() === 'lista' || r.Elemento_Ritual.toLowerCase() === 'varia';
        if (filtroElementoEfetivo === 'Varia') {
          if (!isVaria) return false;
        } else {
          if (isVaria || !r.Elemento_Ritual.toLowerCase().includes(filtroElementoEfetivo.toLowerCase())) return false;
        }
      }

      if (circuloFixo === undefined && abaCirculo !== null) {
        if (r.Circulo_Ritual !== abaCirculo) return false;
      }

      if (busca.trim()) {
        const lower = busca.toLowerCase();
        if (!r.Nome_Ritual.toLowerCase().includes(lower)) return false;
      }

      return true;
    }).sort((a, b) => sortPorElementoENome(a, b, r => r?.Elemento_Ritual, r => r?.Nome_Ritual));
  }, [rituais, abaElemento, elementoFiltro, abaCirculo, circuloFixo, limiteCirculo, rituaisAprendidosIds, elementosPermitidosPorRitual, elementosJaAprendidosPorRitual, busca]);

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [listaFiltrada]);

  const renderRitualCard = (ritual: Ritual) => {
    const codigo = ritual.Codigo_Ritual;
    const expandido = expandidos.includes(codigo);
    const isVaria = ritual.Elemento_Ritual.toLowerCase() === 'lista' || ritual.Elemento_Ritual.toLowerCase() === 'varia';
    const isEscolhendo = escolhendoElementoId === codigo;
    const elementoSendoEscolhido = isVaria ? 'Varia' : ritual.Elemento_Ritual;
    const tema = getTemaModalRitual(elementoSendoEscolhido);
    const simboloUrl = getSimboloUrl
      ? getSimboloUrl(codigo, isVaria ? (abaElemento && abaElemento !== 'Varia' ? abaElemento : elementoFiltro) : ritual.Elemento_Ritual)
      : '';

    const execucaoCurta = ritual.Execucao_Ritual?.split('/')[0].trim();
    const alcanceCurto = ritual.Alcance_Ritual?.split('/')[0].trim();
    const metaCampos = [
      { label: 'Execução', val: execucaoCurta },
      { label: 'Alcance', val: alcanceCurto },
      { label: 'Área', val: ritual.Area_Ritual?.split('/')[0].trim() },
      { label: 'Alvo', val: ritual.Alvo_Ritual?.split('/')[0].trim() },
      { label: 'Duração', val: ritual.Duracao_Ritual?.split('/')[0].trim() },
      { label: 'Efeito', val: ritual.Efeito_Ritual?.split('/')[0].trim() },
      { label: 'Resistência', val: ritual.Resistencia_Ritual?.split('/')[0].trim() },
    ].filter(m => m.val);

    return (
      <div
        key={codigo}
        onClick={() => setExpandidos(prev => prev.includes(codigo) ? prev.filter(id => id !== codigo) : [...prev, codigo])}
        className="group relative flex flex-col cursor-pointer"
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 combat-card-outer p-[1px] transition-colors duration-200 ${
            expandido
              ? 'bg-green-500/95'
              : 'bg-green-900/80 group-hover:bg-green-500/85'
          }`}
        >
          <div
            className="h-full w-full combat-card-inner transition-all duration-200"
            style={{ background: tema.bg }}
          />
        </div>

        <div className="relative z-10 flex flex-1 flex-col overflow-hidden combat-card-inner m-[1px]">
          {/* Header do Card com barrinha diagonal verde CRT */}
          <div className="flex items-center justify-between gap-2.5 px-3.5 pt-3 pb-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                aria-hidden="true"
                className="block h-[14px] w-[7px] shrink-0 iris-retro-plate"
                style={{ clipPath: 'polygon(30% 0, 100% 0, 70% 100%, 0 100%)' }}
              />
              <span className="font-bold text-zinc-100 group-hover:text-green-300 transition text-sm select-none truncate min-w-0">
                {ritual.Nome_Ritual}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="relative inline-flex shrink-0">
                <span
                  aria-hidden="true"
                  className="status-tag-rough pointer-events-none absolute inset-0 translate-x-[2.5px] translate-y-[2.5px]"
                  style={{ backgroundColor: tema.tagPlate }}
                />
                <span className="status-tag-rough relative z-10 inline-flex items-center bg-white pl-2 pr-2.5 pt-[4px] pb-[2px] select-none">
                  <span className="block font-display text-[9px] font-bold uppercase tracking-wider text-zinc-950 leading-none">
                    {elementoSendoEscolhido} {ritual.Circulo_Ritual}º
                  </span>
                </span>
              </span>
              <span className={`w-4 text-center text-[10px] shrink-0 transition-transform duration-300 ${expandido ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover:text-green-400'}`}>
                ▼
              </span>
            </div>
          </div>

          {/* Corpo do Card */}
          <div className="px-3.5 pb-3">
            <Collapse isOpen={expandido}>
              <div className="mb-3 flex items-center justify-between gap-3 bg-black/40 px-3 py-2.5">
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 min-w-0 flex-1">
                  {metaCampos.map(m => (
                    <div key={m.label} className="text-[11px] leading-tight">
                      <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-green-400/90">{m.label}</span>
                      <span className="text-zinc-100 font-medium">{m.val}</span>
                    </div>
                  ))}
                </div>
                {simboloUrl && (
                  <img
                    src={simboloUrl}
                    alt=""
                    loading="lazy"
                    className="w-24 h-24 object-contain shrink-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]"
                  />
                )}
              </div>
            </Collapse>

            <div className="flex items-center gap-3">
              {simboloUrl && !expandido && (
                <img
                  src={simboloUrl}
                  alt=""
                  loading="lazy"
                  className="w-14 h-14 object-contain shrink-0 drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]"
                />
              )}
              <div className="min-w-0 flex-1">
                <Collapse isOpen={expandido} previewHeight="4.4em">
                  <div className="text-xs leading-relaxed text-zinc-300 select-none">
                    {ritual.Descricao_Ritual.split('\n').map((linha, idx) => (
                      <span key={idx} className="block mb-1" dangerouslySetInnerHTML={{ __html: formatarDescricao(linha) }} />
                    ))}
                  </div>
                </Collapse>
              </div>
            </div>

            <Collapse isOpen={expandido}>
              <div className="mt-2.5 text-[0.6rem] font-semibold uppercase tracking-wider text-green-400/90">
                Fonte: {ritual.Fonte || 'NÃO DEFINIDA'}
              </div>
            </Collapse>
          </div>

          {/* Rodapé do Card sem linhazinha */}
          <div className="flex flex-nowrap items-center justify-between gap-2 mt-auto text-[11px] bg-black/40 px-3.5 py-2">
            {!isEscolhendo && !expandido && (execucaoCurta || alcanceCurto) ? (
              <span className="font-mono text-[10px] text-zinc-400 truncate">
                {[execucaoCurta, alcanceCurto].filter(Boolean).join(' · ')}
              </span>
            ) : <span />}

            {isEscolhendo ? (
              <div className="flex flex-wrap gap-1 items-center bg-[#060907] p-1.5 border border-green-900/70 ml-auto" onClick={e => e.stopPropagation()}>
                <span className="text-[0.55rem] text-green-400/80 uppercase font-bold px-1">Elemento:</span>
                {(elementosPermitidosPorRitual[codigo] || ['Sangue', 'Morte', 'Conhecimento', 'Energia']).map(elem => {
                  const jaAprendido = (elementosJaAprendidosPorRitual[codigo] || []).some(
                    e => e.toLowerCase() === elem.toLowerCase()
                  );
                  return (
                    <button
                      key={elem}
                      disabled={jaAprendido}
                      title={jaAprendido ? 'Elemento já aprendido' : ''}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEscolhendoElementoId(null);
                        onSelect(ritual, elem);
                      }}
                      className={`text-[9px] font-bold px-1.5 py-0.5 border transition-colors ${
                        jaAprendido
                          ? 'border-zinc-800 bg-zinc-900 text-zinc-600 line-through opacity-50 cursor-not-allowed'
                          : `border-zinc-600 text-zinc-200 cursor-pointer ${getElementoButtonHoverClass(elem)}`
                      }`}
                    >
                      {elem}
                    </button>
                  );
                })}
                <button
                  onClick={(e) => { e.stopPropagation(); setEscolhendoElementoId(null); }}
                  className="ml-1 px-1 py-0.5 text-[0.6rem] font-bold text-zinc-500 hover:text-green-400 transition cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const permitidos = elementosPermitidosPorRitual[codigo];
                  if (isVaria && permitidos && permitidos.length === 1) {
                    onSelect(ritual, permitidos[0]);
                  } else if (isVaria) {
                    setEscolhendoElementoId(codigo);
                  } else {
                    onSelect(ritual, undefined);
                  }
                }}
                className="shrink-0 px-3.5 py-1 border border-green-400 bg-green-500 text-zinc-950 hover:bg-green-400 font-mono font-black text-[10px] uppercase tracking-wider transition-colors active:scale-95 cursor-pointer"
              >
                Adicionar
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      {...MODAL_BACKDROP_MOTION}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-sans overscroll-contain"
      onClick={onClose}
    >
      <motion.div
        {...MODAL_PANEL_MOTION}
        className="iris-frame w-full max-w-4xl bg-[#080b09] shadow-2xl overflow-hidden flex flex-col h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CABEÇALHO */}
        <div className="flex flex-col border-b border-green-900/70 p-5 pb-4 bg-[#0a0f0c]">
          <div className="flex items-start justify-between mb-4 gap-3">
            <div>
              <div className="flex items-end min-w-0">
                <div className="relative shrink-0 max-w-full">
                  <div
                    aria-hidden="true"
                    className="status-tab-rough-1 iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                  />
                  <div className="status-tab-rough-1 relative z-10 bg-white pl-3.5 pr-6 py-1.5 select-none inline-flex items-center">
                    <h3 className="block translate-y-[2px] font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-none m-0">
                      Aprender Ritual
                    </h3>
                  </div>
                </div>
                <div className="ml-1 flex items-end gap-1 pb-[1px] select-none pointer-events-none shrink-0" aria-hidden="true">
                  <span
                    className="block h-[18px] w-[13px] iris-retro-plate"
                    style={{ clipPath: 'polygon(0 0, 58% 0, 100% 100%, 42% 100%)' }}
                  />
                  <span
                    className="block h-[13px] w-[9px] iris-retro-plate-soft"
                    style={{ clipPath: 'polygon(0 0, 58% 0, 100% 100%, 42% 100%)' }}
                  />
                </div>
              </div>
              <span className="block text-xs text-zinc-400 mt-2">
                {circuloFixo !== undefined
                  ? `Selecione um ritual de ${circuloFixo}º Círculo${elementoFiltro ? ` (${elementoFiltro})` : ''}`
                  : `Selecione um ritual de até ${limiteCirculo}º Círculo`}
              </span>
            </div>
            <button
              onClick={onClose}
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/60 bg-[#060b07] text-zinc-200 hover:border-green-400 hover:bg-green-500 hover:text-zinc-950 transition-colors cursor-pointer"
              title="Fechar"
            >
              ✕
            </button>
          </div>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar ritual..."
            className="w-full rounded-none border border-green-900/80 bg-[#090a0b] px-3 py-1.5 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-green-500 transition-colors"
          />
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-green-400/90 mr-0.5">Círculo:</span>
            {circuloFixo !== undefined ? (
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider border border-green-400 bg-green-500 text-zinc-950">
                {circuloFixo}º Círculo
              </span>
            ) : (
              <>
                <button
                  onClick={() => setAbaCirculo(null)}
                  className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                    abaCirculo === null
                      ? 'border-green-400 bg-green-500 text-zinc-950 font-black'
                      : 'border-green-900/60 bg-[#090a0b] text-zinc-400 font-bold hover:border-green-700 hover:text-zinc-200'
                  }`}
                >
                  Todos
                </button>
                {[1, 2, 3, 4].map(c => {
                  if (c > limiteCirculo) return null;
                  const ativo = abaCirculo === c;
                  return (
                    <button
                      key={c}
                      onClick={() => setAbaCirculo(c)}
                      className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                        ativo
                          ? 'border-green-400 bg-green-500 text-zinc-950 font-black'
                          : 'border-green-900/60 bg-[#090a0b] text-zinc-400 font-bold hover:border-green-700 hover:text-zinc-200'
                      }`}
                    >
                      {c}º
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* ABAS DE ELEMENTOS */}
        <div className="flex flex-wrap border-b border-green-900/70 bg-[#070a08]">
          {elementoFiltro ? (
            <button className="relative min-w-[70px] flex-1 px-1 py-2.5 text-xs font-bold uppercase tracking-wider bg-green-950/25 text-white">
              {elementoFiltro}
              <span
                className="absolute inset-x-0 bottom-0 h-[2px]"
                style={{ backgroundColor: CORES_INDICADOR_ELEMENTO[elementoFiltro.toLowerCase()] || '#11d458' }}
              />
            </button>
          ) : (
            <>
              <button
                onClick={() => setAbaElemento(null)}
                className={`relative min-w-[64px] flex-1 px-1 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  abaElemento === null
                    ? 'bg-green-950/25 text-white'
                    : 'text-zinc-500 hover:bg-[#0c120e] hover:text-zinc-300'
                }`}
              >
                Todos
                {abaElemento === null && (
                  <motion.span
                    layoutId="modal-rituais-tab-indicator"
                    transition={TAB_INDICATOR_TRANSITION}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-green-500"
                  />
                )}
              </button>
              {ELEMENTOS.map(elem => {
                const ativo = abaElemento === elem;
                return (
                  <button
                    key={elem}
                    onClick={() => setAbaElemento(elem)}
                    className={`relative min-w-[64px] flex-1 px-1 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      ativo
                        ? 'bg-green-950/25 text-white'
                        : 'text-zinc-500 hover:bg-[#0c120e] hover:text-zinc-300'
                    }`}
                  >
                    {elem}
                    {ativo && (
                      <motion.span
                        layoutId="modal-rituais-tab-indicator"
                        transition={TAB_INDICATOR_TRANSITION}
                        className="absolute inset-x-0 bottom-0 h-[2px]"
                        style={{ backgroundColor: CORES_INDICADOR_ELEMENTO[elem.toLowerCase()] || '#11d458' }}
                      />
                    )}
                  </button>
                );
              })}
            </>
          )}
        </div>

        {/* LISTA DE RITUAIS */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <div className="flex flex-col md:flex-row gap-3 items-start">
            <div className="flex flex-col gap-3 w-full flex-1 min-w-[200px]">
              {listaFiltrada.filter((_, i) => i % 2 === 0).map(renderRitualCard)}
            </div>
            <div className="flex flex-col gap-3 w-full flex-1 min-w-[200px]">
              {listaFiltrada.filter((_, i) => i % 2 !== 0).map(renderRitualCard)}
            </div>
          </div>

          {listaFiltrada.length === 0 && (
            <div className="mt-10 text-center italic text-zinc-600">Nenhum ritual atende aos filtros.</div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
