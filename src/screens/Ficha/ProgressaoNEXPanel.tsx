import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRPG } from '../../context/RPGContext';
import { ToolbarFormato } from '../../components/ToolbarFormato';
import { useProgressaoNex, type ProgressaoNexItem } from '../../hooks/useProgressaoNex';
import { Collapse } from '../../components/Collapse';
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from '../../utils/modalAnimations';

function getBordaEsquerdaElemento(elemento?: string | null): string {
  if (!elemento) return 'border-l-green-500/85';
  const elStr = elemento.toLowerCase();
  if (elStr.includes('medo')) return 'border-l-zinc-200';
  if (elStr.includes('sangue')) return 'border-l-red-600';
  if (elStr.includes('morte')) return 'border-l-zinc-700';
  if (elStr.includes('conhecimento')) return 'border-l-yellow-500';
  if (elStr.includes('energia')) return 'border-l-purple-500';
  return 'border-l-green-500/85';
}

function getPlacaElemento(elemento?: string | null): string {
  if (!elemento) return 'bg-green-600';
  const elStr = elemento.toLowerCase();
  if (elStr.includes('medo')) return 'bg-zinc-200';
  if (elStr.includes('sangue')) return 'bg-red-600';
  if (elStr.includes('morte')) return 'bg-zinc-900 ring-1 ring-zinc-600/80';
  if (elStr.includes('conhecimento')) return 'bg-amber-400';
  if (elStr.includes('energia')) return 'bg-purple-500';
  return 'bg-green-600';
}

function getBadgeElementoProg(elemento: string): string {
  const el = elemento.toLowerCase();
  if (el.includes('medo')) return 'bg-zinc-200/80 text-zinc-950';
  if (el.includes('sangue')) return 'bg-red-950/30 text-red-500';
  if (el.includes('morte')) return 'bg-black/60 text-white border border-zinc-700/60';
  if (el.includes('conhecimento')) return 'bg-yellow-950/30 text-yellow-400';
  if (el.includes('energia')) return 'bg-purple-950/30 text-purple-400';
  return 'bg-zinc-900 text-zinc-400';
}

export const ProgressaoNEXPanel: React.FC = () => {
  const { nex, regras, afinidadeEscolhida } = useRPG();
  const { itensProgressao, loading } = useProgressaoNex();

  if (!regras['nex_experiencia'] || loading) {
    return null;
  }

  const itensVisiveis = itensProgressao
    .map(item => ({
      item,
      nexPatamar: parseInt(item.Nex_Progrecao.replace('%', ''), 10),
    }))
    .filter(({ item, nexPatamar }) => {
      if (Number.isNaN(nexPatamar) || nex < nexPatamar) return false;
      const elementoDaLinha = item.Elemento_Progrecao?.trim();
      if (elementoDaLinha && afinidadeEscolhida && elementoDaLinha.toLowerCase() !== afinidadeEscolhida.toLowerCase()) {
        return false;
      }
      return true;
    });

  if (itensVisiveis.length === 0) {
    return null;
  }

  return (
    <div className="mb-5">
      <div className="mb-2.5 flex items-center gap-2">
        <div className="flex items-end gap-[3px] shrink-0 select-none pointer-events-none" aria-hidden="true">
          <span
            className="block h-[14px] w-[8px] iris-retro-plate"
            style={{ clipPath: 'polygon(30% 0, 100% 0, 70% 100%, 0 100%)' }}
          />
          <span
            className="block h-[10px] w-[5px] iris-retro-plate-soft"
            style={{ clipPath: 'polygon(30% 0, 100% 0, 70% 100%, 0 100%)' }}
          />
        </div>
        <span className="font-display text-[12px] uppercase tracking-[0.18em] text-white translate-y-[1px] shrink-0">
          Progressão de NEX
        </span>
        <span className="font-mono text-[10px] font-bold text-green-400/80 tabular-nums shrink-0">
          [{itensVisiveis.length}]
        </span>
        <div className="h-[2px] flex-1 bg-gradient-to-r from-green-500/75 via-green-800/35 to-transparent" />
      </div>

      <div className="flex flex-col gap-2.5">
        {itensVisiveis.map(({ item, nexPatamar }) => (
          <ProgressaoBlock key={item.Codigo_Progrecao} item={item} nexPatamar={nexPatamar} />
        ))}
      </div>
    </div>
  );
};

