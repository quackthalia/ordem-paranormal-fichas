import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRPG } from '../../context/RPGContext';
import { ToolbarFormato } from '../../components/ToolbarFormato';
import { obterCorBadge } from '../../utils/rpgRules';
import { useProgressaoNex, type ProgressaoNexItem } from '../../hooks/useProgressaoNex';
import { Collapse } from '../../components/Collapse';
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from '../../utils/modalAnimations';

function obterCorTexto(elemento: string): string {
  if (!elemento) return '#ffffff';
  const e = elemento.toLowerCase();
  if (e === 'medo') return '#000000';
  if (e === 'conhecimento') return '#000000';
  return '#ffffff';
}

export const ProgressaoNEXPanel: React.FC = () => {
  const { nex, regras } = useRPG();
  const { itensProgressao, loading } = useProgressaoNex();

  if (!regras['nex_experiencia']) {
    return <div className="text-zinc-500 italic p-4">A regra de Progressão de NEX não está ativa.</div>;
  }

  if (loading) {
    return <div className="text-zinc-500 p-4">Carregando progressão...</div>;
  }

  return (
    <div className="flex h-full flex-col gap-2.5 overflow-y-auto pr-2 custom-scrollbar">
      <h2 className="text-xl font-display uppercase text-green-500 mb-2 border-b border-green-900 pb-2">
        Progressão de NEX
      </h2>
      
      {itensProgressao.map(item => {
        const nexPatamar = parseInt(item.Nex_Progrecao.replace('%', ''), 10);
        if (nex < nexPatamar) return null;
        return <ProgressaoBlock key={item.Codigo_Progrecao} item={item} nexPatamar={nexPatamar} />;
      })}
    </div>
  );
};

const ProgressaoBlock = ({ item, nexPatamar }: { item: ProgressaoNexItem, nexPatamar: number }) => {
  const { 
    progressaoNexRecusados, 
    setProgressaoNexRecusados, 
    afinidadeEscolhida, 
    setAfinidadeEscolhida, 
    setNexModalAberto,
    poderesHook,
    progressaoNexEditados,
    setProgressaoNexEditados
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
    return () => { document.body.style.overflow = 'unset'; };
  }, [isEditing]);

  const elementoDaLinha = item.Elemento_Progrecao?.trim();

  // Ocultar se for progressão de elemento diferente do escolhido (60, 75, 90)
  if (elementoDaLinha && afinidadeEscolhida && elementoDaLinha.toLowerCase() !== afinidadeEscolhida.toLowerCase()) {
    return null; 
  }

  const chaveTranscender = nexPatamar + 1000;
  const is50 = nexPatamar === 50;
  const recusou = progressaoNexRecusados.includes(nexPatamar);
  const podeTranscender = [25, 35, 50, 60, 75, 90].includes(nexPatamar);
  const temPoderEscolhido = !!poderesHook.poderesEscolhidos[chaveTranscender];
  const poder = poderesHook.poderesEscolhidos[chaveTranscender];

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

  // Texto que será exibido (editado ou original)
  const textoParaExibir = progressaoNexEditados[item.Codigo_Progrecao] || item.Desc_Progrecao;

  return (
    <div className="overflow-hidden rounded-r border-l-4 border-green-800 bg-zinc-900/50">
      <div 
        className="flex cursor-pointer items-center justify-between gap-3 bg-zinc-800/40 px-4 py-3 transition hover:bg-zinc-700/50"
        onClick={() => setExpandido(!expandido)}
      >
        <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          NEX {item.Nex_Progrecao}
          {elementoDaLinha && (
            <span 
              className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${
                (() => {
                  const elStr = elementoDaLinha.toLowerCase();
                  if (elStr.includes('medo')) return 'bg-zinc-200/80 text-zinc-950 px-1';
                  if (elStr.includes('sangue')) return 'text-red-500';
                  if (elStr.includes('morte')) return 'bg-black/50 text-white px-1';
                  if (elStr.includes('conhecimento')) return 'text-yellow-500';
                  if (elStr.includes('energia')) return 'text-purple-500';
                  return 'text-zinc-400';
                })()
              }`}
            >
              {elementoDaLinha}
            </span>
          )}
        </h3>
        <span className="text-xs text-zinc-600">{expandido ? '▲' : '▼'}</span>
      </div>
      
      <Collapse isOpen={expandido}>
        <div className="p-4 text-sm text-zinc-400">
          <div className="flex justify-end items-center mb-3">
            {!isEditing && (
              <button 
                onClick={(e) => { e.stopPropagation(); handleEditClick(); }}
                className="rounded bg-zinc-800 border border-zinc-700 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-zinc-300 transition hover:bg-zinc-700 hover:text-zinc-100"
              >
                Editar
              </button>
            )}
          </div>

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
                  <div className="flex items-center gap-2.5 flex-wrap border-b border-green-900/70 pb-3">
                    <div className="status-tab-rough-1 relative z-10 bg-white pl-3 pr-6 pt-1 pb-[3px] select-none inline-flex items-center shrink-0">
                      <h3 className="block translate-y-[1.5px] font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-tight m-0">
                        Editar Texto (NEX {item.Nex_Progrecao})
                      </h3>
                    </div>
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
                        className="border border-green-800/80 bg-green-950/30 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-400 transition hover:border-green-500 hover:text-green-300 mr-auto"
                      >
                        Restaurar Original
                      </button>
                    )}
                    <button
                      onClick={() => setIsEditing(false)}
                      className="border border-zinc-700 bg-[#090a0b] px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      className="border border-green-500 bg-green-950/60 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-300 transition hover:bg-green-500 hover:text-zinc-950"
                    >
                      Aplicar
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="text-zinc-300 leading-relaxed space-y-2 mb-4">
            {textoParaExibir.split('\n').map((linha: string, idx: number) => (
              <p key={idx} dangerouslySetInnerHTML={{ __html: formatarDescricaoProg(linha) }} />
            ))}
          </div>

          {/* ESCOLHIDO / EDITAR PODER */}
          {temPoderEscolhido && (
            <div className="mb-4 bg-zinc-900 p-3 rounded border border-zinc-800 flex items-center justify-between">
              <span className="text-xs text-zinc-400 italic">Você transcendeu. O poder escolhido está listado na aba <strong>Habilidades</strong>.</span>
            </div>
          )}

          {/* BOTÕES DE TRANSCENDER / RECUSAR */}
          {podeTranscender && !temPoderEscolhido && (
            <div className="flex gap-3 border-t border-zinc-800 pt-3 mt-2">
              {!recusou ? (
                <>
                  <button 
                    onClick={() => setNexModalAberto(chaveTranscender)}
                    className="bg-green-700 hover:bg-green-600 text-white text-xs font-bold uppercase px-4 py-2 rounded transition"
                  >
                    Transcender
                  </button>
                  <button 
                    onClick={() => setProgressaoNexRecusados(prev => [...prev, nexPatamar])}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-xs font-bold uppercase px-4 py-2 rounded transition"
                  >
                    Recusar
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-3 w-full">
                  <span className="text-xs italic text-zinc-500 flex-1">Você recusou transcender neste nível.</span>
                  <button 
                    onClick={() => setProgressaoNexRecusados(prev => prev.filter(n => n !== nexPatamar))}
                    className="text-xs text-zinc-400 hover:text-zinc-100 transition border border-zinc-700 px-3 py-1 rounded"
                  >
                    Desfazer
                  </button>
                </div>
              )}
            </div>
          )}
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
