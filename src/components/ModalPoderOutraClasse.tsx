import { CustomSelect } from './CustomSelect';
import { AutoBadge } from './AutoBadge';
import { Collapse } from './Collapse';
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, LockOpen } from 'lucide-react';
import {
  MODAL_BACKDROP_MOTION,
  MODAL_PANEL_MOTION,
  TAB_INDICATOR_TRANSITION,
} from '../utils/modalAnimations';
import { useRPG } from '../context/RPGContext';
import { InputOtimizado } from './InputOtimizado';
import type { Poder } from '../types';
import { verificarPreRequisitos, formatarTextoPreRequisitos } from '../utils/preRequisitos';
import { contarElementosEscolhidosDoPoder } from '../hooks/usePoderes';
import { getElementoButtonHoverClass } from '../utils/rpgRules';
import type { ContextoPreRequisitos } from '../utils/preRequisitos';
import { ModalEscolherRitualAprendido } from './ModalEscolherRitualAprendido';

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

export const ModalPoderOutraClasse: React.FC<{ isOpen: boolean; onClose: () => void; categoriaPermitida?: 'combate' | 'utilidade' | 'gerais' }> = ({ isOpen, onClose, categoriaPermitida }) => {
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

  const { classe, nex, nivel, regras, atributos, periciasHook, poderesHook, rituaisHook } = useRPG();
  const [poderes, setPoderes] = useState<Poder[]>([]);
  const [filtro, setFiltro] = useState('');
  const [filtroFonte, setFiltroFonte] = useState<string>('Todas');
  const [mostrarFiltrosAvancados, setMostrarFiltrosAvancados] = useState(false);
  const [expandidos, setExpandidos] = useState<number[]>([]);
  const [abaAtiva, setAbaAtiva] = useState<string>('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setExpandidos([]);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [abaAtiva]);

  const [escolhendoElementoId, setEscolhendoElementoId] = useState<number | null>(null);
  const [escolhendoRitualId, setEscolhendoRitualId] = useState<number | null>(null);
  const [escolhendoPericiaId, setEscolhendoPericiaId] = useState<number | null>(null);



  const contextoPrereq: ContextoPreRequisitos = useMemo(() => {
    const poderesArray: { nome: string; elemento?: string; categoria?: string; codigoRegra?: number | null; periciaEscolhidaNome?: string }[] = Object.values(poderesHook.poderesEscolhidos).map(p => ({
      nome: p.nome.trim().toLowerCase(),
      elemento: p.elemento,
      categoria: p.categoria,
      codigoRegra: p.codigoRegra,
      periciaEscolhidaNome: p.periciaEscolhidaNome
    }));

    if (poderesHook.poderClasse) {
      poderesArray.push({ nome: poderesHook.poderClasse.Nome.trim().toLowerCase() });
    }
    if (origensHook.origemSelecionada?.Nome_Poder) {
      poderesArray.push({ nome: origensHook.origemSelecionada.Nome_Poder.trim().toLowerCase() });
    }
    const nexEfetivoAtual = regras['nex_experiencia'] ? (nivel >= 20 ? 99 : nivel * 5) : nex;
    if (trilhasHook.trilhaSelecionada) {
      const t = trilhasHook.trilhaSelecionada;
      if (nexEfetivoAtual >= 10 && t.Nome_Habilidade_10) poderesArray.push({ nome: t.Nome_Habilidade_10.trim().toLowerCase() });
      if (nexEfetivoAtual >= 40 && t.Nome_Habilidade_40) poderesArray.push({ nome: t.Nome_Habilidade_40.trim().toLowerCase() });
      if (nexEfetivoAtual >= 65 && t.Nome_Habilidade_65) poderesArray.push({ nome: t.Nome_Habilidade_65.trim().toLowerCase() });
      if (nexEfetivoAtual >= 99 && t.Nome_Habilidade_99) poderesArray.push({ nome: t.Nome_Habilidade_99.trim().toLowerCase() });
    }
    if (trilhasHook.versatilidadeSelecionada?.Nome_Habilidade_10 && nexEfetivoAtual >= 50) {
      poderesArray.push({ nome: trilhasHook.versatilidadeSelecionada.Nome_Habilidade_10.trim().toLowerCase() });
    }
    
    return {
      atributos,
      nex,
      nivel,
      pericias: periciasHook.pericias,
      nomesPericias: periciasHook.nomesPericias,
      poderes: poderesArray,
      rituaisAprendidos: rituaisHook.rituaisAprendidos,
      rituais: rituaisHook.rituais,
      regras
    };
  }, [atributos, nex, nivel, periciasHook.pericias, periciasHook.nomesPericias, poderesHook.poderesEscolhidos, poderesHook.poderClasse, origensHook.origemSelecionada, trilhasHook.trilhaSelecionada, trilhasHook.versatilidadeSelecionada, rituaisHook.rituaisAprendidos, rituaisHook.rituais, regras]);

  useEffect(() => {
    if (!isOpen) {
      setFiltro('');
      setExpandidos([]);
      setEscolhendoElementoId(null);
      setEscolhendoRitualId(null);
      setEscolhendoPericiaId(null);
      return;
    }
    
    let classesParaBuscar: string[] = [];
    if (classe === 'Especialista') classesParaBuscar = ['Combatente', 'Ocultista'];
    else if (classe === 'Combatente') classesParaBuscar = ['Especialista', 'Ocultista'];
    else if (classe === 'Ocultista') classesParaBuscar = ['Combatente', 'Especialista'];

    if (classesParaBuscar.length === 0) {
      setPoderes([]);
      return;
    }

    if (!abaAtiva || !classesParaBuscar.includes(abaAtiva)) {
      setAbaAtiva(classesParaBuscar[0]);
    }

    let filtrados = poderesHook.listaPoderesUtilidade.filter(p => {
      const classeNormalizada = p.Classe?.toLowerCase() || '';
      return classeNormalizada === (abaAtiva || classesParaBuscar[0]).toLowerCase();
    });

    if (categoriaPermitida === 'combate') {
      filtrados = filtrados.filter(p => p.Tipo?.toLowerCase().trim() === 'combate' || p.Tipo?.toLowerCase().trim() === 'varia');
    } else if (categoriaPermitida === 'utilidade') {
      filtrados = filtrados.filter(p => p.Tipo?.toLowerCase().trim() === 'utilidade' || p.Tipo?.toLowerCase().trim() === 'varia');
    }

    if (regras['nex_experiencia']) {
      filtrados = filtrados.filter(p => p.Nome?.trim().toLowerCase() !== 'transcender');
    }

    // Ordenar por nome
    filtrados.sort((a, b) => a.Nome.localeCompare(b.Nome));
    setPoderes(filtrados);
  }, [isOpen, classe, poderesHook.listaPoderesUtilidade, abaAtiva, categoriaPermitida, regras]);

  const poderesFiltrados = useMemo(() => {
    if (!isOpen) return [];
    return poderes.filter(p => {
      if (filtro && !p.Nome.toLowerCase().includes(filtro.toLowerCase())) return false;
      if (filtroFonte !== 'Todas') {
        const fonte = (p.Fonte || '').trim().toLowerCase();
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
  }, [isOpen, poderes, filtro, filtroFonte]);

  const periciasDisponiveis = useMemo(() => {
    if (!isOpen) return [];
    return Object.entries(contextoPrereq.nomesPericias).map(([id, nome]) => ({ id: Number(id), nome })).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [isOpen, contextoPrereq.nomesPericias]);

  // (AnimatePresence controla a montagem/saída via isOpen)

  let classesDisponiveis: string[] = [];
  if (classe === 'Especialista') classesDisponiveis = ['Combatente', 'Ocultista'];
  else if (classe === 'Combatente') classesDisponiveis = ['Especialista', 'Ocultista'];
  else if (classe === 'Ocultista') classesDisponiveis = ['Combatente', 'Especialista'];


  const renderPoder = (poder: any) => {

              const req = verificarPreRequisitos(poder as Poder, contextoPrereq);
              const isExpanded = expandidos.includes(poder.codigo_poder);
              const alreadyHas = Object.values(poderesHook.poderesEscolhidos).some(p => {
                const nEscolhido = (p.nome || '').trim().toLowerCase();
                const nPoder = (poder.Nome || '').trim().toLowerCase();
                if (nEscolhido === nPoder) return true;
                if (['especialista em elemento', 'mestre em elemento', 'grão-mestre em elemento', 'barreira do oculto'].includes(nPoder)) {
                  return nEscolhido.startsWith(nPoder);
                }
                return false;
              });
              
              const precisaEscolherElemento = poder.Nome.toLowerCase().includes('elemento') || (poder.Descricao && poder.Descricao.toLowerCase().includes('escolha um elemento')) || poder.Codigo_Regra === 34 || poder.Codigo_Regra === 36;
              const precisaEscolherRitual = poder.Codigo_Regra === 35;
              const precisaEscolherPericia = poder.Nome.toLowerCase().includes('perícia') || (poder.Descricao && poder.Descricao.toLowerCase().includes('escolha uma perícia'));

              const rituaisAprendidos = contextoPrereq?.rituaisAprendidos || [];
              const bloqRitual = precisaEscolherRitual && rituaisAprendidos.length === 0;
              const blocked = !req.atende || alreadyHas || bloqRitual;

              return (
                <div
                  key={poder.codigo_poder}
                  onClick={() => setExpandidos(prev => prev.includes(poder.codigo_poder) ? prev.filter(id => id !== poder.codigo_poder) : [...prev, poder.codigo_poder])}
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
                      <span className="font-bold text-zinc-100 group-hover:text-green-400 transition select-none truncate">{poder.Nome}</span>
                      <AutoBadge value={poder.Automatico} />
                      <span className="relative inline-flex shrink-0">
                        <span
                          aria-hidden="true"
                          className="status-tag-rough bg-green-600 pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                        />
                        <span className="status-tag-rough relative z-10 inline-flex items-center bg-white pl-2 pr-3 pt-[4px] pb-[2px] select-none">
                          <span className="block font-display text-[9px] font-bold uppercase tracking-wider text-zinc-950 leading-none">{poder.Tipo || poder.Classe}</span>
                        </span>
                      </span>
                    </div>
                    <span className={`w-5 text-center text-[10px] flex-shrink-0 mt-0.5 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover:text-green-400'}`}>▼</span>
                  </div>

                  <div className="flex-1 flex flex-col">
                    <Collapse isOpen={isExpanded} previewHeight="4.5em">
                      <p 
                        className="text-xs text-zinc-200 mb-2 leading-relaxed whitespace-pre-wrap select-none"
                        dangerouslySetInnerHTML={{ __html: formatarDescricao(poder.Descricao) }}
                      />
                    </Collapse>
                    <Collapse isOpen={isExpanded}>
                      <div className="mt-1 text-left border-t border-green-900/40 pt-2 flex flex-col gap-2">
                        {poder.PreRequisitos && (
                          <div className="flex items-start gap-1.5 text-xs leading-snug">
                            {req.atende ? (
                              <LockOpen className="w-3.5 h-3.5 shrink-0 mt-[1px] text-white" strokeWidth={2.2} />
                            ) : (
                              <Lock className="w-3.5 h-3.5 shrink-0 mt-[1px] text-amber-300" strokeWidth={2.2} />
                            )}
                            <div className="flex flex-wrap items-baseline gap-x-1.5">
                              <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${req.atende ? 'text-white' : 'text-amber-300'}`}>
                                Pré-requisito:
                              </span>
                              <span className={req.atende ? 'text-zinc-200' : 'text-amber-100/90'}>
                                {formatarTextoPreRequisitos(poder.PreRequisitos, contextoPrereq.nomesPericias)}
                              </span>
                            </div>
                          </div>
                        )}
                        {poder.Fonte && (
                          <div className="mt-1.5 text-[0.6rem] font-semibold uppercase tracking-wider text-green-400/90">
                            Fonte: {poder.Fonte}
                          </div>
                        )}
                      </div>
                    </Collapse>
                  </div>

                  <div className="flex flex-nowrap items-center gap-2 mt-auto text-[11px] border-t border-green-900/40 pt-2 shrink-0">
                    <div className="flex items-center justify-end w-full gap-2">
                      {!alreadyHas && escolhendoElementoId === poder.codigo_poder ? (
                        <div className="flex flex-wrap gap-1 items-center bg-[#060a07] p-1.5 border border-green-900/70" onClick={e => e.stopPropagation()}>
                          <span className="text-[0.55rem] text-zinc-400 uppercase font-bold px-1 hidden sm:inline">Elemento:</span>
                          {['Sangue', 'Morte', 'Conhecimento', 'Energia'].map(elem => {
                            const valElem = verificarPreRequisitos(poder as Poder, contextoPrereq, elem);
                            const porElemento = contarElementosEscolhidosDoPoder(poder.Nome, contextoPrereq.poderes);
                            const jaEscolhido = (porElemento[elem.toLowerCase()] || 0) >= 1;
                            const desabilitado = !valElem.atende || jaEscolhido;
                            return (
                              <button
                                key={elem}
                                disabled={desabilitado}
                                title={jaEscolhido ? 'Elemento já escolhido' : (valElem.motivo || '')}
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  setEscolhendoElementoId(null); 
                                  poderesHook.escolherPoderExtra(poder, elem, undefined, 'extra_regra31');
                                  onClose();
                                }}
                                className={`px-1.5 py-0.5 text-[0.55rem] font-bold uppercase transition-colors border ${
                                  desabilitado 
                                    ? `bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed opacity-50 ${jaEscolhido ? 'line-through' : ''}`
                                    : `border-zinc-700 ${getElementoButtonHoverClass(elem)}`
                                } ${
                                  !desabilitado ? (() => {
                                    const elStr = elem.toLowerCase();
                                    if (elStr.includes('medo')) return 'text-zinc-200 bg-transparent px-2';
                                    if (elStr.includes('sangue')) return 'text-red-500 bg-transparent';
                                    if (elStr.includes('morte')) return 'bg-black/50 text-white px-2';
                                    if (elStr.includes('conhecimento')) return 'text-yellow-500 bg-transparent';
                                    if (elStr.includes('energia')) return 'text-purple-500 bg-transparent';
                                    return 'text-zinc-400 bg-transparent';
                                  })() : ''
                                }`}
                              >
                                {elem}
                              </button>
                            );
                          })}
                          <button onClick={(e) => { e.stopPropagation(); setEscolhendoElementoId(null); }} className="ml-1 px-1 py-0.5 text-[0.6rem] font-bold text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 transition">✕</button>
                        </div>
                      ) : !alreadyHas && escolhendoPericiaId === poder.codigo_poder ? (
                        <div className="flex flex-wrap gap-1 items-center bg-[#060a07] p-1.5 border border-green-900/70" onClick={e => e.stopPropagation()}>
                          <span className="text-[0.55rem] text-zinc-400 uppercase font-bold px-1 hidden sm:inline">Perícia:</span>
                          <CustomSelect
  value=""
  onChange={(val) => {
    const cod = Number(val);
    if (cod) {
      const nomePericia = contextoPrereq.nomesPericias[cod];
      setEscolhendoPericiaId(null);
      poderesHook.escolherPoderExtra(poder, undefined, nomePericia, 'extra_regra31');
      onClose();
    }
  }}
  options={[
    { value: '', label: 'Escolher...' },
    ...periciasDisponiveis.map(p => {
      const valPericia = verificarPreRequisitos(poder as Poder, contextoPrereq, undefined, p.id);
      const isFocoEmPericia = (poder as any).Codigo_Regra === 42;
      const isAutodidata = (poder as any).Codigo_Regra === 68;
      const isLutaOuPontaria = (isFocoEmPericia || isAutodidata) && (p.nome === 'Luta' || p.nome === 'Pontaria');
      const jaFocou = isFocoEmPericia && contextoPrereq ? Object.values(contextoPrereq.poderes).some(pe => pe.codigoRegra === 42 && pe.periciaEscolhidaNome === p.nome) : false;
      const jaAutodidata = isAutodidata && contextoPrereq ? Object.values(contextoPrereq.poderes).some(pe => pe.codigoRegra === 68 && pe.periciaEscolhidaNome === p.nome) : false;
      const jaVetOuExp = isAutodidata && contextoPrereq ? ((contextoPrereq.pericias?.[p.nome]?.treino || 0) >= 10) : false;
      const isDisabled = !valPericia.atende || jaFocou || jaAutodidata || isLutaOuPontaria || jaVetOuExp;
      return {
        value: String(p.id),
        label: `${p.nome} ${(jaFocou || jaAutodidata) ? "(Já Escolhido)" : jaVetOuExp ? "(Já Veterano/Expert)" : ""}`.trim(),
        disabled: isDisabled
      };
    })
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
                          disabled={blocked}
                          title={!req.atende ? (req.motivo || '') : bloqRitual ? "Você não possui nenhum ritual aprendido." : ""}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!blocked) {
                              if (precisaEscolherElemento) setEscolhendoElementoId(poder.codigo_poder);
                              else if (precisaEscolherRitual) setEscolhendoRitualId(poder.codigo_poder);
                              else if (precisaEscolherPericia) setEscolhendoPericiaId(poder.codigo_poder);
                              else {
                                poderesHook.escolherPoderExtra(poder, undefined, undefined, 'extra_regra31');
                                onClose();
                              }
                            }
                          }}
                          className={`ml-auto px-3 py-1 border font-bold text-[10px] uppercase tracking-wider transition-colors ${blocked ? 'border-zinc-800 bg-zinc-900 text-zinc-600 cursor-not-allowed' : 'border-green-500 bg-green-950/60 text-green-300 hover:bg-green-500 hover:text-zinc-950 active:scale-95'}`}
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
                    Poder de Outra Classe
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
            <InputOtimizado value={filtro} onChange={setFiltro} placeholder={`Buscar poder de ${abaAtiva}...`} className="flex-1 rounded-none border border-green-900/80 bg-[#090a0b] px-3 py-1.5 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 transition-colors focus:border-green-500" />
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
        
        <div className="flex border-b border-green-900/60 bg-[#070a08]">
          {classesDisponiveis.map(c => {
            const ativa = abaAtiva === c;
            return (
              <button
                key={c}
                onClick={() => setAbaAtiva(c)}
                className={`relative min-w-[70px] flex-1 px-1 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${ativa ? 'bg-green-950/25 text-white' : 'text-zinc-500 hover:bg-zinc-900/60 hover:text-zinc-300'}`}
              >
                {c}
                {ativa && (
                  <motion.span
                    layoutId="modal-outra-classe-tab-indicator"
                    transition={TAB_INDICATOR_TRANSITION}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-green-500"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto overflow-x-hidden p-4 custom-scrollbar">
          <div className="flex flex-col md:flex-row gap-3 items-start">
            <div className="flex flex-col gap-3 w-full md:w-1/2 flex-1 min-w-0">
              {poderesFiltrados.filter((_, i) => i % 2 === 0).map(renderPoder)}
            </div>
            <div className="flex flex-col gap-3 w-full md:w-1/2 flex-1 min-w-0">
              {poderesFiltrados.filter((_, i) => i % 2 !== 0).map(renderPoder)}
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
            const poder = poderesFiltrados.find(p => p.codigo_poder === escolhendoRitualId);
            if (poder) {
              const nomeCustomizado = `${poder.Nome} (${ritualNome})`;
              poderesHook.escolherPoderExtra(poder, ritualNome, undefined, 'extra_regra31', undefined, nomeCustomizado);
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
