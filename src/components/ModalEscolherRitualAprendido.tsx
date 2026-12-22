import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { InputOtimizado } from './InputOtimizado';
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from '../utils/modalAnimations';
import { Collapse } from './Collapse';
import { useRPG } from '../context/RPGContext';
import type { Ritual } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (ritualNome: string) => void;
  rituaisNomes?: string[];
  rituaisAprendidos?: any[];
  rituaisDb?: Ritual[];
}

const CORES_ELEMENTOS: Record<string, string> = {
  sangue: '#b31717',
  conhecimento: '#b07902',
  energia: '#af27d9',
  morte: '#000000',
  medo: '#ffffff',
  varia: '#888888',
  lista: '#888888',
};

function obterCorBadge(elemento: string): string {
  if (!elemento) return '#666';
  const elementoStr = elemento.toLowerCase();
  if (elementoStr.includes(' e ')) {
    const partes = elementoStr.split(' e ').map(p => p.trim());
    return CORES_ELEMENTOS[partes[0]] || '#666';
  }
  return CORES_ELEMENTOS[elementoStr] || '#666';
}

function formatarDescricao(texto: string): string {
  let resultado = texto;
  if (!resultado.includes('<') && !resultado.includes('&')) {
    resultado = resultado
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    resultado = resultado.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
    resultado = resultado.replace(/_(.*?)_/g, '<em>$1</em>');
  }
  resultado = resultado.replace(/\n/g, '<br />');
  return resultado;
}

