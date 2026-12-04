import React, { useCallback, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRPG } from '../../context/RPGContext';
import { NEX_OPTIONS, CORES_ELEMENTOS, obterElementoOpressor } from '../../utils/rpgRules';
import { ModalAfinidade } from '../../components/ModalAfinidade';
import { CustomSelect } from '../../components/CustomSelect';

const NIVEL_OPTIONS = Array.from({ length: 20 }, (_, i) => i + 1);

export const StatusPanel: React.FC = React.memo(() => {
  const {
    status,
    nex,
    setNex,
    bloquearLetras,
    deslocM, setDeslocM,
    deslocQ, setDeslocQ,
    regras,
    nivel, setNivel,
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

  const regraNexExperiencia = regras['nex_experiencia'];
  const regraSemSanidade = regras['sem_sanidade'];

  const [modoReduzir, setModoReduzir] = useState(false);
  const desativarModoReduzir = useCallback(() => setModoReduzir(false), []);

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
      {/* LINHA: NEX + PE/TURNO + AFINIDADE + DESLOCAMENTO */}
      <div className="mb-8 flex flex-wrap items-start gap-2 sm:gap-4 justify-between sm:justify-start border-b border-zinc-800 pb-5">
        {/* NÍVEL (se regra ativa) */}
        {regraNexExperiencia && (
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative z-50 w-full">
              <CustomSelect
                value={(NIVEL_OPTIONS.includes(nivel) ? nivel : Math.max(1, nivel)).toString()}
                onChange={(val) => {
                  const rawNivel = Math.max(1, Number(val) - (regrasAutomaticasAtivas.has(83) ? 1 : 0));
                  setNivel(rawNivel);
                }}
                options={NIVEL_OPTIONS.map(n => ({ value: n.toString(), label: n.toString() }))}
                wrapperClassName="w-20"
              />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Nível</span>
          </div>
        )}

        {/* PE/TURNO */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex h-9 min-w-[3.5rem] items-center justify-center rounded border border-zinc-700 bg-zinc-900/60 px-3 text-base font-bold text-white">
            {peTurno}
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">PE/Turno</span>
        </div>

        {ppMax > 0 && (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex h-9 min-w-[3.5rem] items-center justify-center rounded border border-teal-600 px-3 text-base font-bold text-teal-400 bg-teal-950/20">
              {ppTurno}
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-400">PP/Turno</span>
          </div>
        )}

        {/* AFINIDADE */}
        {afinidadeAtiva && afinidadeEscolhida && (
          <div className="flex flex-col items-center gap-1.5">
            <div 
              className="group relative flex h-9 cursor-help items-center justify-center rounded border px-3 text-xs font-bold uppercase tracking-wider text-zinc-100 transition"
              style={{
                borderColor: CORES_ELEMENTOS[afinidadeEscolhida.toLowerCase()] || '#888',
                backgroundColor: `${CORES_ELEMENTOS[afinidadeEscolhida.toLowerCase()] || '#888'}40`,
                color: '#ffffff'
              }}
            >
              {afinidadeEscolhida}
              <button 
                className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-800 text-xs text-zinc-400 opacity-0 transition hover:bg-green-900 hover:text-white group-hover:opacity-100"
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
              <div className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 w-72 -translate-x-1/2 rounded border border-zinc-700 bg-zinc-950 p-3 text-left text-xs font-normal text-zinc-300 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
                <div className="mb-2 border-b border-zinc-800 pb-2">
                  <strong className="text-zinc-100">Você está conectado à entidade de {afinidadeEscolhida}</strong>
                </div>
                <ul className="flex list-disc flex-col gap-2 pl-4">
                  <li>Não precisa de componentes ritualísticos para conjurar rituais deste elemento.</li>
                  <li>Pode aprender rituais que exigem afinidade com este elemento.</li>
                  <li>Recebe +2d20 em testes contra efeitos de {afinidadeEscolhida}. Sofre -2d20 em testes contra efeitos de {obterElementoOpressor(afinidadeEscolhida)}.</li>
                  <li>Pode escolher poderes paranormais deste elemento uma segunda vez para receber o benefício listado na linha "Afinidade".</li>
                </ul>
              </div>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Afinidade</span>
          </div>
        )}

        {/* DESLOCAMENTO */}
        <div className="flex flex-col items-center gap-1.5">
          <div title={sobrecarregado ? 'Sobrecarregado: –3m de deslocamento' : undefined} className={`flex h-9 items-center justify-center rounded border px-2.5 text-base font-bold transition-colors ${sobrecarregado ? 'border-red-500/60 bg-red-950/20 text-red-400' : 'border-zinc-700 bg-zinc-900/60 text-white'}`}>
            <input
              type="number"
              value={deslocamentoTotalM}
              onChange={(e) => {
                const totalM = Number(e.target.value);
                const m = totalM - bonusDeslocTotal;
                setDeslocM(m);
                setDeslocQ(Math.floor(m / 1.5));
              }}
              className="w-9 bg-transparent text-center font-bold text-white outline-none"
            />
            <span className="text-sm text-zinc-400">m /</span>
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
              className="w-9 bg-transparent text-center font-bold text-white outline-none"
            />
            <span className="text-sm text-zinc-400">q</span>
          </div>
          <span className={`text-xs font-bold uppercase tracking-wider ${sobrecarregado ? 'text-red-400' : 'text-zinc-400'}`}>Deslocamento</span>
        </div>
      </div>

      {/* BARRAS DE STATUS */}
      <div className="mb-3 flex items-center justify-start">
        <button
          type="button"
          onClick={() => setModoReduzir(prev => !prev)}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-bold transition select-none cursor-pointer ${
            modoReduzir
              ? 'border-red-600/80 bg-red-950/40 text-red-300 shadow-[0_0_12px_rgba(220,38,38,0.2)]'
              : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-200'
          }`}
          title={modoReduzir ? 'Cancelar redução de status' : 'Ativar modo de redução de status'}
        >
          <span className="text-sm leading-none font-bold">−</span>
          <span className="text-[11px] uppercase tracking-wider font-semibold">
            {modoReduzir ? 'Cancelar' : 'Reduzir'}
          </span>
        </button>
      </div>
      <div className="mb-8 flex flex-col gap-6">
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
          modoReduzir={modoReduzir}
          onDeducaoRealizada={desativarModoReduzir}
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
          <div className="mt-2 flex flex-col items-center gap-2.5 rounded-lg border border-red-900/50 bg-zinc-900/80 p-3 shadow-[0_0_10px_rgba(153,27,27,0.1)]">
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest text-center">
              Sangue Fervente (Machucado)
            </span>
            {!escolhaRegra53 ? (
              <div className="flex w-full gap-2">
                <button
                  onClick={() => setEscolhaRegra53('FOR')}
                  className="flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-bold text-zinc-400 transition hover:border-red-900 hover:text-red-500 hover:bg-red-950/20"
                >
                  + FORÇA
                </button>
                <button
                  onClick={() => setEscolhaRegra53('AGI')}
                  className="flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-bold text-zinc-400 transition hover:border-red-900 hover:text-red-500 hover:bg-red-950/20"
                >
                  + AGILIDADE
                </button>
              </div>
            ) : (
              <div className="flex w-full items-center justify-between rounded-md border border-red-900/30 bg-red-950/20 px-4 py-2">
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                  Bônus Ativo:
                </span>
                <span className="text-sm font-bold text-red-500">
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
            modoReduzir={modoReduzir}
            onDeducaoRealizada={desativarModoReduzir}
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
            modoReduzir={modoReduzir}
            onDeducaoRealizada={desativarModoReduzir}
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
            modoReduzir={modoReduzir}
            onDeducaoRealizada={desativarModoReduzir}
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
            modoReduzir={modoReduzir}
            onDeducaoRealizada={desativarModoReduzir}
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
  modoReduzir?: boolean;
  onDeducaoRealizada?: () => void;
  hasTemp?: boolean;
  setHasTemp?: React.Dispatch<React.SetStateAction<boolean>>;
  tempAtual?: number;
  setTempAtual?: React.Dispatch<React.SetStateAction<number>>;
  tempMax?: number;
  setTempMax?: React.Dispatch<React.SetStateAction<number>>;
}

const btnSeta =
  'px-2 text-lg font-bold text-zinc-300 transition select-none hover:text-white bg-transparent border-none';

function BarraStatus({
  titulo,
  corBarra,
  corTempClasses,
  valorAtual,
  setValorAtual,
  valorMax,
  setValorMax,
  alterarStatus,
  bloquearLetras,
  modoReduzir,
  onDeducaoRealizada,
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

  const [deducaoValor, setDeducaoValor] = useState('');
  const deducaoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (modoReduzir) {
      setDeducaoValor('');
    }
  }, [modoReduzir]);

  const aplicarDeducao = () => {
    const qtd = Number(deducaoValor);
    if (!isNaN(qtd) && qtd > 0) {
      alterarStatus(-qtd);
      setDeducaoValor('');
      onDeducaoRealizada?.();
    }
  };

  const handleDeducaoKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      aplicarDeducao();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onDeducaoRealizada?.();
    }
  };
  return (
    <div className="relative">
      {/* CABEÇALHO */}
      <div className="mb-1.5 flex h-7 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="ml-1 text-sm font-bold uppercase tracking-wider text-white">{titulo}</span>

          {/* CAMPO ANIMADO DE REDUÇÃO (LADO ESQUERDO) */}
          <AnimatePresence>
            {modoReduzir && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: -10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: -10 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex items-center rounded border border-zinc-700 bg-zinc-900/95 px-2 py-0.5 shadow-md"
              >
                <span className="text-sm font-bold text-zinc-400 select-none mr-1">−</span>
                <input
                  ref={deducaoInputRef}
                  type="number"
                  min="1"
                  autoFocus={titulo === "Vida"}
                  onKeyDown={(e) => {
                    bloquearLetras(e);
                    handleDeducaoKeyDown(e);
                  }}
                  value={deducaoValor}
                  onChange={(e) => setDeducaoValor(e.target.value)}
                  className="w-12 bg-transparent text-center text-xs font-bold text-white outline-none placeholder:text-zinc-600 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  placeholder="0"
                />
                <button
                  type="button"
                  onClick={aplicarDeducao}
                  className="ml-1 px-1 text-xs font-bold text-green-500 hover:text-green-400 transition cursor-pointer select-none"
                  title="Confirmar (Enter)"
                >
                  ✓
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* LADO DIREITO: + TEMPORÁRIO */}
        {setHasTemp && (
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-400 transition hover:text-zinc-200">
            <input
              type="checkbox"
              className="accent-green-600"
              checked={hasTemp}
              onChange={(e) => {
                setHasTemp(e.target.checked);
                if (!e.target.checked && setTempAtual && setTempMax) {
                  setTempAtual(0);
                  setTempMax(0);
                }
              }}
            />
            + Temporário
          </label>
        )}
      </div>

      {/* CORPO */}
      <div className="flex w-full overflow-visible">
        {isMorrendo ? (
          <div
            className={`relative flex items-center justify-between overflow-hidden rounded border border-zinc-800 bg-zinc-900/40 px-3.5 py-2.5 transition-all duration-300 ease-out ${hasTemp ? 'w-[71.5%]' : 'w-full'}`}
          >
            {/* Círculos de turnos morrendo */}
            <div className="flex items-center gap-2">
              {Array.from({ length: maxMorrendo }).map((_, i) => {
                const isMarked = i < morrendoCount;
                return (
                  <button
                    key={i}
                    type="button"
                    title={titulo === 'Sanidade' ? `Rodada ${i + 1} enlouquecendo` : `Turno ${i + 1} morrendo`}
                    onClick={() => onToggleMorrendo?.(i)}
                    className={`h-5 w-5 rounded-full border-2 transition-colors flex items-center justify-center cursor-pointer ${
                      isMarked
                        ? 'border-zinc-300 bg-zinc-300'
                        : 'border-zinc-600 bg-transparent hover:border-zinc-400'
                    }`}
                  />
                );
              })}
            </div>

            {/* Botão CURAR / RECUPERAR */}
            <button
              type="button"
              onClick={onCurarMorrendo}
              className="absolute left-1/2 -translate-x-1/2 rounded border border-green-800/80 bg-zinc-900 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-green-500 transition hover:border-green-700 hover:bg-green-950/40 hover:text-green-400 cursor-pointer"
            >
              {titulo === 'Sanidade' ? 'Estabilizar' : 'Curar'}
            </button>

            {/* Valor Atual / Max (0/94) */}
            <div className="flex items-center gap-1 font-bold text-lg text-white select-none">
              <span>0</span>
              <span className="text-lg text-zinc-400 font-normal">/</span>
              <span>{valorMax}</span>
            </div>
          </div>
        ) : (
          <div
            className={`relative flex items-center justify-between overflow-hidden rounded border p-2.5 transition-all duration-300 ease-out ${corBarra} ${hasTemp ? 'w-[71.5%]' : 'w-full'}`}
          >
            {/* Preenchimento proporcional */}
            <div
              className="absolute inset-y-0 left-0 bg-white/5 transition-all"
              style={{ width: `${percentual}%` }}
            />
            <div className="relative shrink-0">
              <button onClick={() => alterarStatus(-5)} className={btnSeta} title="-5">«</button>
              <button onClick={() => alterarStatus(-1)} className={btnSeta} title="-1">‹</button>
            </div>
            <div className="relative flex items-center gap-1 shrink-0">
              <input
                type="number"
                onKeyDown={bloquearLetras}
                value={valorAtual}
                onChange={(e) => setValorAtual(Math.max(0, Math.min(valorMax, Number(e.target.value))))}
                className="w-9 bg-transparent text-center text-lg font-bold text-white outline-none"
                title={`Editar ${titulo} Atual`}
              />
              <span className="text-lg text-zinc-400">/</span>
              <input
                type="number"
                onKeyDown={bloquearLetras}
                value={valorMax}
                onChange={(e) => setValorMax(Math.max(1, Number(e.target.value)))}
                className="w-11 bg-transparent text-center text-lg font-bold text-white outline-none"
                title={`Editar ${titulo} Máxima`}
              />
            </div>
            <div className="relative shrink-0">
              <button onClick={() => alterarStatus(1)} className={btnSeta} title="+1">›</button>
              <button onClick={() => alterarStatus(5)} className={btnSeta} title="+5">»</button>
            </div>
          </div>
        )}

        {/* TEMPORÁRIO */}
        {setTempAtual && setTempMax && (
          <div 
            className={`transition-all duration-300 ease-out overflow-hidden flex items-stretch ${hasTemp ? 'w-[28.5%] pl-2.5 opacity-100 translate-x-0' : 'w-0 pl-0 opacity-0 translate-x-4'}`}
          >
            <div className={`relative flex w-full items-center justify-center gap-1 rounded border border-dashed p-2.5 whitespace-nowrap min-w-[80px] overflow-hidden ${corTempClasses}`}>
              {/* Preenchimento proporcional do Temporário */}
              <div
                className="absolute inset-y-0 left-0 bg-white/5 transition-all duration-300"
                style={{ width: `${percentualTemp}%` }}
              />
              <div className="relative flex items-center gap-1">
                <input
                  type="number"
                  onKeyDown={bloquearLetras}
                  value={tempAtual}
                  onChange={(e) => setTempAtual(Math.max(0, Number(e.target.value)))}
                  className="w-8 bg-transparent text-center font-bold text-white outline-none shrink-0"
                />
                <span className="text-zinc-400 shrink-0">/</span>
                <input
                  type="number"
                  onKeyDown={bloquearLetras}
                  value={tempMax}
                  onChange={(e) => setTempMax(Math.max(0, Number(e.target.value)))}
                  className="w-8 bg-transparent text-center font-bold text-white outline-none shrink-0"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
