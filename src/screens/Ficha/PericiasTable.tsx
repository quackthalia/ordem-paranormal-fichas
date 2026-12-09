import React from 'react';
import { useRPG } from '../../context/RPGContext';
import type { AtributoKey } from '../../types';
import { CustomSelect } from '../../components/CustomSelect';
import { BonusCondicionaisPanel, type ResumoDadoPericia } from './BonusCondicionaisPanel';
import { motion, AnimatePresence } from 'framer-motion';

// Cores por grau de treino: destreinado (0) → treinado (5) → veterano (10) → expert (15)
const COR_TREINO: Record<number, string> = {
  0: '!text-white',
  5: '!text-emerald-400',
  10: '!text-sky-400',
  15: '!text-amber-400',
};

const BORDA_TREINO: Record<number, string> = {
  0: 'border-zinc-500',
  5: 'border-emerald-400',
  10: 'border-sky-400',
  15: 'border-amber-400',
};

const KIT_TREINO: Record<number, string> = {
  5: 'bg-emerald-400',
  10: 'bg-sky-400',
  15: 'bg-amber-400',
};

/** Ícone indicador de quantidade de d20 (ex: 2[20]) antes de cada perícia, colorido conforme o grau de treino. */
function D20HexBadge({
  qtd,
  tintClass,
  corTexto,
  bloqueada,
  tooltip,
}: {
  qtd: number;
  tintClass?: string;
  corTexto: string;
  bloqueada?: boolean;
  tooltip?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-bold text-xs 2xl:text-sm leading-none select-none ${corTexto}`}
      title={tooltip || `${qtd}d20`}
    >
      <span className="tabular-nums">{qtd}</span>
      <span className={`relative isolate inline-flex items-center justify-center h-[16px] w-[14px] 2xl:h-[18px] 2xl:w-[16px] shrink-0 ${bloqueada ? 'opacity-40' : ''}`}>
        <img src="/d20-hex.png" alt="d20" className="h-full w-full object-contain block" />
        {tintClass && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 mix-blend-multiply ${tintClass}`}
            style={{
              maskImage: 'url(/d20-hex.png)',
              WebkitMaskImage: 'url(/d20-hex.png)',
              maskSize: 'contain',
              WebkitMaskSize: 'contain',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
            }}
          />
        )}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[8px] 2xl:text-[9px] font-black tracking-tighter !text-zinc-950 leading-none pt-[0.5px] -translate-x-[0.75px]">
          20
        </span>
      </span>
    </span>
  );
}

