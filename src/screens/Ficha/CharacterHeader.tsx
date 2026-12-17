import React, { useState, useEffect, useRef } from 'react';
import { useRPG } from '../../context/RPGContext';
import { ModalMudarOrigem } from '../../components/ModalMudarOrigem';
import { comprimirImagemParaAvatar } from '../../utils/saveLoad';

export const CharacterHeader: React.FC = React.memo(() => {
  const rpg = useRPG();
  const {
    classe,
    origensHook,
    nomePersonagem,
    setNomePersonagem,
    nomeJogador,
    setNomeJogador,
    fotoPersonagem,
    setFotoPersonagem,
  } = rpg;
  const origemNome = origensHook.origemSelecionada?.Nome || '';

  const [modalOrigemAberto, setModalOrigemAberto] = useState(false);
  const [modalFotoAberto, setModalFotoAberto] = useState(false);
  const [localNomePersonagem, setLocalNomePersonagem] = useState(nomePersonagem || '');
  const [localNomeJogador, setLocalNomeJogador] = useState(nomeJogador || '');
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalNomePersonagem(nomePersonagem || '');
  }, [nomePersonagem]);

  useEffect(() => {
    setLocalNomeJogador(nomeJogador || '');
  }, [nomeJogador]);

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
    <div className="flex w-full items-end gap-5 mb-4">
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

      {/* Bloco verde de terminal — Identificação do Agente */}
      <div className="iris-agent-banner flex w-full items-center gap-4 px-3.5 py-2.5">
        {/* Avatar do Personagem (clicável para ampliar e trocar foto) */}
        <div
          onClick={() => setModalFotoAberto(true)}
          title="Clique para visualizar ou alterar a foto do agente"
          className="h-16 w-16 shrink-0 overflow-hidden bg-[#060907] border-2 border-zinc-950/90 shadow-md flex items-center justify-center relative group cursor-pointer"
        >
          {fotoPersonagem ? (
            <img
              src={fotoPersonagem}
              alt={nomePersonagem || 'Avatar'}
              className="object-cover w-full h-full transition group-hover:opacity-75"
            />
          ) : (
            <svg
              className="h-9 w-9 text-green-500/45 transition group-hover:text-green-400"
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

        {/* Info Grid */}
        <div className="flex flex-1 items-stretch gap-5 min-w-0">
          {/* Left Column: Personagem & Origem */}
          <div className="flex flex-1 flex-col justify-center gap-1.5 min-w-0">
            {/* Personagem */}
            <div className="flex items-end gap-2">
              <span className="w-[74px] font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-zinc-950/70 shrink-0 pb-[5px] select-none">
                Personagem
              </span>
              <input
                type="text"
                placeholder="Nome"
                value={localNomePersonagem}
                onChange={e => setLocalNomePersonagem(e.target.value)}
                onBlur={() => setNomePersonagem(localNomePersonagem)}
                className="flex-1 min-w-0 border-b border-zinc-950/35 bg-transparent px-1 py-0.5 text-sm font-extrabold text-zinc-950 placeholder:text-zinc-950/40 outline-none transition focus:border-zinc-950 focus:bg-black/10"
              />
            </div>
            {/* Origem */}
            <div className="flex items-end gap-2 relative">
              <span className="w-[74px] font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-zinc-950/70 shrink-0 pb-[5px] select-none">
                Origem
              </span>
              <input
                key={`origem-${origemNome}`}
                type="text"
                defaultValue={origemNome}
                placeholder="Sua Origem"
                className="flex-1 min-w-0 border-b border-zinc-950/35 bg-transparent px-1 py-0.5 text-sm font-extrabold text-zinc-950 placeholder:text-zinc-950/40 outline-none transition focus:border-zinc-950 focus:bg-black/10 pr-16"
              />
              <button
                onClick={() => setModalOrigemAberto(true)}
                className="absolute right-0 bottom-1 bg-zinc-950 hover:bg-zinc-900 text-green-400 hover:text-green-300 border border-zinc-950 px-2 py-[2px] font-mono text-[9.5px] font-bold uppercase tracking-wider transition cursor-pointer"
                title="Mudar Origem"
              >
                Trocar
              </button>
            </div>
          </div>

          <div className="w-px self-stretch my-1 bg-zinc-950/20 shrink-0" aria-hidden="true" />

          {/* Right Column: Jogador & Classe */}
          <div className="flex flex-1 flex-col justify-center gap-1.5 min-w-0 pr-2">
            {/* Jogador */}
            <div className="flex items-end gap-2">
              <span className="w-[56px] font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-zinc-950/70 shrink-0 pb-[5px] select-none">
                Jogador
              </span>
              <input
                type="text"
                placeholder="Seu Nome"
                value={localNomeJogador}
                onChange={e => setLocalNomeJogador(e.target.value)}
                onBlur={() => setNomeJogador(localNomeJogador)}
                className="flex-1 min-w-0 border-b border-zinc-950/35 bg-transparent px-1 py-0.5 text-sm font-extrabold text-zinc-950 placeholder:text-zinc-950/40 outline-none transition focus:border-zinc-950 focus:bg-black/10"
              />
            </div>
            {/* Classe */}
            <div className="flex items-end gap-2">
              <span className="w-[56px] font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-zinc-950/70 shrink-0 pb-[5px] select-none">
                Classe
              </span>
              <input
                key={`classe-${classe || ''}`}
                type="text"
                defaultValue={classe || ''}
                placeholder="Sua Classe"
                className="flex-1 min-w-0 border-b border-zinc-950/35 bg-transparent px-1 py-0.5 text-sm font-extrabold text-zinc-950 placeholder:text-zinc-950/40 outline-none transition focus:border-zinc-950 focus:bg-black/10"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
