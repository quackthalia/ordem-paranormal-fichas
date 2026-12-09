import React from 'react';
import { useRPG } from '../../context/RPGContext';

export interface ResumoDadoPericia {
  pericia: string;
  delta: number;
  fontes: string[];
}

interface BonusCondicionaisPanelProps {
  resumoDadosPericias?: ResumoDadoPericia[];
}

export const BonusCondicionaisPanel: React.FC<BonusCondicionaisPanelProps> = ({ resumoDadosPericias = [] }) => {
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

  return (
    <div className="flex flex-1 flex-col gap-5 pt-1">
      {/* CONDICIONAIS */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-200">
            Condicionais
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
            {regrasAutomaticasAtivas.has(30) && (
              <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                <span className="text-green-500 font-bold mt-[-1px]">•</span>
                <span>+2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição que fizer em uma cena (Primeira Impressão)</span>
              </div>
            )}
            {regrasAutomaticasAtivas.has(2201) && (
              <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                <span className="text-green-500 font-bold mt-[-1px]">•</span>
                <span>+1d20 em testes de perícia para fugir em uma perseguição (Correria Desesperada)</span>
              </div>
            )}
            {temIntuitivo10 && (
              <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                <span className="text-green-500 font-bold mt-[-1px]">•</span>
                <span>+5 em testes de resistência contra efeitos paranormais (Mente Sã)</span>
              </div>
            )}
            {regrasAutomaticasAtivas.has(65) && (
              <>
                <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                  <span className="text-green-500 font-bold mt-[-1px]">•</span>
                  <span>+1d20 em testes para resistir a doenças (Mais Bela Infestação)</span>
                </div>
                <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                  <span className="text-red-400 font-bold mt-[-1px]">•</span>
                  <span>-1d20 em testes de Percepção para ouvir (Mais Bela Infestação)</span>
                </div>
              </>
            )}
            {temPerseverante40 && (
              <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                <span className="text-green-500 font-bold mt-[-1px]">•</span>
                <span>+1d20 em teste para fugir de um inimigo (Perseverante)</span>
              </div>
            )}
            {temMataLeao10 && (
              <>
                <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                  <span className="text-green-500 font-bold mt-[-1px]">•</span>
                  <span>+2d20 em testes de manobra para Agarrar (Mata Leão)</span>
                </div>
                <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                  <span className="text-green-500 font-bold mt-[-1px]">•</span>
                  <span>+1d20 em testes para manter um ser Agarrado (Mata Leão)</span>
                </div>
              </>
            )}
            {temMonstruoso40 && isMonstruosoAtivo40 && monstruosoElemento === 'Sangue' && (
              <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                <span className="text-green-500 font-bold mt-[-1px]">•</span>
                <span>Gastar ação de movimento e 1 a {atributosFinais.FOR} PE para recuperar 1d8 PV por PE gasto (Ser Macabro - Sangue)</span>
              </div>
            )}
            {temMonstruoso40 && isMonstruosoAtivo40 && monstruosoElemento === 'Energia' && (
              <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                <span className="text-green-500 font-bold mt-[-1px]">•</span>
                <span>Gastar 1 a {atributosFinais.AGI} PE ao acertar ataque corpo a corpo para causar +1d6 Energia por PE gasto (Ser Macabro - Energia)</span>
              </div>
            )}
            
            {regrasAutomaticasAtivas.has(135) && (
              <>
                <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                  <span className="text-green-500 font-bold mt-[-1px]">•</span>
                  <span>+2d20 em testes de Intuição contra pessoas que estejam alheias à sua presença (Observador Nato)</span>
                </div>
                <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                  <span className="text-green-500 font-bold mt-[-1px]">•</span>
                  <span>+2d20 em testes de Percepção para observar enquanto estiver escondido (Observador Nato)</span>
                </div>
              </>
            )}
            {condicionaisManuais.map((bonus, idx) => (
              <div key={idx} className="text-xs text-zinc-200 px-2.5 py-1.5 rounded border border-zinc-800/70 bg-zinc-950/50 flex justify-between items-start group leading-snug">
                <div className="flex gap-1.5 items-start">
                  <span className="text-zinc-400 font-bold mt-[-1px]">•</span>
                  <span>{bonus}</span>
                </div>
                <button onClick={() => {
                  const lines = bonusDadosCondicionais.split('\n').filter(s => s.trim() !== '');
                  lines.splice(idx, 1);
                  setBonusDadosCondicionais(lines.join('\n'));
                }} className="text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition px-1 cursor-pointer">✕</button>
              </div>
            ))}
          </div>
          <input
            className="w-full bg-transparent text-zinc-100 text-xs py-1.5 px-1 outline-none border-b border-zinc-800 focus:border-green-500 placeholder:text-zinc-500 transition-colors"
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
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-200">
              Sempre Ativos
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            {regrasAutomaticasAtivas.has(134) && (() => {
              const elemFerido = origensHook.origemSelecionada?.Codigo_Regra === 134
                ? origensHook.origemSelecionada?.elemento_escolhido
                : poderesHook.poderesEscolhidos?.['extra_regra32']?.elemento;
              return (
                <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                  <span className="text-red-400 font-bold mt-[-1px]">•</span>
                  <span>
                    -1d20 em testes de resistência contra efeitos de {elemFerido || 'seu elemento'} (Mácula Ritualística)
                  </span>
                </div>
              );
            })()}
            {regrasAutomaticasAtivas.has(106) && (
              <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                <span className="text-green-500 font-bold mt-[-1px]">•</span>
                <span>+1d6 em testes baseados em Intelecto (Ser Testado - Conhecimento)</span>
              </div>
            )}
            {regrasAutomaticasAtivas.has(107) && (
              <>
                <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                  <span className="text-green-500 font-bold mt-[-1px]">•</span>
                  <span>+1d6 em testes de ataque (Ser Testado - Energia)</span>
                </div>
                {queimarVigCount > 0 && (
                  <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                    <span className="text-green-500 font-bold mt-[-1px]">•</span>
                    <span>+{queimarVigCount}d4 em testes de ataque (Ser Testado - Energia)</span>
                  </div>
                )}
              </>
            )}
            {regrasAutomaticasAtivas.has(108) && (
              <div className="text-xs text-zinc-300 px-2 py-1.5 rounded border border-zinc-800/50 bg-zinc-950/30 flex gap-1.5 items-start leading-snug">
                <span className="text-green-500 font-bold mt-[-1px]">•</span>
                <span>+1d8 em testes de ataques corpo a corpo (Ser Expurgado - Sangue)</span>
              </div>
            )}
            
            {ativosManuais.map((bonus, idx) => (
              <div key={idx} className="text-xs text-zinc-200 px-2.5 py-1.5 rounded border border-zinc-800/70 bg-zinc-950/50 flex justify-between items-start group leading-snug">
                <div className="flex gap-1.5 items-start">
                  <span className="text-zinc-400 font-bold mt-[-1px]">•</span>
                  <span>{bonus}</span>
                </div>
                <button onClick={() => {
                  const lines = bonusDadosAtivos.split('\n').filter(s => s.trim() !== '');
                  lines.splice(idx, 1);
                  setBonusDadosAtivos(lines.join('\n'));
                }} className="text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition px-1 cursor-pointer">✕</button>
              </div>
            ))}
          </div>
          <input
            className="w-full bg-transparent text-zinc-100 text-xs py-1.5 px-1 outline-none border-b border-zinc-800 focus:border-green-500 placeholder:text-zinc-500 transition-colors"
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

        {/* APLICADOS NAS PERÍCIAS */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-200">
              Aplicados nas Perícias
            </span>
            {resumoDadosPericias.length > 0 && (
              <span className="text-[10px] font-bold text-green-400/90">
                {resumoDadosPericias.length}
              </span>
            )}
          </div>
          {resumoDadosPericias.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {resumoDadosPericias.map(item => (
                <div
                  key={item.pericia}
                  className="flex items-center justify-between gap-2 rounded border border-zinc-800/70 bg-zinc-950/50 px-2.5 py-1.5 text-xs"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-zinc-100 truncate">{item.pericia}</span>
                    <span className="text-[10px] text-zinc-400 truncate">{item.fontes.join(' • ')}</span>
                  </div>
                  <span
                    className={`shrink-0 font-black text-xs ${
                      item.delta > 0 ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {item.delta > 0 ? `+${item.delta}d20` : `${item.delta}d20`}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500 italic px-1">
              Nenhum modificador fixo de dados aplicado nas perícias.
            </p>
          )}
        </div>
    </div>
  );
};
