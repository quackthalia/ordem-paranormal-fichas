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

function getElementoLabelClass(el: string): string {
  const l = el.toLowerCase();
  if (l.includes('sangue')) return 'text-red-500';
  if (l.includes('conhecimento')) return 'text-yellow-500';
  if (l.includes('energia')) return 'text-purple-500';
  if (l.includes('morte')) return 'text-white bg-black/50 px-1';
  if (l.includes('medo')) return 'text-zinc-950 bg-zinc-200/80 px-1';
  return 'text-zinc-400';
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
    const simboloUrl = getSimboloUrl
      ? getSimboloUrl(codigo, isVaria ? (abaElemento && abaElemento !== 'Varia' ? abaElemento : elementoFiltro) : ritual.Elemento_Ritual)
      : '';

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
              ? 'bg-green-500/90'
              : 'bg-green-900/75 group-hover:bg-green-500/75'
          }`}
        >
          <div
            className={`h-full w-full combat-card-inner transition-colors duration-200 ${
              expandido
                ? 'bg-[#0c120e]'
                : 'bg-[#090c0a] group-hover:bg-[#0c120e]'
            }`}
          />
        </div>

        <div className="relative z-10 flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 p-3.5 pb-2">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {simboloUrl && !expandido && (
                <img
                  src={simboloUrl}
                  alt=""
                  loading="lazy"
                  className="w-11 h-11 object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
                />
              )}
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 uppercase tracking-wider leading-tight shrink-0">
                    {(() => {
                      const elStr = elementoSendoEscolhido;
                      if (elStr.includes(' e ')) {
                        const [p1, p2] = elStr.split(' e ').map(p => p.trim());
                        const c1 = getElementoLabelClass(p1);
                        const c2 = getElementoLabelClass(p2);
                        return (
                          <>
                            <span className={`text-[9px] font-bold ${c1}`}>{p1} <span className="text-zinc-400 font-normal lowercase">e</span></span>
                            <span className={`text-[9px] font-bold ${c2}`}>{p2}</span>
                            <span className={`text-[11px] font-black ${c2}`}>{ritual.Circulo_Ritual}</span>
                          </>
                        );
                      }
                      const c1 = getElementoLabelClass(elStr);
                      return (
                        <>
                          <span className={`text-[9px] font-bold ${c1}`}>{elStr}</span>
                          <span className={`text-[11px] font-black ${c1}`}>{ritual.Circulo_Ritual}</span>
                        </>
                      );
                    })()}
                  </span>
                  <span className="font-bold text-zinc-100 group-hover:text-green-400 transition text-sm select-none truncate">
                    {ritual.Nome_Ritual}
                  </span>
                </div>
              </div>
            </div>
            <span className={`w-5 text-center text-[10px] flex-shrink-0 transition-transform duration-300 ${expandido ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover:text-green-400'}`}>
              ▼
            </span>
          </div>

          <div className="px-3.5 pb-3">
            <Collapse isOpen={expandido}>
              <div className="mb-3 flex items-center justify-between gap-3 border-b border-green-900/40 pb-3">
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  {ritual.Execucao_Ritual && <div className="text-xs"><span className="font-bold text-zinc-400">Execução: </span><span className="text-zinc-200">{ritual.Execucao_Ritual?.split('/')[0].trim()}</span></div>}
                  {ritual.Alcance_Ritual && <div className="text-xs"><span className="font-bold text-zinc-400">Alcance: </span><span className="text-zinc-200">{ritual.Alcance_Ritual?.split('/')[0].trim()}</span></div>}
                  {ritual.Area_Ritual && <div className="text-xs"><span className="font-bold text-zinc-400">Área: </span><span className="text-zinc-200">{ritual.Area_Ritual?.split('/')[0].trim()}</span></div>}
                  {ritual.Alvo_Ritual && <div className="text-xs"><span className="font-bold text-zinc-400">Alvo: </span><span className="text-zinc-200">{ritual.Alvo_Ritual?.split('/')[0].trim()}</span></div>}
                  {ritual.Duracao_Ritual && <div className="text-xs"><span className="font-bold text-zinc-400">Duração: </span><span className="text-zinc-200">{ritual.Duracao_Ritual?.split('/')[0].trim()}</span></div>}
                  {ritual.Efeito_Ritual && <div className="text-xs"><span className="font-bold text-zinc-400">Efeito: </span><span className="text-zinc-200">{ritual.Efeito_Ritual.split('/')[0].trim()}</span></div>}
                  {ritual.Resistencia_Ritual && <div className="text-xs"><span className="font-bold text-zinc-400">Resistência: </span><span className="text-zinc-200">{ritual.Resistencia_Ritual?.split('/')[0].trim()}</span></div>}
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
            <Collapse isOpen={expandido} previewHeight="4.5em">
              <div className="text-xs leading-relaxed text-zinc-200 select-none">
                {ritual.Descricao_Ritual.split('\n').map((linha, idx) => (
                  <span key={idx} className="block mb-1" dangerouslySetInnerHTML={{ __html: formatarDescricao(linha) }} />
                ))}
              </div>
            </Collapse>
            <Collapse isOpen={expandido}>
              <div className="mt-2 pt-2 border-t border-green-900/40 text-[0.6rem] font-semibold uppercase tracking-wider text-green-400/90">
                Fonte: {ritual.Fonte || 'NÃO DEFINIDA'}
              </div>
            </Collapse>
          </div>

          <div className="flex flex-nowrap items-center justify-end gap-2 mt-auto text-[11px] border-t border-green-900/40 px-3.5 py-2.5">
            {isEscolhendo ? (
              <div className="flex flex-wrap gap-1 items-center bg-[#060907] p-1.5 border border-green-900/70" onClick={e => e.stopPropagation()}>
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
                className="ml-auto px-3 py-1 border border-green-500 bg-green-950/60 text-green-300 hover:bg-green-500 hover:text-zinc-950 font-bold text-[10px] uppercase tracking-wider transition-colors active:scale-95 cursor-pointer"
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
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mr-0.5">Círculo:</span>
            {circuloFixo !== undefined ? (
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border border-green-500 bg-green-950/60 text-green-300">
                {circuloFixo}º Círculo
              </span>
            ) : (
              <>
                <button
                  onClick={() => setAbaCirculo(null)}
                  className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                    abaCirculo === null
                      ? 'border-green-500 bg-green-950/60 text-green-300'
                      : 'border-zinc-800 bg-[#090a0b] text-zinc-400 hover:border-green-800 hover:text-zinc-200'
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
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                        ativo
                          ? 'border-green-500 bg-green-950/60 text-green-300'
                          : 'border-zinc-800 bg-[#090a0b] text-zinc-400 hover:border-green-800 hover:text-zinc-200'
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
