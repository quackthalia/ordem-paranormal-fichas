import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../services/supabase';
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from '../utils/modalAnimations';
import { Collapse } from './Collapse';
import { CustomSelect } from './CustomSelect';
import { AutoBadge } from './AutoBadge';
import { InputOtimizado } from './InputOtimizado';
import { useRPG } from '../context/RPGContext';
import { calcularNivel } from '../utils/rpgRules';
import type { Trilha } from '../types';

function formatarDescricao(texto: string): string {
  if (!texto) return '';
  let resultado = texto;
  if (!resultado.includes('<') && !resultado.includes('&')) {
    resultado = resultado
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    resultado = resultado.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
    resultado = resultado.replace(/_(.*?)_/g, '<em>$1</em>');
  }
  resultado = resultado.replace(/\+\+([\s\S]*?)\+\+/g, '<span class="semi-auto-part">$1</span>');
  resultado = resultado.replace(/\n/g, '<br />');
  return resultado;
}

interface ModalHabilidadeTrilhaExtraProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (habilidade: { 
    nome: string; 
    descricao: string; 
    preRequisitos: string; 
    fonte: string; 
    tipo: 'Trilha';
    trilhaCodigo?: number;
    trilhaNome?: string;
    nivelHab?: number;
  }) => void;
  nexAtual: number;
  apenas10?: boolean;
  trilhaIdIgnorar?: number;
  tituloCustom?: string;
  subtituloCustom?: string;
  habilidadesJaAdquiridas?: { nome: string; trilhaCodigo?: number; nivelHab?: number }[];
}

