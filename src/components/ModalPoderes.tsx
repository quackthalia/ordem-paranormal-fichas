import { Collapse } from './Collapse';
import React, { useRef, useMemo, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, LockOpen, Sparkles } from 'lucide-react';
import {
  MODAL_BACKDROP_MOTION,
  MODAL_PANEL_MOTION,
  TAB_INDICATOR_TRANSITION,
} from '../utils/modalAnimations';
import { useRPG } from '../context/RPGContext';
import { usePoderesFiltrados, contarElementosEscolhidosDoPoder } from '../hooks/usePoderes';
import { InputOtimizado } from './InputOtimizado';
import { CustomSelect } from './CustomSelect';
import { AutoBadge } from './AutoBadge';
import { ToolbarFormato } from './ToolbarFormato';
import { ModalEscolherRitualAprendido } from './ModalEscolherRitualAprendido';
import type { AbaModalPoderes, Poder } from '../types';
import { verificarPreRequisitos, formatarTextoPreRequisitos } from '../utils/preRequisitos';
import type { ContextoPreRequisitos } from '../utils/preRequisitos';
import { sortPorElementoENome, calcularNivel, getElementoButtonHoverClass } from '../utils/rpgRules';

const PATAMARES_COMBATE = [15, 25, 35, 45, 55, 65, 75, 85, 95];

// ═══════════════════════════════════════
// CORES DOS ELEMENTOS
// ═══════════════════════════════════════
const CORES_ELEMENTOS: Record<string, string> = {
  sangue: '#b31717',
  conhecimento: '#b07902',
  energia: '#af27d9',
  morte: '#000000',
  medo: '#ffffff',
  varia: '#888888',
};

const ELEMENTOS = ['Sangue', 'Morte', 'Conhecimento', 'Energia', 'Varia'];

function obterCorBadge(elemento: string): string {
  return CORES_ELEMENTOS[elemento.toLowerCase()] || '#666';
}

function obterCorTexto(elemento: string): string {
  const e = elemento.toLowerCase();
  if (e === 'medo') return '#000000';
  return '#ffffff';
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
  resultado = resultado.replace(/\+\+([\s\S]*?)\+\+/g, '<span class="semi-auto-part">$1</span>');
  resultado = resultado.replace(/\n/g, '<br />');
  return resultado;
}

