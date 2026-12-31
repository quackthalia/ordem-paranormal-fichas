import React from 'react';
import { useRPG } from '../../context/RPGContext';
import type { AtributoKey } from '../../types';
import { CustomSelect } from '../../components/CustomSelect';
import { BonusCondicionaisPanel } from './BonusCondicionaisPanel';
import { motion, AnimatePresence } from 'framer-motion';

// Cores por grau de treino: destreinado (0) → treinado (5) → veterano (10) → expert (15)
export const COR_TREINO: Record<number, string> = {
  0: '!text-white',
  5: '!text-green-400',
  10: '!text-sky-400',
  15: '!text-amber-400',
};

const BORDA_TREINO: Record<number, string> = {
  0: 'border-green-900/75',
  5: 'border-green-400',
  10: 'border-sky-400',
  15: 'border-amber-400',
};

const ATRIBUTO_BLOCO_TREINO: Record<number, { box: string; text: string; plate: string }> = {
  0: {
    box: 'border-[1.5px] border-white/75 bg-[#060b07] hover:border-white',
    text: '!text-zinc-100',
    plate: 'iris-retro-plate-soft opacity-65',
  },
  5: {
    box: 'border-[1.5px] border-white bg-green-500 hover:bg-green-400',
    text: '!text-zinc-950',
    plate: 'iris-retro-plate',
  },
  10: {
    box: 'border-[1.5px] border-white bg-sky-400 hover:bg-sky-300',
    text: '!text-zinc-950',
    plate: 'iris-retro-plate-sky',
  },
  15: {
    box: 'border-[1.5px] border-white bg-amber-400 hover:bg-amber-300',
    text: '!text-zinc-950',
    plate: 'iris-retro-plate-amber',
  },
};

/** Ícone SVG preenchido e reto de maleta (Requer Kit). */
function MalaKitIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 4V2.5H11V4H14.5V13.5H1.5V4H5ZM6.5 3.75V4H9.5V3.75H6.5Z" />
    </svg>
  );
}

/** Ícone SVG preenchido de estrela (Somente Treinada). */
function EstrelaTreinadaIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 1.2L10.05 5.35L14.65 6.02L11.32 9.26L12.1 13.85L8 11.68L3.9 13.85L4.68 9.26L1.35 6.02L5.95 5.35L8 1.2Z" />
    </svg>
  );
}

/** Ícone SVG preenchido de peso (Penalidade de Carga). */
function PesoCargaIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 1.5C6.48 1.5 5.25 2.73 5.25 4.25C5.25 4.65 5.34 5.03 5.5 5.37L3.1 6.2L1.75 14H14.25L12.9 6.2L10.5 5.37C10.66 5.03 10.75 4.65 10.75 4.25C10.75 2.73 9.52 1.5 8 1.5ZM8 3C7.31 3 6.75 3.56 6.75 4.25C6.75 4.94 7.31 5.5 8 5.5C8.69 5.5 9.25 4.94 9.25 4.25C9.25 3.56 8.69 3 8 3Z"
      />
    </svg>
  );
}

export const KIT_TREINO: Record<number, string> = {
  5: 'bg-green-400',
  10: 'bg-sky-400',
  15: 'bg-amber-400',
};

/** Ícone indicador de quantidade de d20 (ex: 2[20]) antes de cada perícia, colorido conforme o grau de treino. */
export function D20HexBadge({
  qtd,
  tintClass,
  corTexto,
  bloqueada,
  tooltip,
  numberOffsetClass = '',
}: {
  qtd: number;
  tintClass?: string;
  corTexto: string;
  bloqueada?: boolean;
  tooltip?: string;
  numberOffsetClass?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-bold text-[12px] 2xl:text-sm leading-none select-none ${corTexto}`}
      title={tooltip || `${qtd}d20`}
    >
      <span className="tabular-nums">{qtd}</span>
      <span className={`relative isolate inline-flex items-center justify-center h-[16px] w-[16px] 2xl:h-[18px] 2xl:w-[18px] shrink-0 ${bloqueada ? 'opacity-40' : ''}`}>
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
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full ${numberOffsetClass}`}
        >
          <text
            x="9.9"
            y="10.3"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#09090b"
            fontSize="10.2"
            fontWeight="900"
            letterSpacing="-0.5"
          >
            20
          </text>
        </svg>
      </span>
    </span>
  );
}