export const ModalHabilidadeTrilhaExtra: React.FC<ModalHabilidadeTrilhaExtraProps> = ({
  isOpen,
  onClose,
  onSelect,
  nexAtual,
  apenas10,
  trilhaIdIgnorar,
  tituloCustom,
  subtituloCustom,
  habilidadesJaAdquiridas = [],
}) => {
  const { regras, trilhasHook } = useRPG();
  const [trilhas, setTrilhas] = useState<Trilha[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandidos, setExpandidos] = useState<string[]>([]);
  const [trilhasExpandidasCards, setTrilhasExpandidasCards] = useState<number[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroFonte, setFiltroFonte] = useState<string>('Todas');
  const [mostrarFiltrosAvancados, setMostrarFiltrosAvancados] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const idMain = Number(trilhasHook?.trilhaSelecionada?.Codigo_Trilha || 0);
    const nomeMain = (trilhasHook?.trilhaSelecionada?.Nome_Trilha || '').trim().toLowerCase();
    const deveIgnorar = (t: any) => {
      const cod = Number(t.Codigo_Trilha);
      const nome = (t.Nome_Trilha || '').trim().toLowerCase();
      if (trilhaIdIgnorar && cod === Number(trilhaIdIgnorar)) return true;
      if (idMain && cod === idMain) return true;
      if (nomeMain && nome === nomeMain) return true;
      return false;
    };

    if (trilhasHook?.trilhas && trilhasHook.trilhas.length > 0) {
      const ocultistaTrilhas = trilhasHook.trilhas.filter(t => t.Classe_Trilha === 'Ocultista' && !deveIgnorar(t));
      setTrilhas([...ocultistaTrilhas].sort((a, b) => a.Nome_Trilha.localeCompare(b.Nome_Trilha)));
      setLoading(false);
      return;
    }
    async function fetchTrilhas() {
      setLoading(true);
      const { data } = await supabase
        .from('Trilhas')
        .select('*')
        .eq('Classe_Trilha', 'Ocultista');
      
      if (data) {
        const filtradas = data.filter((t: any) => !deveIgnorar(t));
        setTrilhas((filtradas as Trilha[]).sort((a, b) => a.Nome_Trilha.localeCompare(b.Nome_Trilha)));
      }
      setLoading(false);
    }
    fetchTrilhas();
  }, [isOpen, trilhaIdIgnorar, trilhasHook?.trilhas, trilhasHook?.trilhaSelecionada]);

  const nexLevels = apenas10 ? [10] : [10, 40, 65];

  const trilhasFiltradas = useMemo(() => {
    return trilhas.filter((trilha) => {
      if (busca.trim()) {
        const lower = busca.toLowerCase();
        const matchNome = trilha.Nome_Trilha?.toLowerCase().includes(lower);
        const matchHab = nexLevels.some(lvl => {
          const nome = (trilha as any)[`Nome_Habilidade_${lvl}`];
          return nome && nome.toLowerCase().includes(lower);
        });
        if (!matchNome && !matchHab) return false;
      }
      if (filtroFonte !== 'Todas') {
        const fonte = (trilha.Fonte_Trilha || '').trim().toLowerCase();
        if (filtroFonte === 'Homebrew') {
          if (fonte !== 'homebrew' && fonte !== 'hb') return false;
        } else if (filtroFonte === 'AS') {
          if (fonte !== 'as' && fonte !== 'a.s.' && fonte !== 'a.s' && !fonte.includes('sobreviv') && !fonte.includes('arquivo') && !fonte.includes('aurora') && !fonte.includes('aniquila')) return false;
        } else {
          if (fonte !== filtroFonte.toLowerCase()) return false;
        }
      }
      return true;
    });
  }, [trilhas, busca, filtroFonte, nexLevels]);

  // (AnimatePresence controla a montagem/saída via isOpen)

  // Função para validar se uma habilidade específica de uma trilha pode ser escolhida
  const checarDisponibilidadeHabilidade = (trilha: Trilha, nivel: number) => {
    const nomeHab = (trilha as any)[`Nome_Habilidade_${nivel}`];
    if (!nomeHab) return { pode: false, motivo: 'Habilidade não encontrada' };

    // Já tem essa habilidade exata?
    const jaTemEssa = habilidadesJaAdquiridas.some(h => 
      h.nome?.trim().toLowerCase() === nomeHab.trim().toLowerCase() ||
      (h.trilhaCodigo === trilha.Codigo_Trilha && h.nivelHab === nivel)
    );
    if (jaTemEssa) {
      return { pode: false, motivo: 'Já Adquirida' };
    }

    // Checa NEX mínimo
    if (nexAtual < nivel) {
      return { 
        pode: false, 
        motivo: regras['nex_experiencia'] ? `Nível ${calcularNivel(nivel)} Insuficiente` : `NEX ${nivel}% Insuficiente` 
      };
    }

    // Regras de progressão por trilha:
    // 10%: sempre livre se tiver NEX
    if (nivel === 10) {
      return { pode: true };
    }

    // 40%: Requer ter pego a habilidade de 10% desta mesma trilha
    if (nivel === 40) {
      const nome10 = trilha.Nome_Habilidade_10?.trim().toLowerCase();
      const tem10DestaTrilha = habilidadesJaAdquiridas.some(h => 
        (h.trilhaCodigo === trilha.Codigo_Trilha && h.nivelHab === 10) ||
        (nome10 && h.nome?.trim().toLowerCase() === nome10)
      );
      if (!tem10DestaTrilha) {
        return { 
          pode: false, 
          motivo: regras['nex_experiencia'] ? `Requer poder de Nível 2 (${trilha.Nome_Trilha})` : `Requer poder de 10% (${trilha.Nome_Trilha})` 
        };
      }
      return { pode: true };
    }

    // 65%: Requer ter pego a habilidade de 40% desta mesma trilha
    if (nivel === 65) {
      const nome40 = trilha.Nome_Habilidade_40?.trim().toLowerCase();
      const tem40DestaTrilha = habilidadesJaAdquiridas.some(h => 
        (h.trilhaCodigo === trilha.Codigo_Trilha && h.nivelHab === 40) ||
        (nome40 && h.nome?.trim().toLowerCase() === nome40)
      );
      if (!tem40DestaTrilha) {
        return { 
          pode: false, 
          motivo: regras['nex_experiencia'] ? `Requer poder de Nível 8 (${trilha.Nome_Trilha})` : `Requer poder de 40% (${trilha.Nome_Trilha})` 
        };
      }
      return { pode: true };
    }

    return { pode: true };
  };

  const renderCardHabilidade = (trilha: Trilha, nivel: number) => {
    const nome = (trilha as any)[`Nome_Habilidade_${nivel}`];
    const descricao = (trilha as any)[`Descricao_Habilidade_${nivel}`];
    if (!nome || !descricao) return null;

    const id = `${trilha.Codigo_Trilha}_${nivel}`;
    const status = checarDisponibilidadeHabilidade(trilha, nivel);
    const isExpanded = expandidos.includes(id);

    return (
      <div
        key={id}
        onClick={() => setExpandidos(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
        className={`group semi-card relative flex flex-col cursor-pointer ${
          status.pode ? '' : 'opacity-60'
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 combat-card-outer p-[1px] transition-colors duration-200 ${
            !status.pode
              ? 'bg-zinc-700/70'
              : isExpanded
                ? 'bg-green-500/90'
                : 'bg-green-900/75 group-hover:bg-green-500/75'
          }`}
        >
          <div
            className={`h-full w-full combat-card-inner transition-colors duration-200 ${
              isExpanded ? 'bg-[#0c120e]' : 'bg-[#090c0a] group-hover:bg-[#0c120e]'
            }`}
          />
        </div>
        <div className="relative z-10 flex flex-1 flex-col justify-between p-3.5 overflow-hidden">
        <div>
          <div className="flex justify-between items-start mb-2 gap-2">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-block bg-green-950/70 border border-green-500/40 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider leading-tight text-green-300">
                  {regras['nex_experiencia'] ? `NV ${calcularNivel(nivel)}` : `${nivel}%`}
                </span>
                <AutoBadge value={(trilha as any)[`Auto_${nivel}`]} compact />
              </div>
              <h4 className="font-bold text-zinc-100 group-hover:text-green-400 transition text-sm tracking-wide leading-snug">{nome}</h4>
            </div>
            <span className={`text-[10px] px-1 transition-transform duration-300 shrink-0 mt-0.5 ${isExpanded ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover:text-green-400'}`}>
              ▼
            </span>
          </div>

          <div className="text-xs text-zinc-200 mb-3 leading-relaxed">
            <Collapse isOpen={isExpanded} previewHeight="4em">
              <div 
                className="select-none leading-relaxed" 
                dangerouslySetInnerHTML={{ __html: formatarDescricao(descricao) }} 
              />
            </Collapse>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-green-900/40 mt-auto shrink-0">
          <span className="font-mono text-[10px] text-zinc-400 tracking-wider">
            {trilha.Nome_Trilha}
          </span>
          {status.pode ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect({
                  nome,
                  descricao,
                  preRequisitos: regras['nex_experiencia'] ? `Nível ${calcularNivel(nivel)} (${trilha.Nome_Trilha})` : `NEX ${nivel}% (${trilha.Nome_Trilha})`,
                  fonte: trilha.Fonte_Trilha || 'OPRPG',
                  tipo: 'Trilha',
                  trilhaCodigo: trilha.Codigo_Trilha,
                  trilhaNome: trilha.Nome_Trilha,
                  nivelHab: nivel,
                });
              }}
              className="px-3.5 py-1.5 border border-green-500 bg-green-950/60 text-green-300 hover:bg-green-500 hover:text-zinc-950 font-bold text-[10px] uppercase tracking-wider transition active:scale-95 cursor-pointer"
            >
              Escolher
            </button>
          ) : (
            <span className="text-[10px] font-bold text-zinc-500 bg-zinc-900 px-2 py-1 border border-zinc-800 text-right leading-tight max-w-[200px]">
              {status.motivo}
            </span>
          )}
        </div>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
    <motion.div
      {...MODAL_BACKDROP_MOTION}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-sans"
      onClick={onClose}
    >
      <motion.div 
        {...MODAL_PANEL_MOTION}
        className="iris-frame w-full max-w-4xl bg-[#080b09] shadow-2xl overflow-hidden flex flex-col h-[90vh]" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex flex-col border-b border-green-900/70 p-5 pb-4 bg-[#0a0f0c]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-end min-w-0">
              <div className="relative shrink-0 max-w-full">
                <div
                  aria-hidden="true"
                  className="status-tab-rough-1 iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                />
                <div className="status-tab-rough-1 relative z-10 bg-white pl-3.5 pr-6 py-1.5 select-none inline-flex items-center">
                  <h2 className="block translate-y-[2px] font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-none m-0">
                    {tituloCustom || 'Dominar Habilidade Ritualística'}{' '}
                    {subtituloCustom || (apenas10 ? '(10%)' : '(Trilhas de Ocultista)')}
                  </h2>
                </div>
              </div>
              <div className="ml-1 flex items-end gap-1 pb-[1px] select-none pointer-events-none shrink-0" aria-hidden="true">
                <span
                  className="block h-[18px] w-[13px] iris-retro-plate"
                  style={{ clipPath: 'polygon(0 0, 58% 0, 100% 100%, 42% 100%)' }}
                />
                <span
                  className="block h-[13px] w-[9px] iris-retro-plate-soft"
                  style={{ clipPath: 'polygon(0 0, 58% 0, 100% 100%, 42% 100%)' }}
                />
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/60 bg-[#060b07] text-zinc-200 hover:border-green-400 hover:bg-green-500 hover:text-zinc-950 transition-colors cursor-pointer"
              title="Fechar"
            >
              ✕
            </button>
          </div>
          <p className="text-xs text-zinc-400">
            {apenas10 
              ? (regras['nex_experiencia'] ? 'Selecione a habilidade de Nível 2 de uma trilha de Ocultista.' : 'Selecione a habilidade de 10% de uma trilha de Ocultista.')
              : 'Selecione uma habilidade ritualística.'}
          </p>

          {/* Barra de Busca e Filtros */}
          <div className="flex items-stretch gap-2 mt-4">
            <InputOtimizado
              value={busca}
              onChange={setBusca}
              placeholder="Buscar trilha ou habilidade ritualística..."
              className="flex-1 border border-green-900/80 bg-[#090a0b] px-3.5 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-green-500 transition"
            />
            <button
              onClick={() => setMostrarFiltrosAvancados(!mostrarFiltrosAvancados)}
              className={`border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                mostrarFiltrosAvancados || filtroFonte !== 'Todas'
                  ? 'border-green-500 bg-green-950/50 text-green-300'
                  : 'border-green-900/80 bg-[#090a0b] text-zinc-300 hover:border-green-500/80 hover:text-green-300'
              }`}
            >
              Filtros
            </button>
          </div>

          <Collapse isOpen={mostrarFiltrosAvancados} className="z-50">
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-green-950/80 mt-3">
              <div className="flex flex-col gap-1 w-full sm:w-auto flex-1 min-w-[140px]">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Fonte</label>
                <CustomSelect
                  value={filtroFonte}
                  onChange={setFiltroFonte}
                  options={[
                    { value: 'Todas', label: 'Todas' },
                    { value: 'OPRPG', label: 'OPRPG' },
                    { value: 'SaH', label: 'SaH' },
                    { value: 'AS', label: 'AS' },
                    { value: 'Homebrew', label: 'Homebrew' }
                  ]}
                  wrapperClassName="w-full"
                  className="!rounded-none !border-green-900/80 !bg-[#090a0b]"
                />
              </div>
            </div>
          </Collapse>
        </div>

        {/* Lista de Trilhas e Habilidades */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 custom-scrollbar">
          {loading ? (
            <div className="text-center py-12 text-zinc-500 italic">Carregando trilhas de Ocultista...</div>
          ) : trilhasFiltradas.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 italic">Nenhuma trilha encontrada para a busca atual.</div>
          ) : (
            <div className="flex flex-col gap-5">
              {trilhasFiltradas.map((trilha) => {
                const estaExpandida = trilhasExpandidasCards.includes(trilha.Codigo_Trilha);
                return (
                  <div 
                    key={trilha.Codigo_Trilha} 
                    className="border border-green-900/65 bg-[#090a0b]/85 overflow-hidden"
                  >
                    {/* Header da Trilha */}
                    <div 
                      onClick={() => setTrilhasExpandidasCards(prev => 
                        prev.includes(trilha.Codigo_Trilha) 
                          ? prev.filter(c => c !== trilha.Codigo_Trilha) 
                          : [...prev, trilha.Codigo_Trilha]
                      )}
                      className="bg-zinc-900/75 px-4 py-3 border-b border-zinc-800/80 flex justify-between items-center cursor-pointer hover:bg-zinc-800/70 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-green-400">&gt;</span>
                        <span className="font-display text-sm text-white uppercase tracking-[0.14em] translate-y-[1px]">
                          {trilha.Nome_Trilha}
                        </span>
                        {trilha.nome_pericia && (
                          <span className="text-[10px] text-zinc-400 uppercase tracking-wider">
                            ({trilha.nome_pericia})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-semibold text-green-400/90 uppercase tracking-wider px-2 py-0.5 bg-[#060a07] border border-green-900/70">
                          {trilha.Fonte_Trilha || 'OPRPG'}
                        </span>
                        <span className={`text-[10px] transition-transform ${estaExpandida ? 'rotate-180 text-green-400' : 'text-zinc-500'}`}>
                          ▼
                        </span>
                      </div>
                    </div>

                    {/* Descrição curta da Trilha */}
                    {trilha.Descricao_Trilha && (
                      <div className="px-4 py-2.5 text-xs text-zinc-200 border-b border-zinc-800/40 bg-zinc-950/20 leading-relaxed">
                        <Collapse isOpen={estaExpandida} previewHeight="1.5em">
                          <div dangerouslySetInnerHTML={{ __html: formatarDescricao(trilha.Descricao_Trilha) }} />
                        </Collapse>
                      </div>
                    )}

                    {/* Grade de habilidades desta Trilha */}
                    <div className="p-3.5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {nexLevels.map(lvl => renderCardHabilidade(trilha, lvl))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