/** Card de poder (reutilizado) */
const PoderCard = React.memo(function PoderCard({
  poder,
  ehParanormal,
  paranormalData,
  estaExpandido,
  onToggle,
  onEscolher,
  contextoPrereq,
  todosPoderesEscolhidos,
  afinidadeAtiva,
  afinidadeEscolhida,
}: {
  poder: { codigo_poder: number; Nome: string; Descricao: string; PreRequisitos: string; Fonte: string; Pre_Codigo?: number | null; Tipo?: string; Classe?: string | null; Codigo_Regra?: number; Automatico?: string | null; };
  ehParanormal: boolean;
  paranormalData?: {
    Elemento?: string;
    Afinidade?: string;
    PreRequisitosAfinidade?: string;
    Pre_Codigo_Afinidade?: number | null;
    'Automatico?'?: string | null;
    'Automatico?_Afinidade'?: string | null;
  };
  estaExpandido: boolean;
  onToggle: () => void;
  onEscolher: (elementoEscolhido?: string, periciaEscolhida?: number) => void;
  contextoPrereq?: ContextoPreRequisitos;
  todosPoderesEscolhidos?: { nome: string; elemento?: string }[];
  afinidadeAtiva?: boolean;
  afinidadeEscolhida?: string | null;
}) {
  const count = contextoPrereq ? contextoPrereq.poderes.filter(p => p.nome === poder.Nome.toLowerCase()).length : 0;
  
  let val = { atende: true, motivo: '' };
  if (contextoPrereq) {
    if (count >= 1 && ehParanormal && paranormalData?.Pre_Codigo_Afinidade) {
      val = verificarPreRequisitos(
        { ...poder, PreRequisitos: paranormalData.PreRequisitosAfinidade || '', Pre_Codigo: paranormalData.Pre_Codigo_Afinidade } as Poder,
        contextoPrereq
      );
    } else {
      val = verificarPreRequisitos(poder as Poder, contextoPrereq);
    }
  }

  const precisaEscolherRitual = poder.Codigo_Regra === 35;
  const rituaisAprendidos = contextoPrereq?.rituaisAprendidos || [];
  
  // Mapeamos os IDs aprendidos para seus respectivos nomes!
  const rituaisAprendidosNomes = rituaisAprendidos.map(ra => {
    const r = (contextoPrereq?.rituais || []).find((rt: any) => rt.Codigo_Ritual === ra.codigo_ritual);
    return ra.customNome || (r ? r.Nome_Ritual : String(ra.codigo_ritual));
  });

  const isElementoVaria = ehParanormal && !!paranormalData?.Elemento && /^v[aá]ria$/i.test(paranormalData.Elemento.trim()) && poder.Nome.toLowerCase() !== 'aprender ritual';
  const precisaEscolherElemento = isElementoVaria || poder.Nome.toLowerCase().includes('elemento') || (poder.Descricao && poder.Descricao.toLowerCase().includes('escolha um elemento')) || poder.Codigo_Regra === 34 || poder.Codigo_Regra === 36;
  const [escolhendoElemento, setEscolhendoElemento] = useState(false);
  const elementosJaEscolhidos = useMemo(
    () => contarElementosEscolhidosDoPoder(poder.Nome, todosPoderesEscolhidos || contextoPrereq?.poderes || []),
    [poder.Nome, todosPoderesEscolhidos, contextoPrereq?.poderes]
  );

  const bloqueado = !val.atende || (precisaEscolherRitual && rituaisAprendidos.length === 0);
  const blockMotivo = !val.atende ? val.motivo : (precisaEscolherRitual && rituaisAprendidos.length === 0) ? 'Você não possui nenhum ritual aprendido.' : '';

  const precisaEscolherPericia = poder.Nome.toLowerCase().includes('perícia') || (poder.Descricao && poder.Descricao.toLowerCase().includes('escolha uma perícia'));
  const [escolhendoPericia, setEscolhendoPericia] = useState(false);
  
  const automaticoVal = ehParanormal && paranormalData
    ? (count >= 1 ? (paranormalData['Automatico?_Afinidade'] ?? paranormalData['Automatico?']) : paranormalData['Automatico?'])
    : poder.Automatico;
  const periciasDisponiveis = contextoPrereq ? Object.entries(contextoPrereq.nomesPericias).map(([id, nome]) => ({ id: Number(id), nome })).sort((a,b) => a.nome.localeCompare(b.nome)) : [];

  return (
    <div
      onClick={onToggle}
      className="group relative flex flex-col cursor-pointer min-h-[168px]"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 combat-card-outer p-[1px] transition-colors duration-200 ${
          estaExpandido
            ? 'bg-green-500/90'
            : 'bg-green-900/75 group-hover:bg-green-500/75'
        }`}
      >
        <div
          className={`h-full w-full combat-card-inner transition-colors duration-200 ${
            estaExpandido
              ? 'bg-[#0c120e]'
              : 'bg-[#090c0a] group-hover:bg-[#0c120e]'
          }`}
        />
      </div>
      <div className="relative z-10 flex flex-1 flex-col p-3.5 overflow-hidden">
      <div
        className="flex items-start justify-between gap-3 mb-2"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-zinc-100 group-hover:text-green-400 transition select-none truncate">{poder.Nome}</span>
          <AutoBadge value={automaticoVal} />
          {ehParanormal && paranormalData?.Elemento && (
            <span
              className={`inline-block px-1.5 py-px text-[9px] font-bold uppercase tracking-wider leading-tight ${
                (() => {
                  const elStr = paranormalData.Elemento!.toLowerCase();
                  if (elStr.includes('medo')) return 'bg-zinc-200/80 text-zinc-950 px-2';
                  if (elStr.includes('sangue')) return 'text-red-500';
                  if (elStr.includes('morte')) return 'bg-black/50 text-white px-2';
                  if (elStr.includes('conhecimento')) return 'text-yellow-500';
                  if (elStr.includes('energia')) return 'text-purple-500';
                  return 'text-zinc-400';
                })()
              }`}
            >
              {paranormalData.Elemento}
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
            {ehParanormal && paranormalData?.Afinidade && (
              <p className="text-xs leading-relaxed text-zinc-200 select-none">
                <strong className="text-green-400 font-bold">Afinidade:</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: formatarDescricao(paranormalData.Afinidade) }} />
              </p>
            )}
          </div>
        </Collapse>

        {(poder.PreRequisitos || (ehParanormal && paranormalData?.PreRequisitosAfinidade) || poder.Fonte) && (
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
                      {contextoPrereq ? formatarTextoPreRequisitos(poder.PreRequisitos, contextoPrereq.nomesPericias) : poder.PreRequisitos}
                    </span>
                  </div>
                </div>
              )}

              {ehParanormal && paranormalData?.PreRequisitosAfinidade && (
                <div className="flex items-start gap-1.5 text-xs leading-snug">
                  <Sparkles className="w-3.5 h-3.5 shrink-0 mt-[1px] text-purple-400" strokeWidth={2} />
                  <div className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-purple-400">
                      Pré-requisito (Afinidade):
                    </span>
                    <span className="text-zinc-200">{paranormalData.PreRequisitosAfinidade}</span>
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
        <div className="ml-auto flex items-center gap-2">
          {escolhendoElemento ? (
            <div className="flex flex-wrap gap-1 items-center bg-[#060907] p-1.5 border border-green-900/70">
              <span className="text-[0.55rem] text-green-400/80 uppercase font-bold px-1 hidden sm:inline">Elemento:</span>
              {['Sangue', 'Morte', 'Conhecimento', 'Energia'].map(elem => {
                const valElem = contextoPrereq ? verificarPreRequisitos(poder as Poder, contextoPrereq, elem) : { atende: true };
                const elemKey = elem.toLowerCase();
                const limiteElem = ehParanormal && afinidadeAtiva && afinidadeEscolhida?.toLowerCase() === elemKey ? 2 : 1;
                const jaEscolhido = (elementosJaEscolhidos[elemKey] || 0) >= limiteElem;
                const desabilitado = !valElem.atende || jaEscolhido;
                return (
                  <button
                    key={elem}
                    disabled={desabilitado}
                    title={jaEscolhido ? 'Elemento já escolhido' : (valElem.motivo || '')}
                    onClick={(e) => { e.stopPropagation(); setEscolhendoElemento(false); onEscolher(elem); }}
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
                onClick={(e) => { e.stopPropagation(); setEscolhendoElemento(false); }}
                className="ml-1 px-1 py-0.5 text-[0.6rem] font-bold text-zinc-500 hover:text-green-400 transition"
              >
                ✕
              </button>
            </div>
          ) : escolhendoPericia ? (
            <div className="flex flex-wrap gap-1 items-center bg-[#060907] p-1.5 border border-green-900/70" onClick={e => e.stopPropagation()}>
              <span className="text-[0.55rem] text-green-400/80 uppercase font-bold px-1 hidden sm:inline">Perícia:</span>
              <CustomSelect
  value=""
  onChange={(val) => {
    const cod = Number(val);
    if (cod) {
      setEscolhendoPericia(false);
      onEscolher(undefined, cod);
    }
  }}
  options={[
    { value: '', label: 'Escolher...' },
    ...periciasDisponiveis.map(p => {
      const valPericia = contextoPrereq ? verificarPreRequisitos(poder as Poder, contextoPrereq, undefined, p.id) : { atende: true };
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
                onClick={(e) => { e.stopPropagation(); setEscolhendoPericia(false); }}
                className="ml-1 px-1 py-0.5 text-[0.6rem] font-bold text-zinc-500 hover:text-green-400 transition"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              disabled={bloqueado}
              title={blockMotivo || ''}
              onClick={(e) => { 
                e.stopPropagation(); 
                if (precisaEscolherElemento) {
                  setEscolhendoElemento(true);
                } else if (precisaEscolherPericia) {
                  setEscolhendoPericia(true);
                } else {
                  onEscolher(); 
                }
              }}
              className={`px-3.5 py-1 font-mono font-black text-[10px] uppercase tracking-wider transition-colors border ${bloqueado ? 'border-zinc-800 bg-zinc-900/60 text-zinc-600 cursor-not-allowed' : 'border-green-400 bg-green-500 text-zinc-950 hover:bg-green-400 active:scale-95 cursor-pointer'}`}
            >
              Escolher
            </button>
          )}
        </div>
      </div>
      </div>
    </div>
  );
});

export const ModalPoderes: React.FC<{ modo?: 'editar' | 'escolher' }> = ({ modo }) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const {
    nexModalAberto, setNexModalAberto,
    abaModalPoderes, setAbaModalPoderes,
    tipoModalPoderes,
    serventeElementoPrimario,
    classe,
    poderesHook,
    poderesModalExpandidos, setPoderesModalExpandidos,
    nexPoderEditando, setNexPoderEditando,
    nomeEditando, setNomeEditando,
    descricaoEditando,
    afinidadeEditando,
    atributos,
    bonusAtributos,
    afinidadeEscolhida,
    afinidadeAtiva,
    regras,
    periciasHook,
    nex,
    nivel,
    trilhasHook,
    rituaisHook,
    origensHook,
  } = useRPG();

  const contextoPrereq = useMemo(() => {
    const slotNex = typeof nexModalAberto === 'number'
      ? (nexModalAberto >= 1000 ? nexModalAberto - 1000 : nexModalAberto)
      : nexModalAberto === 'extra_monstruoso_ocult_40'
        ? 40
        : nexModalAberto === 'extra_servente_65'
          ? 65
          : null;

    const getKeyNex = (k: string): number | null => {
      if (k === 'extra_regra1') return 0;
      if (k === 'extra_monstruoso_ocult_40') return 40;
      if (k === 'extra_servente_65') return 65;
      const num = parseInt(k, 10);
      if (!isNaN(num) && String(num) === k) {
        return num >= 1000 ? num - 1000 : num;
      }
      return null;
    };

    const poderesArray: { nome: string; elemento?: string; categoria?: string; codigoRegra?: number | null; periciaEscolhidaNome?: string }[] = Object.entries(poderesHook.poderesEscolhidos)
      .filter(([key]) => {
        if (String(key) === String(nexModalAberto)) return false;
        if (slotNex !== null) {
          const kNex = getKeyNex(String(key));
          if (kNex !== null && kNex >= slotNex) return false;
        }
        return true;
      })
      .map(([, p]) => ({
        nome: p.nome.trim().toLowerCase(),
        elemento: p.elemento,
        categoria: p.categoria,
        codigoRegra: p.codigoRegra,
        periciaEscolhidaNome: p.periciaEscolhidaNome
      }));
    
    if (poderesHook.poderClasse) {
      poderesArray.push({ nome: poderesHook.poderClasse.Nome.trim().toLowerCase() });
    }
    if (classe === 'Especialista') {
      poderesArray.push({ nome: 'eclético' });
      const nexAtualEsp = regras['nex_experiencia'] ? (nivel >= 20 ? 99 : nivel * 5) : nex;
      if (nexAtualEsp >= 40) poderesArray.push({ nome: 'engenhosidade' });
    }
    if (origensHook.origemSelecionada?.Nome_Poder) {
      poderesArray.push({ nome: origensHook.origemSelecionada.Nome_Poder.trim().toLowerCase() });
    }

    const nexEfetivoAtual = regras['nex_experiencia'] ? (nivel >= 20 ? 99 : nivel * 5) : nex;
    const nexEfetivoTrilha = slotNex !== null ? slotNex : nexEfetivoAtual;
    if (trilhasHook.trilhaSelecionada) {
      const t = trilhasHook.trilhaSelecionada;
      if (nexEfetivoTrilha >= 10 && t.Nome_Habilidade_10) poderesArray.push({ nome: t.Nome_Habilidade_10.trim().toLowerCase() });
      if (nexEfetivoTrilha >= 40 && t.Nome_Habilidade_40) poderesArray.push({ nome: t.Nome_Habilidade_40.trim().toLowerCase() });
      if (nexEfetivoTrilha >= 65 && t.Nome_Habilidade_65) poderesArray.push({ nome: t.Nome_Habilidade_65.trim().toLowerCase() });
      if (nexEfetivoTrilha >= 99 && t.Nome_Habilidade_99) poderesArray.push({ nome: t.Nome_Habilidade_99.trim().toLowerCase() });
    }
    if (trilhasHook.versatilidadeSelecionada?.Nome_Habilidade_10 && nexEfetivoAtual >= 50) {
      poderesArray.push({ nome: trilhasHook.versatilidadeSelecionada.Nome_Habilidade_10.trim().toLowerCase() });
    }

    const nexContexto = slotNex !== null
      ? slotNex
      : (regras['nex_experiencia'] ? (nivel >= 20 ? 99 : nivel * 5) : nex);
    const nivelContexto = slotNex !== null
      ? calcularNivel(slotNex)
      : nivel;

    return {
      atributos,
      nex: nexContexto,
      nivel: nivelContexto,
      pericias: periciasHook.pericias,
      nomesPericias: periciasHook.nomesPericias,
      poderes: poderesArray,
      origem: origensHook.origemSelecionada?.nome_origem,
      grupo_origem: origensHook.origemSelecionada?.Codigo_Grupo || null,
      rituaisAprendidos: rituaisHook.rituaisAprendidos,
      rituais: rituaisHook.rituais,
      regras
    };
  }, [atributos, classe, nex, nivel, nexModalAberto, periciasHook.pericias, periciasHook.nomesPericias, poderesHook.poderesEscolhidos, poderesHook.poderClasse, trilhasHook.trilhaSelecionada, trilhasHook.versatilidadeSelecionada, rituaisHook.rituaisAprendidos, rituaisHook.rituais, origensHook.origemSelecionada, regras]);

  const editorRef = useRef<HTMLDivElement>(null);
  const afinidadeRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [subAbaElemento, setSubAbaElemento] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [filtroFonte, setFiltroFonte] = useState<string>('Todas');
  const [mostrarFiltrosAvancados, setMostrarFiltrosAvancados] = useState(false);
  
  const [ritualModalAbertoPara, setRitualModalAbertoPara] = useState<{
    poder: Poder;
    categoria: 'utilidade' | 'combate' | 'gerais' | 'paranormais' | 'trilha';
  } | null>(null);

  const scrollPositions = useRef<Record<string, number>>({
    classe: 0, combate: 0, gerais: 0, paranormais: 0,
  });

  const {
    listaPoderesUtilidade,
    poderesParanormais,
    escolherPoder,
    editarPoder,
  } = poderesHook;

  const listaFiltradaBase = usePoderesFiltrados(
    listaPoderesUtilidade,
    poderesParanormais || [],
    abaModalPoderes,
    classe,
    poderesHook.poderesEscolhidos,
    atributos.INT + bonusAtributos.INT,
    afinidadeEscolhida,
    afinidadeAtiva
  );

  const listaFiltrada = useMemo(() => {
    let filtrada = listaFiltradaBase.filter((poder: any) => {
      if (regras['nex_experiencia'] && poder.Nome?.trim().toLowerCase() === 'transcender') {
        return false;
      }

      if (abaModalPoderes === 'paranormais') {
        if (nexModalAberto === 'extra_servente_65') {
          const elemFiltro = serventeElementoPrimario || 'Sangue';
          if (poder.Elemento?.toLowerCase() !== elemFiltro.toLowerCase()) return false;
        } else if (subAbaElemento) {
          if (poder.Elemento?.toLowerCase() !== subAbaElemento.toLowerCase()) return false;
        }
      }

      if (filtroFonte !== 'Todas') {
        const fonte = ((poder as any).Fonte || '').trim().toLowerCase();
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
        if (!poder.Nome.toLowerCase().includes(lower)) return false;
      }

      return true;
    });

    if (abaModalPoderes === 'paranormais') {
      return [...filtrada].sort((a: any, b: any) => sortPorElementoENome(a, b, p => p?.Elemento, p => p?.Nome));
    }
    
    return filtrada;
  }, [listaFiltradaBase, abaModalPoderes, subAbaElemento, busca, filtroFonte, nexModalAberto, serventeElementoPrimario, regras]);

  useEffect(() => { setSubAbaElemento(null); }, [abaModalPoderes]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [abaModalPoderes, subAbaElemento]);

  const ehCombate = nexModalAberto !== null && PATAMARES_COMBATE.includes(nexModalAberto);

  const abasDisponiveis = useMemo((): [AbaModalPoderes, string][] => {
    if (nexModalAberto === 'extra_monstruoso_ocult_40') {
      return [
        ['classe', 'Poderes de Utilidade'],
        ['combate', 'Poderes de Combate'],
        ['gerais', 'Poderes Gerais'],
      ];
    }
    if ((nexModalAberto !== null && typeof nexModalAberto === 'number' && nexModalAberto > 1000) || nexModalAberto === 'extra_regra1' || nexModalAberto === 'extra_servente_65' || (typeof nexModalAberto === 'string' && nexModalAberto.startsWith('extra_dedo_decepado'))) {
      return [['paranormais', 'Poderes Paranormais']];
    }

    const base: [AbaModalPoderes, string][] = [
      ['gerais', 'Poderes Gerais'],
    ];
    
    if (!regras['nex_experiencia']) {
      base.push(['paranormais', 'Poderes Paranormais']);
    }

    if (ehCombate) return [['combate', 'Poderes de Combate'], ...base];
    return [['classe', 'Poderes de Utilidade'], ...base];
  }, [ehCombate, regras, nexModalAberto]);

  useEffect(() => {
    if (!abasDisponiveis.some(([aba]) => aba === abaModalPoderes)) {
      setAbaModalPoderes(abasDisponiveis[0][0]);
    }
  }, [abasDisponiveis, abaModalPoderes, setAbaModalPoderes]);

  useEffect(() => {
    if (nexModalAberto !== null) {
      setBusca('');
      setFiltroFonte('Todas');
      setMostrarFiltrosAvancados(false);
      setSubAbaElemento(null);
      setPoderesModalExpandidos([]);
    }
    return () => {
      setPoderesModalExpandidos([]);
    };
  }, [nexModalAberto, setPoderesModalExpandidos]);

  useEffect(() => {
    setPoderesModalExpandidos([]);
  }, [abaModalPoderes, subAbaElemento, setPoderesModalExpandidos]);

  const handleTabChange = useCallback((aba: AbaModalPoderes) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    setPoderesModalExpandidos([]);
    setAbaModalPoderes(aba);
  }, [setAbaModalPoderes, setPoderesModalExpandidos]);

  const ultimoNexEditandoRef = useRef(nexPoderEditando);
  if (nexPoderEditando !== null) {
    ultimoNexEditandoRef.current = nexPoderEditando;
  }

  const isModoEditar = modo ? modo === 'editar' : nexPoderEditando !== null;

  if (isModoEditar) {
      const nexEditAtual = nexPoderEditando ?? ultimoNexEditandoRef.current;
      const poderSendoEditadoNome = (nexEditAtual !== null ? poderesHook.poderesEscolhidos[nexEditAtual]?.nome : undefined) || poderesHook.poderesExtras?.find(p => p.id === nexEditAtual)?.nome || nomeEditando;
      const ehParanormalEditando = (poderesParanormais || []).some(p => p.Nome.toLowerCase() === poderSendoEditadoNome.toLowerCase());
    return (
      <motion.div
        {...MODAL_BACKDROP_MOTION}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        <div className="absolute inset-0 backdrop-blur-sm bg-black/75 transition-opacity" onClick={() => setNexPoderEditando(null)} />
        <motion.div 
          {...MODAL_PANEL_MOTION}
          className="relative w-full max-w-4xl iris-frame bg-[#080b09] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" 
          onClick={e => e.stopPropagation()}
        >
          <div className="flex flex-shrink-0 items-center justify-between border-b border-green-900/70 bg-[#0a0f0c] px-6 py-4">
            <div className="flex items-end">
              <div className="relative shrink-0">
                <div
                  aria-hidden="true"
                  className="status-tab-rough-1 iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                />
                <div className="status-tab-rough-1 relative z-10 bg-white pl-3.5 pr-6 py-1.5 select-none inline-flex items-center">
                  <h2 className="block translate-y-[2px] font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-none m-0">
                    EDITAR PODER — {typeof nexEditAtual === 'number' ? (regras['nex_experiencia'] ? `NÍVEL ${calcularNivel(nexEditAtual)}` : `NEX ${nexEditAtual}%`) : 'PODER EXTRA'}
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
            <button
              onClick={() => setNexPoderEditando(null)}
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/60 bg-[#060b07] text-zinc-200 hover:border-green-400 hover:bg-green-500 hover:text-zinc-950 transition-colors cursor-pointer"
              title="Fechar"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar flex flex-col gap-5">
            
            <section className="flex flex-col gap-2">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-green-400/90">Nome do Poder</h4>
              <InputOtimizado
                value={nomeEditando}
                onChange={setNomeEditando}
                className="w-full rounded-none bg-[#090a0b] border border-green-900/80 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-all focus:border-green-500 hover:border-green-700"
              />
            </section>

            <section className="flex flex-col gap-2">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-green-400/90">Descrição</h4>
              <div className="overflow-hidden border border-green-900/80 bg-[#090a0b] focus-within:border-green-500 transition-all">
                <ToolbarFormato editorRef={editorRef as any} />
                <div
                  ref={(el) => {
                    editorRef.current = el;
                    if (el && !el.dataset.initialized) {
                      el.innerHTML = descricaoEditando;
                      el.dataset.initialized = 'true';
                    }
                  }}
                  contentEditable
                  className="w-full p-4 text-sm text-zinc-100 outline-none overflow-y-auto custom-scrollbar min-h-[120px] max-h-[250px] leading-relaxed"
                />
              </div>
            </section>

            {ehParanormalEditando && (
            <section className="flex flex-col gap-2">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-green-400/90">Afinidade</h4>
              <div className="overflow-hidden border border-green-900/80 bg-[#090a0b] focus-within:border-green-500 transition-all">
                <ToolbarFormato editorRef={afinidadeRef as any} />
                <div
                  ref={(el) => {
                    afinidadeRef.current = el;
                    if (el && !el.dataset.initialized) {
                      el.innerHTML = afinidadeEditando;
                      el.dataset.initialized = 'true';
                    }
                  }}
                  contentEditable
                  className="w-full p-4 text-sm text-zinc-100 outline-none overflow-y-auto custom-scrollbar min-h-[80px] max-h-[250px] leading-relaxed"
                />
              </div>
            </section>
            )}

          </div>

          <div className="flex flex-shrink-0 items-center justify-end gap-3 border-t border-green-900/70 bg-[#0a0f0c] px-6 py-4">
            <button
              onClick={() => setNexPoderEditando(null)}
              className="border border-zinc-700 bg-[#090a0b] px-5 py-2 text-xs font-bold uppercase tracking-widest text-zinc-300 hover:border-zinc-500 hover:text-white transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={() => {
                if (nexPoderEditando === null) return;
                const texto = editorRef.current?.innerHTML || '';
                const textoAfinidade = afinidadeRef.current?.innerHTML || '';
                editarPoder(nexPoderEditando, nomeEditando, texto, textoAfinidade);
                setNexPoderEditando(null);
              }}
              className="border border-green-500 bg-green-950/60 px-5 py-2 text-xs font-bold uppercase tracking-widest text-green-300 hover:bg-green-500 hover:text-zinc-950 transition-colors cursor-pointer"
            >
              Aplicar
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      {...MODAL_BACKDROP_MOTION}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-sans"
      onClick={() => setNexModalAberto(null)}
    >
      <motion.div
        {...MODAL_PANEL_MOTION}
        className="w-full max-w-4xl iris-frame bg-[#080b09] shadow-2xl overflow-hidden flex flex-col h-[90vh]"
        onClick={(e) => e.stopPropagation()}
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
                    ESCOLHER PODER — {typeof nexModalAberto === 'string' ? (nexModalAberto.startsWith('extra_dedo_decepado') ? 'DEDO DECEPADO' : nexModalAberto === 'extra_monstruoso_ocult_40' ? 'MONSTRUOSO 40%' : nexModalAberto === 'extra_servente_65' ? `SERVENTE 65% (${serventeElementoPrimario || 'SANGUE'})` : 'PODER EXTRA') : (regras['nex_experiencia'] ? `NÍVEL ${calcularNivel((nexModalAberto as number) > 1000 ? (nexModalAberto as number) - 1000 : (nexModalAberto as number))}` : `NEX ${nexModalAberto && (nexModalAberto as number) > 1000 ? (nexModalAberto as number) - 1000 : nexModalAberto}%`)}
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
              onClick={() => setNexModalAberto(null)}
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

        {abasDisponiveis.length > 1 && (
          <div className="flex border-b border-green-900/70 bg-[#070a08]">
            {abasDisponiveis.map(([aba, rotulo]) => {
              const ativa = abaModalPoderes === aba;
              return (
                <button
                  key={aba}
                  onClick={() => handleTabChange(aba)}
                  className={`relative min-w-[70px] flex-1 px-1 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    ativa
                      ? 'bg-green-950/25 text-white'
                      : 'text-zinc-500 hover:bg-[#0c120e] hover:text-zinc-300'
                  }`}
                >
                  {rotulo}
                  {ativa && (
                    <motion.span
                      layoutId="modal-poderes-tab-indicator"
                      transition={TAB_INDICATOR_TRANSITION}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-green-500"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div
          className={`grid shrink-0 transition-[grid-template-rows] duration-[180ms] ease-out ${
            abaModalPoderes === 'paranormais' && nexModalAberto !== 'extra_servente_65'
              ? 'grid-rows-[1fr]'
              : 'grid-rows-[0fr] pointer-events-none'
          }`}
        >
          <div className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-green-900/60 bg-[#0a0f0c] px-4 py-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-green-400/90">Elementos:</span>
              <button
                onClick={() => setSubAbaElemento(null)}
                className={`rounded-none px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer border ${
                  subAbaElemento === null
                    ? 'border-green-400 bg-green-500 text-zinc-950 font-black'
                    : 'bg-[#090a0b] text-zinc-500 border-green-900/60 hover:border-green-700 hover:text-zinc-300'
                }`}
              >
                Todos
              </button>
              {ELEMENTOS.map(elem => {
                const ativo = subAbaElemento === elem;
                return (
                  <button
                    key={elem}
                    onClick={() => setSubAbaElemento(elem)}
                    className={`rounded-none px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition border cursor-pointer ${
                      ativo
                        ? (() => {
                            const elStr = elem.toLowerCase();
                            if (elStr.includes('medo')) return 'border-white bg-zinc-100 text-zinc-950 font-black';
                            if (elStr.includes('sangue')) return 'border-red-500 bg-red-600 text-zinc-950 font-black';
                            if (elStr.includes('morte')) return 'border-zinc-400 bg-black text-white font-black';
                            if (elStr.includes('conhecimento')) return 'border-amber-300 bg-amber-400 text-zinc-950 font-black';
                            if (elStr.includes('energia')) return 'border-purple-400 bg-purple-500 text-zinc-950 font-black';
                            return 'border-zinc-300 bg-zinc-300 text-zinc-950 font-black';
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

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto overflow-x-hidden p-4 custom-scrollbar">
          {(() => {
            const renderedPoderes = listaFiltrada.map((poder: any) => {
              const estaExpandido = poderesModalExpandidos.includes(poder.codigo_poder);
              const pp = (poderesParanormais || []).find(
                (p: { Nome: string }) => p.Nome === poder.Nome
              );

              return (
                <PoderCard
                  key={poder.codigo_poder}
                  poder={{
                    codigo_poder: poder.codigo_poder,
                    Nome: poder.Nome,
                    Descricao: poder.Descricao,
                    PreRequisitos: poder.PreRequisitos || '',
                    Fonte: (poder as any).Fonte || pp?.Fonte || '',
                    Pre_Codigo: poder.Pre_Codigo,
                    Tipo: poder.Tipo,
                    Classe: poder.Classe,
                    Codigo_Regra: poder.Codigo_Regra,
                    Automatico: (poder as any).Automatico,
                  }}
                  contextoPrereq={contextoPrereq}
                  todosPoderesEscolhidos={Object.entries(poderesHook.poderesEscolhidos)
                    .filter(([k]) => String(k) !== String(nexModalAberto))
                    .map(([, pe]) => ({ nome: pe.nome, elemento: pe.elemento }))}
                  afinidadeAtiva={afinidadeAtiva}
                  afinidadeEscolhida={afinidadeEscolhida}
                  ehParanormal={!!pp}
                  paranormalData={pp ? {
                    Elemento: pp.Elemento,
                    Afinidade: pp.Afinidade,
                    PreRequisitosAfinidade: pp.PreRequisitosAfinidade || undefined,
                    Pre_Codigo_Afinidade: pp.Pre_Codigo_Afinidade,
                    'Automatico?': pp['Automatico?'],
                    'Automatico?_Afinidade': pp['Automatico?_Afinidade'],
                  } : undefined}
                  estaExpandido={estaExpandido}
                  onToggle={() => {
                    setPoderesModalExpandidos(prev =>
                      prev.includes(poder.codigo_poder)
                        ? prev.filter((id: number) => id !== poder.codigo_poder)
                        : [...prev, poder.codigo_poder]
                    );
                  }}
                  onEscolher={(elem, periciaId) => {
                    let categoria: 'utilidade' | 'combate' | 'gerais' | 'paranormais' | 'trilha' = tipoModalPoderes === 'combate' ? 'combate' : 'utilidade';
                    if (abaModalPoderes === 'combate') categoria = 'combate';
                    else if (abaModalPoderes === 'paranormais') categoria = 'paranormais';
                    
                    const nexEscolhido = nexModalAberto!;
                    const nomePericia = periciaId ? contextoPrereq.nomesPericias[periciaId] : undefined;

                    if (poder.Nome.toLowerCase() === 'aprender ritual') {
                      const isDedo = typeof nexEscolhido === 'string' && nexEscolhido.startsWith('extra_dedo_decepado');
                        escolherPoder(nexEscolhido, poder, categoria, elem, nomePericia, isDedo ? 'Dedo Decepado' : undefined);
                        if (isDedo) {
                          window.dispatchEvent(new CustomEvent('dedoDecepadoSelecionado', { detail: { poder, elemento: elem || poder.Elemento || 'Varia', poderId: nexEscolhido } }));
                        }
                      window.dispatchEvent(new CustomEvent('abrirModalRituais', { detail: { nex: nexEscolhido } }));
                      setNexModalAberto(null);
                    } else if (poder.Nome.toLowerCase() === 'especialista diletante' || poder.Codigo_Regra === 31 || (poder as any).codigo_regra === 31) {
                      const isDedo = typeof nexEscolhido === 'string' && nexEscolhido.startsWith('extra_dedo_decepado');
                        escolherPoder(nexEscolhido, poder, categoria, elem, nomePericia, isDedo ? 'Dedo Decepado' : undefined);
                        if (isDedo) {
                          window.dispatchEvent(new CustomEvent('dedoDecepadoSelecionado', { detail: { poder, elemento: elem || poder.Elemento || 'Varia', poderId: nexEscolhido } }));
                        }
                      window.dispatchEvent(new CustomEvent('abrirModalOutraClasse', { detail: { nex: nexEscolhido } }));
                      setNexModalAberto(null);
                    } else if (poder.Nome.toLowerCase().includes('flashback') || poder.Codigo_Regra === 32 || (poder as any).codigo_regra === 32) {
                      const isDedo = typeof nexEscolhido === 'string' && nexEscolhido.startsWith('extra_dedo_decepado');
                        escolherPoder(nexEscolhido, poder, categoria, elem, nomePericia, isDedo ? 'Dedo Decepado' : undefined);
                        if (isDedo) {
                          window.dispatchEvent(new CustomEvent('dedoDecepadoSelecionado', { detail: { poder, elemento: elem || poder.Elemento || 'Varia', poderId: nexEscolhido } }));
                        }
                      window.dispatchEvent(new Event('abrirModalOutraOrigem'));
                      setNexModalAberto(null);
                    } else if (poder.Nome.toLowerCase().trim() === 'dominar habilidade ritualística' || poder.Codigo_Regra === 37 || (poder as any).codigo_regra === 37) {
                      const isDedo = typeof nexEscolhido === 'string' && nexEscolhido.startsWith('extra_dedo_decepado');
                        escolherPoder(nexEscolhido, poder, categoria, elem, nomePericia, isDedo ? 'Dedo Decepado' : undefined);
                        if (isDedo) {
                          window.dispatchEvent(new CustomEvent('dedoDecepadoSelecionado', { detail: { poder, elemento: elem || poder.Elemento || 'Varia', poderId: nexEscolhido } }));
                        }
                      window.dispatchEvent(new CustomEvent('abrirModalDominarHabilidade', { detail: { nex: nexEscolhido } }));
                      setNexModalAberto(null);
                    } else if (poder.Codigo_Regra === 35) {
                      setRitualModalAbertoPara({ poder, categoria });
                    } else {
                      const isDedo = typeof nexEscolhido === 'string' && nexEscolhido.startsWith('extra_dedo_decepado');
                        escolherPoder(nexEscolhido, poder, categoria, elem, nomePericia, isDedo ? 'Dedo Decepado' : undefined);
                        if (isDedo) {
                          window.dispatchEvent(new CustomEvent('dedoDecepadoSelecionado', { detail: { poder, elemento: elem || poder.Elemento || 'Varia', poderId: nexEscolhido } }));
                        }
                      setNexModalAberto(null);
                    }
                  }}
                />
              );
            });

            return (
              <div className="flex flex-col md:flex-row gap-3 items-start">
                <div className="flex flex-col gap-3 w-full flex-1 min-w-[200px]">
                  {renderedPoderes.filter((_, i) => i % 2 === 0)}
                </div>
                <div className="flex flex-col gap-3 w-full flex-1 min-w-[200px]">
                  {renderedPoderes.filter((_, i) => i % 2 !== 0)}
                </div>
              </div>
            );
          })()}

          {listaFiltrada.length === 0 && (
            <div className="mt-5 text-center italic text-zinc-600 col-span-full">
              Nenhum poder encontrado.
            </div>
          )}
        </div>
      </motion.div>

      {/* Modal de Escolher Ritual Aprendido */}
      <AnimatePresence>
      {ritualModalAbertoPara && (
        <ModalEscolherRitualAprendido
          isOpen={true}
          onClose={() => setRitualModalAbertoPara(null)}
          onSelect={(ritualNome) => {
              const nexEscolhido = nexModalAberto!;
              const isDedo = typeof nexEscolhido === 'string' && nexEscolhido.startsWith('extra_dedo_decepado');
              
              // Localiza o ritual para pegar o elemento dele
              let elementoDoRitual = ritualNome;
              if (contextoPrereq?.rituaisAprendidos && contextoPrereq?.rituais) {
                const raMatch = contextoPrereq.rituaisAprendidos.find(ra => ra.customNome === ritualNome || (contextoPrereq.rituais.find(rt => rt.Codigo_Ritual === ra.codigo_ritual)?.Nome_Ritual === ritualNome));
                if (raMatch) {
                  const dbRitual = contextoPrereq.rituais.find(rt => rt.Codigo_Ritual === raMatch.codigo_ritual);
                  if (dbRitual && dbRitual.Elemento_Ritual) {
                    elementoDoRitual = raMatch.customProps?.normal?.Elemento_Ritual || raMatch.elemento_escolhido || dbRitual.Elemento_Ritual;
                  }
                }
              }

              const nomeCustomizado = `${ritualModalAbertoPara.poder.Nome} (${ritualNome})`;
              
              escolherPoder(nexEscolhido, ritualModalAbertoPara.poder, ritualModalAbertoPara.categoria, ritualNome, undefined, isDedo ? 'Dedo Decepado' : undefined, nomeCustomizado);
              if (isDedo) {
                window.dispatchEvent(new CustomEvent('dedoDecepadoSelecionado', { detail: { poder: ritualModalAbertoPara.poder, elemento: ritualNome || ritualModalAbertoPara.poder.Elemento || 'Varia', poderId: nexEscolhido } }));
              }
            setRitualModalAbertoPara(null);
            setNexModalAberto(null);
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
  );
};