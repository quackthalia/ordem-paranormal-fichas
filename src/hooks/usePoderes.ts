import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../services/supabase';
import type { Poder, PoderParanormal, ClasseRPG, PoderesEscolhidos } from '../types';

interface UsePoderesReturn {
  poderesClasse: Poder[];
  listaPoderesUtilidade: Poder[];
  poderesParanormais: PoderParanormal[];
  poderesEscolhidos: PoderesEscolhidos;
  setPoderesEscolhidos: React.Dispatch<React.SetStateAction<PoderesEscolhidos>>;
  poderClasse: Poder | null;
  loading: boolean;
  error: string | null;
  escolherPoder: (nex: number | string, poder: Poder | PoderParanormal, categoria?: 'utilidade' | 'combate' | 'gerais' | 'trilha', elemento?: string, pericia?: string, fonteCustom?: string, nomeCustomizado?: string) => void;
  escolherPoderExtra: (poder: Poder | PoderParanormal, elementoEscolhido?: string, periciaEscolhida?: string, customId?: string, fonteCustom?: string, nomeCustomizado?: string) => void;
  removerPoder: (nex: number | string) => void;
  editarPoder: (nex: number | string, nome: string, descricao: string, afinidade?: string) => void;
}

function normalizarPoder(item: Record<string, unknown>): Poder {
  const primeiro = (...chaves: string[]) => {
    for (const chave of chaves) {
      const valor = item[chave];
      if (valor !== undefined && valor !== null) return valor;
    }
    return undefined;
  };

  const codigo_poder = Number(primeiro('Codigo_Poder', 'codigo_poder') ?? 0);
  const Nome = String(primeiro('Nome', 'nome') ?? '');
  let Codigo_Regra = primeiro('Codigo_Regra', 'codigo_regra') ? Number(primeiro('Codigo_Regra', 'codigo_regra')) : null;
  let Automatico = (() => {
    const val = primeiro('Automatico?', 'automatico?', 'Automatico', 'automatico', 'Automático', 'automático', 'Automático?', 'automático?');
    if (val === null || val === undefined) return null;
    const s = String(val).trim();
    return s.length > 0 ? s : null;
  })();

  // Desambiguação de códigos de regra colididos com PoderesParanormais e poderes sem código no banco
  const nomeLower = Nome.trim().toLowerCase();
  if (codigo_poder === 17 || nomeLower === 'correria desesperada') {
    Codigo_Regra = 2201;
    if (!Automatico) Automatico = 'Sim';
  } else if (codigo_poder === 28 || nomeLower === 'combatente esforçado') {
    Codigo_Regra = 2401;
    if (!Automatico) Automatico = 'Sim';
  } else if (codigo_poder === 165 || nomeLower === 'muito sorrateiro') {
    if (!Codigo_Regra) Codigo_Regra = 47;
    if (!Automatico) Automatico = 'Sim';
  } else if (codigo_poder === 172 || nomeLower === 'sentido tático') {
    if (!Codigo_Regra) Codigo_Regra = 48;
    if (!Automatico) Automatico = 'Sim';
  }

  return {
    codigo_poder,
    Nome,
    Descricao: String(primeiro('Descrição', 'descrição', 'Descricao', 'descricao') ?? ''),
    Classe: String(primeiro('Classe', 'classe') ?? ''),
    Tipo: String(primeiro('Tipo', 'tipo') ?? ''),
    PreRequisitos: String(
      primeiro('Pre-Requisitos', 'pre-requisitos', 'Pre_Requisitos', 'pre_requisitos', 'Requisitos', 'requisitos') ?? ''
    ),
    Fonte: String(primeiro('Fonte', 'fonte') ?? ''),
    Pre_Codigo: primeiro('Pre_Codigo', 'pre_codigo') ? Number(primeiro('Pre_Codigo', 'pre_codigo')) : null,
    Codigo_Regra,
    Pericia_Poder: primeiro('Pericia_Poder', 'pericia_poder') ? Number(primeiro('Pericia_Poder', 'pericia_poder')) : null,
    Automatico,
  };
}

