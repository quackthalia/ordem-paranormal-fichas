import { Collapse } from './Collapse';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, LockOpen, Sparkles } from 'lucide-react';
import {
  MODAL_BACKDROP_MOTION,
  MODAL_PANEL_MOTION,
  TAB_INDICATOR_TRANSITION,
} from '../utils/modalAnimations';
import { CustomSelect } from './CustomSelect';
import { AutoBadge } from './AutoBadge';
import { ModalEscolherRitualAprendido } from './ModalEscolherRitualAprendido';
import type { Poder, PoderParanormal, Trilha } from '../types';
import { sortPorElementoENome, calcularNivel, getElementoButtonHoverClass } from '../utils/rpgRules';
import { useRPG } from '../context/RPGContext';
import { verificarPreRequisitos, formatarTextoPreRequisitos } from '../utils/preRequisitos';
import { contarElementosEscolhidosDoPoder } from '../hooks/usePoderes';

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

const CORES_ELEMENTOS: Record<string, string> = {
  sangue: '#b31717',
  conhecimento: '#b07902',
  energia: '#af27d9',
  morte: '#000000',
  medo: '#ffffff',
  varia: '#888888',
};

function obterCorBadge(elemento: string): string {
  return CORES_ELEMENTOS[elemento?.toLowerCase()] || '#666';
}

function obterCorTexto(elemento: string): string {
  const e = elemento?.toLowerCase();
  if (e === 'medo') return '#000000';
  return '#ffffff';
}

interface ModalPoderesExtraProps {
  isOpen: boolean;
  onClose: () => void;
  poderesGerais: Poder[];
  poderesParanormais: PoderParanormal[];
  trilhas?: Trilha[];
  onEscolher: (poder: Poder | PoderParanormal, elemento?: string, pericia?: number, nomeCustomizado?: string) => void;
}

type MainAba = 'utilidade' | 'combate' | 'gerais' | 'paranormais' | 'trilhas';
type SubAbaClasse = 'todas' | 'combatente' | 'especialista' | 'ocultista';