const ProgressaoBlock = ({ item, nexPatamar }: { item: ProgressaoNexItem; nexPatamar: number }) => {
  const {
    progressaoNexRecusados,
    setProgressaoNexRecusados,
    setNexModalAberto,
    poderesHook,
    progressaoNexEditados,
    setProgressaoNexEditados,
  } = useRPG();

  const [expandido, setExpandido] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isEditing]);

  const elementoDaLinha = item.Elemento_Progrecao?.trim();
  const chaveTranscender = nexPatamar + 1000;
  const recusou = progressaoNexRecusados.includes(nexPatamar);
  const podeTranscender = [25, 35, 50, 60, 75, 90].includes(nexPatamar);
  const temPoderEscolhido = !!poderesHook.poderesEscolhidos[chaveTranscender];

  const handleEditClick = () => {
    setEditText(progressaoNexEditados[item.Codigo_Progrecao] || item.Desc_Progrecao);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    const finalHtml = editorRef.current?.innerHTML || editText;
    setProgressaoNexEditados(prev => ({ ...prev, [item.Codigo_Progrecao]: finalHtml }));
    setIsEditing(false);
  };

  const handleResetEdit = () => {
    setProgressaoNexEditados(prev => {
      const { [item.Codigo_Progrecao]: _, ...rest } = prev;
      return rest;
    });
    setIsEditing(false);
  };

  const textoParaExibir = progressaoNexEditados[item.Codigo_Progrecao] || item.Desc_Progrecao;
  const corBordaLeft = getBordaEsquerdaElemento(elementoDaLinha);

  return (
    <div
      className={`semi-card overflow-hidden border border-l-[3px] bg-[#090a0b]/90 transition-colors ${
        expandido ? 'border-green-600/75' : 'border-green-900/60 hover:border-green-700/70'
      } ${corBordaLeft}`}
    >
      <div
        className="flex cursor-pointer items-center justify-between gap-3 relative bg-zinc-900/65 px-4 py-3 transition hover:bg-zinc-800/65"
        onClick={() => setExpandido(!expandido)}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="text-sm font-bold truncate text-zinc-100">
            Alteração de NEX
          </span>
          {podeTranscender && !temPoderEscolhido && !recusou && (
            <span className="shrink-0 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wide text-amber-200">
              <span className="text-zinc-600">·</span>
              Transcender
            </span>
          )}
          {temPoderEscolhido && (
            <span className="shrink-0 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wide text-green-400">
              <span className="text-zinc-600">·</span>
              Transcendido
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {elementoDaLinha && (
            <span
              className={`px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider ${getBadgeElementoProg(
                elementoDaLinha
              )}`}
            >
              {elementoDaLinha}
            </span>
          )}
          <span className="relative inline-flex shrink-0">
            <span
              aria-hidden="true"
              className={`status-tag-rough ${getPlacaElemento(elementoDaLinha)} pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]`}
            />
            <span className="status-tag-rough relative z-10 inline-flex items-center bg-white pl-2 pr-3 pt-[5px] pb-[2px] select-none">
              <span className="block font-display text-[9.5px] font-bold uppercase tracking-wider text-zinc-950 leading-none">
                NEX {item.Nex_Progrecao}
              </span>
            </span>
          </span>
          <span
            className={`text-[10px] transition-transform ${
              expandido ? 'rotate-180 text-green-400' : 'text-zinc-500'
            }`}
          >
            ▼
          </span>
        </div>
      </div>

      <Collapse isOpen={expandido}>
        <div className="px-4 py-4 text-left text-sm leading-relaxed text-zinc-400">
          {/* MODAL DE EDIÇÃO DE TEXTO */}
          <AnimatePresence>
            {isEditing && (
              <motion.div
                {...MODAL_BACKDROP_MOTION}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-5"
                onClick={(e) => e.stopPropagation()}
              >
                <motion.div
                  {...MODAL_PANEL_MOTION}
                  className="iris-frame flex w-full max-w-2xl flex-col gap-4 bg-[#080b09] p-6 shadow-2xl"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between gap-3 border-b border-green-900/70 pb-3">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <div className="relative inline-flex shrink-0">
                        <span
                          aria-hidden="true"
                          className="status-tag-rough iris-retro-plate pointer-events-none absolute inset-0 translate-x-[4px] translate-y-[4px]"
                        />
                        <div className="status-tag-rough relative z-10 bg-white pl-3 pr-5 pt-[6px] pb-[3px] select-none inline-flex items-center">
                          <h3 className="block font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-none m-0">
                            Editar Texto — NEX {item.Nex_Progrecao}
                          </h3>
                        </div>
                      </div>
                      <div className="flex items-end gap-[3px] shrink-0 select-none pointer-events-none" aria-hidden="true">
                        <span
                          className="block h-[16px] w-[7px] iris-retro-plate"
                          style={{ clipPath: 'polygon(30% 0, 100% 0, 70% 100%, 0 100%)' }}
                        />
                        <span
                          className="block h-[11px] w-[5px] iris-retro-plate-soft"
                          style={{ clipPath: 'polygon(30% 0, 100% 0, 70% 100%, 0 100%)' }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center border border-zinc-700 bg-zinc-900/80 text-zinc-400 transition hover:border-green-500 hover:bg-green-950/50 hover:text-green-300 cursor-pointer"
                      title="Fechar"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex flex-col gap-1.5 text-left">
                    <div>
                      <ToolbarFormato editorRef={editorRef as any} />
                      <div
                        ref={(el) => {
                          editorRef.current = el;
                          if (el && !el.dataset.initialized) {
                            el.innerHTML = editText;
                            el.dataset.initialized = 'true';
                          }
                        }}
                        contentEditable
                        onBlur={(e) => setEditText(e.currentTarget.innerHTML)}
                        className="min-h-48 overflow-y-auto custom-scrollbar border border-green-900/80 bg-[#090a0b] p-3 text-left text-sm leading-relaxed text-zinc-100 outline-none focus:border-green-500"
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex justify-end gap-2.5">
                    {progressaoNexEditados[item.Codigo_Progrecao] && (
                      <button
                        onClick={handleResetEdit}
                        className="border border-green-800/80 bg-green-950/30 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-400 transition hover:border-green-500 hover:text-green-300 mr-auto cursor-pointer"
                      >
                        Restaurar Original
                      </button>
                    )}
                    <button
                      onClick={() => setIsEditing(false)}
                      className="border border-zinc-700 bg-[#090a0b] px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-300 transition hover:border-zinc-500 hover:text-white cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      className="border border-green-500 bg-green-950/60 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-300 transition hover:bg-green-500 hover:text-zinc-950 cursor-pointer"
                    >
                      Aplicar
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="text-zinc-300 leading-relaxed space-y-2">
            {textoParaExibir.split('\n').map((linha: string, idx: number) => (
              <p key={idx} dangerouslySetInnerHTML={{ __html: formatarDescricaoProg(linha) }} />
            ))}
          </div>

          {temPoderEscolhido && (
            <div className="mt-4 border border-green-900/50 bg-green-950/20 px-3 py-2 flex items-center justify-between">
              <span className="text-xs text-zinc-300 italic">
                Você transcendeu. O poder escolhido está listado em <strong className="text-green-400 not-italic">Poderes Paranormais</strong>.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/70 pt-3 mt-4">
            <div className="flex flex-wrap items-center gap-2">
              {podeTranscender && !temPoderEscolhido && (
                !recusou ? (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setNexModalAberto(chaveTranscender);
                      }}
                      className="text-xs text-green-500 hover:text-green-400 bg-green-950/30 hover:bg-green-900/50 px-3 py-1.5 border border-green-900/50 transition-colors cursor-pointer"
                    >
                      Transcender
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setProgressaoNexRecusados(prev => [...prev, nexPatamar]);
                      }}
                      className="text-xs px-3 py-1.5 bg-[#090a0b] border border-zinc-700 hover:border-green-600 hover:bg-green-950/40 text-zinc-300 hover:text-green-300 transition-colors cursor-pointer"
                    >
                      Recusar
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs italic text-zinc-500">Você recusou transcender neste nível.</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setProgressaoNexRecusados(prev => prev.filter(n => n !== nexPatamar));
                      }}
                      className="text-xs px-3 py-1.5 bg-[#090a0b] border border-zinc-700 hover:border-green-600 hover:bg-green-950/40 text-zinc-300 hover:text-green-300 transition-colors cursor-pointer"
                    >
                      Desfazer
                    </button>
                  </div>
                )
              )}
            </div>

            {!isEditing && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditClick();
                }}
                className="text-xs px-3 py-1.5 bg-[#090a0b] border border-zinc-700 hover:border-green-600 hover:bg-green-950/40 text-zinc-300 hover:text-green-300 transition-colors cursor-pointer ml-auto"
              >
                Editar
              </button>
            )}
          </div>
        </div>
      </Collapse>
    </div>
  );
};

function formatarDescricaoProg(texto: string) {
  let t = texto.replace(/_(.*?)_/g, '<em class="text-zinc-500 italic">$1</em>');
  t = t.replace(/\*(.*?)\*/g, '<strong class="text-zinc-100">$1</strong>');
  return t;
}
