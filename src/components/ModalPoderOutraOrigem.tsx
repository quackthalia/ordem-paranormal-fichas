import { CustomSelect } from './CustomSelect';
import { AutoBadge } from './AutoBadge';
import { Collapse } from './Collapse';
import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from '../utils/modalAnimations';
import { useRPG } from '../context/RPGContext';
import { InputOtimizado } from './InputOtimizado';
import { supabase } from '../services/supabase';
import type { Origem } from '../types';
import { ModalEscolherRitualAprendido } from './ModalEscolherRitualAprendido';
import type { ContextoPreRequisitos } from '../utils/preRequisitos';
import { getElementoButtonHoverClass } from '../utils/rpgRules';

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
  resultado = resultado.replace(/\+\+([\s\S]*?)\+\+/g, '<span class="semi-auto-part">$1</span>');
  resultado = resultado.replace(/\n/g, '<br />');
  return resultado;
}

export const ModalPoderOutraOrigem: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = 'unset'; };
    } else {
      setFiltro('');
      setFiltroFonte('Todas');
      setMostrarFiltrosAvancados(false);
      setExpandidos([]);
      setEscolhendoElementoId(null);
      setEscolhendoRitualId(null);
      setEscolhendoPericiaId(null);
    }
  }, [isOpen]);

  const { nex, atributos, periciasHook, poderesHook, origensHook, rituaisHook } = useRPG();
  const [origens, setOrigens] = useState<Origem[]>([]);
  const [filtro, setFiltro] = useState('');
  const [filtroFonte, setFiltroFonte] = useState<string>('Todas');
  const [mostrarFiltrosAvancados, setMostrarFiltrosAvancados] = useState(false);
  const [expandidos, setExpandidos] = useState<number[]>([]);

  const [escolhendoElementoId, setEscolhendoElementoId] = useState<number | null>(null);
  const [escolhendoRitualId, setEscolhendoRitualId] = useState<number | null>(null);
  const [escolhendoPericiaId, setEscolhendoPericiaId] = useState<number | null>(null);

  const contextoPrereq: ContextoPreRequisitos = useMemo(() => {
    const poderesArray: { nome: string; elemento?: string; categoria?: string; codigoRegra?: number | null; periciaEscolhidaNome?: string }[] = Object.values(poderesHook.poderesEscolhidos).map(p => ({
      nome: p.nome.toLowerCase(),
      elemento: p.elemento,
      categoria: p.categoria,
      codigoRegra: p.codigoRegra,
      periciaEscolhidaNome: p.periciaEscolhidaNome
    }));

    return {
      atributos,
      nex,
      pericias: periciasHook.pericias,
      nomesPericias: periciasHook.nomesPericias,
      poderes: poderesArray,
      rituaisAprendidos: rituaisHook.rituaisAprendidos,
      rituais: rituaisHook.rituais
    };
  }, [atributos, nex, periciasHook.pericias, periciasHook.nomesPericias, poderesHook.poderesEscolhidos, rituaisHook.rituaisAprendidos, rituaisHook.rituais]);

  useEffect(() => {
    if (!isOpen) {
      setFiltro('');
      setExpandidos([]);
      setEscolhendoElementoId(null);
      setEscolhendoRitualId(null);
      setEscolhendoPericiaId(null);
      return;
    }
    if (origensHook.origens && origensHook.origens.length > 0) {
      setOrigens(origensHook.origens);
      return;
    }
    async function fetchOrigens() {
      const { data } = await supabase.from('Origens').select('*').order('Nome');
      if (data) {
        setOrigens(data as Origem[]);
      }
    }
    fetchOrigens();
  }, [isOpen, origensHook.origens]);

  // (AnimatePresence controla a montagem/saída via isOpen)

  // Filtrar pela string e garantir que não seja a origem atual
  const origensFiltradas = origens.filter(o => {
    if (o.Codigo_Origem === origensHook.origemSelecionada?.Codigo_Origem) return false;
    if (filtro && !o.Nome.toLowerCase().includes(filtro.toLowerCase()) && !(o.Nome_Poder && o.Nome_Poder.toLowerCase().includes(filtro.toLowerCase()))) return false;
    if (filtroFonte !== 'Todas') {
      const fonte = (o.Fonte || '').trim().toLowerCase();
      if (filtroFonte === 'Homebrew') {
        if (fonte !== 'homebrew' && fonte !== 'hb') return false;
      } else if (filtroFonte === 'AS') {
        if (fonte !== 'as' && fonte !== 'a.s.' && fonte !== 'a.s' && !fonte.includes('sobreviv') && !fonte.includes('arquivo') && !fonte.includes('aurora') && !fonte.includes('aniquila')) return false;
      } else {
        if (fonte !== filtroFonte.toLowerCase()) return false;
      }
    }
    return true;
  });

  const periciasDisponiveis = Object.entries(contextoPrereq.nomesPericias).map(([id, nome]) => ({ id: Number(id), nome })).sort((a, b) => a.nome.localeCompare(b.nome));


  const renderOrigem = (origem: any) => {

              const isExpanded = expandidos.includes(origem.Codigo_Origem);
              const alreadyHas = Object.values(poderesHook.poderesEscolhidos).some(p => p.nome === origem.Nome_Poder || p.origemCodigo === origem.Codigo_Origem);

              const pseudoPoder = { Nome: origem.Nome_Poder, Descricao: origem.Descricao_Poder, Codigo_Regra: origem.Codigo_Regra, PreRequisitos: '' } as any;
              const precisaEscolherElemento = origem.Nome_Poder.toLowerCase().includes('elemento') || (origem.Descricao_Poder && origem.Descricao_Poder.toLowerCase().includes('escolha um elemento')) || origem.Codigo_Regra === 18 || origem.Codigo_Regra === 134 || origem.Codigo_Regra === 34 || origem.Codigo_Regra === 36;
              const precisaEscolherRitual = origem.Codigo_Regra === 35;
              const precisaEscolherPericia = origem.Nome_Poder.toLowerCase().includes('perícia') || (origem.Descricao_Poder && origem.Descricao_Poder.toLowerCase().includes('escolha uma perícia')) || origem.Codigo_Regra === 9;

              const rituaisAprendidos = contextoPrereq?.rituaisAprendidos || [];
              const bloqRitual = precisaEscolherRitual && rituaisAprendidos.length === 0;

              return (
                <div
                  key={origem.Codigo_Origem}
                  onClick={() => setExpandidos(prev => prev.includes(origem.Codigo_Origem) ? prev.filter(id => id !== origem.Codigo_Origem) : [...prev, origem.Codigo_Origem])}
                  className="group semi-card relative flex flex-col cursor-pointer min-h-[168px]"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 combat-card-outer p-[1px] transition-colors duration-200 ${
                      isExpanded
                        ? 'bg-green-500/90'
                        : 'bg-green-900/75 group-hover:bg-green-500/75'
                    }`}
                  >
                    <div
                      className={`h-full w-full combat-card-inner transition-colors duration-200 ${
                        isExpanded
                          ? 'bg-[#0c120e]'
                          : 'bg-[#090c0a] group-hover:bg-[#0c120e]'
                      }`}
                    />
                  </div>
                  <div className="relative z-10 flex flex-1 flex-col p-3.5 overflow-hidden">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-zinc-100 group-hover:text-green-400 transition select-none truncate">{origem.Nome}</span>
                      <AutoBadge value={origem['Automatico?']} />
                    </div>
                    <span className={`w-5 text-center text-[10px] flex-shrink-0 mt-0.5 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover:text-green-400'}`}>▼</span>
                  </div>

                  <div className="flex-1 flex flex-col">
                    <Collapse isOpen={isExpanded} previewHeight="4.5em">
                      <p className="text-xs text-zinc-200 mb-2 leading-relaxed whitespace-pre-wrap select-none">
                        <strong className="text-green-400 font-semibold">{origem.Nome_Poder}. </strong>
                        <span dangerouslySetInnerHTML={{ __html: formatarDescricao(origem.Descricao_Poder) }} />
                      </p>
                    </Collapse>
                    <Collapse isOpen={isExpanded}>
                      {origem.Fonte && (
                        <div className="mt-1 border-t border-green-900/40 pt-2 text-[0.6rem] font-semibold uppercase tracking-wider text-green-400/90">
                          Fonte: {origem.Fonte}
                        </div>
                      )}
                    </Collapse>
                  </div>

                  <div className="flex flex-nowrap items-center gap-2 mt-auto text-[11px] border-t border-green-900/40 pt-2 shrink-0">
                    <div className="flex items-center justify-end w-full gap-2">
                      {!alreadyHas && escolhendoElementoId === origem.Codigo_Origem ? (
                        <div className="flex gap-1 items-center bg-[#060a07] p-1 border border-green-900/70" onClick={e => e.stopPropagation()}>
                          <span className="text-[0.55rem] text-zinc-400 uppercase font-bold px-1 hidden sm:inline">Elemento:</span>
                          {['Sangue', 'Morte', 'Conhecimento', 'Energia'].map(elem => (
                            <button
                              key={elem}
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setEscolhendoElementoId(null); 
                                poderesHook.escolherPoderExtra({ Id_Poder: -origem.Codigo_Origem, Codigo_Poder: -1, Nome: origem.Nome_Poder, Descricao: origem.Descricao_Poder, Fonte: origem.Fonte, Tipo: 'Geral', Codigo_Regra: origem.Codigo_Regra, origemNome: origem.Nome, origemCodigo: origem.Codigo_Origem } as any, elem, undefined, 'extra_regra32');
                                onClose();
                              }}
                              className={`px-1.5 py-0.5 text-[0.55rem] font-bold uppercase transition-colors border border-zinc-700 ${
                                elem === 'Sangue' ? 'text-red-500 bg-transparent' :
                                elem === 'Morte' ? 'bg-black/50 text-white px-2' :
                                elem === 'Conhecimento' ? 'text-yellow-500 bg-transparent' :
                                'text-purple-500 bg-transparent'
                              } ${getElementoButtonHoverClass(elem)}`}
                            >
                              {elem}
                            </button>
                          ))}
                          <button onClick={(e) => { e.stopPropagation(); setEscolhendoElementoId(null); }} className="ml-1 px-1 py-0.5 text-[0.6rem] font-bold text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 transition">✕</button>
                        </div>
                      ) : !alreadyHas && escolhendoPericiaId === origem.Codigo_Origem ? (
                        <div className="flex flex-wrap gap-1 items-center bg-[#060a07] p-1.5 border border-green-900/70" onClick={e => e.stopPropagation()}>
                          <span className="text-[0.55rem] text-zinc-400 uppercase font-bold px-1 hidden sm:inline">Perícia:</span>
                          <CustomSelect
  value=""
  onChange={(val) => {
    const cod = Number(val);
    if (cod && contextoPrereq) {
      const nomePericia = contextoPrereq.nomesPericias[cod];
      setEscolhendoPericiaId(null);
      poderesHook.escolherPoderExtra({
        Id_Poder: -origem.Codigo_Origem,
        Codigo_Poder: -1,
        Nome: origem.Nome_Poder,
        Descricao: origem.Descricao_Poder,
        Fonte: origem.Fonte,
        Tipo: 'Geral',
        Codigo_Regra: origem.Codigo_Regra,
        origemNome: origem.Nome,
        origemCodigo: origem.Codigo_Origem
      } as any, undefined, nomePericia, 'extra_regra32');
      onClose();
    }
  }}
  options={[
    { value: '', label: 'Escolher...' },
    ...periciasDisponiveis
      .filter(p => origem.Codigo_Regra !== 9 || ['FOR', 'AGI', 'VIG'].includes(contextoPrereq?.pericias?.[p.nome]?.atributo || ''))
      .map(p => ({
        value: String(p.id),
        label: p.nome
      }))
  ]}
  wrapperClassName="max-w-[120px]"
  className="!rounded-none bg-[#090a0b] border border-green-900/80 text-xs text-zinc-200 px-1.5 py-1"
/>
                          <button
                            onClick={(e) => { e.stopPropagation(); setEscolhendoPericiaId(null); }}
                            className="ml-1 px-1 py-0.5 text-[0.6rem] font-bold text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 transition"
                          >
                            ✕
                          </button>
                        </div>
                      ) : !alreadyHas && (
                        <button
                          disabled={bloqRitual}
                          title={bloqRitual ? "Você não possui nenhum ritual aprendido." : ""}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (precisaEscolherElemento) setEscolhendoElementoId(origem.Codigo_Origem);
                            else if (precisaEscolherRitual) setEscolhendoRitualId(origem.Codigo_Origem);
                            else if (precisaEscolherPericia) setEscolhendoPericiaId(origem.Codigo_Origem);
                            else {
                              // Passa como "Poder" falso adaptando os campos da Origem
                              poderesHook.escolherPoderExtra({
                                Id_Poder: -origem.Codigo_Origem,
                                Codigo_Poder: -1,
                                Nome: origem.Nome_Poder,
                                Descricao: origem.Descricao_Poder,
                                Fonte: origem.Fonte,
                                Tipo: 'Geral',
                                Codigo_Regra: origem.Codigo_Regra,
                                origemNome: origem.Nome,
                                origemCodigo: origem.Codigo_Origem
                              } as any, undefined, undefined, 'extra_regra32');
                              onClose();
                            }
                          }}
                          className={`ml-auto px-3 py-1 border border-green-500 bg-green-950/60 text-green-300 hover:bg-green-500 hover:text-zinc-950 font-bold text-[10px] uppercase tracking-wider transition-colors active:scale-95 ${bloqRitual ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          Escolher
                        </button>
                      )}
                    </div>
                  </div>
                  </div>
                </div>
              );
            
  };
  return (
    <AnimatePresence>
      {isOpen && (
    <motion.div
      {...MODAL_BACKDROP_MOTION}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-sans"
      onClick={onClose}
    >
      <motion.div
        {...MODAL_PANEL_MOTION}
        className="iris-frame w-full max-w-4xl bg-[#080b09] shadow-2xl overflow-hidden flex flex-col h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col border-b border-green-900/70 p-5 pb-4 bg-[#0a0f0c]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-end min-w-0">
              <div className="relative shrink-0 max-w-full">
                <div
                  aria-hidden="true"
                  className="status-tab-rough-1 iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                />
                <div className="status-tab-rough-1 relative z-10 bg-white pl-3.5 pr-6 py-1.5 select-none inline-flex items-center">
                  <h3 className="block translate-y-[2px] font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-none m-0">
                    Poder de Outra Origem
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
            <button
              onClick={onClose}
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/60 bg-[#060b07] text-zinc-200 hover:border-green-400 hover:bg-green-500 hover:text-zinc-950 transition-colors cursor-pointer"
              title="Fechar"
            >
              ✕
            </button>
          </div>
          <div className="flex items-stretch gap-2">
            <InputOtimizado value={filtro} onChange={setFiltro} placeholder="Buscar origem..." className="flex-1 rounded-none border border-green-900/80 bg-[#090a0b] px-3 py-1.5 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 transition-colors focus:border-green-500" />
            <button
              onClick={() => setMostrarFiltrosAvancados(!mostrarFiltrosAvancados)}
              className={`rounded-none border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
                mostrarFiltrosAvancados || filtroFonte !== 'Todas'
                  ? 'border-green-500 bg-green-950/60 text-green-300'
                  : 'border-green-900/70 bg-[#090a0b] text-zinc-400 hover:border-green-600 hover:text-green-300'
              }`}
            >
              Filtros
            </button>
          </div>
          <Collapse isOpen={mostrarFiltrosAvancados} className="z-50">
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-green-900/50 mt-3">
              <div className="flex flex-col gap-1 w-full sm:w-auto flex-1 min-w-[120px]">
                <label className="text-[10px] font-bold uppercase tracking-wider text-green-400/90">Fonte</label>
                <CustomSelect
                  value={filtroFonte}
                  onChange={setFiltroFonte}
                  options={[
                    { value: 'Todas', label: 'Todas' },
                    { value: 'OPRPG', label: 'OPRPG' },
                    { value: 'SaH', label: 'SaH' },
                    { value: 'AS', label: 'AS' },
                    { value: 'Homebrew', label: 'Homebrew' }
                  ]}
                  wrapperClassName="w-full"
                  className="!rounded-none !border-green-900/80 !bg-[#090a0b]"
                />
              </div>
            </div>
          </Collapse>
        </div>

        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <div className="flex flex-col md:flex-row gap-3 items-start">
            <div className="flex flex-col gap-3 w-full md:w-1/2 flex-1 min-w-0">
              {origensFiltradas.filter((_, i) => i % 2 === 0).map(renderOrigem)}
            </div>
            <div className="flex flex-col gap-3 w-full md:w-1/2 flex-1 min-w-0">
              {origensFiltradas.filter((_, i) => i % 2 !== 0).map(renderOrigem)}
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
      {escolhendoRitualId && (
        <ModalEscolherRitualAprendido
          isOpen={true}
          onClose={() => setEscolhendoRitualId(null)}
          onSelect={(ritualNome) => {
            const origem = origensFiltradas.find(o => o.Codigo_Origem === escolhendoRitualId);
            if (origem) {
              poderesHook.escolherPoderExtra({ Id_Poder: -origem.Codigo_Origem, Codigo_Poder: -1, Nome: origem.Nome_Poder, Descricao: origem.Descricao_Poder, Fonte: origem.Fonte, Tipo: 'Geral', Codigo_Regra: origem.Codigo_Regra, origemNome: origem.Nome, origemCodigo: origem.Codigo_Origem } as any, ritualNome, undefined, 'extra_regra32', undefined, `${origem.Nome_Poder}: ${ritualNome}`);
            }
            setEscolhendoRitualId(null);
            onClose();
          }}
          rituaisNomes={(contextoPrereq?.rituaisAprendidos || []).map((ra: any) => {
              const r = (contextoPrereq?.rituais || []).find((rt: any) => rt.Codigo_Ritual === ra.codigo_ritual);
              return ra.customNome || (r ? r.Nome_Ritual : String(ra.codigo_ritual));
            })}
            rituaisAprendidos={contextoPrereq?.rituaisAprendidos || []}
            rituaisDb={contextoPrereq?.rituais || []}
        />
      )}
      </AnimatePresence>
    </motion.div>
      )}
    </AnimatePresence>
  );
}
