import React, { useState, useEffect, useRef } from 'react';
import { useRPG } from '../../context/RPGContext';
import { ModalMudarOrigem } from '../../components/ModalMudarOrigem';
import { comprimirImagemParaAvatar } from '../../utils/saveLoad';

export const CharacterHeader: React.FC = React.memo(() => {
  const rpg = useRPG();
  const {
    classe,
    origensHook,
    trilhasHook,
    nomePersonagem,
    setNomePersonagem,
    nomeJogador,
    setNomeJogador,
    fotoPersonagem,
    setFotoPersonagem,
    status,
  } = rpg;
  const { pvAtual, hasPvTemp, pvTempAtual } = status;
  const origemNome = origensHook.origemSelecionada?.Nome || '';
  const trilhaNomeRaw = trilhasHook.trilhaSelecionada?.Nome_Trilha || '';
  const trilhaTrim = trilhaNomeRaw.trim();
  const trilhaNome = /^agente\s+perf?orm[aá]tico$/i.test(trilhaTrim)
    ? 'Performático'
    : /^jaleco\s+branco$/i.test(trilhaTrim)
      ? 'de Jaleco Branco'
      : trilhaNomeRaw;
  const classeComTrilha = [classe, trilhaNome].filter(Boolean).join(' ');

  const [modalOrigemAberto, setModalOrigemAberto] = useState(false);
  const [modalFotoAberto, setModalFotoAberto] = useState(false);
  const [localNomePersonagem, setLocalNomePersonagem] = useState(nomePersonagem || '');
  const [localNomeJogador, setLocalNomeJogador] = useState(nomeJogador || '');
  const [localOrigem, setLocalOrigem] = useState(origemNome);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const prevPvRef = useRef<{ pv: number; temp: number } | null>(null);
  const damageTimerRef = useRef<number | null>(null);
  const [glitchTick, setGlitchTick] = useState(0);

  useEffect(() => {
    const atual = pvAtual ?? 0;
    const temp = pvTempAtual ?? 0;

    if (prevPvRef.current === null) {
      prevPvRef.current = { pv: atual, temp };
      return;
    }

    const tomouDano =
      atual < prevPvRef.current.pv ||
      (hasPvTemp && temp < prevPvRef.current.temp);

    prevPvRef.current = { pv: atual, temp };

    if (tomouDano) {
      setGlitchTick(prev => prev + 1);
      if (damageTimerRef.current !== null) {
        window.clearTimeout(damageTimerRef.current);
      }
      damageTimerRef.current = window.setTimeout(() => {
        setGlitchTick(0);
        damageTimerRef.current = null;
      }, 290);
    }
  }, [pvAtual, hasPvTemp, pvTempAtual]);

  useEffect(() => {
    return () => {
      if (damageTimerRef.current !== null) {
        window.clearTimeout(damageTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setLocalNomePersonagem(nomePersonagem || '');
  }, [nomePersonagem]);

  useEffect(() => {
    setLocalNomeJogador(nomeJogador || '');
  }, [nomeJogador]);

  useEffect(() => {
    setLocalOrigem(origemNome);
  }, [origemNome]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (localNomePersonagem !== (nomePersonagem || '')) {
        setNomePersonagem(localNomePersonagem);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [localNomePersonagem, nomePersonagem, setNomePersonagem]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (localNomeJogador !== (nomeJogador || '')) {
        setNomeJogador(localNomeJogador);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [localNomeJogador, nomeJogador, setNomeJogador]);

  const handleTrocarFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await comprimirImagemParaAvatar(file);
      setFotoPersonagem(dataUrl);
    } catch {
      // ignora erro
    }
    if (avatarInputRef.current) {
      avatarInputRef.current.value = '';
    }
  };

  return (
    <div className="flex w-full items-center gap-2.5 xl:mt-[3px] 2xl:mt-[4px]">
      {/* Filtro SVG de verde fósforo puro (sem puxar pro ciano/azul) para o efeito de dano no avatar */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="iris-damage-green" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="
                0.08 0    0    0 0
                0    0.96 0    0 0
                0    0    0.30 0 0
                0    0    0    1 0
              "
            />
          </filter>
        </defs>
      </svg>
      {modalOrigemAberto && <ModalMudarOrigem onClose={() => setModalOrigemAberto(false)} />}

      {/* Modal de visualização da foto do personagem */}
      {modalFotoAberto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 font-sans"
          onClick={() => setModalFotoAberto(false)}
        >
          <div
            className="relative flex flex-col items-center gap-4 max-w-lg w-full rounded-xl border border-zinc-800 bg-zinc-950 p-5 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => setModalFotoAberto(false)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
              title="Fechar"
            >
              ✕
            </button>

            <h3 className="font-display text-sm font-bold uppercase tracking-widest text-zinc-300">
              {nomePersonagem || 'Foto do Agente'}
            </h3>

            <div className="w-72 h-72 sm:w-80 sm:h-80 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 flex items-center justify-center shadow-inner">
              {fotoPersonagem ? (
                <img
                  src={fotoPersonagem}
                  alt={nomePersonagem || 'Avatar'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <svg
                  className="h-28 w-28 text-zinc-700"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                </svg>
              )}
            </div>

            <div className="flex items-center gap-3 w-full justify-center pt-1">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="rounded border border-green-700 bg-green-900/40 hover:bg-green-800/60 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-300 hover:text-white transition cursor-pointer"
              >
                Mudar Imagem
              </button>
              {fotoPersonagem && (
                <button
                  type="button"
                  onClick={() => setFotoPersonagem(null)}
                  className="rounded border border-zinc-700 bg-zinc-900 hover:border-red-800 hover:bg-red-950/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition cursor-pointer"
                >
                  Remover
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Avatar do Personagem — altura adaptada exatamente ao bloco verde de 2 linhas */}
      <div
        onClick={() => setModalFotoAberto(true)}
        title="Clique para visualizar ou alterar a foto do agente"
        className="h-[56px] w-[56px] shrink-0 overflow-hidden bg-[#060907] border border-green-500/70 hover:border-green-400 flex items-center justify-center relative group cursor-pointer transition-colors"
      >
        {fotoPersonagem ? (
          <>
            <img
              src={fotoPersonagem}
              alt={nomePersonagem || 'Avatar'}
              className={`object-cover w-full h-full transition-opacity group-hover:opacity-75 ${glitchTick > 0 ? 'avatar-glitch-base' : ''}`}
            />
            {glitchTick > 0 && (
              <React.Fragment key={glitchTick}>
                <img
                  src={fotoPersonagem}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 object-cover w-full h-full avatar-glitch-slice-a"
                />
                <img
                  src={fotoPersonagem}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 object-cover w-full h-full avatar-glitch-slice-b"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 h-[2px] bg-green-400/90 shadow-[0_0_6px_rgba(50,235,116,0.95)] avatar-glitch-scanbar"
                />
              </React.Fragment>
            )}
          </>
        ) : (
          <svg
            className={`h-8 w-8 text-green-500/50 transition-colors group-hover:text-green-400 ${glitchTick > 0 ? 'avatar-glitch-base' : ''}`}
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
        )}
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          onChange={handleTrocarFoto}
          className="hidden"
        />
      </div>

      {/* Bloco verde compacto de 2 linhas (alinhado ao topo da aba lateral): Nome + Jogador / Classe • Origem */}
      <div className="flex flex-1 flex-col justify-center h-[56px] bg-green-500 px-3.5 py-1 text-zinc-950 min-w-0">
        {/* Linha 1: Nome do Personagem + Jogador */}
        <div className="flex items-baseline justify-between gap-3 border-b border-zinc-950/20 pb-1 min-w-0">
          <input
            type="text"
            placeholder="Nome do Personagem"
            value={localNomePersonagem}
            onChange={e => setLocalNomePersonagem(e.target.value)}
            onBlur={() => setNomePersonagem(localNomePersonagem)}
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-[0.9375rem] font-extrabold tracking-tight text-zinc-950 placeholder:text-zinc-950/45 outline-none focus:bg-black/10 px-0.5 transition-colors leading-tight"
          />
          <div className="flex items-baseline gap-1.5 shrink-0">
            <span className="font-mono text-[8.5px] font-bold uppercase tracking-wider text-zinc-950/65 select-none">
              Jogador
            </span>
            <input
              type="text"
              placeholder="Seu Nome"
              value={localNomeJogador}
              onChange={e => setLocalNomeJogador(e.target.value)}
              onBlur={() => setNomeJogador(localNomeJogador)}
              className="w-24 sm:w-32 bg-transparent text-right text-xs font-bold text-zinc-950 placeholder:text-zinc-950/45 outline-none focus:bg-black/10 px-1 transition-colors leading-tight"
            />
          </div>
        </div>

        {/* Linha 2: Origem // Classe + Trocar */}
        <div className="flex items-center gap-2 pt-1 min-w-0">
          <div className="inline-grid items-center min-w-0 max-w-[70%]">
            <span
              aria-hidden="true"
              className="invisible col-start-1 row-start-1 whitespace-pre truncate text-[11px] font-bold uppercase tracking-wider px-0.5 leading-tight"
            >
              {localOrigem || 'Origem'}
            </span>
            <input
              type="text"
              size={1}
              value={localOrigem}
              onChange={e => setLocalOrigem(e.target.value)}
              placeholder="Origem"
              className="col-start-1 row-start-1 w-full min-w-0 bg-transparent text-[11px] font-bold uppercase tracking-wider text-zinc-950/90 placeholder:text-zinc-950/45 outline-none focus:bg-black/10 px-0.5 transition-colors leading-tight"
            />
          </div>
          <span className="font-mono text-[11px] font-black text-zinc-950/55 select-none shrink-0 leading-tight">
            //
          </span>
          <input
            key={`classe-trilha-${classeComTrilha}`}
            type="text"
            defaultValue={classeComTrilha}
            placeholder="Classe"
            className="flex-1 min-w-0 bg-transparent text-[11px] font-bold uppercase tracking-wider text-zinc-950/90 placeholder:text-zinc-950/45 outline-none focus:bg-black/10 px-0.5 transition-colors leading-tight"
          />
          <button
            onClick={() => setModalOrigemAberto(true)}
            className="shrink-0 bg-zinc-950 hover:bg-zinc-900 text-green-400 hover:text-green-300 px-1.5 py-[2px] font-mono text-[8.5px] font-bold uppercase tracking-wider transition cursor-pointer"
            title="Mudar Origem"
          >
            Trocar
          </button>
        </div>
      </div>
    </div>
  );
});