export const ModalPoderesExtra: React.FC<ModalPoderesExtraProps> = ({
  isOpen,
  onClose,
  poderesGerais,
  poderesParanormais,
  trilhas = [],
  onEscolher
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = 'unset'; };
    } else {
      setAbaPrincipal('utilidade');
      setSubAbaClasse('todas');
      setSubAbaElemento(null);
      setBusca('');
      setFiltroFonte('Todas');
      setMostrarFiltrosAvancados(false);
      setPoderesExpandidos([]);
      setEscolhendoElementoId(null);
      setEscolhendoPericiaId(null);
      setEscolhendoRitualPoder(null);
    }
  }, [isOpen]);

  const [abaPrincipal, setAbaPrincipal] = useState<MainAba>('utilidade');
  const [subAbaClasse, setSubAbaClasse] = useState<SubAbaClasse>('todas');
  const [subAbaElemento, setSubAbaElemento] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [filtroFonte, setFiltroFonte] = useState<string>('Todas');
  const [mostrarFiltrosAvancados, setMostrarFiltrosAvancados] = useState(false);

  const { nex, nivel, regras, atributos, periciasHook, trilhasHook, poderesHook, rituaisHook, origensHook } = useRPG();
  const contextoPrereq = useMemo(() => {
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
      origem: origensHook.origemSelecionada?.nome_origem,
      grupo_origem: origensHook.origemSelecionada?.Codigo_Grupo || null,
      rituaisAprendidos: rituaisHook.rituaisAprendidos,
      rituais: rituaisHook.rituais,
      regras
    };
  }, [atributos, nex, nivel, periciasHook.pericias, periciasHook.nomesPericias, poderesHook.poderesEscolhidos, poderesHook.poderClasse, trilhasHook.trilhaSelecionada, trilhasHook.versatilidadeSelecionada, rituaisHook.rituaisAprendidos, rituaisHook.rituais, origensHook.origemSelecionada, regras]);

  const [poderesExpandidos, setPoderesExpandidos] = useState<number[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPoderesExpandidos([]);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [abaPrincipal, subAbaClasse, subAbaElemento]);
  const [escolhendoElementoId, setEscolhendoElementoId] = useState<number | string | null>(null);
  const [escolhendoPericiaId, setEscolhendoPericiaId] = useState<number | string | null>(null);
  const [escolhendoRitualPoder, setEscolhendoRitualPoder] = useState<Poder | PoderParanormal | null>(null);

  const periciasDisponiveis = useMemo(() => {
    return Object.entries(contextoPrereq.nomesPericias)
      .map(([id, nome]) => ({ id: Number(id), nome }))
      .sort((a,b) => a.nome.localeCompare(b.nome));
  }, [contextoPrereq.nomesPericias]);

  const toggleExpandir = (codigo: number) => {
    setPoderesExpandidos(prev => 
      prev.includes(codigo) ? prev.filter(c => c !== codigo) : [...prev, codigo]
    );
  };

  const listaFiltrada = useMemo(() => {
    if (!isOpen) return [];
    if (abaPrincipal === 'paranormais') {
      let lista = [...poderesParanormais].filter(p => {
        if (subAbaElemento && p.Elemento?.toLowerCase() !== subAbaElemento.toLowerCase()) return false;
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

        if (busca.trim()) {
          const lower = busca.toLowerCase();
          const matchesName = p.Nome.toLowerCase().includes(lower);
          const matchesDesc = (p.Descricao || '').toLowerCase().includes(lower);
          if (!matchesName && !matchesDesc) return false;
        }
        return true;
      });
      return lista.sort((a, b) => sortPorElementoENome(a, b, p => p.Elemento, p => p.Nome));
    }

    if (abaPrincipal === 'trilhas') return []; // Handled separately

    return poderesGerais
      .filter(p => {
        const classePoder = (p.Classe || '').toLowerCase();
        const tipoPoder = (p.Tipo || '').toLowerCase();

        let show = false;
        if (abaPrincipal === 'utilidade') {
          show = tipoPoder === 'utilidade';
        } else if (abaPrincipal === 'combate') {
          show = tipoPoder === 'combate';
        } else if (abaPrincipal === 'gerais') {
          show = tipoPoder === 'geral' || classePoder === 'geral' || classePoder === 'todos';
        }

        if (!show) return false;

        // Apply class sub-filter for utilidade and combate
        if (abaPrincipal === 'utilidade' || abaPrincipal === 'combate') {
          if (subAbaClasse !== 'todas' && classePoder !== subAbaClasse) {
            return false;
          }
        }

        if (busca.trim()) {
          const lower = busca.toLowerCase();
          const matchesName = p.Nome.toLowerCase().includes(lower);
          const matchesDesc = (p.Descricao || '').toLowerCase().includes(lower);
          if (!matchesName && !matchesDesc) return false;
        }

        return true;
      })
      .sort((a, b) => a.Nome.localeCompare(b.Nome));
  }, [isOpen, abaPrincipal, subAbaClasse, subAbaElemento, poderesGerais, poderesParanormais, busca, filtroFonte]);

  const trilhasFiltradas = useMemo(() => {
    if (!isOpen) return [];
    return trilhas
      .filter(t => {
        const classeTrilha = (t.Classe_Trilha || '').toLowerCase();
        if (subAbaClasse !== 'todas') {
          // Para "geral", verifica se a classe contém 'geral' ou 'todas'
          if (subAbaClasse === 'geral') {
            if (classeTrilha !== 'geral' && classeTrilha !== 'todas' && classeTrilha !== 'todos') return false;
          } else {
            if (classeTrilha !== subAbaClasse) return false;
          }
        }
        
        if (filtroFonte !== 'Todas') {
          const fonte = (t.Fonte_Trilha || '').trim().toLowerCase();
          if (filtroFonte === 'Homebrew') {
            if (fonte !== 'homebrew' && fonte !== 'hb') return false;
          } else if (filtroFonte === 'AS') {
            if (fonte !== 'as' && fonte !== 'a.s.' && fonte !== 'a.s' && !fonte.includes('sobreviv') && !fonte.includes('arquivo') && !fonte.includes('aurora') && !fonte.includes('aniquila')) return false;
          } else {
            if (fonte !== filtroFonte.toLowerCase()) return false;
          }
        }

        if (busca.trim()) {
          const lower = busca.toLowerCase();
          const mName = t.Nome_Trilha.toLowerCase().includes(lower);
          const m10 = (t.Nome_Habilidade_10 || '').toLowerCase().includes(lower) || (t.Descricao_10 || '').toLowerCase().includes(lower);
          const m40 = (t.Nome_Habilidade_40 || '').toLowerCase().includes(lower) || (t.Descricao_40 || '').toLowerCase().includes(lower);
          const m65 = (t.Nome_Habilidade_65 || '').toLowerCase().includes(lower) || (t.Descricao_65 || '').toLowerCase().includes(lower);
          const m99 = (t.Nome_Habilidade_99 || '').toLowerCase().includes(lower) || (t.Descricao_99 || '').toLowerCase().includes(lower);
          if (!mName && !m10 && !m40 && !m65 && !m99) return false;
        }
        return true;
      })
      .sort((a, b) => a.Nome_Trilha.localeCompare(b.Nome_Trilha));
  }, [isOpen, subAbaClasse, busca, trilhas, filtroFonte]);

  const abas: { id: MainAba; label: string }[] = [
    { id: 'utilidade', label: 'Utilidade' },
    { id: 'combate', label: 'Combate' },
    { id: 'gerais', label: 'Gerais' },
    { id: 'trilhas', label: 'Trilhas' },
    { id: 'paranormais', label: 'Paranormais' },
  ];

  const subAbasClasses: { id: SubAbaClasse; label: string }[] = [
    { id: 'todas', label: 'Todas Classes' },
    { id: 'combatente', label: 'Combatente' },
    { id: 'especialista', label: 'Especialista' },
    { id: 'ocultista', label: 'Ocultista' }
  ];

  const subAbasElementos = ['Sangue', 'Morte', 'Conhecimento', 'Energia', 'Varia'];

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
        className="w-full max-w-4xl iris-frame bg-[#080b09] shadow-2xl overflow-hidden flex flex-col h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex flex-col border-b border-green-900/70 p-5 pb-4 bg-[#0a0f0c]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-end">
              <div className="relative shrink-0">
                <div
                  aria-hidden="true"
                  className="status-tab-rough-1 iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                />
                <div className="status-tab-rough-1 relative z-10 bg-white pl-3.5 pr-6 py-1.5 select-none inline-flex items-center">
                  <h3 className="block translate-y-[2px] font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-none m-0">
                    ESCOLHER PODER EXTRA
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
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar poder..."
              className="flex-1 rounded-none border border-green-900/80 bg-[#090a0b] px-3 py-1.5 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-green-500"
            />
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
                  className="!rounded-none bg-[#090a0b] border border-green-900/80"
                />
              </div>
            </div>
          </Collapse>
        </div>

        {/* Abas */}
        <div className="flex border-b border-green-900/70 bg-[#070a08]">
          {abas.map(aba => {
            const ativa = abaPrincipal === aba.id;
            return (
              <button
                key={aba.id}
                onClick={() => setAbaPrincipal(aba.id)}
                className={`relative min-w-[70px] flex-1 px-1 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  ativa
                    ? 'bg-green-950/25 text-white'
                    : 'text-zinc-500 hover:bg-[#0c120e] hover:text-zinc-300'
                }`}
              >
                {aba.label}
                {ativa && (
                  <motion.span
                    layoutId="modal-poderes-extra-tab-indicator"
                    transition={TAB_INDICATOR_TRANSITION}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-green-500"
                  />
                )}
              </button>
            );
          })}
        </div>

          {/* Sub Abas */}
          <div
            className={`grid shrink-0 transition-[grid-template-rows] duration-[180ms] ease-out ${
              abaPrincipal === 'utilidade' || abaPrincipal === 'combate' || abaPrincipal === 'trilhas'
                ? 'grid-rows-[1fr]'
                : 'grid-rows-[0fr] pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 border-b border-green-900/60 bg-[#0a0f0c] px-4 py-3">
                {subAbasClasses.map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => setSubAbaClasse(sub.id)}
                    className={`rounded-none px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-wider transition cursor-pointer border ${
                      subAbaClasse === sub.id
                        ? 'bg-green-950/60 text-green-300 border-green-500'
                        : 'bg-[#090a0b] text-zinc-500 border-green-900/60 hover:border-green-700 hover:text-zinc-300'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            className={`grid shrink-0 transition-[grid-template-rows] duration-[180ms] ease-out ${
              abaPrincipal === 'paranormais'
                ? 'grid-rows-[1fr]'
                : 'grid-rows-[0fr] pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 border-b border-green-900/60 bg-[#0a0f0c] px-4 py-3">
                <button
                  onClick={() => setSubAbaElemento(null)}
                  className={`rounded-none px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-wider transition cursor-pointer border ${
                    subAbaElemento === null
                      ? 'bg-green-950/60 text-green-300 border-green-500'
                      : 'bg-[#090a0b] text-zinc-500 border-green-900/60 hover:border-green-700 hover:text-zinc-300'
                  }`}
                >
                  Todos
                </button>
                {subAbasElementos.map(elem => {
                  const ativo = subAbaElemento === elem;
                  return (
                    <button
                      key={elem}
                      onClick={() => setSubAbaElemento(elem)}
                      className={`rounded-none px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-wider transition border cursor-pointer ${
                        ativo
                          ? (() => {
                              const elStr = elem.toLowerCase();
                              if (elStr.includes('medo')) return 'border-zinc-500 bg-zinc-200/80 text-zinc-950';
                              if (elStr.includes('sangue')) return 'border-red-900 bg-red-950/20 text-red-500';
                              if (elStr.includes('morte')) return 'border-zinc-700 bg-black/50 text-white';
                              if (elStr.includes('conhecimento')) return 'border-yellow-900 bg-yellow-950/20 text-yellow-500';
                              if (elStr.includes('energia')) return 'border-purple-900 bg-purple-950/20 text-purple-500';
                              return 'border-zinc-600 text-zinc-100';
                            })()
                          : 'border-green-900/60 bg-[#090a0b] text-zinc-500 hover:border-green-700 hover:text-zinc-300'
                      }`}
                    >
                      {elem}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

        {/* Lista */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto overflow-x-hidden p-4 custom-scrollbar">
                    {(() => {
            const renderTrilha = (trilha: any) => {
            const codigo = trilha.Codigo_Trilha;
            const estaExpandido = poderesExpandidos.includes(codigo);
            return (
              <div key={codigo} className="group relative flex flex-col">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 combat-card-outer p-[1px] transition-colors duration-200 ${
                    estaExpandido
                      ? 'bg-green-500/90'
                      : 'bg-green-900/75 group-hover:bg-green-500/75'
                  }`}
                >
                  <div
                    className={`h-full w-full combat-card-inner border-l-[3px] border-l-green-500/85 transition-colors duration-200 ${
                      estaExpandido
                        ? 'bg-[#0c120e]'
                        : 'bg-[#090c0a] group-hover:bg-[#0c120e]'
                    }`}
                  />
                </div>
                <div className="relative z-10 flex flex-col p-3.5 pl-4">
                <div
                  onClick={() => toggleExpandir(codigo)}
                  className="flex cursor-pointer items-center justify-between gap-3 transition"
                >
                  <div className="flex flex-col items-start gap-1.5">
                    <span className="font-bold text-zinc-100 group-hover:text-green-400 transition">{trilha.Nome_Trilha}</span>
                    <span className="relative inline-flex shrink-0">
                      <span
                        aria-hidden="true"
                        className="status-tag-rough bg-green-600 pointer-events-none absolute inset-0 translate-x-[2px] translate-y-[2px]"
                      />
                      <span className="status-tag-rough relative z-10 inline-flex items-center bg-white pl-2 pr-3 pt-[4px] pb-[2px] font-display text-[9px] font-bold uppercase tracking-wider leading-none text-zinc-950">
                        {trilha.Classe_Trilha}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] transition-transform duration-300 ${estaExpandido ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover:text-green-400'}`}>
                      ▼
                    </span>
                  </div>
                </div>
                <div className="flex flex-nowrap items-center gap-2 mt-auto overflow-hidden text-[11px] border-t border-green-900/40 pt-2 mt-3">
                  <div className="flex flex-wrap items-center justify-end gap-3 w-full">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Adicionar a trilha inteira (4 poderes)
                        [10, 40, 65, 99].forEach(nex => {
                          onEscolher({
                            codigo_poder: Date.now() + nex,
                            Nome: `${trilha.Nome_Trilha} - ${(trilha as any)[`Nome_Habilidade_${nex}`]}`,
                            Descricao: (trilha as any)[`Descricao_Habilidade_${nex}`],
                            Tipo: 'Trilha',
                            Classe: trilha.Classe_Trilha,
                            Fonte: trilha.Fonte_Trilha,
                          } as Poder);
                        });
                        onClose();
                      }}
                      className="ml-auto shrink-0 px-3.5 py-1 border border-green-400 bg-green-500 text-zinc-950 hover:bg-green-400 font-mono font-black text-[10px] uppercase tracking-wider transition-colors active:scale-95 cursor-pointer"
                    >
                      Escolher Trilha Completa
                    </button>
                  </div>
                </div>

                <Collapse isOpen={estaExpandido}>
                  <div className="border-t border-green-900/40 px-4 py-3 mt-2 text-left">
                    <div className="mb-4 text-sm leading-relaxed text-zinc-200" dangerouslySetInnerHTML={{ __html: formatarDescricao(trilha.Descricao_Trilha) }} />
                    
                    {[10, 40, 65, 99].map(nexLvl => {
                      const habNameKey = `Nome_Habilidade_${nexLvl}` as keyof typeof trilha;
                      const habDescKey = `Descricao_Habilidade_${nexLvl}` as keyof typeof trilha;
                      const nomeHab = trilha[habNameKey] as string;
                      const descHab = trilha[habDescKey] as string;
                      
                      if (!nomeHab) return null;

                      return (
                        <div key={nexLvl} className="semi-card mb-2 border border-green-900/50 bg-[#060907] p-3">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-zinc-200 flex items-center gap-2 flex-wrap">
                              <span>
                                <span className="text-green-400">{regras['nex_experiencia'] ? `Nível ${calcularNivel(nexLvl)}` : `NEX ${nexLvl}%`}</span> - <span className="text-zinc-300">{nomeHab}</span>
                              </span>
                              <AutoBadge value={(trilha as any)[`Auto_${nexLvl}`]} compact />
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onEscolher({
                                  codigo_poder: Date.now() + nexLvl,
                                  Nome: `${trilha.Nome_Trilha} - ${nomeHab}`,
                                  Descricao: descHab,
                                  Tipo: 'Trilha',
                                  Classe: trilha.Classe_Trilha,
                                  Fonte: trilha.Fonte_Trilha,
                                } as Poder);
                                onClose();
                              }}
                              className="shrink-0 border border-green-500 bg-green-950/60 px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-green-300 transition hover:bg-green-500 hover:text-zinc-950 cursor-pointer"
                            >
                              Escolher
                            </button>
                          </div>
                          <div className="text-xs leading-relaxed text-zinc-200" dangerouslySetInnerHTML={{ __html: formatarDescricao(descHab) }} />
                        </div>
                      );
                    })}

                    {trilha.Especial_Trilha && (
                      <div className="mt-3 inline-block border border-purple-500/25 bg-purple-400/5 px-3 py-2 text-xs italic text-purple-400">
                        <strong>Especial:</strong> {trilha.Especial_Trilha}
                      </div>
                    )}

                    {trilha.Fonte_Trilha && (
                      <div className="mt-2 text-[0.6rem] font-semibold uppercase tracking-wider text-green-400/90">
                        Fonte: {trilha.Fonte_Trilha}
                      </div>
                    )}
                  </div>
                </Collapse>
                </div>
              </div>
            );
          };
            const renderPoder = (poder: any) => {
            const codigo = ('codigo_poder' in poder && poder.codigo_poder) ? poder.codigo_poder : poder.Nome;
            const ehParanormal = abaPrincipal === 'paranormais';
            const estaExpandido = poderesExpandidos.includes(codigo as number);
            
            const count = contextoPrereq ? contextoPrereq.poderes.filter(p => p.nome === poder.Nome.toLowerCase()).length : 0;
            const automaticoVal = ehParanormal 
              ? (count >= 1 ? (poder['Automatico?_Afinidade'] ?? poder['Automatico?']) : poder['Automatico?'])
              : poder.Automatico;
            let val = { atende: true, motivo: '' };
            if (contextoPrereq) {
              if (count >= 1 && ehParanormal && ('Pre_Codigo_Afinidade' in poder) && poder.Pre_Codigo_Afinidade) {
                val = verificarPreRequisitos(
                  { ...poder, PreRequisitos: (poder as any).PreRequisitosAfinidade || '', Pre_Codigo: poder.Pre_Codigo_Afinidade } as Poder,
                  contextoPrereq
                );
              } else {
                val = verificarPreRequisitos(poder as Poder, contextoPrereq);
              }
            }

            return (
              <div key={codigo} onClick={() => toggleExpandir(codigo as number)} className="group relative flex flex-col cursor-pointer min-h-[168px]">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 combat-card-outer p-[1px] transition-colors duration-200 ${
                    estaExpandido
                      ? 'bg-green-500/90'
                      : 'bg-green-900/75 group-hover:bg-green-500/75'
                  }`}
                >
                  <div
                    className={`h-full w-full combat-card-inner border-l-[3px] border-l-green-500/85 transition-colors duration-200 ${
                      estaExpandido
                        ? 'bg-[#0c120e]'
                        : 'bg-[#090c0a] group-hover:bg-[#0c120e]'
                    }`}
                  />
                </div>
                <div className={`relative z-10 flex flex-1 flex-col p-3.5 pl-4 overflow-hidden ${estaExpandido ? 'max-h-[3000px]' : 'max-h-[168px]'}`}>
                <div
                  className="flex items-start justify-between gap-3 mb-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-zinc-100 group-hover:text-green-400 transition select-none truncate">{poder.Nome}</span>
                    <AutoBadge value={automaticoVal} />
                    {ehParanormal && 'Elemento' in poder && poder.Elemento && (
                      <span
                        className={`inline-block px-1.5 py-px text-[9px] font-bold uppercase tracking-wider leading-tight ${
                          (() => {
                            const elStr = poder.Elemento!.toLowerCase();
                            if (elStr.includes('medo')) return 'bg-zinc-200/80 text-zinc-950 px-2';
                            if (elStr.includes('sangue')) return 'text-red-500';
                            if (elStr.includes('morte')) return 'bg-black/50 text-white px-2';
                            if (elStr.includes('conhecimento')) return 'text-yellow-500';
                            if (elStr.includes('energia')) return 'text-purple-500';
                            return 'text-zinc-400';
                          })()
                        }`}
                      >
                        {poder.Elemento}
                      </span>
                    )}
                    {!ehParanormal && 'Classe' in poder && poder.Classe && (
                      <span className="relative inline-flex shrink-0">
                        <span
                          aria-hidden="true"
                          className="status-tag-rough bg-green-600 pointer-events-none absolute inset-0 translate-x-[2px] translate-y-[2px]"
                        />
                        <span className="status-tag-rough relative z-10 inline-flex items-center bg-white pl-2 pr-3 pt-[4px] pb-[2px] font-display text-[9px] font-bold uppercase tracking-wider leading-none text-zinc-950">
                          {poder.Classe}
                        </span>
                      </span>
                    )}
                  </div>
                  <span className={`w-5 text-center text-[10px] flex-shrink-0 mt-0.5 transition-transform duration-300 ${estaExpandido ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover:text-green-400'}`}>▼</span>
                </div>

                <div className="flex-1 flex flex-col">
                  <Collapse isOpen={estaExpandido} previewHeight="4.5em">
                    <div className="mb-2 flex flex-col gap-1.5">
                      <p 
                        className="text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap select-none"
                        dangerouslySetInnerHTML={{ __html: formatarDescricao(poder.Descricao) }} 
                      />
                      {ehParanormal && 'Afinidade' in poder && poder.Afinidade && (
                        <p className="text-xs leading-relaxed text-zinc-200 select-none">
                          <strong className="text-green-400 font-bold">Afinidade:</strong>{' '}
                          <span dangerouslySetInnerHTML={{ __html: formatarDescricao(poder.Afinidade) }} />
                        </p>
                      )}
                    </div>
                  </Collapse>

                  {(poder.PreRequisitos || (ehParanormal && 'PreRequisitosAfinidade' in poder && poder.PreRequisitosAfinidade) || poder.Fonte) && (
                    <Collapse isOpen={estaExpandido}>
                      <div className="mt-1 text-left border-t border-green-900/40 pt-2 flex flex-col gap-2">
                        {poder.PreRequisitos && (
                          <div className="flex items-start gap-1.5 text-xs leading-snug">
                            {val.atende ? (
                              <LockOpen className="w-3.5 h-3.5 shrink-0 mt-[1px] text-white" strokeWidth={2.2} />
                            ) : (
                              <Lock className="w-3.5 h-3.5 shrink-0 mt-[1px] text-amber-300" strokeWidth={2.2} />
                            )}
                            <div className="flex flex-wrap items-baseline gap-x-1.5">
                              <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${val.atende ? 'text-white' : 'text-amber-300'}`}>
                                Pré-requisito:
                              </span>
                              <span className={val.atende ? 'text-zinc-200' : 'text-amber-100/90'}>
                                {formatarTextoPreRequisitos(poder.PreRequisitos, contextoPrereq.nomesPericias)}
                              </span>
                            </div>
                          </div>
                        )}

                        {ehParanormal && 'PreRequisitosAfinidade' in poder && poder.PreRequisitosAfinidade && (
                          <div className="flex items-start gap-1.5 text-xs leading-snug">
                            <Sparkles className="w-3.5 h-3.5 shrink-0 mt-[1px] text-purple-400" strokeWidth={2} />
                            <div className="flex flex-wrap items-baseline gap-x-1.5">
                              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-purple-400">
                                Pré-requisito (Afinidade):
                              </span>
                              <span className="text-zinc-200">{poder.PreRequisitosAfinidade}</span>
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
                  )}
                </div>

                <div className="flex flex-nowrap items-center gap-2 mt-auto text-[11px] border-t border-green-900/40 pt-2 shrink-0">
                  <div className="flex flex-wrap items-center justify-end gap-3 w-full">
                    {escolhendoElementoId != null && escolhendoElementoId === codigo ? (
                      <div className="flex flex-wrap gap-1 items-center bg-[#060907] p-1.5 border border-green-900/70">
                        <span className="text-[0.55rem] text-green-400/80 uppercase font-bold px-1 hidden sm:inline">Elemento:</span>
                        {['Sangue', 'Morte', 'Conhecimento', 'Energia'].map(elem => {
                          const valElem = verificarPreRequisitos(poder as Poder, contextoPrereq, elem);
                          const porElemento = contarElementosEscolhidosDoPoder(poder.Nome, contextoPrereq.poderes);
                          const elemKey = elem.toLowerCase();
                          const jaEscolhido = (porElemento[elemKey] || 0) >= 1;
                          const desabilitado = !valElem.atende || jaEscolhido;
                          return (
                            <button
                              key={elem}
                              disabled={desabilitado}
                              title={jaEscolhido ? 'Elemento já escolhido' : (valElem.motivo || '')}
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setEscolhendoElementoId(null); 
                                onEscolher(poder, elem); 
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
                        <button
                          onClick={(e) => { e.stopPropagation(); setEscolhendoElementoId(null); }}
                          className="ml-1 px-1 py-0.5 text-[0.6rem] font-bold text-zinc-500 hover:text-green-400 transition"
                        >
                          ✕
                        </button>
                      </div>
                    ) : escolhendoPericiaId != null && escolhendoPericiaId === codigo ? (
                      <div className="flex flex-wrap gap-1 items-center bg-[#060907] p-1.5 border border-green-900/70" onClick={e => e.stopPropagation()}>
                        <span className="text-[0.55rem] text-green-400/80 uppercase font-bold px-1 hidden sm:inline">Perícia:</span>
                        <CustomSelect
  value=""
  onChange={(val) => {
    const cod = Number(val);
    if (cod) {
      setEscolhendoPericiaId(null);
      onEscolher(poder, undefined, cod);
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
                          className="ml-1 px-1 py-0.5 text-[0.6rem] font-bold text-zinc-500 hover:text-green-400 transition"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const precisaRitual = (poder as any).Codigo_Regra === 35;
                          const isElemVaria = ehParanormal && 'Elemento' in poder && typeof poder.Elemento === 'string' && /^v[aá]ria$/i.test(poder.Elemento.trim()) && poder.Nome.toLowerCase() !== 'aprender ritual';
                          const precisaElemento = isElemVaria || poder.Nome.toLowerCase().includes('elemento') || ((poder as any).Descricao && (poder as any).Descricao.toLowerCase().includes('escolha um elemento')) || (poder as any).Codigo_Regra === 34 || (poder as any).Codigo_Regra === 36;
                          const precisaPericia = poder.Nome.toLowerCase().includes('perícia') || ((poder as any).Descricao && (poder as any).Descricao.toLowerCase().includes('escolha uma perícia')) || (poder as any).Codigo_Regra === 42 || (poder as any).Codigo_Regra === 68;
                          
                          if (precisaRitual) {
                            setEscolhendoRitualPoder(poder);
                          } else if (precisaElemento) {
                            setEscolhendoElementoId(codigo);
                          } else if (precisaPericia) {
                            setEscolhendoPericiaId(codigo);
                          } else {
                            onEscolher(poder);
                            onClose();
                          }
                        }}
                        className="ml-auto shrink-0 px-3.5 py-1 border border-green-400 bg-green-500 text-zinc-950 hover:bg-green-400 font-mono font-black text-[10px] uppercase tracking-wider transition-colors active:scale-95 cursor-pointer"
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
              <div className="flex flex-col md:flex-row gap-3 items-start">
                <div className="flex flex-col gap-3 w-full md:w-1/2 flex-1 min-w-0">
                  {abaPrincipal === 'trilhas'
                    ? trilhasFiltradas.filter((_, i) => i % 2 === 0).map(renderTrilha)
                    : listaFiltrada.filter((_, i) => i % 2 === 0).map(renderPoder)}
                </div>
                <div className="flex flex-col gap-3 w-full md:w-1/2 flex-1 min-w-0">
                  {abaPrincipal === 'trilhas'
                    ? trilhasFiltradas.filter((_, i) => i % 2 !== 0).map(renderTrilha)
                    : listaFiltrada.filter((_, i) => i % 2 !== 0).map(renderPoder)}
                </div>
              </div>
            );
          })()}
          
          
          {abaPrincipal !== 'trilhas' && listaFiltrada.length === 0 && (
            <div className="py-10 text-center text-zinc-500">
              Nenhum poder encontrado nesta categoria.
            </div>
          )}
          
          {abaPrincipal === 'trilhas' && trilhasFiltradas.length === 0 && (
            <div className="py-10 text-center text-zinc-500">
              Nenhuma trilha encontrada nesta categoria.
            </div>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
      {escolhendoRitualPoder && (
        <ModalEscolherRitualAprendido
          isOpen={true}
          onClose={() => setEscolhendoRitualPoder(null)}
          onSelect={(ritualNome) => {
            const nomeCustomizado = `${escolhendoRitualPoder.Nome} (${ritualNome})`;
            onEscolher(escolhendoRitualPoder, ritualNome, undefined, nomeCustomizado);
            setEscolhendoRitualPoder(null);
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
};