function normalizarPoderParanormal(item: Record<string, unknown>): PoderParanormal {
  const primeiro = (...chaves: string[]) => {
    for (const chave of chaves) {
      const valor = item[chave];
      if (valor !== undefined && valor !== null) return valor;
    }
    return undefined;
  };

  const codigo_poder = Number(primeiro('Codigo_Poder_Paranormal', 'codigo_poder_paranormal') ?? 0);
  const Nome = String(primeiro('Nome_Poder_Paranormal', 'nome_poder_paranormal') ?? '');
  let Codigo_Regra = primeiro('Codigo_Regra_Poder_Paranormal', 'codigo_regra_poder_paranormal', 'Codigo_Regra', 'codigo_regra') 
    ? Number(primeiro('Codigo_Regra_Poder_Paranormal', 'codigo_regra_poder_paranormal', 'Codigo_Regra', 'codigo_regra')) 
    : null;
  let Codigo_Regra_Afinidade = primeiro('Codigo_Regra_Afinidade', 'codigo_regra_afinidade')
    ? Number(primeiro('Codigo_Regra_Afinidade', 'codigo_regra_afinidade'))
    : null;

  // Desambiguação de Ossos de Borracha (26 colide com Vitalidade Sofrida)
  if (codigo_poder === 53 || Nome.trim().toLowerCase() === 'ossos de borracha') {
    Codigo_Regra = 2601;
    Codigo_Regra_Afinidade = 2602;
  }

  return {
    codigo_poder,
    Nome,
    Descricao: String(primeiro('Descricao_Poder_Paranormal', 'descricao_poder_paranormal') ?? ''),
    PreRequisitos: String(
      primeiro('Pre_Requisitos_Poder_Paranormal', 'pre_requisitos_poder_paranormal') ?? ''
    ),
    Afinidade: String(primeiro('Afinidade', 'afinidade') ?? ''),
    Elemento: String(primeiro('Elemento_Poder_Paranormal', 'elemento_poder_paranormal') ?? ''),
    Fonte: String(primeiro('Fonte_Poder_Paranormal', 'fonte_poder_paranormal', 'fonte', 'Fonte', 'Fonte_Poder', 'fonte_poder', 'livro', 'Livro') ?? ''),
    PreRequisitosAfinidade: (() => {
      const raw = item['Pre_Requisitos_Afinidade'];
      if (raw !== null && raw !== undefined && String(raw).trim() !== '') {
        return String(raw);
      }
      return undefined;
    })(),
    Pre_Codigo: primeiro('Pre_Regra', 'pre_regra', 'Pre_Codigo_Poder_Paranormal', 'pre_codigo_poder_paranormal', 'Pre_Codigo', 'pre_codigo') 
      ? Number(primeiro('Pre_Regra', 'pre_regra', 'Pre_Codigo_Poder_Paranormal', 'pre_codigo_poder_paranormal', 'Pre_Codigo', 'pre_codigo')) 
      : null,
    Pre_Codigo_Afinidade: primeiro('Pre_Regra_Afinidade', 'pre_regra_afinidade', 'Pre_Codigo_Afinidade', 'pre_codigo_afinidade')
      ? Number(primeiro('Pre_Regra_Afinidade', 'pre_regra_afinidade', 'Pre_Codigo_Afinidade', 'pre_codigo_afinidade'))
      : null,
    Codigo_Regra_Afinidade,
    Codigo_Regra,
    Pericia_Poder: primeiro('Pericia_Poder_Paranormal', 'pericia_poder_paranormal', 'Pericia_Poder', 'pericia_poder')
      ? Number(primeiro('Pericia_Poder_Paranormal', 'pericia_poder_paranormal', 'Pericia_Poder', 'pericia_poder'))
      : null,
    'Automatico?': (() => {
      const val = primeiro('Automatico?', 'automatico?', 'Automático?', 'automático?', 'Automatico', 'automatico');
      if (val === null || val === undefined) return null;
      const s = String(val).trim();
      return s.length > 0 ? s : null;
    })(),
    'Automatico?_Afinidade': (() => {
      const val = primeiro('Automatico?_Afinidade', 'automatico?_afinidade', 'Automático?_Afinidade', 'automático?_afinidade');
      if (val === null || val === undefined) return null;
      const s = String(val).trim();
      return s.length > 0 ? s : null;
    })(),
  };
}