export const ModalEscolherRitualAprendido: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  onSelect, 
  rituaisNomes = [], 
  rituaisAprendidos = [], 
  rituaisDb = [] 
}) => {
  const { rituaisHook } = useRPG();
  const [busca, setBusca] = useState('');
  const [expandidos, setExpandidos] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = 'unset'; };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Build full ritual objects from rituaisAprendidos
  const rituaisCompletos = React.useMemo(() => {
    if (rituaisAprendidos.length > 0 && rituaisDb.length > 0) {
      return rituaisAprendidos.map((ra: any, idx: number) => {
        const dbRitual = rituaisDb.find(rt => rt.Codigo_Ritual === ra.codigo_ritual);
        if (dbRitual) {
          const isListaOuVaria = /^(lista|v[aá]ria)$/i.test((dbRitual.Elemento_Ritual || '').trim());
          const elementoFinal =
            ra.customProps?.normal?.Elemento_Ritual ||
            ra.elemento_escolhido ||
            (isListaOuVaria ? 'Varia' : dbRitual.Elemento_Ritual);
          return {
            ...dbRitual,
            Nome_Ritual: ra.customNome || dbRitual.Nome_Ritual,
            Elemento_Ritual: elementoFinal,
            idAprendido: `${ra.codigo_ritual}_${ra.origem || idx}`
          };
        }
        return null;
      }).filter(Boolean) as (Ritual & { idAprendido: string })[];
    }
    // Fallback if we only have names (old compatibility)
    return rituaisNomes.map((nome, idx) => ({
      Codigo_Ritual: -idx,
      idAprendido: `fallback_${idx}`,
      Nome_Ritual: nome,
      Elemento_Ritual: 'Varia',
      Circulo_Ritual: 1,
      Descricao_Ritual: 'Detalhes do ritual indisponíveis.',
      Execucao_Ritual: '',
      Alcance_Ritual: '',
      Alvo_Ritual: '',
      Area_Ritual: '',
      Duracao_Ritual: '',
      Resistencia_Ritual: ''
    } as Ritual & { idAprendido: string }));
  }, [rituaisAprendidos, rituaisDb, rituaisNomes]);

  const rituaisFiltrados = rituaisCompletos.filter(ritual => 
    ritual.Nome_Ritual.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <motion.div
      {...MODAL_BACKDROP_MOTION}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-sans"
      onClick={onClose}
    >
      <motion.div 
        {...MODAL_PANEL_MOTION}
        className="iris-frame w-full max-w-4xl bg-[#080b09] shadow-2xl overflow-hidden flex flex-col h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex flex-col border-b border-green-900/70 p-5 pb-4 bg-[#0a0f0c]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-end min-w-0">
                <div className="relative shrink-0 max-w-full">
                  <div
                    aria-hidden="true"
                    className="status-tab-rough-1 iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]"
                  />
                  <div className="status-tab-rough-1 relative z-10 bg-white pl-3.5 pr-6 py-1.5 select-none inline-flex items-center">
                    <h2 className="block translate-y-[2px] font-display text-sm font-bold uppercase tracking-[0.14em] text-zinc-950 leading-none m-0">
                      Escolher Ritual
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
              <p className="mt-2 text-xs text-zinc-400">Selecione um ritual para este poder.</p>
            </div>
            <button
              onClick={onClose}
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/60 bg-[#060b07] text-zinc-200 hover:border-green-400 hover:bg-green-500 hover:text-zinc-950 transition-colors cursor-pointer"
              title="Fechar"
            >
              ✕
            </button>
          </div>

          <InputOtimizado
            value={busca}
            onChange={setBusca}
            placeholder="Buscar ritual..."
            className="flex-1 border border-green-900/80 bg-[#090a0b] px-3 py-1.5 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 transition-colors focus:border-green-500 w-full"
          />
        </div>

        {/* Lista */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {rituaisFiltrados.length === 0 ? (
            <p className="text-zinc-500 text-sm text-center py-4 italic">Nenhum ritual encontrado.</p>
          ) : (
            <div className="flex flex-col md:flex-row gap-3 items-start">
              <div className="flex flex-col gap-3 w-full flex-1 min-w-[200px]">
                {rituaisFiltrados.filter((_, i) => i % 2 === 0).map(ritual => renderRitualCard(ritual))}
              </div>
              <div className="flex flex-col gap-3 w-full flex-1 min-w-[200px]">
                {rituaisFiltrados.filter((_, i) => i % 2 !== 0).map(ritual => renderRitualCard(ritual))}
              </div>
            </div>
          )}
        </div>

      </motion.div>
    </motion.div>
  );

  function renderRitualCard(ritual: Ritual & { idAprendido: string }) {
    const expandido = expandidos.includes(ritual.idAprendido);
    const corElemento = obterCorBadge(ritual.Elemento_Ritual);
    const simboloUrl = ritual.Codigo_Ritual > 0 && rituaisHook?.getSimboloUrl
      ? rituaisHook.getSimboloUrl(ritual.Codigo_Ritual, ritual.Elemento_Ritual)
      : '';

    return (
      <div 
        key={ritual.idAprendido} 
        onClick={() => setExpandidos(prev => prev.includes(ritual.idAprendido) ? prev.filter(id => id !== ritual.idAprendido) : [...prev, ritual.idAprendido])} 
        className="group relative flex flex-col cursor-pointer"
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 combat-card-outer p-[1px] transition-colors duration-200 ${
            expandido
              ? 'bg-green-500/90'
              : 'bg-green-900/75 group-hover:bg-green-500/75'
          }`}
        >
          <div
            className={`h-full w-full combat-card-inner transition-colors duration-200 ${
              expandido ? 'bg-[#0c120e]' : 'bg-[#090c0a] group-hover:bg-[#0c120e]'
            }`}
          />
        </div>
        <div className="relative z-10 flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 p-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {simboloUrl && !expandido && (
              <img
                src={simboloUrl}
                alt=""
                loading="lazy"
                className="w-11 h-11 object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
              />
            )}
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded uppercase tracking-wider leading-tight">
                {(() => {
                  const elStr = ritual.Elemento_Ritual;
                  const isDuplo = elStr.includes(' e ');
                  if (isDuplo) {
                    const [p1, p2] = elStr.split(' e ').map(p => p.trim());
                    const c1 = (() => {
                      const l1 = p1.toLowerCase();
                      if(l1.includes('sangue')) return 'text-red-500';
                      if(l1.includes('conhecimento')) return 'text-yellow-500';
                      if(l1.includes('energia')) return 'text-purple-500';
                      if(l1.includes('morte')) return 'text-white bg-black px-1 rounded';
                      if(l1.includes('medo')) return 'text-zinc-950 bg-zinc-200 px-1 rounded';
                      return 'text-zinc-400';
                    })();
                    
                    const c2 = (() => {
                      const l2 = p2.toLowerCase();
                      if(l2.includes('sangue')) return 'text-red-500';
                      if(l2.includes('conhecimento')) return 'text-yellow-500';
                      if(l2.includes('energia')) return 'text-purple-500';
                      if(l2.includes('morte')) return 'text-white bg-black px-1 rounded';
                      if(l2.includes('medo')) return 'text-zinc-950 bg-zinc-200 px-1 rounded';
                      return 'text-zinc-400';
                    })();
                    
                    return (
                      <>
                        <span className={`text-[9px] font-bold ${c1}`}>{p1} <span className="text-zinc-400 font-normal lowercase">e</span></span>
                        <span className={`text-[9px] font-bold ${c2}`}>{p2}</span>
                        <span className={`text-[11px] font-black ${c2}`}>{ritual.Circulo_Ritual}</span>
                      </>
                    );
                  }
                  
                  const c1 = (() => {
                    const l1 = elStr.toLowerCase();
                    if(l1.includes('sangue')) return 'text-red-500';
                    if(l1.includes('conhecimento')) return 'text-yellow-500';
                    if(l1.includes('energia')) return 'text-purple-500';
                    if(l1.includes('morte')) return 'text-white bg-black px-1 rounded';
                    if(l1.includes('medo')) return 'text-zinc-950 bg-zinc-200 px-1 rounded';
                    return 'text-zinc-400';
                  })();
                  
                  return (
                    <>
                      <span className={`text-[9px] font-bold ${c1}`}>{elStr}</span>
                      <span className={`text-[11px] font-black ${c1}`}>{ritual.Circulo_Ritual}</span>
                    </>
                  );
                })()}
              </span>
              <span className="font-bold text-zinc-200 group-hover:text-green-400 transition text-sm">{ritual.Nome_Ritual}</span>
            </div>
            </div>
          </div>
          <span className={`w-5 text-center text-[10px] flex-shrink-0 transition-transform duration-300 ${expandido ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover:text-green-400'}`}>▼</span>
        </div>

        <div className="px-3 pb-3">
          <Collapse isOpen={expandido}>
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-zinc-800 pb-3">
              <div className="flex flex-col gap-1 min-w-0 flex-1">
                {ritual.Execucao_Ritual && <div className="text-xs"><span className="font-bold text-zinc-500">Execução: </span><span className="text-zinc-300">{ritual.Execucao_Ritual?.split('/')[0].trim()}</span></div>}
                {ritual.Alcance_Ritual && <div className="text-xs"><span className="font-bold text-zinc-500">Alcance: </span><span className="text-zinc-300">{ritual.Alcance_Ritual?.split('/')[0].trim()}</span></div>}
                {ritual.Area_Ritual && <div className="text-xs"><span className="font-bold text-zinc-500">Área: </span><span className="text-zinc-300">{ritual.Area_Ritual?.split('/')[0].trim()}</span></div>}
                {ritual.Alvo_Ritual && <div className="text-xs"><span className="font-bold text-zinc-500">Alvo: </span><span className="text-zinc-300">{ritual.Alvo_Ritual?.split('/')[0].trim()}</span></div>}
                {ritual.Duracao_Ritual && <div className="text-xs"><span className="font-bold text-zinc-500">Duração: </span><span className="text-zinc-300">{ritual.Duracao_Ritual?.split('/')[0].trim()}</span></div>}
                {ritual.Efeito_Ritual && <div className="text-xs"><span className="font-bold text-zinc-500">Efeito: </span><span className="text-zinc-300">{ritual.Efeito_Ritual.split('/')[0].trim()}</span></div>}
                {ritual.Resistencia_Ritual && <div className="text-xs"><span className="font-bold text-zinc-500">Resistência: </span><span className="text-zinc-300">{ritual.Resistencia_Ritual?.split('/')[0].trim()}</span></div>}
              </div>
              {simboloUrl && (
                <img
                  src={simboloUrl}
                  alt=""
                  loading="lazy"
                  className="w-24 h-24 object-contain shrink-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]"
                />
              )}
            </div>
          </Collapse>
          <Collapse isOpen={expandido} previewHeight="90px">
            <div className="text-xs leading-relaxed text-zinc-200">
              {ritual.Descricao_Ritual.split('\n').map((linha, idx) => (
                <span key={idx} className="block mb-1" dangerouslySetInnerHTML={{ __html: formatarDescricao(linha) }} />
              ))}
            </div>
          </Collapse>
          <Collapse isOpen={expandido}>
            <div className="mt-2 pt-2 border-t border-zinc-800/70 text-[0.6rem] font-semibold uppercase tracking-wider text-green-400/90">
              Fonte: {ritual.Fonte || 'NÃO DEFINIDA'}
            </div>
          </Collapse>
        </div>
        
        <div className="flex flex-nowrap overflow-hidden transition-all duration-300 ease-in-out items-center justify-end gap-2 mt-auto text-[11px] border-t border-zinc-800/70 p-3 pt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(ritual.Nome_Ritual);
            }}
            className="px-3 py-1 border border-green-500 bg-green-950/60 text-green-300 hover:bg-green-500 hover:text-zinc-950 font-bold text-[10px] uppercase tracking-wider ml-auto transition-colors cursor-pointer"
          >
            Selecionar
          </button>
        </div>
        </div>
      </div>
    );
  }
};
