import React from 'react';
import { useRPG } from '../../context/RPGContext';

interface TreeItemProps {
  isLast?: boolean;
  isInput?: boolean;
  children: React.ReactNode;
}

const TreeBranchItem: React.FC<TreeItemProps> = ({ isLast = false, isInput = false, children }) => (
  <div className={`relative pl-6 flex items-start ${isInput ? 'pt-2.5 pb-[3px]' : 'py-[4px]'}`}>
    {/* Tronco vertical da árvore */}
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-[5px] top-0 w-px bg-green-500/55 ${
        isLast ? (isInput ? 'h-[18px]' : 'h-[13px]') : 'bottom-0'
      }`}
    />
    {/* Galho horizontal da árvore */}
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-[5px] h-px w-3.5 bg-green-500/55 ${
        isInput ? 'top-[18px]' : 'top-[13px]'
      }`}
    />
    <div className="flex-1 min-w-0">{children}</div>
  </div>
);

const formatarTextoBonus = (texto: string, negativo = false) => {
  // Separa fonte final entre parênteses, ex: "(Primeira Impressão)"
  const matchFonte = texto.match(/^(.*?)(\s*\([^()]+\))\s*$/);
  const corpo = matchFonte ? matchFonte[1] : texto;
  const fonte = matchFonte ? matchFonte[2] : null;

  const partes = corpo.split(/([+-]\d+(?:d\d+)?)/g);

  return (
    <>
      {partes.map((parte, i) => {
        if (/^[+-]\d+(?:d\d+)?$/.test(parte)) {
          const isNeg = parte.startsWith('-') || negativo;
          return (
            <span
              key={i}
              className={`font-mono font-bold ${isNeg ? 'text-red-400' : 'text-green-400'}`}
            >
              {parte}
            </span>
          );
        }
        return <React.Fragment key={i}>{parte}</React.Fragment>;
      })}
      {fonte && (
        <span className={`font-mono text-[11px] font-semibold ${negativo ? 'text-red-400' : 'text-green-400'}`}>
          {fonte}
        </span>
      )}
    </>
  );
};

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

  const temPerseverante40 =
    trilhasHook.trilhaSelecionada?.Codigo_Trilha === 20 &&
    (regras['nex_experiencia'] ? nivel >= 8 : nex >= 40);
  const condicionaisManuais = bonusDadosCondicionais.split('\n').filter(s => s.trim() !== '');
  const ativosManuais = bonusDadosAtivos.split('\n').filter(s => s.trim() !== '');

  // Lista de bônus condicionais automáticos
  const condicionaisAuto: { texto: string; negativo?: boolean }[] = [];
  if (regrasAutomaticasAtivas.has(30)) {
    condicionaisAuto.push({
      texto: '+2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição que fizer em uma cena (Primeira Impressão)',
    });
  }
  if (regrasAutomaticasAtivas.has(2201)) {
    condicionaisAuto.push({
      texto: '+1d20 em testes de perícia para fugir em uma perseguição (Correria Desesperada)',
    });
  }
  if (temIntuitivo10) {
    condicionaisAuto.push({
      texto: '+5 em testes de resistência contra efeitos paranormais (Mente Sã)',
    });
  }
  if (regrasAutomaticasAtivas.has(65)) {
    condicionaisAuto.push({
      texto: '+1d20 em testes para resistir a doenças (Mais Bela Infestação)',
    });
    condicionaisAuto.push({
      texto: '-1d20 em testes de Percepção para ouvir (Mais Bela Infestação)',
      negativo: true,
    });
  }
  if (temPerseverante40) {
    condicionaisAuto.push({
      texto: '+1d20 em teste para fugir de um inimigo (Perseverante)',
    });
  }
  if (temMataLeao10) {
    condicionaisAuto.push({
      texto: '+2d20 em testes de manobra para Agarrar (Mata Leão)',
    });
    condicionaisAuto.push({
      texto: '+1d20 em testes para manter um ser Agarrado (Mata Leão)',
    });
  }
  if (temMonstruoso40 && isMonstruosoAtivo40 && monstruosoElemento === 'Sangue') {
    condicionaisAuto.push({
      texto: `Gastar ação de movimento e 1 a ${atributosFinais.FOR} PE para recuperar 1d8 PV por PE gasto (Ser Macabro - Sangue)`,
    });
  }
  if (temMonstruoso40 && isMonstruosoAtivo40 && monstruosoElemento === 'Energia') {
    condicionaisAuto.push({
      texto: `Gastar 1 a ${atributosFinais.AGI} PE ao acertar ataque corpo a corpo para causar +1d6 Energia por PE gasto (Ser Macabro - Energia)`,
    });
  }
  if (regrasAutomaticasAtivas.has(135)) {
    condicionaisAuto.push({
      texto: '+2d20 em testes de Intuição contra pessoas que estejam alheias à sua presença (Observador Nato)',
    });
    condicionaisAuto.push({
      texto: '+2d20 em testes de Percepção para observar enquanto estiver escondido (Observador Nato)',
    });
  }

  // Lista de bônus sempre ativos automáticos
  const ativosAuto: { texto: string; negativo?: boolean }[] = [];
  if (regrasAutomaticasAtivas.has(134)) {
    const elemFerido =
      origensHook.origemSelecionada?.Codigo_Regra === 134
        ? origensHook.origemSelecionada?.elemento_escolhido
        : poderesHook.poderesEscolhidos?.['extra_regra32']?.elemento;
    ativosAuto.push({
      texto: `-1d20 em testes de resistência contra efeitos de ${elemFerido || 'seu elemento'} (Mácula Ritualística)`,
      negativo: true,
    });
  }
  if (regrasAutomaticasAtivas.has(106)) {
    ativosAuto.push({
      texto: '+1d6 em testes baseados em Intelecto (Ser Testado - Conhecimento)',
    });
  }
  if (regrasAutomaticasAtivas.has(107)) {
    ativosAuto.push({
      texto: '+1d6 em testes de ataque (Ser Testado - Energia)',
    });
    if (queimarVigCount > 0) {
      ativosAuto.push({
        texto: `+${queimarVigCount}d4 em testes de ataque (Ser Testado - Energia)`,
      });
    }
  }
  if (regrasAutomaticasAtivas.has(108)) {
    ativosAuto.push({
      texto: '+1d8 em testes de ataques corpo a corpo (Ser Expurgado - Sangue)',
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-3 font-mono">
      {/* RAMO 1: CONDICIONAIS */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 select-none py-0.5 text-green-400">
          <span className="text-[10px] leading-none text-green-400" aria-hidden="true">
            ▼
          </span>
          <span className="text-xs font-bold uppercase tracking-[0.14em] phosphor-text">
            Condicionais
          </span>
          {(condicionaisAuto.length + condicionaisManuais.length) > 0 && (
            <span className="text-[10px] text-green-500/65 font-normal">
              ({condicionaisAuto.length + condicionaisManuais.length})
            </span>
          )}
        </div>

        <div className="flex flex-col">
            {condicionaisAuto.map((item, idx) => (
              <TreeBranchItem key={`c-auto-${idx}`}>
                <span
                  className={`block font-sans text-xs leading-snug ${
                    item.negativo ? 'text-red-200/90' : 'text-zinc-100'
                  }`}
                >
                  {formatarTextoBonus(item.texto, item.negativo)}
                </span>
              </TreeBranchItem>
            ))}

            {condicionaisManuais.map((bonus, idx) => (
              <TreeBranchItem key={`c-man-${idx}`}>
                <div className="flex items-start justify-between gap-2 group">
                  <span className="font-sans text-xs text-zinc-100 leading-snug">
                    {formatarTextoBonus(bonus)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const lines = bonusDadosCondicionais.split('\n').filter(s => s.trim() !== '');
                      lines.splice(idx, 1);
                      setBonusDadosCondicionais(lines.join('\n'));
                    }}
                    className="shrink-0 text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition px-1 cursor-pointer text-[11px] leading-none mt-0.5"
                    title="Remover"
                  >
                    ✕
                  </button>
                </div>
              </TreeBranchItem>
            ))}

            <TreeBranchItem isLast isInput>
              <input
                className="w-full bg-transparent text-green-300 font-mono text-[11px] leading-snug py-0 outline-none placeholder:text-green-500/45 focus:text-green-200 transition-colors"
                placeholder="Anotar bônus condicional e apertar Enter..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = e.currentTarget.value.trim();
                    if (val) {
                      setBonusDadosCondicionais(
                        bonusDadosCondicionais ? `${bonusDadosCondicionais}\n${val}` : val
                      );
                      e.currentTarget.value = '';
                    }
                  }
                }}
              />
            </TreeBranchItem>
        </div>
      </div>

      {/* RAMO 2: SEMPRE ATIVOS */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 select-none py-0.5 text-green-400">
          <span className="text-[10px] leading-none text-green-400" aria-hidden="true">
            ▼
          </span>
          <span className="text-xs font-bold uppercase tracking-[0.14em] phosphor-text">
            Sempre Ativos
          </span>
          {(ativosAuto.length + ativosManuais.length) > 0 && (
            <span className="text-[10px] text-green-500/65 font-normal">
              ({ativosAuto.length + ativosManuais.length})
            </span>
          )}
        </div>

        <div className="flex flex-col">
            {ativosAuto.map((item, idx) => (
              <TreeBranchItem key={`a-auto-${idx}`}>
                <span
                  className={`block font-sans text-xs leading-snug ${
                    item.negativo ? 'text-red-200/90' : 'text-zinc-100'
                  }`}
                >
                  {formatarTextoBonus(item.texto, item.negativo)}
                </span>
              </TreeBranchItem>
            ))}

            {ativosManuais.map((bonus, idx) => (
              <TreeBranchItem key={`a-man-${idx}`}>
                <div className="flex items-start justify-between gap-2 group">
                  <span className="font-sans text-xs text-zinc-100 leading-snug">
                    {formatarTextoBonus(bonus)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const lines = bonusDadosAtivos.split('\n').filter(s => s.trim() !== '');
                      lines.splice(idx, 1);
                      setBonusDadosAtivos(lines.join('\n'));
                    }}
                    className="shrink-0 text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition px-1 cursor-pointer text-[11px] leading-none mt-0.5"
                    title="Remover"
                  >
                    ✕
                  </button>
                </div>
              </TreeBranchItem>
            ))}

            <TreeBranchItem isLast isInput>
              <input
                className="w-full bg-transparent text-green-300 font-mono text-[11px] leading-snug py-0 outline-none placeholder:text-green-500/45 focus:text-green-200 transition-colors"
                placeholder="Anotar bônus ativo e apertar Enter..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = e.currentTarget.value.trim();
                    if (val) {
                      setBonusDadosAtivos(
                        bonusDadosAtivos ? `${bonusDadosAtivos}\n${val}` : val
                      );
                      e.currentTarget.value = '';
                    }
                  }
                }}
              />
            </TreeBranchItem>
        </div>
      </div>
    </div>
  );
};