/** Ícone indicador de perícia (Kit ou Carga) colorido conforme o grau de treino. */
function PericiaFlagIcon({
  src,
  alt,
  tooltipTitle,
  tooltipBody,
  tintClass,
  bloqueada,
  sizeClass = 'h-3.5 2xl:h-4.5',
}: {
  src: string;
  alt: string;
  tooltipTitle: string;
  tooltipBody: string;
  tintClass?: string;
  bloqueada?: boolean;
  sizeClass?: string;
}) {
  return (
    <div className="group relative flex items-center shrink-0">
      <div className={`relative isolate cursor-help transition ${bloqueada ? 'opacity-35' : 'opacity-100 group-hover:brightness-110'}`}>
        <img src={src} alt={alt} className={`${sizeClass} w-auto object-contain block`} />
        {tintClass && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 mix-blend-multiply ${tintClass}`}
            style={{
              maskImage: `url(${src})`,
              WebkitMaskImage: `url(${src})`,
              maskSize: 'contain',
              WebkitMaskSize: 'contain',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
            }}
          />
        )}
      </div>
      <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 w-56 -translate-y-1/2 whitespace-normal font-normal opacity-0 transition-all duration-200 group-hover:opacity-100">
        <div className="rounded-md border border-zinc-700 bg-zinc-900/95 p-3 text-xs leading-relaxed text-zinc-400 shadow-2xl backdrop-blur-md">
          <p className="mb-1 font-bold uppercase tracking-wider text-zinc-200 text-[0.65rem]">
            {tooltipTitle}
          </p>
          <p>{tooltipBody}</p>
        </div>
        <div className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-zinc-700 bg-zinc-900" />
      </div>
    </div>
  );
}




const ProfissaoRow = React.memo(({ prof, idx, editingProfIndex, setEditingProfIndex, setProfissoes, regrasAtivas, limites, totais, nivel, onMudarTreinoProfissaoBase }) => {
  const [mounted, setMounted] = React.useState(false);
  const [closing, setClosing] = React.useState(false);
  const [localNome, setLocalNome] = React.useState(prof.nome || '');
  const [localOutros, setLocalOutros] = React.useState(prof.outros === 0 ? '' : String(prof.outros));

  React.useEffect(() => {
    setLocalNome(prof.nome || '');
  }, [prof.nome]);

  React.useEffect(() => {
    setLocalOutros(prof.outros === 0 ? '' : String(prof.outros));
  }, [prof.outros]);
  
  React.useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  const commitNome = () => {
    if (localNome !== prof.nome) {
      setProfissoes(prev => prev.map((p, i) => i === idx ? { ...p, nome: localNome } : p));
    }
    setEditingProfIndex(null);
  };

  const commitOutros = (valStr: string) => {
    const num = Number(valStr) || 0;
    if (num !== prof.outros) {
      setProfissoes(prev => prev.map((p, i) => i === idx ? { ...p, outros: num } : p));
    }
  };

  const handleRemove = () => {
    setClosing(true);
    setTimeout(() => {
      React.startTransition(() => {
        setProfissoes(prev => prev.filter((_, i) => i !== idx));
      });
    }, 300);
  };

  return (
    <div 
      className={`transition-all duration-300 ease-in-out ${(mounted && !closing) ? 'max-h-[100px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}
      style={{ transitionProperty: 'max-height, opacity' }}
    >
        <div className="flex items-center gap-2 mb-2 pt-1">
          {(() => {
            const isTrilhaProf = (prof as any).origem === 'trilha' || (prof as any).origem === 'trilha65';
            return (editingProfIndex === idx || prof.nome === '') && !isTrilhaProf ? (
              <input
                autoFocus
                value={localNome}
                onChange={e => setLocalNome(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitNome();
                  }
                }}
                onBlur={commitNome}
                placeholder="Nome da profissão..."
                className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-1.5 2xl:px-2 py-0.5 2xl:py-1 text-xs 2xl:text-sm text-zinc-100 outline-none focus:border-green-500 min-w-0"
              />
            ) : (
              <span 
                className={`flex-1 px-1.5 2xl:px-2 py-0.5 2xl:py-1 text-xs 2xl:text-sm font-normal truncate min-w-0 ${COR_TREINO[prof.treino] ?? 'text-white'} ${!isTrilhaProf ? 'cursor-pointer hover:opacity-75 transition-opacity' : ''}`}
                onClick={() => !isTrilhaProf && setEditingProfIndex(idx)}
              >
                {prof.nome}
              </span>
            );
          })()}
          
          <span className={`w-11 2xl:w-14 text-center font-bold text-xs 2xl:text-sm shrink-0 ${COR_TREINO[prof.treino] ?? 'text-white'}`}>
            ( {prof.treino + (prof.outros || 0)} )
          </span>

          <CustomSelect
            value={String(prof.treino)}
            onChange={val => {
              const novoValor = Number(val);
              if (idx === 0) {
                // A 1ª profissão é vinculada à linha principal de Profissão
                onMudarTreinoProfissaoBase?.(novoValor);
                return;
              }

              const isTrilhaProf = (prof as any).origem === 'trilha' || (prof as any).origem === 'trilha65';

              if (regrasAtivas) {
                if (isTrilhaProf && novoValor < 5) return;
                if (novoValor === 10 && nivel < 7) return;
                if (novoValor === 15 && nivel < 14) return;
                
                const currentTreino = prof.treino;
                let simTreinadas = totais.totalTreinadasUsadas;
                let simUpgrades = totais.totalUpgradesGastos;

                if (!isTrilhaProf) {
                  if (currentTreino >= 5) simTreinadas -= 1;
                  if (novoValor >= 5) simTreinadas += 1;
                }
                
                if (currentTreino === 10) simUpgrades -= 1;
                if (currentTreino === 15) simUpgrades -= 2;
                
                if (novoValor === 10) simUpgrades += 1;
                if (novoValor === 15) simUpgrades += 2;
                
                if (simTreinadas > limites.maxTreinadas) return;
                if (simUpgrades > limites.maxUpgrades) return;
              }
              setProfissoes(prev => prev.map((p, i) => i === idx ? { ...p, treino: novoValor } : p));
            }}
            options={[{value:'0',label:'0'},{value:'5',label:'5'},{value:'10',label:'10'},{value:'15',label:'15'}]}
            wrapperClassName="w-10 2xl:w-14 shrink-0"
            minDropdownWidth={56}
            className={`cursor-pointer border-b bg-transparent text-center font-bold outline-none !px-0 py-0.5 text-xs 2xl:text-sm ${COR_TREINO[prof.treino] ?? 'text-zinc-400'} ${BORDA_TREINO[prof.treino] ?? 'border-zinc-600'}`}
            hideIcon={true}
          />

          <input
            type="number"
            value={localOutros}
            placeholder="0"
            onChange={e => setLocalOutros(e.target.value)}
            onBlur={e => commitOutros(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                commitOutros((e.target as HTMLInputElement).value);
              }
            }}
            className={`w-8 2xl:w-11 border-b bg-transparent text-center font-bold outline-none text-xs 2xl:text-sm shrink-0 ${COR_TREINO[prof.treino] ?? 'text-zinc-400'} ${BORDA_TREINO[prof.treino] ?? 'border-zinc-600'}`}
          />
          
          {!((prof as any).origem === 'trilha' || (prof as any).origem === 'trilha65') && (
            <button
              onClick={handleRemove}
              className="text-zinc-600 hover:text-red-400 transition text-lg leading-none"
            >×</button>
          )}
        </div>
    </div>
  );
});


