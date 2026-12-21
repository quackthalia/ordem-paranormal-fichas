import React, { useCallback, useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
    nivel,
    setNivel,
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
  const nexPorNivel = Boolean(regras['nex_experiencia']);
  const progPct = nexPorNivel
    ? Math.max(0, Math.min(100, (nivel / 20) * 100))
    : Math.max(0, Math.min(100, nex));
  const hexPerimeter = 160;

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
      {/* LINHA: PE/TURNO + PP/TURNO + AFINIDADE + DESLOCAMENTO */}
      <div className="relative mb-5 flex flex-wrap items-center justify-between gap-4 pb-5">
        {/* Separador com degradê verde I.R.I.S. */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-green-500/75 via-green-800/40 to-transparent" />

        {/* NEX (ou NVL) + ASA DE PE/TURNO INTEGRADA (HUD PERSONA × CRT) */}
        <div className="flex items-start">
          {/* HEXÁGONO PRINCIPAL (z-20 na frente): NEX (padrão) ou NVL (NEX por Nível) */}
          <div className="group relative z-20 flex flex-col items-center">
            <div className="relative flex h-[64px] w-[60px] items-center justify-center transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]">
              <svg
                viewBox="0 0 60 66"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                fill="none"
              >
                <defs>
                  <pattern id="iris-scan-prog" width="4" height="3" patternUnits="userSpaceOnUse">
                    <rect width="4" height="2" fill="#0ec452" />
                    <rect y="2" width="4" height="1" fill="#065a24" />
                  </pattern>
                </defs>
                {/* Placa de sombra sólida verde com scanlines CRT */}
                <polygon
                  points="32,7 56,21 56,49 32,63 8,49 8,21"
                  fill="url(#iris-scan-prog)"
                />
                {/* Corpo do hexágono */}
                <polygon
                  points="28,3 52,17 52,45 28,59 4,45 4,17"
                  fill="#060b07"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinejoin="miter"
                />
                {/* Anel de progresso dinâmico */}
                <polygon
                  points="28,3 52,17 52,45 28,59 4,45 4,17"
                  fill="none"
                  stroke="#11d458"
                  strokeWidth="2.6"
                  strokeLinejoin="miter"
                  strokeDasharray={hexPerimeter}
                  strokeDashoffset={hexPerimeter - (hexPerimeter * progPct) / 100}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="relative z-10 -translate-x-[2px] -translate-y-[2px] flex h-full w-full items-center justify-center">
                {nexPorNivel ? (
                  <CustomSelect
                    value={(NIVEL_OPTIONS.includes(nivel) ? nivel : Math.max(1, nivel)).toString()}
                    onChange={(val) => {
                      const rawNivel = Math.max(1, Number(val) - (regrasAutomaticasAtivas.has(83) ? 1 : 0));
                      setNivel(rawNivel);
                    }}
                    options={NIVEL_OPTIONS.map(n => ({ value: n.toString(), label: n.toString() }))}
                    minDropdownWidth={68}
                    hideIcon={true}
                    unstyled={true}
                    wrapperClassName="w-full h-full flex items-center justify-center"
                    className="w-full h-full text-center font-mono text-base font-black !text-white hover:!text-green-300 cursor-pointer"
                  />
                ) : (
                  <CustomSelect
                    value={(NEX_OPTIONS.includes(nex) ? nex : Math.max(5, Math.ceil(nex / 5) * 5)).toString()}
                    onChange={(val) => {
                      const numVal = Number(val);
                      setNex(Math.max(0, numVal - (regrasAutomaticasAtivas.has(83) ? 5 : 0)));
                    }}
                    options={NEX_OPTIONS.map(n => ({ value: n.toString(), label: n + '%' }))}
                    minDropdownWidth={76}
                    hideIcon={true}
                    unstyled={true}
                    wrapperClassName="w-full h-full flex items-center justify-center"
                    className="w-full h-full text-center font-mono text-[14px] font-black !text-white hover:!text-green-300 cursor-pointer"
                  />
                )}
              </div>
            </div>
            <div className="status-tab-rough-2 -mt-3.5 translate-x-[1px] relative z-20 bg-white pl-4 pr-4.5 py-[1.5px] select-none flex items-center justify-center shadow-[2px_2px_0_#060a07]">
              <span className="block translate-y-[1.5px] font-display text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-950 leading-tight">
                {nexPorNivel ? 'NVL' : 'NEX'}
              </span>
            </div>
          </div>

          {/* ASA LATERAL DE PE/TURNO EMERGINDO DO HEXÁGONO + TAG DIAGONAL DINÂMICA */}
          <div className="group/pe relative z-10 -ml-3.5 mt-1 flex flex-col items-start">
            {/* Etiqueta PE/Turno inclinada dinamicamente, encaixada atrás da borda superior da asa */}
            <div className="status-tab-rough-2 relative z-0 -mb-[5px] ml-2.5 -rotate-[7deg] origin-bottom-left bg-white pl-2.5 pr-4 pt-[2px] pb-[4px] select-none flex items-center">
              <span className="block translate-y-[1px] font-display text-[10px] font-bold uppercase tracking-wider text-zinc-950 leading-tight whitespace-nowrap">
                PE/Turno
              </span>
            </div>
            {/* Bloco geométrico com corte diagonal à direita saindo de trás do hexágono */}
            <div className="relative z-10 flex h-[38px] w-[60px] items-center justify-center pl-3 pr-2 transition-transform duration-150 group-hover/pe:-translate-y-[1px]">
              <svg
                viewBox="0 0 62 42"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                fill="none"
              >
                <defs>
                  <pattern id="iris-scan-pe-wing" width="4" height="3" patternUnits="userSpaceOnUse">
                    <rect width="4" height="2" fill="#0ec452" />
                    <rect y="2" width="4" height="1" fill="#065a24" />
                  </pattern>
                </defs>
                {/* Placa de sombra verde CRT deslocada */}
                <polygon
                  points="4,6 60,6 52,40 4,40"
                  fill="url(#iris-scan-pe-wing)"
                />
                {/* Corpo principal preto com borda branca grossa */}
                <polygon
                  points="0,2 56,2 48,36 0,36"
                  fill="#060b07"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinejoin="miter"
                />
              </svg>
              <span className="relative z-10 -mt-1 font-mono text-lg font-black leading-none text-white select-none transition-colors group-hover/pe:text-green-300">
                {peTurno}
              </span>
            </div>
          </div>
        </div>

        {ppMax > 0 && (
          <div className="group flex flex-col items-center">
            <div className="relative flex h-[62px] w-[68px] items-center justify-center drop-shadow-[0_0_8px_rgba(45,212,191,0.2)] transition-all duration-200 group-hover:drop-shadow-[0_0_10px_rgba(45,212,191,0.5)]">
              <svg
                viewBox="0 0 68 62"
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
              >
                <polygon
                  points="34,2 66,31 34,60 2,31"
                  fill="#09090b"
                  stroke="#2dd4bf"
                  strokeWidth="2"
                  strokeLinejoin="miter"
                />
              </svg>
              <span className="relative z-10 text-xl font-black text-teal-300 select-none">
                {ppTurno}
              </span>
            </div>
            <div className="status-tab-rough-3 -mt-2.5 ml-1.5 relative z-20 bg-white pl-2.5 pr-4 py-[2px] select-none flex items-center">
              <span className="block translate-y-[2px] font-display text-[11px] font-bold uppercase tracking-wider text-teal-800 leading-tight">
                PP/Turno
              </span>
            </div>
          </div>
        )}

        {/* AFINIDADE */}
        {afinidadeAtiva && afinidadeEscolhida && (
          <div className="flex flex-col items-center gap-1.5">
            <div 
              className="group relative flex h-9 cursor-help items-center justify-center border px-3 font-mono text-xs font-bold uppercase tracking-wider text-zinc-100 transition"
              style={{
                borderColor: CORES_ELEMENTOS[afinidadeEscolhida.toLowerCase()] || '#888',
                backgroundColor: `${CORES_ELEMENTOS[afinidadeEscolhida.toLowerCase()] || '#888'}38`,
                color: '#ffffff'
              }}
            >
              {afinidadeEscolhida}
              <button 
                className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center border border-green-500/60 bg-[#060b07] text-xs text-zinc-300 opacity-0 transition hover:bg-green-500 hover:text-zinc-950 group-hover:opacity-100 cursor-pointer"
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
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-green-500/75">Afinidade</span>
          </div>
        )}

        {/* DESLOCAMENTO — SETA DE VELOCIDADE ESTILO PERSONA × FÓSFORO VERDE */}
        <div
          title={sobrecarregado ? 'Sobrecarregado: –3m de deslocamento' : undefined}
          className="group ml-auto flex flex-col items-start"
        >
          <div className="relative z-0 flex w-full items-end justify-center pl-2.5">
            <div className={`status-tab-rough-1 -mb-[5px] pl-4 pr-5 pt-1 pb-[5px] select-none flex items-center justify-center ${sobrecarregado ? 'bg-red-500' : 'bg-white'}`}>
              <span className={`block translate-y-[1px] font-display text-[11px] font-bold uppercase tracking-wider leading-tight ${sobrecarregado ? 'text-white' : 'text-zinc-950'}`}>
                Deslocamento
              </span>
            </div>
          </div>
          <div className="relative z-10 flex items-center">
            {/* Rastro duplo de chevrons de velocidade à esquerda */}
            <svg
              viewBox="0 0 26 44"
              className={`-mr-2 h-[44px] w-[26px] shrink-0 transition-all duration-200 ${
                sobrecarregado
                  ? 'opacity-40 text-red-500'
                  : 'text-green-600 group-hover:text-green-500 group-hover:-translate-x-1'
              }`}
              fill="none"
            >
              <polyline
                points="2,6 11,22 2,38"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="2.2"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
              <polyline
                points="10,3 21,22 10,41"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
            <div className="relative transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]">
              {/* Placa de sombra sólida verde com scanlines CRT atrás da seta */}
              <div
                aria-hidden="true"
                className={`speed-arrow-outer pointer-events-none absolute inset-0 translate-x-[4px] translate-y-[4px] ${
                  sobrecarregado ? 'bg-red-600' : 'iris-retro-plate'
                }`}
              />
              <div className={`speed-arrow-outer relative z-10 py-[2px] pl-[2.5px] pr-[2.5px] transition-colors ${sobrecarregado ? 'bg-red-500' : 'bg-white'}`}>
                <div className="speed-arrow-inner flex h-[41px] items-center justify-center bg-[#060b07] pl-5 pr-6 font-mono font-black">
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
                      className={`w-7 bg-transparent text-right text-lg font-black leading-none outline-none transition-colors ${sobrecarregado ? 'text-red-400 focus:text-red-300' : 'text-white phosphor-focus'}`}
                    />
                    <span className={`ml-0.5 text-xs font-bold leading-none ${sobrecarregado ? 'text-red-400/75' : 'text-green-400/85'}`}>m</span>
                  </div>
                  <span className="mx-2 h-4 w-[1.5px] rotate-[18deg] bg-green-900/80" aria-hidden="true" />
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
                      className={`w-6 bg-transparent text-right text-lg font-black leading-none outline-none transition-colors ${sobrecarregado ? 'text-red-400 focus:text-red-300' : 'text-white phosphor-focus'}`}
                    />
                    <span className={`ml-0.5 text-xs font-bold leading-none ${sobrecarregado ? 'text-red-400/75' : 'text-green-400/85'}`}>q</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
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
              ? 'text-green-300'
              : 'text-zinc-200 hover:text-green-300'
          }`}
          title={modoAjuste ? 'Fechar ajuste rápido (Esc)' : 'Reduzir ou adicionar pontos rapidamente'}
        >
          <span
            aria-hidden="true"
            className={`relative flex h-3.5 w-7 items-center border p-[2px] transition-colors duration-200 ${
              modoAjuste
                ? 'border-green-400 bg-[#050d07] shadow-[0_0_8px_rgba(74,222,128,0.45)]'
                : 'border-green-600/80 bg-[#050a06] group-hover:border-green-400'
            }`}
          >
            <span
              className={`h-full w-2.5 transition-all duration-200 ${
                modoAjuste
                  ? 'translate-x-3 bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.9)]'
                  : 'translate-x-0 bg-green-500/80 group-hover:bg-green-400'
              }`}
            />
          </span>
          <span>Alterar</span>
        </button>
      </div>
      <div className="mb-4 flex flex-col gap-6">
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
  'px-2 py-0.5 rounded text-lg font-bold text-white/90 transition select-none hover:text-white hover:bg-black/20 active:scale-95 bg-transparent border-none';

interface StatusBarTheme {
  preenchimento: string;
  tempPreenchimento: string;
  tabClass: string;
}

const STATUS_BAR_THEMES: Record<string, StatusBarTheme> = {
  Vida: {
    preenchimento: 'bg-red-700/80',
    tempPreenchimento: 'bg-red-500/75',
    tabClass: 'status-tab-rough-1',
  },
  Sanidade: {
    preenchimento: 'bg-zinc-400/55',
    tempPreenchimento: 'bg-zinc-300/55',
    tabClass: 'status-tab-rough-2',
  },
  Esforço: {
    preenchimento: 'bg-amber-600/80',
    tempPreenchimento: 'bg-amber-400/75',
    tabClass: 'status-tab-rough-3',
  },
  Possessão: {
    preenchimento: 'bg-teal-600/80',
    tempPreenchimento: 'bg-teal-400/75',
    tabClass: 'status-tab-rough-2',
  },
  Determinação: {
    preenchimento: 'bg-purple-600/80',
    tempPreenchimento: 'bg-purple-400/75',
    tabClass: 'status-tab-rough-1',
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
    <div className="relative">
      {/* CABEÇALHO */}
      <div className="relative z-0 flex h-8 items-end justify-between">
        <div className="flex items-end gap-2">
          <div className={`${tema.tabClass} -ml-2.5 -mb-[6px] bg-white pl-3 pr-7 pt-1 pb-[6px] select-none flex items-center relative z-10`}>
            <span className="block translate-y-[2px] font-display text-[13px] font-bold uppercase tracking-[0.12em] text-zinc-950 leading-tight">
              {titulo}
            </span>
          </div>
          {/* Acento geométrico duplo + Machucado + Campo de ajuste com popLayout para não pular na transição */}
          <AnimatePresence mode="popLayout" initial={false}>
            {!modoAjuste && !isMachucado && (
              <motion.div
                key="accent-bars"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="-ml-4 -mb-[6px] flex items-end gap-1 pb-[3px] select-none pointer-events-none"
                aria-hidden="true"
              >
                <span
                  className="block h-[20px] w-[15px] iris-retro-plate"
                  style={{ clipPath: 'polygon(0 0, 58% 0, 100% 100%, 42% 100%)' }}
                />
                <span
                  className="block h-[15px] w-[10px] iris-retro-plate-soft"
                  style={{ clipPath: 'polygon(0 0, 58% 0, 100% 100%, 42% 100%)' }}
                />
              </motion.div>
            )}
            {isMachucado && !modoAjuste && (
              <motion.div
                key="machucado-badge"
                initial={{ opacity: 0, x: -8, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -8, scale: 0.94 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="status-tab-rough-2 -ml-3.5 -mb-[6px] bg-red-600 pl-3 pr-5 pt-0.5 pb-[6px] select-none flex items-center gap-1.5 drop-shadow-[0_0_8px_rgba(239,68,68,0.55)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse shrink-0" aria-hidden="true" />
                <span className="block translate-y-[1.5px] font-display text-[10px] font-bold uppercase tracking-[0.14em] text-white leading-tight">
                  Machucado
                </span>
              </motion.div>
            )}
            {modoAjuste && (
              <motion.div
                key="ajuste-box"
                initial={{ opacity: 0, scale: 0.92, x: -8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.92, x: -8 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="relative mb-1.5 ml-0.5"
              >
                <div
                  aria-hidden="true"
                  className="iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                />
                <div className="relative z-10 flex items-center border-[2px] border-white bg-[#060b07] font-mono">
                  <button
                    type="button"
                    onClick={() => aplicarAjuste(-1)}
                    disabled={!temValorValido}
                    className={`flex h-6 w-6 items-center justify-center border-r border-white/45 text-base font-black leading-none transition select-none ${
                      temValorValido
                        ? 'text-red-400 hover:bg-red-950/60 hover:text-red-300 cursor-pointer'
                        : 'text-red-400/75 cursor-not-allowed'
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
                    className="h-6 w-11 bg-transparent text-center font-mono text-xs font-black text-white outline-none placeholder:text-zinc-300/75 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="0"
                  />
                  <button
                    type="button"
                    onClick={() => aplicarAjuste(1)}
                    disabled={!temValorValido}
                    className={`flex h-6 w-6 items-center justify-center border-l border-white/45 text-base font-black leading-none transition select-none ${
                      temValorValido
                        ? 'text-green-400 hover:bg-green-950/60 hover:text-green-300 cursor-pointer'
                        : 'text-green-400/75 cursor-not-allowed'
                    }`}
                    title="Adicionar (ou tecla +)"
                  >
                    +
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* LADO DIREITO: + TEMPORÁRIO (checkbox retrô de fósforo verde) */}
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
            className={`group mb-1 inline-flex cursor-pointer items-center gap-1.5 bg-transparent border-none p-0 font-mono text-[10.5px] font-bold uppercase tracking-wider transition-colors select-none ${
              hasTemp ? 'text-green-300' : 'text-zinc-200 hover:text-green-300'
            }`}
          >
            <span
              aria-hidden="true"
              className={`flex h-3 w-3 items-center justify-center border transition-colors ${
                hasTemp
                  ? 'border-green-400 bg-[#050b06] shadow-[0_0_6px_rgba(74,222,128,0.4)]'
                  : 'border-green-600/80 bg-[#050b06] group-hover:border-green-400'
              }`}
            >
              {hasTemp && <span className="h-1.5 w-1.5 bg-green-400" />}
            </span>
            <span>+ Temp</span>
          </button>
        )}
      </div>

      {/* CORPO COM PLACA DE SOMBRA SÓLIDA VERDE DESLOCADA (VIBE PERSONA) */}
      <div className={`relative z-10 flex w-full overflow-visible ${isMachucado ? 'machucado-bar-glow' : ''}`}>
        {isMorrendo ? (
          <div className={`relative transition-all duration-300 ease-out ${hasTemp ? 'w-[71.5%]' : 'w-full'}`}>
            <div
              aria-hidden="true"
              className="chamfer-bar-outer pointer-events-none absolute inset-0 translate-x-[4px] translate-y-[4px] bg-red-600/90"
            />
            <div className="chamfer-bar-outer relative z-10 p-[2.5px] bg-white w-full">
              <div className="chamfer-bar-inner relative flex items-center justify-between overflow-hidden bg-[#060b07] px-3.5 py-2.5">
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
                className="absolute left-1/2 -translate-x-1/2 border border-green-400 bg-green-500 px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-zinc-950 transition hover:bg-green-400 cursor-pointer"
              >
                {titulo === 'Sanidade' ? 'Estabilizar' : 'Curar'}
              </button>

              {/* Valor Atual / Max (0/94) */}
              <div className="flex items-center gap-1 font-bold text-lg text-white select-none">
                <span>0</span>
                <span className="text-lg text-white/90 font-normal">/</span>
                <span>{valorMax}</span>
              </div>
            </div>
            </div>
          </div>
        ) : (
          <div className={`relative transition-all duration-300 ease-out ${hasTemp ? 'w-[71.5%]' : 'w-full'}`}>
            {/* Placa de sombra sólida verde deslocada (ou vermelha quando Machucado) */}
            <div
              aria-hidden="true"
              className={`chamfer-bar-outer pointer-events-none absolute inset-0 translate-x-[4px] translate-y-[4px] transition-colors duration-300 ${
                isMachucado ? 'bg-red-600' : 'iris-retro-plate'
              }`}
            />
            <div
              className={`chamfer-bar-outer relative z-10 p-[2.5px] transition-colors duration-300 ease-out w-full ${isMachucado ? 'bg-red-400' : 'bg-white'}`}
            >
            <div className="chamfer-bar-inner relative flex items-center justify-between overflow-hidden bg-[#070c08] p-2.5">
              {/* Preenchimento sólido proporcional */}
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
                    'repeating-linear-gradient(to right, transparent 0px, transparent 24px, rgba(5, 9, 6, 0.42) 24px, rgba(5, 9, 6, 0.42) 26px), repeating-linear-gradient(to bottom, transparent 0px, transparent 2px, rgba(4, 12, 6, 0.22) 2px, rgba(4, 12, 6, 0.22) 3px)',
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
                    stroke="rgba(248, 113, 113, 0.55)"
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
              <div className="relative z-10 flex items-center gap-1 font-mono tabular-nums shrink-0">
                <input
                  type="number"
                  onKeyDown={bloquearLetras}
                  value={valorAtual}
                  onChange={(e) => setValorAtual(Math.max(0, Math.min(valorMax, Number(e.target.value))))}
                  className="phosphor-focus w-9 bg-transparent text-center text-lg font-bold text-white outline-none"
                  title={`Editar ${titulo} Atual`}
                />
                <span className="text-lg text-white/90">/</span>
                <input
                  type="number"
                  onKeyDown={bloquearLetras}
                  value={valorMax}
                  onChange={(e) => setValorMax(Math.max(1, Number(e.target.value)))}
                  className="phosphor-focus w-11 bg-transparent text-center text-lg font-bold text-white outline-none"
                  title={`Editar ${titulo} Máxima`}
                />
              </div>
              <div className="relative z-10 flex items-center gap-0.5 shrink-0">
                <button onClick={() => alterarStatus(1)} className={btnSeta} title="+1">›</button>
                <button onClick={() => alterarStatus(5)} className={btnSeta} title="+5">»</button>
              </div>
            </div>
            </div>
          </div>
        )}

        {/* TEMPORÁRIO — COM PLACA DE SOMBRA VERDE CRT (VIBE PERSONA) */}
        {setTempAtual && setTempMax && (
          <div 
            className={`transition-all duration-300 ease-out overflow-hidden flex items-stretch pb-[5px] -mb-[5px] ${
              hasTemp
                ? 'w-[28.5%] pl-2.5 opacity-100 translate-x-0'
                : 'w-0 pl-0 opacity-0 translate-x-4 pointer-events-none'
            }`}
          >
            <div className="flex w-full min-w-[85px] pr-[4px]">
              <div className="relative flex w-full">
                <div
                  aria-hidden="true"
                  className="chamfer-bar-outer iris-retro-plate pointer-events-none absolute inset-0 translate-x-[4px] translate-y-[4px]"
                />
                <div className="chamfer-bar-outer relative z-10 p-[2.5px] bg-white w-full flex">
                <div className="chamfer-bar-inner relative flex w-full items-center justify-center gap-1 bg-[#070c08] p-2.5 whitespace-nowrap overflow-hidden">
                  {/* Preenchimento sólido proporcional do Temporário */}
                  <div
                    className={`pointer-events-none absolute inset-y-0 left-0 transition-all duration-300 ease-out ${tema.tempPreenchimento}`}
                    style={{ width: `${percentualTemp}%` }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[1]"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to right, transparent 0px, transparent 24px, rgba(5, 9, 6, 0.42) 24px, rgba(5, 9, 6, 0.42) 26px), repeating-linear-gradient(to bottom, transparent 0px, transparent 2px, rgba(4, 12, 6, 0.22) 2px, rgba(4, 12, 6, 0.22) 3px)',
                    }}
                  />
                  <div className="relative z-10 flex items-center gap-1 font-mono tabular-nums">
                    <input
                      type="number"
                      onKeyDown={bloquearLetras}
                      value={tempAtual}
                      onChange={(e) => setTempAtual(Math.max(0, Number(e.target.value)))}
                      className="phosphor-focus w-8 bg-transparent text-center font-bold text-white outline-none shrink-0"
                    />
                    <span className="text-white shrink-0">/</span>
                    <input
                      type="number"
                      onKeyDown={bloquearLetras}
                      value={tempMax}
                      onChange={(e) => setTempMax(Math.max(0, Number(e.target.value)))}
                      className="phosphor-focus w-8 bg-transparent text-center font-bold text-white outline-none shrink-0"
                    />
                  </div>
                </div>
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
