import React, { useCallback, useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useRPG } from '../../context/RPGContext';
import { NEX_OPTIONS, CORES_ELEMENTOS, obterElementoOpressor } from '../../utils/rpgRules';
import { ModalAfinidade } from '../../components/ModalAfinidade';

export const StatusPanel: React.FC = React.memo(() => {
  const {
    status,
    nex,
    setNex,
    bloquearLetras,
    deslocM, setDeslocM,
    deslocQ, setDeslocQ,
    regras,
    afinidadeEscolhida, setAfinidadeEscolhida,
    afinidadeAtiva,
    poderesHook,
    origensHook,
    regrasAutomaticasAtivas,
    escolhaRegra53, setEscolhaRegra53,
    bonusVestimentas,
    bonusMaldicoes,
    ppMax,
    ppTurno,
    bonusDeslocTotal,
    deslocamentoTotalM,
    sobrecarregado,
    poderesExtras,
    setPoderesExtras,
    necrosarForCount,
  } = useRPG();

  const regraSemSanidade = regras['sem_sanidade'];

  const [modoAjuste, setModoAjuste] = useState(false);
  const desativarModoAjuste = useCallback(() => setModoAjuste(false), []);

  const {
    pvAtual, pvMax, setPvMax, setPvAtual,
    sanAtual, sanMax, setSanMax, setSanAtual,
    peAtual, peMax, setPeMax, setPeAtual,
    pdAtual, pdMax, setPdMax, setPdAtual,
    hasPdTemp, setHasPdTemp,
    pdTempAtual, setPdTempAtual, pdTempMax, setPdTempMax,
    peTurno,
    hasPvTemp, setHasPvTemp,
    pvTempAtual, setPvTempAtual, pvTempMax, setPvTempMax,
    hasPeTemp, setHasPeTemp,
    peTempAtual, setPeTempAtual, peTempMax, setPeTempMax,
    alterarStatus,
  } = status;

  // 🔥 NOVA FUNÇÃO: altera valor atual considerando temporário
  const alterarPvComTemp = useCallback((qtd: number) => {
    if (qtd >= 0) {
      // Cura: vai direto pro PV atual (não afeta temporário)
      setPvAtual(prev => Math.max(0, Math.min(pvMax, (prev ?? 0) + qtd)));
    } else {
      // Dano: primeiro absorve pelo temporário
      let danoRestante = Math.abs(qtd);

      if (hasPvTemp && pvTempAtual > 0) {
        const absorvido = Math.min(pvTempAtual, danoRestante);
        setPvTempAtual(prev => Math.max(0, prev - absorvido));
        danoRestante -= absorvido;
      }

      if (danoRestante > 0) {
        setPvAtual(prev => Math.max(0, Math.min(pvMax, (prev ?? 0) - danoRestante)));
      }
    }
  }, [pvMax, hasPvTemp, pvTempAtual, setPvAtual, setPvTempAtual]);

  // 🔥 NOVA FUNÇÃO: altera PE considerando temporário
  const alterarPeComTemp = useCallback((qtd: number) => {
    if (qtd >= 0) {
      // Recuperação: vai direto pro PE atual
      setPeAtual(prev => Math.max(0, Math.min(peMax, (prev ?? 0) + qtd)));
    } else {
      // Gasto: primeiro absorve pelo temporário
      let danoRestante = Math.abs(qtd);

      if (hasPeTemp && peTempAtual > 0) {
        const absorvido = Math.min(peTempAtual, danoRestante);
        setPeTempAtual(prev => Math.max(0, prev - absorvido));
        danoRestante -= absorvido;
      }

      if (danoRestante > 0) {
        setPeAtual(prev => Math.max(0, Math.min(peMax, (prev ?? 0) - danoRestante)));
      }
    }
  }, [peMax, hasPeTemp, peTempAtual, setPeAtual, setPeTempAtual]);

  return (
    <div>
      {/* LINHA DE TELEMETRIA: PE/TURNO • PP/TURNO • DESLOCAMENTO */}
      <div className="mb-4 flex flex-col gap-2.5">
        <div
          className={`grid border border-green-500/35 bg-[#050a06] divide-x divide-green-900/70 ${
            ppMax > 0 ? 'grid-cols-3' : 'grid-cols-2'
          }`}
        >
          {/* PE/TURNO */}
          <div className="group flex flex-col items-center justify-center px-2.5 py-2 transition-colors hover:bg-green-500/[0.06]">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-green-400/80 select-none">
              PE / Turno
            </span>
            <span className="mt-0.5 font-mono text-2xl font-black leading-none text-white tabular-nums transition-colors group-hover:text-green-300">
              {peTurno}
            </span>
          </div>

          {/* PP/TURNO (quando ativo) */}
          {ppMax > 0 && (
            <div className="group flex flex-col items-center justify-center px-2.5 py-2 transition-colors hover:bg-teal-500/[0.06]">
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-teal-400/85 select-none">
                PP / Turno
              </span>
              <span className="mt-0.5 font-mono text-2xl font-black leading-none text-teal-300 tabular-nums">
                {ppTurno}
              </span>
            </div>
          )}

          {/* DESLOCAMENTO */}
          <div
            title={sobrecarregado ? 'Sobrecarregado: –3m de deslocamento' : undefined}
            className={`group flex flex-col items-center justify-center px-2.5 py-2 transition-colors ${
              sobrecarregado ? 'bg-red-950/25' : 'hover:bg-green-500/[0.06]'
            }`}
          >
            <span
              className={`font-mono text-[9px] font-bold uppercase tracking-[0.16em] select-none ${
                sobrecarregado ? 'text-red-400' : 'text-green-400/80'
              }`}
            >
              {sobrecarregado ? 'Sobrecarregado' : 'Deslocamento'}
            </span>
            <div className="mt-0.5 flex items-baseline justify-center font-mono font-black">
              <div className="inline-flex items-baseline">
                <input
                  type="number"
                  value={deslocamentoTotalM}
                  onChange={(e) => {
                    const totalM = Number(e.target.value);
                    const m = totalM - bonusDeslocTotal;
                    setDeslocM(m);
                    setDeslocQ(Math.floor(m / 1.5));
                  }}
                  className={`w-7 bg-transparent text-right text-xl font-black leading-none outline-none tabular-nums transition-colors ${
                    sobrecarregado ? 'text-red-400 focus:text-red-300' : 'text-white phosphor-focus'
                  }`}
                />
                <span className={`ml-0.5 text-[11px] font-bold leading-none ${sobrecarregado ? 'text-red-400/75' : 'text-green-400/80'}`}>
                  m
                </span>
              </div>
              <span className="mx-1.5 font-mono text-xs text-green-500/40 select-none" aria-hidden="true">
                //
              </span>
              <div className="inline-flex items-baseline">
                <input
                  type="number"
                  value={Math.max(0, deslocQ + Math.floor(bonusDeslocTotal / 1.5))}
                  onChange={(e) => {
                    const bonusDeslocQ = Math.floor(bonusDeslocTotal / 1.5);
                    const totalQ = Number(e.target.value);
                    const q = totalQ - bonusDeslocQ;
                    setDeslocQ(q);
                    setDeslocM(q * 1.5);
                  }}
                  className={`w-6 bg-transparent text-right text-xl font-black leading-none outline-none tabular-nums transition-colors ${
                    sobrecarregado ? 'text-red-400 focus:text-red-300' : 'text-white phosphor-focus'
                  }`}
                />
                <span className={`ml-0.5 text-[11px] font-bold leading-none ${sobrecarregado ? 'text-red-400/75' : 'text-green-400/80'}`}>
                  q
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* AFINIDADE (faixa dedicada quando ativa) */}
        {afinidadeAtiva && afinidadeEscolhida && (
          <div
            className="group relative flex cursor-help items-center justify-between border px-3 py-1.5 font-mono transition"
            style={{
              borderColor: CORES_ELEMENTOS[afinidadeEscolhida.toLowerCase()] || '#888',
              backgroundColor: `${CORES_ELEMENTOS[afinidadeEscolhida.toLowerCase()] || '#888'}24`,
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-zinc-400 select-none">
                Afinidade //
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-white truncate">
                {afinidadeEscolhida}
              </span>
            </div>
            <button
              type="button"
              className="flex h-5 w-5 shrink-0 items-center justify-center border border-white/25 bg-black/50 text-xs text-zinc-300 transition hover:border-green-400 hover:bg-green-500 hover:text-zinc-950 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setAfinidadeEscolhida(null);
                const nexElementais = [60, 75, 90];
                nexElementais.forEach(n => {
                  const chave = n + 1000;
                  if (poderesHook.poderesEscolhidos[chave]) {
                    poderesHook.removerPoder(chave);
                  }
                });
              }}
              title="Trocar Afinidade"
            >
              &#8634;
            </button>
            {/* TOOLTIP */}
            <div className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 w-72 -translate-x-1/2 border border-green-500/45 bg-[#060b07]/95 p-3 text-left font-sans text-xs font-normal text-zinc-300 opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.85)] backdrop-blur-md transition-opacity group-hover:opacity-100">
              <div className="mb-2 border-b border-green-950/80 pb-2">
                <strong className="font-mono text-green-400">Você está conectado à entidade de {afinidadeEscolhida}</strong>
              </div>
              <ul className="flex list-disc flex-col gap-2 pl-4">
                <li>Não precisa de componentes ritualísticos para conjurar rituais deste elemento.</li>
                <li>Pode aprender rituais que exigem afinidade com este elemento.</li>
                <li>Recebe +2d20 em testes contra efeitos de {afinidadeEscolhida}. Sofre -2d20 em testes contra efeitos de {obterElementoOpressor(afinidadeEscolhida)}.</li>
                <li>Pode escolher poderes paranormais deste elemento uma segunda vez para receber o benefício listado na linha "Afinidade".</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* BARRAS DE STATUS — Switch retrô estilo GLOW para Alterar */}
      <div className="mb-3 flex items-center justify-start">
        <button
          type="button"
          role="switch"
          aria-checked={modoAjuste}
          onClick={() => setModoAjuste(prev => !prev)}
          className={`group ml-0.5 inline-flex items-center gap-2 bg-transparent border-none p-0 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors duration-200 select-none cursor-pointer ${
            modoAjuste
              ? 'text-green-400'
              : 'text-zinc-400 hover:text-green-300'
          }`}
          title={modoAjuste ? 'Fechar ajuste rápido (Esc)' : 'Reduzir ou adicionar pontos rapidamente'}
        >
          <span
            aria-hidden="true"
            className={`relative flex h-3.5 w-7 items-center border p-[2px] transition-colors duration-200 ${
              modoAjuste
                ? 'border-green-400 bg-[#050d07] shadow-[0_0_8px_rgba(74,222,128,0.45)]'
                : 'border-green-800/80 bg-[#050a06] group-hover:border-green-500/80'
            }`}
          >
            <span
              className={`h-full w-2.5 transition-all duration-200 ${
                modoAjuste
                  ? 'translate-x-3 bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.9)]'
                  : 'translate-x-0 bg-green-700/70 group-hover:bg-green-500/80'
              }`}
            />
          </span>
          <span>Alterar</span>
        </button>
      </div>
      <div className="mb-1 flex flex-col gap-4">
        {/* VIDA — usa a função com temporário */}
        <BarraStatus
          titulo="Vida"
          corBarra="border-red-700 bg-red-950/40"
          corTempClasses="border-red-500 bg-red-950/20"
          valorAtual={pvAtual}
          setValorAtual={setPvAtual as React.Dispatch<React.SetStateAction<number>>}
          valorMax={pvMax}
          setValorMax={setPvMax}
          alterarStatus={alterarPvComTemp} // ← TROCADO
          bloquearLetras={bloquearLetras}
          modoAjuste={modoAjuste}
          onAjusteRealizado={desativarModoAjuste}
          hasTemp={hasPvTemp}
          setHasTemp={setHasPvTemp}
          tempAtual={pvTempAtual}
          setTempAtual={setPvTempAtual}
          tempMax={pvTempMax}
          setTempMax={setPvTempMax}
          isMorrendo={pvAtual === 0}
          maxMorrendo={3 + (regrasAutomaticasAtivas.has(74) ? 1 : 0) + (regrasAutomaticasAtivas.has(105) ? (1 + necrosarForCount) : 0)}
          morrendoCount={Number(poderesExtras['morrendo_count'] || 0)}
          onToggleMorrendo={(i) => {
            const currentCount = Number(poderesExtras['morrendo_count'] || 0);
            const isMarked = i < currentCount;
            const newCount = isMarked ? i : i + 1;
            setPoderesExtras(prev => ({ ...prev, morrendo_count: String(newCount) }));
          }}
          onCurarMorrendo={() => {
            setPvAtual(1);
            setPoderesExtras(prev => ({ ...prev, morrendo_count: '0' }));
          }}
        />

        {/* UI Regra 53 (Sangue Ruim) */}
        {regrasAutomaticasAtivas.has(53) && pvAtual !== null && pvAtual <= Math.floor(pvMax / 2) && (
          <div className="mt-2 flex flex-col items-center gap-2.5 border border-red-900/60 bg-[#080506] p-3">
            <span className="font-mono text-[10px] font-bold text-red-400 uppercase tracking-widest text-center">
              Sangue Fervente (Machucado)
            </span>
            {!escolhaRegra53 ? (
              <div className="flex w-full gap-2">
                <button
                  onClick={() => setEscolhaRegra53('FOR')}
                  className="flex-1 border border-zinc-800 bg-[#060a07] px-3 py-2 font-mono text-xs font-bold text-zinc-300 transition hover:border-red-700 hover:text-red-400 hover:bg-red-950/25 cursor-pointer"
                >
                  + FORÇA
                </button>
                <button
                  onClick={() => setEscolhaRegra53('AGI')}
                  className="flex-1 border border-zinc-800 bg-[#060a07] px-3 py-2 font-mono text-xs font-bold text-zinc-300 transition hover:border-red-700 hover:text-red-400 hover:bg-red-950/25 cursor-pointer"
                >
                  + AGILIDADE
                </button>
              </div>
            ) : (
              <div className="flex w-full items-center justify-between border border-red-900/40 bg-red-950/20 px-4 py-2 font-mono">
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                  Bônus Ativo:
                </span>
                <span className="text-sm font-bold text-red-400">
                  +{regrasAutomaticasAtivas.has(54) ? 2 : 1} {escolhaRegra53 === 'FOR' ? 'Força' : 'Agilidade'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* SANIDADE — não tem temporário */}
        {!regraSemSanidade && (
          <BarraStatus
            titulo="Sanidade"
            corBarra="border-zinc-300 bg-zinc-800/60"
            valorAtual={sanAtual}
            setValorAtual={setSanAtual as React.Dispatch<React.SetStateAction<number>>}
            valorMax={sanMax}
            setValorMax={setSanMax}
            alterarStatus={(qtd) => alterarStatus('san', qtd)}
            bloquearLetras={bloquearLetras}
            modoAjuste={modoAjuste}
            onAjusteRealizado={desativarModoAjuste}
            isMorrendo={sanAtual === 0}
            maxMorrendo={3}
            morrendoCount={Number(poderesExtras['enlouquecendo_count'] || 0)}
            onToggleMorrendo={(i) => {
              const currentCount = Number(poderesExtras['enlouquecendo_count'] || 0);
              const isMarked = i < currentCount;
              const newCount = isMarked ? i : i + 1;
              setPoderesExtras(prev => ({ ...prev, enlouquecendo_count: String(newCount) }));
            }}
            onCurarMorrendo={() => {
              setSanAtual(1);
              setPoderesExtras(prev => ({ ...prev, enlouquecendo_count: '0' }));
            }}
          />
        )}

        {/* ESFORÇO — usa a função com temporário */}
        {!regraSemSanidade && (
          <BarraStatus
            titulo="Esforço"
            corBarra="border-amber-600 bg-amber-950/40"
            corTempClasses="border-amber-400 bg-amber-950/20"
            valorAtual={peAtual}
            setValorAtual={setPeAtual as React.Dispatch<React.SetStateAction<number>>}
            valorMax={peMax}
            setValorMax={setPeMax}
            alterarStatus={alterarPeComTemp}
            bloquearLetras={bloquearLetras}
            modoAjuste={modoAjuste}
            onAjusteRealizado={desativarModoAjuste}
            hasTemp={hasPeTemp}
            setHasTemp={setHasPeTemp}
            tempAtual={peTempAtual}
            setTempAtual={setPeTempAtual}
            tempMax={peTempMax}
            setTempMax={setPeTempMax}
          />
        )}

        {/* PD (Pontos de Determinação) — regra Jogando sem Sanidade */}
        {ppMax > 0 && (
          <BarraStatus
            titulo="Possessão"
            corBarra="border-teal-500 bg-teal-950/40"
            valorAtual={status.ppAtual ?? 0}
            setValorAtual={status.setPpAtual as React.Dispatch<React.SetStateAction<number>>}
            valorMax={ppMax}
            setValorMax={() => {}}
            alterarStatus={(qtd) => status.setPpAtual(prev => Math.max(0, Math.min(ppMax, (prev ?? 0) + qtd)))}
            bloquearLetras={bloquearLetras}
            modoAjuste={modoAjuste}
            onAjusteRealizado={desativarModoAjuste}
          />
        )}

        {regraSemSanidade && (
          <BarraStatus
            titulo="Determinação"
            corBarra="border-purple-500 bg-purple-950/40"
            corTempClasses="border-purple-400 bg-purple-950/20"
            valorAtual={pdAtual}
            setValorAtual={setPdAtual as React.Dispatch<React.SetStateAction<number>>}
            valorMax={pdMax}
            setValorMax={setPdMax}
            alterarStatus={(qtd) => alterarStatus('pd', qtd)}
            bloquearLetras={bloquearLetras}
            modoAjuste={modoAjuste}
            onAjusteRealizado={desativarModoAjuste}
            hasTemp={hasPdTemp}
            setHasTemp={setHasPdTemp}
            tempAtual={pdTempAtual}
            setTempAtual={setPdTempAtual}
            tempMax={pdTempMax}
            setTempMax={setPdTempMax}
          />
        )}
      </div>

      {nex >= 50 && afinidadeEscolhida === null && (
        <ModalAfinidade 
          onEscolher={setAfinidadeEscolhida}
          forcarEscolha={true}
        />
      )}
    </div>
  );
});

// ============================================================
// COMPONENTE INTERNO: UMA BARRA DE STATUS (PV, SAN ou PE)
// ============================================================
interface BarraStatusProps {
  titulo: string;
  corBarra: string;
  corTempClasses?: string;
  valorAtual: number;
  setValorAtual: React.Dispatch<React.SetStateAction<number>>;
  valorMax: number;
  setValorMax: React.Dispatch<React.SetStateAction<number>>;
  alterarStatus: (qtd: number) => void;
  bloquearLetras: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  modoAjuste?: boolean;
  onAjusteRealizado?: () => void;
  hasTemp?: boolean;
  setHasTemp?: React.Dispatch<React.SetStateAction<boolean>>;
  tempAtual?: number;
  setTempAtual?: React.Dispatch<React.SetStateAction<number>>;
  tempMax?: number;
  setTempMax?: React.Dispatch<React.SetStateAction<number>>;
}

const btnSeta =
  'px-1.5 py-0.5 font-mono text-base font-bold text-white/80 transition select-none hover:text-green-300 hover:bg-black/30 active:scale-95 bg-transparent border-none cursor-pointer';

interface StatusBarTheme {
  preenchimento: string;
  tempPreenchimento: string;
  tagBg: string;
}

const STATUS_BAR_THEMES: Record<string, StatusBarTheme> = {
  Vida: {
    preenchimento: 'bg-red-600/80',
    tempPreenchimento: 'bg-red-500/45',
    tagBg: 'bg-red-600 text-white',
  },
  Sanidade: {
    preenchimento: 'bg-zinc-400/50',
    tempPreenchimento: 'bg-zinc-300/35',
    tagBg: 'bg-zinc-200 text-zinc-950',
  },
  Esforço: {
    preenchimento: 'bg-amber-500/75',
    tempPreenchimento: 'bg-amber-400/45',
    tagBg: 'bg-amber-400 text-zinc-950',
  },
  Possessão: {
    preenchimento: 'bg-teal-500/75',
    tempPreenchimento: 'bg-teal-400/45',
    tagBg: 'bg-teal-400 text-zinc-950',
  },
  Determinação: {
    preenchimento: 'bg-purple-500/75',
    tempPreenchimento: 'bg-purple-400/45',
    tagBg: 'bg-purple-400 text-zinc-950',
  },
};

function BarraStatus({
  titulo,
  valorAtual,
  setValorAtual,
  valorMax,
  setValorMax,
  alterarStatus,
  bloquearLetras,
  modoAjuste,
  onAjusteRealizado,
  hasTemp,
  setHasTemp,
  tempAtual,
  setTempAtual,
  tempMax,
  setTempMax,
  isMorrendo,
  morrendoCount = 0,
  onToggleMorrendo,
  onCurarMorrendo,
  maxMorrendo = 3,
}: BarraStatusProps & {
  isMorrendo?: boolean;
  morrendoCount?: number;
  onToggleMorrendo?: (index: number) => void;
  onCurarMorrendo?: () => void;
  maxMorrendo?: number;
}) {
  const percentual = valorMax > 0 ? Math.min(100, (valorAtual / valorMax) * 100) : 0;
  const percentualTemp = tempMax && tempMax > 0 && tempAtual !== undefined ? Math.min(100, (tempAtual / tempMax) * 100) : 0;
  const tema = STATUS_BAR_THEMES[titulo] || STATUS_BAR_THEMES.Vida;
  const isMachucado = titulo === 'Vida' && valorAtual > 0 && valorAtual <= Math.floor(valorMax / 2);

  const [ajusteValor, setAjusteValor] = useState('');
  const ajusteInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (modoAjuste) {
      setAjusteValor('');
    }
  }, [modoAjuste]);

  const qtdAjuste = Number(ajusteValor);
  const temValorValido = !isNaN(qtdAjuste) && qtdAjuste > 0;

  const aplicarAjuste = (multiplicador: 1 | -1) => {
    const qtd = Number(ajusteValor);
    if (!isNaN(qtd) && qtd > 0) {
      alterarStatus(qtd * multiplicador);
      setAjusteValor('');
      onAjusteRealizado?.();
    }
  };

  const handleAjusteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === '-') {
      e.preventDefault();
      aplicarAjuste(-1);
      return true;
    } else if (e.key === '+') {
      e.preventDefault();
      aplicarAjuste(1);
      return true;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onAjusteRealizado?.();
      return true;
    }
    return false;
  };
  return (
    <div className="relative flex flex-col gap-1">
      {/* CABEÇALHO DO BIO-MONITOR */}
      <div className="flex min-h-[22px] items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`px-2 py-[2.5px] font-mono text-[10px] font-black uppercase tracking-[0.16em] leading-none select-none shrink-0 ${tema.tagBg}`}
          >
            {titulo}
          </span>
          <AnimatePresence>
            {isMachucado && !modoAjuste && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex items-center gap-1.5 border border-red-500/70 bg-red-950/60 px-1.5 py-[2px] select-none"
              >
                <span className="h-1.5 w-1.5 bg-red-400 animate-pulse shrink-0" aria-hidden="true" />
                <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-red-300 leading-none">
                  Machucado
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CAMPO ANIMADO DE AJUSTE (− / +) */}
          <AnimatePresence>
            {modoAjuste && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, x: -8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.92, x: -8 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="flex items-center overflow-hidden border border-green-500/55 bg-[#060b07] font-mono shadow-md"
              >
                <button
                  type="button"
                  onClick={() => aplicarAjuste(-1)}
                  disabled={!temValorValido}
                  className={`flex h-5 w-5 items-center justify-center border-r border-green-950/80 text-xs font-bold transition select-none ${
                    temValorValido
                      ? 'text-red-400 hover:bg-red-950/60 hover:text-red-300 cursor-pointer'
                      : 'text-zinc-600 cursor-not-allowed'
                  }`}
                  title="Reduzir (ou tecla -)"
                >
                  −
                </button>
                <input
                  ref={ajusteInputRef}
                  type="number"
                  min="1"
                  autoFocus={titulo === "Vida"}
                  onKeyDown={(e) => {
                    if (!handleAjusteKeyDown(e)) {
                      bloquearLetras(e);
                    }
                  }}
                  value={ajusteValor}
                  onChange={(e) => setAjusteValor(e.target.value)}
                  className="h-5 w-10 bg-transparent text-center font-mono text-xs font-bold text-white outline-none placeholder:text-zinc-600 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  placeholder="0"
                />
                <button
                  type="button"
                  onClick={() => aplicarAjuste(1)}
                  disabled={!temValorValido}
                  className={`flex h-5 w-5 items-center justify-center border-l border-green-950/80 text-xs font-bold transition select-none ${
                    temValorValido
                      ? 'text-green-400 hover:bg-green-950/60 hover:text-green-300 cursor-pointer'
                      : 'text-zinc-600 cursor-not-allowed'
                  }`}
                  title="Adicionar (ou tecla +)"
                >
                  +
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* LADO DIREITO: + TEMP (checkbox retrô de fósforo verde) */}
        {setHasTemp && (
          <button
            type="button"
            role="checkbox"
            aria-checked={Boolean(hasTemp)}
            onClick={() => {
              const next = !hasTemp;
              setHasTemp(next);
              if (!next && setTempAtual && setTempMax) {
                setTempAtual(0);
                setTempMax(0);
              }
            }}
            className={`group inline-flex cursor-pointer items-center gap-1.5 bg-transparent border-none p-0 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors select-none shrink-0 ${
              hasTemp ? 'text-green-400' : 'text-zinc-400 hover:text-green-300'
            }`}
          >
            <span
              aria-hidden="true"
              className={`flex h-3 w-3 items-center justify-center border transition-colors ${
                hasTemp
                  ? 'border-green-400 bg-[#050b06] shadow-[0_0_6px_rgba(74,222,128,0.4)]'
                  : 'border-green-800/80 bg-[#050b06] group-hover:border-green-500/80'
              }`}
            >
              {hasTemp && <span className="h-1.5 w-1.5 bg-green-400" />}
            </span>
            <span>+ Temp</span>
          </button>
        )}
      </div>

      {/* BARRA DE BIO-MONITOR SEGMENTADA */}
      <div className={`relative z-10 flex w-full overflow-visible ${isMachucado ? 'machucado-bar-glow' : ''}`}>
        {isMorrendo ? (
          <div
            className={`border border-green-500/60 bg-[#050906] transition-all duration-300 ease-out ${hasTemp ? 'w-[71.5%]' : 'w-full'}`}
          >
            <div className="relative flex items-center justify-between overflow-hidden px-3 py-2">
              {/* LEDs quadrados de turnos morrendo */}
              <div className="flex items-center gap-1.5">
                {Array.from({ length: maxMorrendo }).map((_, i) => {
                  const isMarked = i < morrendoCount;
                  return (
                    <button
                      key={i}
                      type="button"
                      title={titulo === 'Sanidade' ? `Rodada ${i + 1} enlouquecendo` : `Turno ${i + 1} morrendo`}
                      onClick={() => onToggleMorrendo?.(i)}
                      className={`h-4 w-4 border-2 transition-colors flex items-center justify-center cursor-pointer ${
                        isMarked
                          ? 'border-red-400 bg-red-500'
                          : 'border-zinc-600 bg-transparent hover:border-zinc-400'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Botão CURAR / ESTABILIZAR */}
              <button
                type="button"
                onClick={onCurarMorrendo}
                className="absolute left-1/2 -translate-x-1/2 border border-green-400 bg-green-500 px-3 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-zinc-950 transition hover:bg-green-400 cursor-pointer"
              >
                {titulo === 'Sanidade' ? 'Estabilizar' : 'Curar'}
              </button>

              {/* Valor Atual / Max */}
              <div className="flex items-center gap-1 font-mono font-bold text-base text-white select-none tabular-nums">
                <span>0</span>
                <span className="text-zinc-500 font-normal">/</span>
                <span>{valorMax}</span>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`border transition-all duration-300 ease-out ${
              isMachucado ? 'border-red-500/85' : 'border-green-500/40'
            } bg-[#050906] ${hasTemp ? 'w-[71.5%]' : 'w-full'}`}
          >
            <div className="relative flex items-center justify-between overflow-hidden px-2 py-2">
              {/* Preenchimento proporcional */}
              <div
                className={`pointer-events-none absolute inset-y-0 left-0 transition-all duration-300 ease-out ${tema.preenchimento}`}
                style={{ width: `${percentual}%` }}
              />
              {/* Malha segmentada estilo barra LED/CRT */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to right, transparent 0px, transparent 6px, rgba(5, 9, 6, 0.42) 6px, rgba(5, 9, 6, 0.42) 8px)',
                }}
              />

              {/* Linha de ECG (batimento cardíaco) discreta quando Machucado */}
              {isMachucado && (
                <svg
                  viewBox="0 0 320 40"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full z-[2]"
                  aria-hidden="true"
                >
                  <path
                    d="M 0 22 L 58 22 L 66 22 L 72 17 L 78 24 L 84 6 L 91 34 L 97 19 L 103 22 L 178 22 L 186 22 L 192 17 L 198 24 L 204 6 L 211 34 L 217 19 L 223 22 L 320 22"
                    fill="none"
                    stroke="rgba(248, 113, 113, 0.65)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="machucado-ecg-line"
                  />
                </svg>
              )}

              <div className="relative z-10 flex items-center gap-0.5 shrink-0">
                <button onClick={() => alterarStatus(-5)} className={btnSeta} title="-5">«</button>
                <button onClick={() => alterarStatus(-1)} className={btnSeta} title="-1">‹</button>
              </div>
              <div className="relative z-10 flex items-center gap-1 font-mono tabular-nums shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                <input
                  type="number"
                  onKeyDown={bloquearLetras}
                  value={valorAtual}
                  onChange={(e) => setValorAtual(Math.max(0, Math.min(valorMax, Number(e.target.value))))}
                  className="phosphor-focus w-9 bg-transparent text-center text-base font-black text-white outline-none"
                  title={`Editar ${titulo} Atual`}
                />
                <span className="text-sm text-white/75">/</span>
                <input
                  type="number"
                  onKeyDown={bloquearLetras}
                  value={valorMax}
                  onChange={(e) => setValorMax(Math.max(1, Number(e.target.value)))}
                  className="phosphor-focus w-10 bg-transparent text-center text-base font-black text-white outline-none"
                  title={`Editar ${titulo} Máxima`}
                />
              </div>
              <div className="relative z-10 flex items-center gap-0.5 shrink-0">
                <button onClick={() => alterarStatus(1)} className={btnSeta} title="+1">›</button>
                <button onClick={() => alterarStatus(5)} className={btnSeta} title="+5">»</button>
              </div>
            </div>
          </div>
        )}

        {/* TEMPORÁRIO */}
        {setTempAtual && setTempMax && (
          <div 
            className={`transition-all duration-300 ease-out overflow-hidden flex items-stretch ${hasTemp ? 'w-[28.5%] pl-2 opacity-100 translate-x-0' : 'w-0 pl-0 opacity-0 translate-x-4'}`}
          >
            <div className="border border-green-500/40 bg-[#050906] w-full min-w-[78px] flex">
              <div className="relative flex w-full items-center justify-center gap-1 px-2 py-2 whitespace-nowrap overflow-hidden font-mono tabular-nums">
                <div
                  className={`pointer-events-none absolute inset-y-0 left-0 transition-all duration-300 ease-out ${tema.tempPreenchimento}`}
                  style={{ width: `${percentualTemp}%` }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1]"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to right, transparent 0px, transparent 6px, rgba(5, 9, 6, 0.42) 6px, rgba(5, 9, 6, 0.42) 8px)',
                  }}
                />
                <div className="relative z-10 flex items-center gap-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  <input
                    type="number"
                    onKeyDown={bloquearLetras}
                    value={tempAtual}
                    onChange={(e) => setTempAtual(Math.max(0, Number(e.target.value)))}
                    className="w-7 bg-transparent text-center text-sm font-black text-white outline-none shrink-0"
                  />
                  <span className="text-xs text-white/75 shrink-0">/</span>
                  <input
                    type="number"
                    onKeyDown={bloquearLetras}
                    value={tempMax}
                    onChange={(e) => setTempMax(Math.max(0, Number(e.target.value)))}
                    className="w-7 bg-transparent text-center text-sm font-black text-white outline-none shrink-0"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* VINHETA VERMELHA SUTIL NAS BORDAS DA TELA (MORRENDO / MORTO) */}
      {titulo === 'Vida' && typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {isMorrendo && (() => {
            const isMorto = Boolean(morrendoCount >= maxMorrendo);
            const duracaoMorrendo = 3.0 + (morrendoCount / Math.max(1, maxMorrendo - 1)) * 2.8;
            return (
              <motion.div
                key="vida-vignette"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeInOut' }}
                className="machucado-vignette-overlay"
                aria-hidden="true"
              >
                <div
                  className={`h-full w-full ${
                    isMorto
                      ? 'morto-screen-vignette'
                      : 'morrendo-screen-vignette'
                  }`}
                  style={
                    !isMorto
                      ? { animationDuration: `${duracaoMorrendo.toFixed(2)}s` }
                      : undefined
                  }
                />
              </motion.div>
            );
          })()}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