export function usePoderes(classe: ClasseRPG): UsePoderesReturn {
  const [listaPoderesUtilidade, setListaPoderesUtilidade] = useState<Poder[]>([]);
  const [poderesParanormais, setPoderesParanormais] = useState<PoderParanormal[]>([]);
  const [poderesEscolhidos, setPoderesEscolhidos] = useState<PoderesEscolhidos>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function carregar() {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase.from('Poderes').select('*');
      if (cancelled) return;
      if (err) { console.error(err); setError(err.message); }
      else if (data) setListaPoderesUtilidade(data.map(normalizarPoder));
      setLoading(false);
    }
    carregar();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function carregar() {
      const { data, error: err } = await supabase.from('PoderesParanormais').select('*');
      if (cancelled) return;
      if (err) console.error(err);
      else if (data) {
        setPoderesParanormais(data.map(normalizarPoderParanormal));
      }
    }
    carregar();
    return () => { cancelled = true; };
  }, []);

  const poderesClasse = useMemo(() => {
    if (!classe) return [];
    return listaPoderesUtilidade.filter(p => p.Classe === classe);
  }, [listaPoderesUtilidade, classe]);

  const poderClasse = useMemo(() => {
    if (!classe) return null;
    let codigoPoder = 0;
    if (classe === 'Combatente') codigoPoder = 179;
    else if (classe === 'Especialista') codigoPoder = 181;
    else if (classe === 'Ocultista') codigoPoder = 183;
    if (codigoPoder === 0) return null;
    return listaPoderesUtilidade.find(p => p.codigo_poder === codigoPoder) || null;
  }, [listaPoderesUtilidade, classe]);

  const escolherPoder = useCallback((
    nex: number | string,
    poder: Poder | PoderParanormal,
    categoria?: 'utilidade' | 'combate' | 'gerais' | 'trilha',
    elementoEscolhido?: string,
    periciaEscolhida?: string,
    fonteCustom?: string,
    nomeCustomizado?: string
  ) => {
    const pp = poder as PoderParanormal;
    const isParanormal = 'Elemento' in pp || 'Afinidade' in pp;
    const catFinal: 'utilidade' | 'combate' | 'gerais' | 'paranormais' | 'trilha' = 
      isParanormal ? 'paranormais' : (categoria || 'utilidade');

    let nomeFinal = nomeCustomizado || poder.Nome;
      if (!nomeCustomizado && elementoEscolhido) {
        if (nomeFinal.includes('<Elemento>')) {
          nomeFinal = nomeFinal.replace('<Elemento>', elementoEscolhido);
        } else {
          nomeFinal = `${nomeFinal} (${elementoEscolhido})`;
        }
      }
      
      if (!nomeCustomizado && periciaEscolhida) {
      if (nomeFinal.includes('<Perícia>')) {
        nomeFinal = nomeFinal.replace('<Perícia>', periciaEscolhida);
      } else {
        nomeFinal = `${nomeFinal} (${periciaEscolhida})`;
      }
    }

    let isAfinidade = false;
    setPoderesEscolhidos(prev => {
      isAfinidade = Object.values(prev).some(p => p.nome === nomeFinal);
      const regraAplicada = isAfinidade && pp.Codigo_Regra_Afinidade ? pp.Codigo_Regra_Afinidade : poder.Codigo_Regra;
      
      return {
        ...prev,
        [nex]: {
          nome: nomeFinal,
          descricao: poder.Descricao,
          preRequisitos: poder.PreRequisitos,
          fonte: fonteCustom || (poder as Poder).Fonte || (poder as any).fonte || pp.Fonte || '',
          afinidade: pp.Afinidade || '',
          elemento: elementoEscolhido || pp.Elemento || undefined,
          categoria: catFinal,
          codigoRegra: regraAplicada,
          periciaPoder: (poder as Poder).Pericia_Poder || pp.Pericia_Poder || null,
          periciaEscolhidaNome: periciaEscolhida || undefined,
          origemNome: (poder as any).origemNome || undefined,
          origemCodigo: (poder as any).origemCodigo || undefined,
          isAfinidade
        },
      };
    });
  }, []);

  const escolherPoderExtra = useCallback((poder: Poder | PoderParanormal, elementoEscolhido?: string, periciaEscolhida?: string, customId?: string, fonteCustom?: string, nomeCustomizado?: string) => {
    const pp = poder as PoderParanormal;
    const isParanormal = 'Elemento' in pp || 'Afinidade' in pp;
    const isTrilha = (poder as Poder).Tipo?.toLowerCase() === 'trilha';
    const catFinal: 'utilidade' | 'combate' | 'gerais' | 'paranormais' | 'trilha' = 
      isParanormal ? 'paranormais' : (isTrilha ? 'trilha' : 'utilidade');

    const uniqueId = customId || `extra_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    let nomeFinal = nomeCustomizado || poder.Nome;
      if (!nomeCustomizado && elementoEscolhido) {
        if (nomeFinal.includes('<Elemento>')) {
          nomeFinal = nomeFinal.replace('<Elemento>', elementoEscolhido);
        } else {
          nomeFinal = `${nomeFinal} (${elementoEscolhido})`;
        }
      }
      
      if (!nomeCustomizado && periciaEscolhida) {
      if (nomeFinal.includes('<Perícia>')) {
        nomeFinal = nomeFinal.replace('<Perícia>', periciaEscolhida);
      } else {
        nomeFinal = `${nomeFinal} (${periciaEscolhida})`;
      }
    }

    let isAfinidade = false;
    setPoderesEscolhidos(prev => {
      isAfinidade = Object.values(prev).some(p => p.nome === nomeFinal);
      const regraAplicada = isAfinidade && pp.Codigo_Regra_Afinidade ? pp.Codigo_Regra_Afinidade : poder.Codigo_Regra;
      
      return {
        ...prev,
        [uniqueId]: {
          nome: nomeFinal,
          descricao: poder.Descricao,
          preRequisitos: poder.PreRequisitos,
          fonte: fonteCustom || (poder as Poder).Fonte || (poder as any).fonte || pp.Fonte || '',
          afinidade: pp.Afinidade || '',
          elemento: elementoEscolhido || pp.Elemento || undefined,
          categoria: catFinal,
          codigoRegra: regraAplicada,
          periciaPoder: (poder as Poder).Pericia_Poder || pp.Pericia_Poder || null,
          periciaEscolhidaNome: periciaEscolhida || undefined,
          origemNome: (poder as any).origemNome || undefined,
          origemCodigo: (poder as any).origemCodigo || undefined,
          isAfinidade
        },
      };
    });

    if (poder.Nome.toLowerCase() === 'aprender ritual') {
      window.dispatchEvent(new CustomEvent('abrirModalRituais', { detail: { nex: uniqueId } }));
    }
  }, []);

  const removerPoder = useCallback((nex: number | string) => {
    setPoderesEscolhidos(prev => {
      const copy = { ...prev };
      delete copy[nex];
      return copy;
    });
  }, []);

  const editarPoder = useCallback((nex: number | string, nome: string, descricao: string, afinidade?: string) => {
    setPoderesEscolhidos(prev => ({
      ...prev,
      [nex]: { ...prev[nex], nome, descricao, afinidade: afinidade || prev[nex]?.afinidade || '' }
    }));
  }, []);

  return useMemo(() => ({
    poderesClasse,
    listaPoderesUtilidade,
    poderesParanormais,
    poderesEscolhidos,
    setPoderesEscolhidos,
    poderClasse,
    loading,
    error,
    escolherPoder,
    escolherPoderExtra,
    removerPoder,
    editarPoder,
  }), [
    poderesClasse,
    listaPoderesUtilidade,
    poderesParanormais,
    poderesEscolhidos,
    poderClasse,
    loading,
    error,
    escolherPoder,
    escolherPoderExtra,
    removerPoder,
    editarPoder,
  ]);
}



const ELEMENTOS_OPCOES_VARIA = ['sangue', 'morte', 'conhecimento', 'energia'] as const;

const normalizarTextoPoder = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/**
 * Conta quantas vezes cada elemento ('sangue' | 'morte' | 'conhecimento' | 'energia')
 * já foi escolhido para um determinado poder base (ex: "Resistir a <Elemento>", "Sacrificar Veias",
 * "Especialista em Elemento", etc.).
 */
export function contarElementosEscolhidosDoPoder(
  nomeBasePoder: string,
  poderes: { nome: string; elemento?: string }[]
): Record<string, number> {
  const contagem: Record<string, number> = {};
  const baseNorm = normalizarTextoPoder(nomeBasePoder);
  const temPlaceholder = baseNorm.includes('<elemento>');
  const [prefixo, sufixo] = temPlaceholder ? baseNorm.split('<elemento>') : [baseNorm, ''];

  poderes.forEach(p => {
    const ownedNorm = normalizarTextoPoder(p.nome || '');
    let corresponde = false;
    let elemExtraido = normalizarTextoPoder(p.elemento || '');

    if (temPlaceholder) {
      if (ownedNorm.startsWith(prefixo) && ownedNorm.endsWith(sufixo)) {
        corresponde = true;
        if (!elemExtraido) {
          elemExtraido = ownedNorm.slice(prefixo.length, sufixo ? -sufixo.length : undefined).trim();
        }
      }
    } else if (ownedNorm === baseNorm || ownedNorm.startsWith(`${baseNorm} (`)) {
      corresponde = true;
      if (!elemExtraido) {
        const match = ownedNorm.match(/\(([^)]+)\)/);
        if (match) elemExtraido = match[1].trim();
      }
    }

    if (corresponde && elemExtraido) {
      const matchElem = ELEMENTOS_OPCOES_VARIA.find(e => elemExtraido.includes(e));
      if (matchElem) {
        contagem[matchElem] = (contagem[matchElem] || 0) + 1;
      }
    }
  });

  return contagem;
}

export function usePoderesFiltrados(
  listaPoderesUtilidade: Poder[],
  poderesParanormais: PoderParanormal[],
  abaModal: 'classe' | 'gerais' | 'combate' | 'paranormais',
  classe: ClasseRPG,
  poderesEscolhidos: PoderesEscolhidos,
  intelecto: number,
  afinidadeEscolhida?: string | null,
  afinidadeAtiva?: boolean
) {
  return useMemo(() => {
    const listaEscolhidos = Object.values(poderesEscolhidos);
    // Conta quantas vezes cada poder base foi escolhido
    const contagemEscolhidos: Record<string, number> = {};
    listaEscolhidos.forEach(poder => {
      let nomeBase = poder.nome.trim();
      const lower = nomeBase.toLowerCase();
      if (lower.startsWith('aprender ritual')) {
        nomeBase = 'Aprender Ritual';
      } else if (lower.startsWith('autodidata')) {
        nomeBase = 'Autodidata';
      } else if (lower.startsWith('especialista em elemento')) {
        nomeBase = 'Especialista em Elemento';
      } else if (lower.startsWith('mestre em elemento')) {
        nomeBase = 'Mestre em Elemento';
      } else if (lower.startsWith('grão-mestre em elemento') || lower.startsWith('grao-mestre em elemento')) {
        nomeBase = 'Grão-Mestre em Elemento';
      } else if (lower.startsWith('barreira do oculto')) {
        nomeBase = 'Barreira do Oculto';
      }
      contagemEscolhidos[nomeBase] = (contagemEscolhidos[nomeBase] || 0) + 1;
    });

    const filterFn = (p: Poder | PoderParanormal) => {
      const nomeBase = p.Nome.trim();
      const count = contagemEscolhidos[nomeBase] || 0;

      if (nomeBase === 'Guardião da Tropa') return count < 2;
      if (nomeBase === 'Recuperação Flagelante') return count < 3;
      if (nomeBase === 'Dominar Habilidade Ritualística' || (p as Poder).Codigo_Regra === 37) return count < 3;
      if (['Transcender', 'Foco em Perícia', '<Habilidade> Aprimorada'].includes(nomeBase)) return true;
      if (nomeBase === 'Aprender Ritual' || nomeBase === 'Autodidata') {
        const limit = Math.max(0, intelecto);
        return count < limit;
      }

      // Poderes cujo elemento é "Varia" podem ser pegos várias vezes, desde que em elementos diferentes
      // (com Afinidade ativa, o elemento de afinidade ainda pode ser pego uma 2ª vez)
      const isElementoVaria =
        'Elemento' in p &&
        typeof p.Elemento === 'string' &&
        /^v[aá]ria$/i.test(p.Elemento.trim());
      if (isElementoVaria) {
        const porElemento = contarElementosEscolhidosDoPoder(nomeBase, listaEscolhidos);
        return ELEMENTOS_OPCOES_VARIA.some(elem => {
          const limiteElem =
            afinidadeAtiva && afinidadeEscolhida && elem === normalizarTextoPoder(afinidadeEscolhida)
              ? 2
              : 1;
          return (porElemento[elem] || 0) < limiteElem;
        });
      }

      // Lógica de Afinidade (se tiver afinidade ativa e o poder for do elemento)
      if (afinidadeAtiva && afinidadeEscolhida && 'Elemento' in p && p.Elemento) {
        if (p.Elemento.toLowerCase() === afinidadeEscolhida.toLowerCase()) {
          return count < 2;
        }
      }

      return count < 1;
    };

    if (abaModal === 'paranormais') {
      return [...poderesParanormais]
        .filter(filterFn)
        .sort((a, b) => a.Nome.localeCompare(b.Nome));
    }

    return listaPoderesUtilidade
      .filter(p => {
        const classePoder = (p.Classe || '').toLowerCase();
        const tipoPoder = (p.Tipo || '').toLowerCase();

        let show = false;
        if (!tipoPoder) return false;
        if (abaModal === 'classe') {
          show = classePoder === classe?.toLowerCase() && (tipoPoder === 'utilidade' || tipoPoder === 'varia');
        } else if (abaModal === 'combate') {
          show = classePoder === classe?.toLowerCase() && (tipoPoder === 'combate' || tipoPoder === 'varia');
        } else if (abaModal === 'gerais') {
          show = tipoPoder === 'geral' || classePoder === 'geral' || classePoder === 'todos';
        }

        if (!show) return false;
        return filterFn(p);
      })
      .sort((a, b) => a.Nome.localeCompare(b.Nome));
  }, [listaPoderesUtilidade, poderesParanormais, abaModal, classe, poderesEscolhidos, intelecto, afinidadeEscolhida, afinidadeAtiva]);
}
