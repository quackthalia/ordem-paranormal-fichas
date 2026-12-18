import React from 'react';
import { useRPG } from '../../context/RPGContext';

export const BonusCondicionaisPanel: React.FC = () => {
  const { 
    regrasAutomaticasAtivas,
    bonusDadosCondicionais, setBonusDadosCondicionais,
    bonusDadosAtivos, setBonusDadosAtivos,
    poderesHook,
    origensHook,
    trilhasHook,
    regras,
    nivel,
    nex,
    temMataLeao10,
    temMonstruoso40,
    isMonstruosoAtivo40,
    monstruosoElemento,
    atributosFinais,
    queimarVigCount,
    temIntuitivo10,
  } = useRPG();

  const temPerseverante40 = trilhasHook.trilhaSelecionada?.Codigo_Trilha === 20 && (regras['nex_experiencia'] ? nivel >= 8 : nex >= 40);
  const condicionaisManuais = bonusDadosCondicionais.split('\n').filter(s => s.trim() !== '');
  const ativosManuais = bonusDadosAtivos.split('\n').filter(s => s.trim() !== '');

  const rowClass = (negativo = false) =>
    `text-xs text-zinc-100 px-2.5 py-1.5 border border-green-950/70 border-l-2 ${
      negativo ? 'border-l-red-500/80 bg-red-950/15' : 'border-l-green-500/80 bg-[#080f0a]'
    } flex gap-2 items-start leading-snug`;

  return (
    <div className="flex flex-1 flex-col gap-4">
      {/* CONDICIONAIS */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 border-b border-green-500/35 pb-1">
          <span className="font-mono text-[10px] font-bold text-green-500 select-none">//</span>
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-green-400">
            Condicionais
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          {regrasAutomaticasAtivas.has(30) && (
            <div className={rowClass()}>
              <span className="font-mono text-green-400 font-bold select-none">›</span>
              <span>+2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição que fizer em uma cena (Primeira Impressão)</span>
            </div>
          )}
          {regrasAutomaticasAtivas.has(2201) && (
            <div className={rowClass()}>
              <span className="font-mono text-green-400 font-bold select-none">›</span>
              <span>+1d20 em testes de perícia para fugir em uma perseguição (Correria Desesperada)</span>
            </div>
          )}
          {temIntuitivo10 && (
            <div className={rowClass()}>
              <span className="font-mono text-green-400 font-bold select-none">›</span>
              <span>+5 em testes de resistência contra efeitos paranormais (Mente Sã)</span>
            </div>
          )}
          {regrasAutomaticasAtivas.has(65) && (
            <>
              <div className={rowClass()}>
                <span className="font-mono text-green-400 font-bold select-none">›</span>
                <span>+1d20 em testes para resistir a doenças (Mais Bela Infestação)</span>
              </div>
              <div className={rowClass(true)}>
                <span className="font-mono text-red-400 font-bold select-none">›</span>
                <span>-1d20 em testes de Percepção para ouvir (Mais Bela Infestação)</span>
              </div>
            </>
          )}
          {temPerseverante40 && (
            <div className={rowClass()}>
              <span className="font-mono text-green-400 font-bold select-none">›</span>
              <span>+1d20 em teste para fugir de um inimigo (Perseverante)</span>
            </div>
          )}
          {temMataLeao10 && (
            <>
              <div className={rowClass()}>
                <span className="font-mono text-green-400 font-bold select-none">›</span>
                <span>+2d20 em testes de manobra para Agarrar (Mata Leão)</span>
              </div>
              <div className={rowClass()}>
                <span className="font-mono text-green-400 font-bold select-none">›</span>
                <span>+1d20 em testes para manter um ser Agarrado (Mata Leão)</span>
              </div>
            </>
          )}
          {temMonstruoso40 && isMonstruosoAtivo40 && monstruosoElemento === 'Sangue' && (
            <div className={rowClass()}>
              <span className="font-mono text-green-400 font-bold select-none">›</span>
              <span>Gastar ação de movimento e 1 a {atributosFinais.FOR} PE para recuperar 1d8 PV por PE gasto (Ser Macabro - Sangue)</span>
            </div>
          )}
          {temMonstruoso40 && isMonstruosoAtivo40 && monstruosoElemento === 'Energia' && (
            <div className={rowClass()}>
              <span className="font-mono text-green-400 font-bold select-none">›</span>
              <span>Gastar 1 a {atributosFinais.AGI} PE ao acertar ataque corpo a corpo para causar +1d6 Energia por PE gasto (Ser Macabro - Energia)</span>
            </div>
          )}
          {regrasAutomaticasAtivas.has(135) && (
            <>
              <div className={rowClass()}>
                <span className="font-mono text-green-400 font-bold select-none">›</span>
                <span>+2d20 em testes de Intuição contra pessoas que estejam alheias à sua presença (Observador Nato)</span>
              </div>
              <div className={rowClass()}>
                <span className="font-mono text-green-400 font-bold select-none">›</span>
                <span>+2d20 em testes de Percepção para observar enquanto estiver escondido (Observador Nato)</span>
              </div>
            </>
          )}
          {condicionaisManuais.map((bonus, idx) => (
            <div
              key={idx}
              className="text-xs text-zinc-100 px-2.5 py-1.5 border border-green-950/70 border-l-2 border-l-zinc-400/70 bg-[#080f0a] flex justify-between items-start gap-2 group leading-snug"
            >
              <div className="flex gap-2 items-start min-w-0">
                <span className="font-mono text-zinc-400 font-bold select-none">›</span>
                <span>{bonus}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const lines = bonusDadosCondicionais.split('\n').filter(s => s.trim() !== '');
                  lines.splice(idx, 1);
                  setBonusDadosCondicionais(lines.join('\n'));
                }}
                className="shrink-0 text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition px-1 cursor-pointer"
                title="Remover"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <input
          className="w-full bg-[#060a07] text-zinc-100 font-mono text-[11px] py-1.5 px-2 outline-none border border-green-900/60 focus:border-green-400 placeholder:text-zinc-500 transition-colors"
          placeholder="Anotar bônus condicional e apertar Enter..."
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const val = e.currentTarget.value.trim();
              if (val) {
                setBonusDadosCondicionais(bonusDadosCondicionais ? `${bonusDadosCondicionais}\n${val}` : val);
                e.currentTarget.value = '';
              }
            }
          }}
        />
      </div>

      {/* SEMPRE ATIVOS */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 border-b border-green-500/35 pb-1">
          <span className="font-mono text-[10px] font-bold text-green-500 select-none">//</span>
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-green-400">
            Sempre Ativos
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          {regrasAutomaticasAtivas.has(134) && (() => {
            const elemFerido = origensHook.origemSelecionada?.Codigo_Regra === 134
              ? origensHook.origemSelecionada?.elemento_escolhido
              : poderesHook.poderesEscolhidos?.['extra_regra32']?.elemento;
            return (
              <div className={rowClass(true)}>
                <span className="font-mono text-red-400 font-bold select-none">›</span>
                <span>
                  -1d20 em testes de resistência contra efeitos de {elemFerido || 'seu elemento'} (Mácula Ritualística)
                </span>
              </div>
            );
          })()}
          {regrasAutomaticasAtivas.has(106) && (
            <div className={rowClass()}>
              <span className="font-mono text-green-400 font-bold select-none">›</span>
              <span>+1d6 em testes baseados em Intelecto (Ser Testado - Conhecimento)</span>
            </div>
          )}
          {regrasAutomaticasAtivas.has(107) && (
            <>
              <div className={rowClass()}>
                <span className="font-mono text-green-400 font-bold select-none">›</span>
                <span>+1d6 em testes de ataque (Ser Testado - Energia)</span>
              </div>
              {queimarVigCount > 0 && (
                <div className={rowClass()}>
                  <span className="font-mono text-green-400 font-bold select-none">›</span>
                  <span>+{queimarVigCount}d4 em testes de ataque (Ser Testado - Energia)</span>
                </div>
              )}
            </>
          )}
          {regrasAutomaticasAtivas.has(108) && (
            <div className={rowClass()}>
              <span className="font-mono text-green-400 font-bold select-none">›</span>
              <span>+1d8 em testes de ataques corpo a corpo (Ser Expurgado - Sangue)</span>
            </div>
          )}

          {ativosManuais.map((bonus, idx) => (
            <div
              key={idx}
              className="text-xs text-zinc-100 px-2.5 py-1.5 border border-green-950/70 border-l-2 border-l-zinc-400/70 bg-[#080f0a] flex justify-between items-start gap-2 group leading-snug"
            >
              <div className="flex gap-2 items-start min-w-0">
                <span className="font-mono text-zinc-400 font-bold select-none">›</span>
                <span>{bonus}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const lines = bonusDadosAtivos.split('\n').filter(s => s.trim() !== '');
                  lines.splice(idx, 1);
                  setBonusDadosAtivos(lines.join('\n'));
                }}
                className="shrink-0 text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition px-1 cursor-pointer"
                title="Remover"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <input
          className="w-full bg-[#060a07] text-zinc-100 font-mono text-[11px] py-1.5 px-2 outline-none border border-green-900/60 focus:border-green-400 placeholder:text-zinc-500 transition-colors"
          placeholder="Anotar bônus ativo e apertar Enter..."
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const val = e.currentTarget.value.trim();
              if (val) {
                setBonusDadosAtivos(bonusDadosAtivos ? `${bonusDadosAtivos}\n${val}` : val);
                e.currentTarget.value = '';
              }
            }
          }}
        />
      </div>
    </div>
  );
};
