import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRPG } from '../context/RPGContext';
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from '../utils/modalAnimations';
import { InputOtimizado } from './InputOtimizado';
import { ToolbarFormato } from './ToolbarFormato';
import type { TrilhaSelecionada } from '../types';
import { calcularNivel } from '../utils/rpgRules';

export function ModalEditarTrilha({
  onClose,
  isVersatilidade,
}: {
  onClose: () => void;
  isVersatilidade?: boolean;
}) {
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const { trilhasHook, nex, regras } = useRPG();
  const trilhaOriginal = isVersatilidade ? trilhasHook.versatilidadeSelecionada : trilhasHook.trilhaSelecionada;

  const [nomeTrilha, setNomeTrilha] = useState(trilhaOriginal?.Nome_Trilha || '');
  const [descTrilha, setDescTrilha] = useState(trilhaOriginal?.Descricao_Trilha || '');
  
  const [nome10, setNome10] = useState(trilhaOriginal?.Nome_Habilidade_10 || '');
  const [desc10, setDesc10] = useState(trilhaOriginal?.Descricao_Habilidade_10 || '');
  
  const [nome40, setNome40] = useState(trilhaOriginal?.Nome_Habilidade_40 || '');
  const [desc40, setDesc40] = useState(trilhaOriginal?.Descricao_Habilidade_40 || '');
  
  const [nome65, setNome65] = useState(trilhaOriginal?.Nome_Habilidade_65 || '');
  const [desc65, setDesc65] = useState(trilhaOriginal?.Descricao_Habilidade_65 || '');
  
  const [nome99, setNome99] = useState(trilhaOriginal?.Nome_Habilidade_99 || '');
  const [desc99, setDesc99] = useState(trilhaOriginal?.Descricao_Habilidade_99 || '');

  const [fonte, setFonte] = useState(trilhaOriginal?.Fonte_Trilha || '');

  const ref = useRef<HTMLDivElement>(null);
  
  // Refs for content editable
  const editorDescTrilha = useRef<HTMLDivElement>(null);
  const editorDesc10 = useRef<HTMLDivElement>(null);
  const editorDesc40 = useRef<HTMLDivElement>(null);
  const editorDesc65 = useRef<HTMLDivElement>(null);
  const editorDesc99 = useRef<HTMLDivElement>(null);



  if (!trilhaOriginal) return null;

  const handleSalvar = () => {
    const editado: TrilhaSelecionada = {
      ...trilhaOriginal,
      Nome_Trilha: nomeTrilha,
      Descricao_Trilha: editorDescTrilha.current?.innerHTML || descTrilha,
      Nome_Habilidade_10: nome10,
      Descricao_Habilidade_10: editorDesc10.current?.innerHTML || desc10,
      Nome_Habilidade_40: nome40,
      Descricao_Habilidade_40: editorDesc40.current?.innerHTML || desc40,
      Nome_Habilidade_65: nome65,
      Descricao_Habilidade_65: editorDesc65.current?.innerHTML || desc65,
      Nome_Habilidade_99: nome99,
      Descricao_Habilidade_99: editorDesc99.current?.innerHTML || desc99,
      Fonte_Trilha: fonte,
    };
    if (isVersatilidade) {
      trilhasHook.setVersatilidadeSelecionada(editado);
    } else {
      trilhasHook.setTrilhaSelecionada(editado);
    }
    onClose();
  };

  return (
    <motion.div
      {...MODAL_BACKDROP_MOTION}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 backdrop-blur-sm bg-black/75 transition-opacity" onClick={onClose} />
      <motion.div
        ref={ref}
        {...MODAL_PANEL_MOTION}
        className="iris-frame relative w-full max-w-4xl overflow-hidden bg-[#080b09] shadow-2xl flex flex-col max-h-[90vh]"
      >
        <div className="flex flex-shrink-0 items-center justify-between border-b border-green-900/70 bg-[#0a0f0c] px-6 py-4 relative z-10">
          <div>
            <div className="flex items-end min-w-0">
              <div className="relative shrink-0 max-w-full">
                <div
                  aria-hidden="true"
                  className="status-tab-rough-1 iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                />
                <div className="status-tab-rough-1 relative z-10 bg-white pl-3.5 pr-6 py-1.5 select-none inline-flex items-center">
                  <h2 className="block translate-y-[2px] font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-none m-0">
                    {isVersatilidade ? 'Editar Versatilidade' : 'Editar Trilha'}
                  </h2>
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
            <p className="text-[10px] text-zinc-400 mt-2 uppercase tracking-widest font-semibold">
              Personalizar habilidades
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/60 bg-[#060b07] text-zinc-200 hover:border-green-400 hover:bg-green-500 hover:text-zinc-950 transition-colors cursor-pointer"
            title="Fechar"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar flex flex-col gap-5 relative z-10">
          
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-bold text-green-400">&gt;</span>
              <h3 className="font-display text-xs uppercase tracking-[0.16em] text-white translate-y-[1px]">Geral</h3>
              <div className="h-[2px] flex-1 bg-gradient-to-r from-green-500/75 via-green-800/40 to-transparent"></div>
            </div>
            <div className="flex flex-col gap-1.5 text-left">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Nome da Trilha</h4>
              <InputOtimizado
                value={nomeTrilha}
                onChange={setNomeTrilha}
                className="w-full bg-[#090a0b] border border-green-900/80 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all focus:border-green-500 hover:border-green-700"
              />
              
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mt-2">Fonte</h4>
              <InputOtimizado
                value={fonte}
                onChange={setFonte}
                className="w-full bg-[#090a0b] border border-green-900/80 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all focus:border-green-500 hover:border-green-700"
              />

              {!isVersatilidade && (
                <>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mt-2">Descrição</h4>
                  <div className="overflow-hidden border border-green-900/80 bg-[#090a0b] focus-within:border-green-500 transition-all">
                    <ToolbarFormato editorRef={editorDescTrilha as any} />
                    <div
                      ref={(el) => {
                        editorDescTrilha.current = el;
                        if (el && !el.dataset.initialized) {
                          el.innerHTML = descTrilha;
                          el.dataset.initialized = 'true';
                        }
                      }}
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => setDescTrilha(e.currentTarget.innerHTML)}
                      className="w-full p-4 text-sm text-zinc-200 outline-none overflow-y-auto custom-scrollbar max-h-[250px] leading-relaxed"
                    />
                  </div>
                </>
              )}
            </div>
          </section>

          {[
            { nex: 10, nome: nome10, setNome: setNome10, desc: desc10, setDesc: setDesc10, refEdit: editorDesc10 },
            { nex: 40, nome: nome40, setNome: setNome40, desc: desc40, setDesc: setDesc40, refEdit: editorDesc40 },
            { nex: 65, nome: nome65, setNome: setNome65, desc: desc65, setDesc: setDesc65, refEdit: editorDesc65 },
            { nex: 99, nome: nome99, setNome: setNome99, desc: desc99, setDesc: setDesc99, refEdit: editorDesc99 },
          ].filter(hab => nex >= hab.nex && (!isVersatilidade || hab.nex === 10)).map((hab) => (
            <section key={hab.nex} className="flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-1 mt-2">
                <span className="font-mono text-xs font-bold text-green-400">&gt;</span>
                <h3 className="font-display text-xs uppercase tracking-[0.16em] text-white translate-y-[1px]">
                  Habilidade {regras['nex_experiencia'] ? `Nível ${calcularNivel(hab.nex)}` : `NEX ${hab.nex}%`}
                </h3>
                <div className="h-[2px] flex-1 bg-gradient-to-r from-green-500/75 via-green-800/40 to-transparent"></div>
              </div>
              <div className="flex flex-col gap-1.5 text-left">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Nome da Habilidade</h4>
                <InputOtimizado
                  value={hab.nome}
                  onChange={hab.setNome}
                  className="w-full bg-[#090a0b] border border-green-900/80 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all focus:border-green-500 hover:border-green-700"
                />

                <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mt-2">Descrição</h4>
                <div className="overflow-hidden border border-green-900/80 bg-[#090a0b] focus-within:border-green-500 transition-all">
                  <ToolbarFormato editorRef={hab.refEdit as any} />
                  <div
                    ref={(el) => {
                      hab.refEdit.current = el;
                      if (el && !el.dataset.initialized) {
                        el.innerHTML = hab.desc;
                        el.dataset.initialized = 'true';
                      }
                    }}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => hab.setDesc(e.currentTarget.innerHTML)}
                    className="w-full p-4 text-sm text-zinc-200 outline-none overflow-y-auto custom-scrollbar max-h-[250px] leading-relaxed"
                  />
                </div>
              </div>
            </section>
          ))}

        </div>

        <div className="flex flex-shrink-0 items-center justify-end gap-3 border-t border-green-900/70 bg-[#0a0f0c] px-6 py-4 relative z-10">
          <button
            onClick={onClose}
            className="border border-zinc-700 bg-[#090a0b] px-5 py-2 text-xs font-bold uppercase tracking-widest text-zinc-300 hover:border-zinc-500 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSalvar}
            className="border border-green-500 bg-green-950/60 px-5 py-2 text-xs font-bold uppercase tracking-widest text-green-300 hover:bg-green-500 hover:text-zinc-950 transition-all"
          >
            Salvar Alterações
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