/** Ícone vetorial preenchido indicador de perícia (Kit, Carga ou Somente Treinada), herdando a cor do grau de treino. */
function PericiaFlagIcon({
  icon: Icon,
  tooltipTitle,
  tooltipBody,
  bloqueada,
  sizeClass = 'h-3 w-3 2xl:h-3.5 2xl:w-3.5',
}: {
  icon: React.ComponentType<{ className?: string }>;
  tooltipTitle: string;
  tooltipBody: string;
  bloqueada?: boolean;
  sizeClass?: string;
}) {
  return (
    <div className="group relative flex items-center shrink-0">
      <div
        className={`flex items-center justify-center cursor-help transition ${
          bloqueada ? 'opacity-35' : 'opacity-95 group-hover:brightness-110'
        }`}
      >
        <Icon className={sizeClass} />
      </div>
      <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 w-56 -translate-y-1/2 whitespace-normal font-sans font-normal opacity-0 transition-all duration-200 group-hover:opacity-100">
        <div className="border border-green-500/45 bg-[#060b07]/95 p-3 text-xs leading-relaxed text-zinc-300 shadow-[0_0_20px_rgba(0,0,0,0.85)] backdrop-blur-md">
          <p className="mb-1 font-mono font-bold uppercase tracking-wider text-green-400 text-[0.65rem]">
            {tooltipTitle}
          </p>
          <p>{tooltipBody}</p>
        </div>
        <div className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-green-500/45 bg-[#060b07]" />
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
    }, 180);
  };

  const isTrilhaProf = (prof as any).origem === 'trilha' || (prof as any).origem === 'trilha65';
  const totalProf = prof.treino + (prof.outros || 0);

  return (
    <tr
      className={`border-b border-zinc-900/80 bg-black/45 transition-opacity duration-200 ${
        mounted && !closing ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Coluna 1 (gutter d20): botão remover + indicador discreto › de sub-item */}
      <td className="w-px py-1.5 2xl:py-2 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1.5 pr-1.5 2xl:pr-2">
          {!isTrilhaProf && (
            <button
              type="button"
              onClick={handleRemove}
              title="Remover profissão"
              className="text-zinc-600 hover:text-red-400 transition text-sm leading-none cursor-pointer px-0.5"
            >
              ×
            </button>
          )}
          <span
            aria-hidden="true"
            className="font-mono text-xs font-bold leading-none text-green-500/65 select-none"
          >
            ›
          </span>
        </div>
      </td>

      {/* Coluna 2 (Perícia): nome da profissão perfeitamente alinhado com as outras perícias */}
      <td className="pl-1.5 2xl:pl-2 pr-2 2xl:pr-3 py-1.5 2xl:py-2 whitespace-nowrap">
        {(editingProfIndex === idx || prof.nome === '') && !isTrilhaProf ? (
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
            className="w-full border-b border-green-500/70 bg-transparent px-0.5 py-0 text-[12px] 2xl:text-[13.5px] font-semibold text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-green-400 min-w-0"
          />
        ) : (
          <span
            className={`block text-[12px] 2xl:text-[13.5px] font-semibold truncate ${COR_TREINO[prof.treino] ?? 'text-white'} ${
              !isTrilhaProf ? 'cursor-pointer hover:underline' : ''
            }`}
            onClick={() => !isTrilhaProf && setEditingProfIndex(idx)}
          >
            {prof.nome}
          </span>
        )}
      </td>

      {/* Coluna 3 (Dados): vazia para manter alinhamento exato das colunas à direita */}
      <td className="px-1 @[430px]:px-2 @[500px]:px-2.5 py-1.5 2xl:py-2 text-center" />

      {/* Coluna 4 (Bônus) */}
      <td className={`px-1 @[430px]:px-2 @[500px]:px-2.5 py-1.5 2xl:py-2 text-center font-mono tabular-nums font-bold text-[12px] 2xl:text-[13.5px] whitespace-nowrap ${COR_TREINO[prof.treino] ?? 'text-white'}`}>
        {totalProf > 0 ? `+${totalProf}` : totalProf}
      </td>

      {/* Coluna 5 (Treino) */}
      <td className="px-1 @[430px]:px-2 @[500px]:px-2.5 py-1.5 2xl:py-2 text-center">
        <div className="flex justify-center">
          <CustomSelect
            value={String(prof.treino)}
            onChange={val => {
              const novoValor = Number(val);
              if (idx === 0) {
                // A 1ª profissão é vinculada à linha principal de Profissão
                onMudarTreinoProfissaoBase?.(novoValor);
                return;
              }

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
            options={[{ value: '0', label: '0' }, { value: '5', label: '5' }, { value: '10', label: '10' }, { value: '15', label: '15' }]}
            wrapperClassName="w-8 2xl:w-10"
            minDropdownWidth={56}
            unstyled={true}
            className={`cursor-pointer border-b bg-transparent text-center font-mono tabular-nums font-bold outline-none !px-0 py-0.5 text-[12px] 2xl:text-[13.5px] ${COR_TREINO[prof.treino] ?? 'text-zinc-400'} ${BORDA_TREINO[prof.treino] ?? 'border-zinc-600'}`}
            hideIcon={true}
          />
        </div>
      </td>

      {/* Coluna 6 (Outros) */}
      <td className="pl-1 pr-2.5 @[430px]:pl-2 @[430px]:pr-3.5 @[500px]:pl-2.5 @[500px]:pr-4 py-1.5 2xl:py-2 text-center">
        <input
          type="text"
          inputMode="numeric"
          value={localOutros}
          placeholder="0"
          onChange={e => {
            const val = e.target.value;
            if (/^-?\d*$/.test(val)) {
              setLocalOutros(val);
            }
          }}
          onBlur={e => {
            commitOutros(e.target.value);
            if (e.target.value === '-' || e.target.value === '0') {
              setLocalOutros('');
            }
          }}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              commitOutros((e.target as HTMLInputElement).value);
              (e.target as HTMLInputElement).blur();
            }
          }}
          className={`phosphor-focus w-7 2xl:w-9 border-b bg-transparent text-center font-mono tabular-nums font-bold outline-none text-[12px] 2xl:text-[13.5px] ${COR_TREINO[prof.treino] ?? 'text-zinc-400'} ${BORDA_TREINO[prof.treino] ?? 'border-zinc-600'}`}
        />
      </td>
    </tr>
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
  const [modificadoresAberto, setModificadoresAberto] = React.useState(false);
  const [mostrarOpcoes, setMostrarOpcoes] = React.useState(false);
  const [profissaoExpandida, setProfissaoExpandida] = React.useState(false);

  const [editingProfIndex, setEditingProfIndex] = React.useState<number | null>(null);
  const [outrosEditando, setOutrosEditando] = React.useState<{ nome: string; valor: string } | null>(null);
  
  const effectiveNex = regras["nex_experiencia"] ? nivel * 5 : nex;
  const temOperacoesEspeciais = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 4 && effectiveNex >= 10) || (trilhasHook.versatilidadeSelecionada?.Codigo_Trilha === 4 && effectiveNex >= 50);
  const temGatuno = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 7 && effectiveNex >= 40);
  

  

  const bloquearLetras = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['e', 'E', '+', '.', ','].includes(e.key)) {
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

  const { deltasDados, fontesDadosMap } = React.useMemo(() => {
    const periciaBonusTrilha = trilhasHook.trilhaSelecionada && jaTinhaPericiaTrilha
      ? (
          trilhasHook.trilhaSelecionada.Codigo_Trilha === 16 && poderesExtras['agente_secreto_pericia']
            ? poderesExtras['agente_secreto_pericia']
            : (() => {
                const codT = Number(trilhasHook.trilhaSelecionada.Codigo_Trilha);
                const nomeP = trilhasHook.trilhaSelecionada.nome_pericia || trilhasHook.nomePericia(trilhasHook.trilhaSelecionada.Perícia_Trilha);
                return (codT === 18 || codT === 45 || codT === 47) && nomeP === 'Ocultismo' ? 'Fortitude' : nomeP;
              })()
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

    return { deltasDados: deltas, fontesDadosMap: fontesMap };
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
    <div className="@container relative iris-frame pt-2.5 pb-3.5 px-3.5 xl:pt-3 xl:pb-4 xl:px-4 2xl:pt-3.5 2xl:pb-5 2xl:px-5 flex flex-col h-full flex-1 min-w-0">
      {/* Sub-barra superior: Engrenagem (expande inline) à esquerda | Switch retrô Modificadores à direita */}
      <div className="w-full h-6 mb-2.5 2xl:mb-3 flex items-center justify-between gap-2 px-0.5 min-w-0">
        <div className="flex items-center gap-1.5 2xl:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMostrarOpcoes(!mostrarOpcoes)}
            className={`relative p-1 bg-transparent border-none transition-colors cursor-pointer shrink-0 ${
              mostrarOpcoes ? 'text-green-400' : 'text-zinc-500 hover:text-green-400'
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
                className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.95)]"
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
                className="flex items-center gap-2 whitespace-nowrap overflow-x-auto custom-scrollbar font-mono"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={regrasAtivas}
                  onClick={() => setRegrasAtivas(!regrasAtivas)}
                  className="group inline-flex cursor-pointer items-center gap-1.5 bg-transparent border-none p-0 text-[11px] 2xl:text-xs uppercase tracking-wide text-zinc-200 font-bold hover:text-green-300 transition-colors select-none"
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-3 w-3 items-center justify-center border transition-colors ${
                      regrasAtivas
                        ? 'border-green-400 bg-[#050b06] shadow-[0_0_6px_rgba(74,222,128,0.4)]'
                        : 'border-green-800/80 bg-[#050b06] group-hover:border-green-500/80'
                    }`}
                  >
                    {regrasAtivas && <span className="h-1.5 w-1.5 bg-green-400" />}
                  </span>
                  <span>{regrasAtivas ? 'Regras' : 'Livre'}</span>
                </button>
                {regrasAtivas && (
                  <>
                    <span className="text-[11px] text-green-500/45 select-none" aria-hidden="true">//</span>
                    <span className={`text-[11px] 2xl:text-xs uppercase tracking-wide font-bold select-none tabular-nums ${limites.maxTreinadas - totais.totalTreinadasUsadas < 0 ? 'text-red-400' : 'text-green-400'}`}>
                      Treinar: {limites.maxTreinadas - totais.totalTreinadasUsadas}
                    </span>
                    <span className={`text-[11px] 2xl:text-xs uppercase tracking-wide font-bold select-none tabular-nums ${limites.maxUpgrades - totais.totalUpgradesGastos < 0 ? 'text-red-400' : 'text-sky-400'}`}>
                      Upgrades: {limites.maxUpgrades - totais.totalUpgradesGastos}
                    </span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Switch retrô de fósforo verde (estilo GLOW) para Modificadores */}
        <button
          type="button"
          role="switch"
          aria-checked={modificadoresAberto}
          onClick={() => setModificadoresAberto(prev => !prev)}
          className={`group inline-flex items-center gap-2 bg-transparent border-none p-0 font-mono text-[11px] 2xl:text-xs font-bold uppercase tracking-wider transition-colors duration-200 select-none cursor-pointer shrink-0 ${
            modificadoresAberto ? 'text-green-300' : 'text-zinc-200 hover:text-green-300'
          }`}
          title="Mostrar/ocultar Modificadores de Dados"
        >
          <span
            aria-hidden="true"
            className={`relative flex h-3.5 w-7 items-center border p-[2px] transition-colors duration-200 ${
              modificadoresAberto
                ? 'border-green-400 bg-[#050d07] shadow-[0_0_8px_rgba(74,222,128,0.45)]'
                : 'border-green-600/80 bg-[#050a06] group-hover:border-green-400'
            }`}
          >
            <span
              className={`h-full w-2.5 transition-all duration-200 ${
                modificadoresAberto
                  ? 'translate-x-3 bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.9)]'
                  : 'translate-x-0 bg-green-500/80 group-hover:bg-green-400'
              }`}
            />
          </span>
          <span>Modificadores</span>
        </button>
      </div>

      {/* PAINEL INLINE DE MODIFICADORES DE DADOS */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-[350ms] ease-in-out ${
          modificadoresAberto ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="pb-3.5 pr-[4px]">
            <div className="relative">
              <div
                aria-hidden="true"
                className="iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
              />
              <div className="relative z-10 border-[1.5px] border-white/85 bg-[#060b07] px-2.5 py-2.5">
                <BonusCondicionaisPanel />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TABELA */}
      <div className="w-full flex-1 min-w-0">
        <table className="w-full border-collapse text-white">
          <thead className="status-tag-attr bg-white">
            <tr className="font-mono text-[11px] 2xl:text-xs uppercase tracking-[0.08em] 2xl:tracking-[0.12em] text-zinc-950">
              <th colSpan={2} className="pl-2 pr-1 @[430px]:pr-2 py-1.5 2xl:py-[7px] text-center font-black leading-none select-none">
                Perícia
              </th>
              <th className="px-1 @[430px]:px-2 @[500px]:px-2.5 py-1.5 2xl:py-[7px] text-center whitespace-nowrap font-black leading-none select-none">
                Dados
              </th>
              <th className="px-1 @[430px]:px-2 @[500px]:px-2.5 py-1.5 2xl:py-[7px] text-center whitespace-nowrap font-black leading-none select-none">
                Bônus
              </th>
              <th className="px-1 @[430px]:px-2 @[500px]:px-2.5 py-1.5 2xl:py-[7px] text-center whitespace-nowrap font-black leading-none select-none">
                Treino
              </th>
              <th className="pl-1 pr-2.5 @[430px]:pl-2 @[430px]:pr-3.5 @[500px]:pl-2.5 @[500px]:pr-4 py-1.5 2xl:py-[7px] text-center whitespace-nowrap font-black leading-none select-none">
                Outros
              </th>
            </tr>
          </thead>
          <tbody>
            <tr aria-hidden="true">
              <td colSpan={6} className="p-0 border-0 pt-[3px] pb-1.5">
                <div className="h-[3px] w-full iris-retro-plate opacity-85" />
              </td>
            </tr>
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
                <tr className={`group/row border-b border-green-950/60 transition-colors hover:bg-green-500/[0.08] ${isPericiaBloqueada ? 'opacity-60 bg-red-950/15 hover:bg-red-950/20' : ''}`}>
                  <td className="w-px py-2 2xl:py-2.5 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5 2xl:gap-2 pr-0.5 2xl:pr-1">
                      <D20HexBadge
                        qtd={qtdDadosTotal}
                        corTexto={isPericiaBloqueada ? 'text-zinc-600' : '!text-white'}
                        bloqueada={isPericiaBloqueada}
                        tooltip={tooltipDados}
                      />
                      <span
                        aria-hidden="true"
                        className="h-3 w-px bg-green-500/25 group-hover/row:bg-green-400/75 transition-colors shrink-0"
                      />
                    </div>
                  </td>
                  <td className={`pl-1.5 2xl:pl-2 pr-2 2xl:pr-3 py-2 2xl:py-2.5 font-bold text-[12px] 2xl:text-[13.5px] whitespace-nowrap ${corTexto}`}>
                    <div className="flex items-center gap-1.5">
                      <span 
                        className={`relative cursor-pointer transition whitespace-nowrap ${
                          isPericiaBloqueada
                            ? 'cursor-not-allowed hover:text-red-400'
                            : 'hover:text-white after:content-[""] after:pointer-events-none after:absolute after:left-0 after:right-0 after:-bottom-[2px] after:h-[1.5px] after:bg-green-400 after:opacity-0 hover:after:opacity-100 after:transition-opacity after:duration-150'
                        }`}
                        onClick={() => setPericiaAberta({ nome: isPericiaBloqueada ? `${nome} (Bloqueada)` : nome, descricao: isPericiaBloqueada ? 'Esta perícia foi bloqueada pela trilha Vontade Vampírica (Inocência aparente te torna incapaz de usar Intimidação).' : (dadosPericia.descricao || 'Sem descrição..') })}
                        title={isPericiaBloqueada ? 'Incapaz de usar Intimidação (Vontade Vampírica)' : undefined}
                      >
                        {nome}
                      </span>
                      {dadosPericia.kit && (
                        <PericiaFlagIcon
                          icon={MalaKitIcon}
                          tooltipTitle="Requer Kit"
                          tooltipBody="Algumas perícias ou usos de perícias exigem ferramentas, chamadas “kits de perícias”. Se você não possui o kit apropriado, ainda pode usar a perícia, mas sofre –5 no teste."
                          bloqueada={isPericiaBloqueada}
                        />
                      )}
                      {dadosPericia.carga && (
                        <PericiaFlagIcon
                          icon={PesoCargaIcon}
                          tooltipTitle="Penalidade de Carga"
                          tooltipBody="Esta perícia sofre penalidade de carga (–5 no teste) se você estiver sobrecarregado."
                          bloqueada={isPericiaBloqueada}
                        />
                      )}
                      {dadosPericia.somenteTreinada && (
                        <PericiaFlagIcon
                          icon={EstrelaTreinadaIcon}
                          tooltipTitle="Somente Treinada"
                          tooltipBody="Esta perícia só pode ser utilizada se você for treinado nela."
                          bloqueada={isPericiaBloqueada}
                          sizeClass="h-3.5 w-3.5 2xl:h-4 2xl:w-4 translate-y-[1px]"
                        />
                      )}
                      {nome === 'Profissão' && dadosPericia.treino >= 5 && (
                        <button
                          type="button"
                          onClick={() => {
                            const el = document.getElementById('profissao-panel');
                            if (el) el.style.overflow = 'hidden';
                            setProfissaoExpandida(!profissaoExpandida);
                          }}
                          className="ml-0.5 text-zinc-400 hover:text-green-400 transition-colors cursor-pointer shrink-0"
                          title="Expandir profissões"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-200 ${profissaoExpandida ? 'rotate-180 text-green-400' : ''}`}>
                            <polyline points="6 9 12 15 18 9"></polyline>
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>

                  <td className="px-1 @[430px]:px-2 @[500px]:px-2.5 py-2 2xl:py-2.5 text-center font-mono text-[12px] 2xl:text-sm">
                    {(() => {
                      const estiloAttr = ATRIBUTO_BLOCO_TREINO[dadosPericia.treino] ?? ATRIBUTO_BLOCO_TREINO[0];
                      return (
                        <div className="relative inline-flex transition-transform duration-150 hover:-translate-x-[0.5px] hover:-translate-y-[0.5px]">
                          {!isPericiaBloqueada && (
                            <div
                              aria-hidden="true"
                              className={`pointer-events-none absolute inset-0 translate-x-[2.5px] translate-y-[2.5px] ${estiloAttr.plate}`}
                            />
                          )}
                          <div
                            className={`relative z-10 inline-flex items-center justify-center px-1.5 py-[2px] transition-colors ${
                              isPericiaBloqueada ? 'border border-zinc-800 bg-zinc-900' : estiloAttr.box
                            }`}
                          >
                            <CustomSelect
                              value={dadosPericia.atributo}
                              onChange={(val) =>
                                handleMudarPericia(nome, 'atributo', val as AtributoKey)
                              }
                              wrapperClassName="w-8 2xl:w-9"
                              minDropdownWidth={68}
                              unstyled={true}
                              className={`cursor-pointer bg-transparent text-center font-mono font-extrabold outline-none !px-0 text-[12px] 2xl:text-[13px] tracking-wider ${
                                isPericiaBloqueada ? '!text-zinc-500' : estiloAttr.text
                              }`}
                              hideIcon={true}
                              options={[
                                { value: 'FOR', label: 'FOR' },
                                { value: 'AGI', label: 'AGI' },
                                { value: 'INT', label: 'INT' },
                                { value: 'PRE', label: 'PRE' },
                                { value: 'VIG', label: 'VIG' }
                              ]}
                            />
                          </div>
                        </div>
                      );
                    })()}
                  </td>

                  <td className={`px-1 @[430px]:px-2 @[500px]:px-2.5 py-2 2xl:py-2.5 text-center font-mono tabular-nums font-bold text-[12px] 2xl:text-[13.5px] whitespace-nowrap ${corTexto}`}>
                    {totalBonus > 0 ? `+${totalBonus}` : totalBonus}
                  </td>

                  <td className="px-1 @[430px]:px-2 @[500px]:px-2.5 py-2 2xl:py-2.5 text-center">
                    <div className="flex justify-center">
                      <CustomSelect
                        value={String(dadosPericia.treino)}
                        onChange={(val) =>
                          handleMudarPericia(nome, 'treino', Number(val))
                        }
                        wrapperClassName="w-8 2xl:w-10"
                        minDropdownWidth={56}
                        unstyled={true}
                        className={`cursor-pointer border-b bg-transparent text-center font-mono tabular-nums font-bold outline-none !px-0 py-0.5 text-[12px] 2xl:text-[13.5px] ${corTexto} ${corBorda}`}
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

                  <td className="pl-1 pr-2.5 @[430px]:pl-2 @[430px]:pr-3.5 @[500px]:pl-2.5 @[500px]:pr-4 py-2 2xl:py-2.5 text-center">
                    {(() => {
                      const outrosExibido = dadosPericia.outros + bonusRegra8 + bonusRegra13 + bonusRegra14 + bonusRegra25 + bonusTrilha4 + bonusTrilha7 + bonusMonstruoso10;
                      const valorInput = outrosEditando?.nome === nome
                        ? outrosEditando.valor
                        : (outrosExibido === 0 ? '' : String(outrosExibido));

                      return (
                        <input
                          type="text"
                          inputMode="numeric"
                          onKeyDown={(e) => {
                            bloquearLetras(e);
                            if (e.key === 'Enter') {
                              (e.target as HTMLInputElement).blur();
                            }
                          }}
                          value={valorInput}
                          placeholder="0"
                          onFocus={() => setOutrosEditando({ nome, valor: outrosExibido === 0 ? '' : String(outrosExibido) })}
                          onBlur={() => setOutrosEditando(null)}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!/^-?\d*$/.test(val)) return;
                            setOutrosEditando({ nome, valor: val });
                            if (val === '-') return;
                            const num = val === '' ? 0 : Number(val);
                            const bonusInternosHook = (periciasHook.bonusRegra40?.[nome] || 0) + (periciasHook.bonusVestimentas?.[nome] || 0) + (periciasHook.bonusAtributoDinamico?.[nome] || 0);
                            handleMudarPericia(nome, 'outros', num - bonusRegra8 - bonusRegra13 - bonusRegra14 - bonusRegra25 - bonusTrilha4 - bonusTrilha7 - bonusMonstruoso10 - bonusInternosHook);
                          }}
                          className={`phosphor-focus w-7 2xl:w-9 border-b bg-transparent text-center font-mono tabular-nums font-bold outline-none text-[12px] 2xl:text-[13.5px] ${corTexto} ${corBorda}`}
                        />
                      );
                    })()}
                  </td>
                </tr>
                  {nome === 'Profissão' && dadosPericia.treino >= 5 && profissaoExpandida && (
                    <>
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
                      <tr key="profissao-add" className="border-b border-green-950/65 bg-black/45">
                        <td colSpan={6} className="px-3 py-1.5">
                          <button
                            type="button"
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
                            className="font-mono text-[10.5px] uppercase tracking-wider text-green-400 hover:text-green-300 transition inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <svg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='3'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>
                            Adicionar Profissão
                          </button>
                        </td>
                      </tr>
                    </>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL DE DESCRIÇÃO DA PERÍCIA */}
      <AnimatePresence>
        {periciaAberta && (
          <motion.div
            key="modal-pericia-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setPericiaAberta(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="relative w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                aria-hidden="true"
                className="iris-retro-plate pointer-events-none absolute inset-0 translate-x-[5px] translate-y-[5px]"
              />
              <div className="relative z-10 border-[2px] border-white bg-[#060b07] p-5">
                <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-green-950/80">
                  <div className="status-tab-rough-1 bg-white pl-3.5 pr-6 py-1.5 inline-flex items-center">
                    <h4 className="translate-y-[2.5px] text-sm sm:text-base font-display font-bold uppercase tracking-widest text-zinc-950 leading-none">
                      {periciaAberta.nome}
                    </h4>
                  </div>
                  <button 
                    onClick={() => setPericiaAberta(null)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/60 bg-[#060b07] text-zinc-200 hover:border-green-400 hover:bg-green-500 hover:text-zinc-950 transition cursor-pointer"
                    title="Fechar"
                  >
                    ✕
                  </button>
                </div>
                <div 
                  className="max-h-[60vh] overflow-y-auto custom-scrollbar text-sm text-zinc-200 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: formatarDescricaoHTML(periciaAberta.descricao) }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