export const PericiasTable: React.FC = React.memo(() => {
  const { 
    periciasHook, regrasAtivas, setRegrasAtivas, regrasAutomaticasAtivas, protecoesHook, origensHook,
    trilhasHook, nivel, nex, regras, atributosFinais,
    jaTinhaPericiaTrilha, jaTinhaProfissaoTrilha, poderesExtras,
    poderesHook, temExorcista40, temMonstruoso10, temMonstruoso40, isMonstruosoAtivo10, isMonstruosoAtivo40, monstruosoElemento,
    bloquearIntimidacaoVampiro, bonusVestimentas
  } = useRPG();
  const { pericias, handleMudarPericia, limites, totais, profissoes, setProfissoes } = periciasHook;

  const [periciaAberta, setPericiaAberta] = React.useState<{ nome: string; descricao: string } | null>(null);
  const [modalModificadoresAberto, setModalModificadoresAberto] = React.useState(false);
  const [mostrarOpcoes, setMostrarOpcoes] = React.useState(false);
  const [profissaoExpandida, setProfissaoExpandida] = React.useState(false);
  const opcoesRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!mostrarOpcoes) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (opcoesRef.current && !opcoesRef.current.contains(e.target as Node)) {
        setMostrarOpcoes(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mostrarOpcoes]);

  React.useEffect(() => {
    if (!modalModificadoresAberto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalModificadoresAberto(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [modalModificadoresAberto]);

  const [editingProfIndex, setEditingProfIndex] = React.useState<number | null>(null);
  
  const effectiveNex = regras["nex_experiencia"] ? nivel * 5 : nex;
  const temOperacoesEspeciais = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 4 && effectiveNex >= 10) || (trilhasHook.versatilidadeSelecionada?.Codigo_Trilha === 4 && effectiveNex >= 50);
  const temGatuno = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 7 && effectiveNex >= 40);
  

  

  const bloquearLetras = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['e', 'E', '+', '-', '.', ','].includes(e.key)) {
      e.preventDefault();
    }
  };

  const temProtecaoLeve = protecoesHook?.protecoesInventario.some(p => p.equipado && p.protecao.Proficiencia?.toLowerCase().includes('leve')) || bonusVestimentas?.temProtecaoLeve || false;

  const formatarDescricaoHTML = (texto: string) => {
    let resultado = texto;
    // Formata *texto* como negrito
    resultado = resultado.replace(/\*(.*?)\*/g, '<strong class="text-zinc-100">$1</strong>');
    // Troca quebra de linha por tag <br/>
    resultado = resultado.replace(/\n/g, '<br/>');
    return resultado;
  };

  const { deltasDados, fontesDadosMap, resumoDadosPericias } = React.useMemo(() => {
    const periciaBonusTrilha = trilhasHook.trilhaSelecionada && jaTinhaPericiaTrilha
      ? (
          trilhasHook.trilhaSelecionada.Codigo_Trilha === 16 && poderesExtras['agente_secreto_pericia']
            ? poderesExtras['agente_secreto_pericia']
            : (trilhasHook.trilhaSelecionada.nome_pericia || trilhasHook.nomePericia(trilhasHook.trilhaSelecionada.Perícia_Trilha))
        )
      : null;

    const deltas: Record<string, number> = {};
    const fontesMap: Record<string, string[]> = {};
    const addDeltaDados = (periciaNome: string, delta: number, fonte: string) => {
      if (!delta) return;
      deltas[periciaNome] = (deltas[periciaNome] || 0) + delta;
      if (!fontesMap[periciaNome]) fontesMap[periciaNome] = [];
      fontesMap[periciaNome].push(`${delta > 0 ? `+${delta}` : delta} ${fonte}`);
    };

    if (periciaBonusTrilha) {
      addDeltaDados(periciaBonusTrilha, 1, trilhasHook.trilhaSelecionada?.Nome_Trilha || 'Trilha');
    }
    if (trilhasHook.trilhaSelecionada && trilhasHook.trilhaSelecionada.Codigo_Trilha !== 21 && jaTinhaProfissaoTrilha && trilhasHook.trilhaSelecionada.Profissao_Pericia) {
      addDeltaDados('Profissão', 1, trilhasHook.trilhaSelecionada.Nome_Trilha || 'Trilha');
    }
    if (regrasAutomaticasAtivas.has(33) && periciasHook.jaTinhaProfissao33) {
      addDeltaDados('Profissão', 1, 'Faz-Tudo');
    }
    if (temExorcista40 && poderesExtras['exorcista_opcao_40'] === 'dados') {
      addDeltaDados('Religião', 1, 'Exorcista 40%');
    }
    if (regrasAutomaticasAtivas.has(138)) {
      addDeltaDados('Intimidação', 2, 'Pose Estóica');
    }
    Object.values(poderesHook.poderesEscolhidos).forEach(poder => {
      if (poder.codigoRegra === 42 && poder.periciaEscolhidaNome) {
        addDeltaDados(poder.periciaEscolhidaNome, 1, poder.nome || 'Foco em Perícia');
      }
    });
    if (regrasAutomaticasAtivas.has(74)) {
      addDeltaDados('Intimidação', 1, 'Monstruoso 40%');
    }
    if (regrasAutomaticasAtivas.has(9)) {
      addDeltaDados('Diplomacia', -1, 'Mutação');
    }
    if (regrasAutomaticasAtivas.has(65)) {
      addDeltaDados('Intimidação', 2, 'Mais Bela Infestação');
      addDeltaDados('Diplomacia', -1, 'Mais Bela Infestação');
    }
    if (temMonstruoso10 && isMonstruosoAtivo10) {
      const penMonst = (temMonstruoso40 && isMonstruosoAtivo40) ? -2 : -1;
      const mapMonst: Record<string, [string, string]> = {
        Sangue: ['Ciências', 'Intuição'],
        Morte: ['Diplomacia', 'Enganação'],
        Conhecimento: ['Atletismo', 'Acrobacia'],
        Energia: ['Investigação', 'Percepção'],
      };
      const par = mapMonst[monstruosoElemento];
      if (par) {
        addDeltaDados(par[0], penMonst, 'Monstruoso');
        addDeltaDados(par[1], penMonst, 'Monstruoso');
      }
    }

    const resumo: ResumoDadoPericia[] = Object.entries(deltas)
      .filter(([, delta]) => delta !== 0)
      .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
      .map(([pericia, delta]) => ({
        pericia,
        delta,
        fontes: fontesMap[pericia] || [],
      }));

    return { deltasDados: deltas, fontesDadosMap: fontesMap, resumoDadosPericias: resumo };
  }, [
    trilhasHook.trilhaSelecionada,
    jaTinhaPericiaTrilha,
    jaTinhaProfissaoTrilha,
    poderesExtras,
    regrasAutomaticasAtivas,
    periciasHook.jaTinhaProfissao33,
    temExorcista40,
    poderesHook.poderesEscolhidos,
    temMonstruoso10,
    isMonstruosoAtivo10,
    temMonstruoso40,
    isMonstruosoAtivo40,
    monstruosoElemento,
  ]);

  return (
    <div className="relative iris-frame p-3.5 xl:p-4 2xl:p-6 flex flex-col h-full flex-1 min-w-0">
      <div className="flex items-center justify-center mb-2 border-b border-green-950/80 pb-1.5">
        <h3 className="font-display text-base 2xl:text-lg uppercase tracking-[0.2em] text-white text-center">
          Perícias
        </h3>
      </div>

      <div ref={opcoesRef} className="w-full h-7 mb-1.5 flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMostrarOpcoes(!mostrarOpcoes)}
            className={`relative p-1 bg-transparent border-none transition-colors cursor-pointer shrink-0 ${
              mostrarOpcoes ? 'text-green-400' : 'text-zinc-500 hover:text-zinc-200'
            }`}
            title="Regras de Perícias"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform duration-300 ${mostrarOpcoes ? 'rotate-90' : ''}`}
            >
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {regrasAtivas && ((limites.maxTreinadas - totais.totalTreinadasUsadas) > 0 || (limites.maxUpgrades - totais.totalUpgradesGastos) > 0) && !mostrarOpcoes && (
              <span
                className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.9)]"
                title="Há treinos ou upgrades disponíveis"
              />
            )}
          </button>

          <AnimatePresence>
            {mostrarOpcoes && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex items-center gap-2.5 whitespace-nowrap overflow-x-auto custom-scrollbar"
              >
                <label className="flex cursor-pointer items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-300 font-bold hover:text-white transition-colors select-none">
                  <input
                    type="checkbox"
                    className="cursor-pointer accent-green-600"
                    checked={regrasAtivas}
                    onChange={(e) => setRegrasAtivas(e.target.checked)}
                  />
                  {regrasAtivas ? 'Regras Ativas' : 'Modo Livre'}
                </label>
                {regrasAtivas && (
                  <>
                    <span className="h-3 w-[1px] bg-zinc-800" aria-hidden="true" />
                    <span className={`text-[10px] uppercase tracking-wider font-bold select-none ${limites.maxTreinadas - totais.totalTreinadasUsadas < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      Treinar: {limites.maxTreinadas - totais.totalTreinadasUsadas}
                    </span>
                    <span className={`text-[10px] uppercase tracking-wider font-bold select-none ${limites.maxUpgrades - totais.totalUpgradesGastos < 0 ? 'text-red-400' : 'text-amber-400'}`}>
                      Upgrades: {limites.maxUpgrades - totais.totalUpgradesGastos}
                    </span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!mostrarOpcoes && (
          <button
            type="button"
            onClick={() => setModalModificadoresAberto(true)}
            className="group inline-flex items-center gap-1.5 bg-transparent border-none p-0 text-[11px] font-semibold uppercase tracking-widest text-zinc-400 hover:text-zinc-100 transition-colors duration-200 select-none cursor-pointer shrink-0"
            title="Abrir Modificadores de Dados"
          >
            <svg
              className="h-3.5 w-3.5 text-zinc-500 transition-colors group-hover:text-green-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
            </svg>
            <span>Modificadores</span>
            {resumoDadosPericias.length > 0 && (
              <span className="text-[10px] font-bold text-green-400/90 tracking-normal">
                ({resumoDadosPericias.length})
              </span>
            )}
          </button>
        )}
      </div>

      {/* TABELA */}
      <div className="w-full flex-1 min-w-0">
        <table className="w-full border-collapse text-white">
          <thead>
            <tr className="border-b border-zinc-700 text-[11px] 2xl:text-xs uppercase tracking-wider text-zinc-400">
              <th className="py-1 2xl:py-1.5 w-11 2xl:w-13" />
              <th className="pl-1 2xl:pl-1.5 pr-2 2xl:pr-3 py-1 2xl:py-1.5 text-left w-full">Perícia</th>
              <th className="px-1.5 2xl:px-2.5 py-1 2xl:py-1.5 text-center whitespace-nowrap">Dados</th>
              <th className="px-1.5 2xl:px-2.5 py-1 2xl:py-1.5 text-center whitespace-nowrap">Bônus</th>
              <th className="px-1.5 2xl:px-2.5 py-1 2xl:py-1.5 text-center whitespace-nowrap">Treino</th>
              <th className="px-1.5 2xl:px-2.5 py-1 2xl:py-1.5 text-center whitespace-nowrap">Outros</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(pericias)
                .sort((a, b) => a[1].id - b[1].id)
                .map(([nome, dadosPericia]) => {
              const deltaDados = deltasDados[nome] || 0;
              const fontesDados = fontesDadosMap[nome] || [];
              const qtdBaseDados = atributosFinais[dadosPericia.atributo] ?? 0;
              const basePos = qtdBaseDados <= 0 ? -1 : qtdBaseDados - 1;
              const finalPos = basePos + deltaDados;
              const qtdDadosTotal = finalPos >= 0 ? finalPos + 1 : finalPos;
              const isDadosNegativo = qtdDadosTotal < 0;
              const tooltipDados = (fontesDados.length > 0 || isDadosNegativo)
                ? `${isDadosNegativo ? `${Math.abs(qtdDadosTotal) + 1}d20 (menor)` : `${qtdDadosTotal}d20`}${fontesDados.length > 0 ? ` (${qtdBaseDados} ${dadosPericia.atributo}, ${fontesDados.join(', ')})` : ''}`
                : undefined;
              const bonusRegra8 = (nome === 'Diplomacia' && regrasAutomaticasAtivas.has(8)) ? 2 : 0;
              const bonusRegra13 = (nome === 'Vontade' && regrasAutomaticasAtivas.has(13)) ? 2 : 0;
              const bonusRegra14 = (nome === 'Vontade' && regrasAutomaticasAtivas.has(14)) ? -2 : 0;
              const bonusRegra25 = (nome === 'Reflexos' && regrasAutomaticasAtivas.has(25) && temProtecaoLeve) ? 2 : 0;
              const bonusTrilha4 = (nome === 'Iniciativa' && temOperacoesEspeciais) ? 5 : 0;
    const bonusTrilha7 = ((nome === 'Atletismo' || nome === 'Crime') && temGatuno) ? 5 : 0;
              
              // Nota: dadosPericia.outros já inclui periciasHook.bonusVestimentas (vestimentas, utensílios, amuleto sagrado, maldições, itens amaldiçoados e trilhas) e bonusRegra40
              const bonusMonstruoso10 = 0;
              const isPericiaBloqueada = nome === 'Intimidação' && bloquearIntimidacaoVampiro;
              const totalBonus = dadosPericia.treino + dadosPericia.outros + bonusRegra8 + bonusRegra13 + bonusRegra14 + bonusRegra25 + bonusTrilha4 + bonusTrilha7 + bonusMonstruoso10;
              const corTexto = isPericiaBloqueada ? '!text-zinc-600 line-through' : (COR_TREINO[dadosPericia.treino] ?? 'text-white');
              const corBorda = isPericiaBloqueada ? 'border-zinc-700 opacity-40' : (BORDA_TREINO[dadosPericia.treino] ?? 'border-zinc-600');

              return (
                <React.Fragment key={nome}>
                <tr className={`border-b border-zinc-800/70 transition hover:bg-zinc-800/30 ${isPericiaBloqueada ? 'opacity-60 bg-red-950/10' : ''}`}>
                  <td className="py-1 2xl:py-1.5 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5 2xl:gap-2 pr-0.5 2xl:pr-1">
                      <D20HexBadge
                        qtd={qtdDadosTotal}
                        tintClass={!isPericiaBloqueada ? (isDadosNegativo ? 'bg-red-400' : KIT_TREINO[dadosPericia.treino]) : undefined}
                        corTexto={isPericiaBloqueada ? 'text-zinc-600' : (isDadosNegativo ? '!text-red-400' : (COR_TREINO[dadosPericia.treino] ?? 'text-white'))}
                        bloqueada={isPericiaBloqueada}
                        tooltip={tooltipDados}
                      />
                      <span
                        aria-hidden="true"
                        className="h-[4px] w-[4px] rotate-45 shrink-0 bg-zinc-600/80"
                      />
                    </div>
                  </td>
                  <td className={`pl-1 2xl:pl-1.5 pr-2 2xl:pr-3 py-1 2xl:py-1.5 font-bold text-xs 2xl:text-sm whitespace-nowrap ${corTexto}`}>
                    <div className="flex items-center gap-1">
                      {nome === 'Profissão' && dadosPericia.treino >= 5 && (
                        <button
                          onClick={() => {
                            const el = document.getElementById('profissao-panel');
                            if (el) el.style.overflow = 'hidden';
                            setProfissaoExpandida(!profissaoExpandida);
                          }}
                          className="text-zinc-500 hover:text-green-400 transition transform shrink-0"
                          title="Expandir profissões"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={profissaoExpandida ? "rotate-180" : ""}>
                            <polyline points="6 9 12 15 18 9"></polyline>
                          </svg>
                        </button>
                      )}
                      <span 
                        className={`cursor-pointer transition whitespace-nowrap ${isPericiaBloqueada ? 'cursor-not-allowed hover:text-red-400' : 'hover:underline hover:text-green-400'}`}
                        onClick={() => setPericiaAberta({ nome: isPericiaBloqueada ? `${nome} (Bloqueada)` : nome, descricao: isPericiaBloqueada ? 'Esta perícia foi bloqueada pela trilha Vontade Vampírica (Inocência aparente te torna incapaz de usar Intimidação).' : (dadosPericia.descricao || 'Sem descrição..') })}
                        title={isPericiaBloqueada ? 'Incapaz de usar Intimidação (Vontade Vampírica)' : undefined}
                      >
                        {nome}
                      </span>
                      {dadosPericia.kit && (
                        <PericiaFlagIcon
                          src="/kit-icon.png"
                          alt="Requer Kit"
                          tooltipTitle="Requer Kit"
                          tooltipBody="Algumas perícias ou usos de perícias exigem ferramentas, chamadas “kits de perícias”. Se você não possui o kit apropriado, ainda pode usar a perícia, mas sofre –5 no teste."
                          tintClass={!isPericiaBloqueada ? KIT_TREINO[dadosPericia.treino] : undefined}
                          bloqueada={isPericiaBloqueada}
                        />
                      )}
                      {dadosPericia.carga && (
                        <PericiaFlagIcon
                          src="/carga-icon.png?v=2"
                          alt="Penalidade de Carga"
                          tooltipTitle="Penalidade de Carga"
                          tooltipBody="Esta perícia sofre penalidade de carga (–5 no teste) se você estiver sobrecarregado."
                          tintClass={!isPericiaBloqueada ? KIT_TREINO[dadosPericia.treino] : undefined}
                          bloqueada={isPericiaBloqueada}
                          sizeClass="h-[11px] 2xl:h-[13px]"
                        />
                      )}
                      {dadosPericia.somenteTreinada && (
                        <PericiaFlagIcon
                          src="/treinada-icon.png?v=2"
                          alt="Somente Treinada"
                          tooltipTitle="Somente Treinada"
                          tooltipBody="Esta perícia só pode ser utilizada se você for treinado nela."
                          tintClass={!isPericiaBloqueada ? KIT_TREINO[dadosPericia.treino] : undefined}
                          bloqueada={isPericiaBloqueada}
                          sizeClass="h-[11px] 2xl:h-[13px]"
                        />
                      )}
                    </div>
                  </td>

                  <td className={`px-1.5 2xl:px-2.5 py-1 2xl:py-1.5 text-center text-xs 2xl:text-sm ${corTexto}`}>
                    <div className="flex items-center justify-center gap-0.5">
                      <span>(</span>
                      <CustomSelect
                        value={dadosPericia.atributo}
                        onChange={(val) =>
                          handleMudarPericia(nome, 'atributo', val as AtributoKey)
                        }
                        wrapperClassName="w-10 2xl:w-12"
                        minDropdownWidth={68}
                        className={`cursor-pointer appearance-none border-none bg-transparent text-center font-bold outline-none !px-0 text-xs 2xl:text-sm ${corTexto}`}
                        hideIcon={true}
                        options={[
                          { value: 'FOR', label: 'FOR' },
                          { value: 'AGI', label: 'AGI' },
                          { value: 'INT', label: 'INT' },
                          { value: 'PRE', label: 'PRE' },
                          { value: 'VIG', label: 'VIG' }
                        ]}
                      />
                      <span>)</span>
                    </div>
                  </td>

                  <td className={`px-1.5 2xl:px-2.5 py-1 2xl:py-1.5 text-center font-bold text-xs 2xl:text-sm whitespace-nowrap ${corTexto}`}>
                    ( {totalBonus} )
                  </td>

                  <td className="px-1.5 2xl:px-2.5 py-1 2xl:py-1.5 text-center">
                    <div className="flex justify-center">
                      <CustomSelect
                        value={String(dadosPericia.treino)}
                        onChange={(val) =>
                          handleMudarPericia(nome, 'treino', Number(val))
                        }
                        wrapperClassName="w-8 2xl:w-10"
                        minDropdownWidth={56}
                        className={`cursor-pointer appearance-none border-b bg-transparent text-center font-bold outline-none !px-0 py-0.5 text-xs 2xl:text-sm ${corTexto} ${corBorda}`}
                        hideIcon={true}
                        options={[
                          { value: '0', label: '0' },
                          { value: '5', label: '5' },
                          { value: '10', label: '10' },
                          { value: '15', label: '15' }
                        ]}
                      />
                    </div>
                  </td>

                  <td className="px-1.5 2xl:px-2.5 py-1 2xl:py-1.5 text-center">
                    <input
                      type="number"
                      onKeyDown={bloquearLetras}
                      value={(dadosPericia.outros + bonusRegra8 + bonusRegra13 + bonusRegra14 + bonusRegra25 + bonusTrilha4 + bonusTrilha7 + bonusMonstruoso10) === 0 ? '' : (dadosPericia.outros + bonusRegra8 + bonusRegra13 + bonusRegra14 + bonusRegra25 + bonusTrilha4 + bonusTrilha7 + bonusMonstruoso10)}
                      placeholder="0"
                      onChange={(e) => {
                        const bonusInternosHook = (periciasHook.bonusRegra40?.[nome] || 0) + (periciasHook.bonusVestimentas?.[nome] || 0) + (periciasHook.bonusAtributoDinamico?.[nome] || 0);
                        handleMudarPericia(nome, 'outros', Math.max(0, Number(e.target.value) - bonusRegra8 - bonusRegra13 - bonusRegra14 - bonusRegra25 - bonusTrilha4 - bonusTrilha7 - bonusMonstruoso10 - bonusInternosHook));
                      }}
                      className={`phosphor-focus w-7 2xl:w-9 border-b bg-transparent text-center font-bold outline-none text-xs 2xl:text-sm ${corTexto} ${corBorda}`}
                    />
                  </td>
                </tr>
                                    {nome === 'Profissão' && dadosPericia.treino >= 5 && (
                    <tr key="profissao-sub">
                      <td colSpan={6} className="p-0 border-0">
                        <div 
                          className={`grid transition-all duration-300 ease-in-out ${profissaoExpandida ? 'grid-rows-[1fr] opacity-100 border-b border-zinc-800/70' : 'grid-rows-[0fr] opacity-0'}`}
                          onTransitionEnd={(e) => {
                            if (e.propertyName === 'grid-template-rows') {
                              const el = document.getElementById('profissao-panel');
                              if (el && profissaoExpandida) {
                                el.style.overflow = 'visible';
                              }
                            }
                          }}
                        >
                          <div id="profissao-panel" className="min-h-0" style={{ overflow: 'hidden' }}>
                            <div className="px-4 py-3 bg-zinc-900/50 flex flex-col">
                              
                              {profissoes.map((prof, idx) => (
                                <ProfissaoRow 
                                  key={(prof as any).id || idx}
                                  prof={prof}
                                  idx={idx}
                                  editingProfIndex={editingProfIndex}
                                  setEditingProfIndex={setEditingProfIndex}
                                  setProfissoes={setProfissoes}
                                  regrasAtivas={regrasAtivas}
                                  limites={limites}
                                  totais={totais}
                                  nivel={nivel}
                                  onMudarTreinoProfissaoBase={(novoTreino) => {
                                    handleMudarPericia('Profissão', 'treino', novoTreino);
                                  }}
                                />
                              ))}

                              <button
                                onClick={() => {
                                  // Se profissoes estiver vazio, a própria linha 'Profissão' já estava consumindo 1 ponto de treinada,
                                  // então transformar/adicionar a primeira profissão não gasta um ponto a mais!
                                  const pontosDisponiveis = limites.maxTreinadas - totais.totalTreinadasUsadas;
                                  if (regrasAtivas && profissoes.length > 0 && pontosDisponiveis <= 0) {
                                    return; // Não deixa criar se já não tiver pontos extras
                                  }
                                  React.startTransition(() => {
                                    setProfissoes(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), nome: '', treino: 5, outros: 0 }]);
                                  });
                                  setEditingProfIndex(profissoes.length);
                                }}
                                className="self-start text-xs text-green-500 hover:text-green-300 transition flex items-center gap-1 mt-1"
                              >
                                <svg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='3'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>
                                Adicionar Profissão
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL FLUTUANTE DE MODIFICADORES DE DADOS */}
      <AnimatePresence>
        {modalModificadoresAberto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setModalModificadoresAberto(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="w-full max-w-md iris-frame bg-[#080d0a] p-5 shadow-2xl relative flex flex-col max-h-[82vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between border-b border-green-950/80 pb-2">
                <h4 className="font-display text-base uppercase tracking-[0.18em] text-white">
                  Modificadores de Dados
                </h4>
                <button
                  type="button"
                  onClick={() => setModalModificadoresAberto(false)}
                  className="text-zinc-400 hover:text-white transition cursor-pointer px-1"
                  title="Fechar (Esc)"
                >
                  ✕
                </button>
              </div>
              <div className="overflow-y-auto custom-scrollbar pr-1">
                <BonusCondicionaisPanel resumoDadosPericias={resumoDadosPericias} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DE DESCRIÇÃO DA PERÍCIA */}
      {periciaAberta && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setPericiaAberta(null)}
        >
          <div 
            className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-900 p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setPericiaAberta(null)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition"
            >
              ✕
            </button>
            <h4 className="mb-4 text-xl font-display uppercase tracking-widest text-green-500">{periciaAberta.nome}</h4>
            <div 
              className="max-h-[60vh] overflow-y-auto custom-scrollbar text-sm text-zinc-300 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: formatarDescricaoHTML(periciaAberta.descricao) }}
            />
          </div>
        </div>
      )}
    </div>
  );
});
