import React from 'react';
import { TriangleAlert, Plus, Zap } from 'lucide-react';
import { useRPG } from '../../context/RPGContext';
import type { ArmaInventario } from '../../types';
import { Collapse } from '../../components/Collapse';
import { ModalMunicoes } from './ModalMunicoes';
import { ModalGranadas } from './ModalGranadas';
import { ModalAntena } from './ModalAntena';
import { CustomSelect } from '../../components/CustomSelect';
import { D20HexBadge } from './PericiasTable';

const ATRIBUTO_OPTIONS = [
  { label: 'FOR', value: 'FOR' },
  { label: 'AGI', value: 'AGI' },
  { label: 'INT', value: 'INT' },
  { label: 'PRE', value: 'PRE' },
  { label: 'VIG', value: 'VIG' }
];

function calcularDanoMedio(danoStr: string, multCritico: number): { normal: number, critico: number } {
  if (!danoStr || danoStr.trim() === '-' || danoStr.trim() === '') {
    return { normal: 0, critico: 0 };
  }
  
  // Remove colchetes de tipos (ex: 1d8[Sangue]) para o cálculo
  const strClean = danoStr.replace(/\[.*?\]/g, '');
  const normalized = strClean.toLowerCase().replace(/\s/g, '').replace(/-/g, '+-');
  const parts = normalized.split('+');
  let avgNormal = 0;
  let sumMaxMult = 0;
  let extraMax = 0;
  let flatBonus = 0;
  let firstDie = true;
  for (const part of parts) {
    if (!part) continue;
    const match = part.match(/^(\*?)(-?)(\*?)(\d+)d(\d+)(\*?)$/);
    if (match) {
      const sign = match[2] === '-' ? -1 : 1;
      const count = parseInt(match[4], 10);
      const faces = parseInt(match[5], 10);
      const hasStar = match[1] === '*' || match[3] === '*' || match[6] === '*';
      const lowAvg = Math.floor(faces / 2);
      avgNormal += sign * (count * lowAvg);
      
      if (firstDie || hasStar) {
        sumMaxMult += sign * (count * faces);
      } else {
        extraMax += sign * (count * faces);
      }
      firstDie = false;
    } else {
      const val = parseInt(part, 10);
      if (!isNaN(val)) {
        flatBonus += val;
      }
    }
  }
  const normal = Math.max(0, avgNormal + flatBonus);
  const factor = multCritico >= 2 ? multCritico / 2 : 1;
  const critico = Math.max(0, Math.floor(factor * sumMaxMult) + extraMax + flatBonus);
  return { normal, critico };
}

function parseDanoString(danoStr: string, tipoDanoBase: string, tipoSecundario?: string) {
  if (!danoStr || danoStr.trim() === '-' || danoStr.trim() === '') return [];
  
  // Separa por + ou - mantendo o sinal. Ex: 1d8+*1d8[Sangue]+2 ou 1d8*+1d8[Sangue]+2
  const regex = /(\*?[+-]?\s*\*?\d+d\d+(?:\*(?![+-]))?(?:\[.*?\])?)|([+-]?\s*\d+(?:\[.*?\])?)/gi;
  const matches = danoStr.match(regex);
  if (!matches) return [{ label: 'Dado', valor: danoStr, tipo: tipoDanoBase }];

  const parsed: { label: string, valor: string, tipo: string }[] = [];
  const flatBonuses: Record<string, number> = {};

  let diceCount = 0;
  matches.forEach((m, i) => {
    let val = m.replace(/\s/g, ''); // Limpa os espacos
    let tipo = tipoDanoBase;
    
    if (val.toLowerCase().includes('d')) {
      if (diceCount === 1 && tipoSecundario) {
        tipo = tipoSecundario;
      }
      diceCount++;
    }

    // Extrai tipo se houver [Tipo]
    const typeMatch = val.match(/\[(.*?)\]/);
    if (typeMatch) {
      tipo = typeMatch[1];
      val = val.replace(/\[.*?\]/, '');
    }

    // Normaliza qualquer posição do asterisco (*+1d8, +*1d8, *1d8) para +1d8*
    const temAsterisco = val.includes('*');
    val = val.replace(/\*/g, '');
    const valorBase = (i > 0 && !val.startsWith('+') && !val.startsWith('-')) ? `+${val}` : val;
    const valorFinal = temAsterisco ? `${valorBase}*` : valorBase;

    if (valorFinal.toLowerCase().includes('d')) {
      if (i === 0) parsed.push({ label: 'Dado', valor: valorFinal, tipo });
      else parsed.push({ label: 'Dado Bônus', valor: valorFinal, tipo });
    } else {
      const num = parseInt(valorFinal, 10);
      if (!isNaN(num)) {
        flatBonuses[tipo] = (flatBonuses[tipo] || 0) + num;
      }
    }
  });

  Object.entries(flatBonuses).forEach(([tipo, total]) => {
    if (total !== 0) {
      const sign = total > 0 ? '+' : '';
      parsed.push({ label: 'Dano Bônus', valor: `${sign}${total}`, tipo });
    }
  });

  return parsed;
}

interface ArmaCombateCardProps {
  armaInv: ArmaInventario;
  estaExpandida: boolean;
  toggleExpandir: () => void;
  modificacoesHook: any;
  maldicoesHook: any;
}

const ArmaCombateCard: React.FC<ArmaCombateCardProps> = React.memo(({ armaInv, estaExpandida, toggleExpandir, modificacoesHook, maldicoesHook, onAddMunicao, municoesHook, itensHook, armasHook }) => {
  const {
    atributosFinais, proficienciasTotais, regrasAutomaticasAtivas, status, regras,
    trilhasHook, poderesExtras, nivel, nex, danoDeMovimento, bonusMaldicoes,
    bonusVestimentas, devorarIntCount, temDobroPerito, protecoesHook,
    periciasHook, poderesHook, jaTinhaPericiaTrilha,
    temMonstruoso10, isMonstruosoAtivo10, temMonstruoso40, isMonstruosoAtivo40, monstruosoElemento,
  } = useRPG();
  const effectiveNex = regras['nex_experiencia'] ? (nivel * 5) : nex;
  const isAniquilador = trilhasHook.trilhaSelecionada?.Codigo_Trilha === 1;
  const armaFavId = isAniquilador ? poderesExtras["aniquilador_arma_favorita"] : null;
  const isArmaFavorita = armaInv.id === armaFavId;
  const aniquiladorNivel99 = isAniquilador && isArmaFavorita && effectiveNex >= 99;
  const temGuerreiro = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 3 && effectiveNex >= 10) || (trilhasHook.versatilidadeSelecionada?.Codigo_Trilha === 3 && effectiveNex >= 50);
  const [mostrarDanoMedio, setMostrarDanoMedio] = React.useState(false);
  const [mostrarStatsGrupo, setMostrarStatsGrupo] = React.useState(false);
  
  const { arma, modificacoes, maldicoes } = armaInv;
  const armaBase = armasHook?.armas?.find((a: any) => a.Codigo_Arma === arma.Codigo_Arma || a.Nome_Item === arma.Nome_Item);
  const codigoGrupoFinal = arma.Codigo_Grupo ?? armaBase?.Codigo_Grupo;
  const grupoArma = armasHook?.gruposArmas?.find((g: any) => String(g.Codigo_Grupo) === String(codigoGrupoFinal));
  const numMaldicoes = Array.isArray(maldicoes) ? maldicoes.length : 0;
  const finalRD = grupoArma?.RD_Grupo != null ? Number(grupoArma.RD_Grupo) + (numMaldicoes * 10) : null;
  const finalPV = grupoArma?.PV_Grupo != null ? Number(grupoArma.PV_Grupo) + (numMaldicoes * 10) : null;
  const temGrupoStats = finalRD != null || finalPV != null;
  const municoesAcopladasList = (armaInv.municoesAcopladas || []).map(mid => {
    if (mid.startsWith('RITUAL_')) {
        const match = mid.match(/^RITUAL_([^_]+)_(.*)$/);
        if (match) {
           return { id: mid, municao: { Nome_Item: match[2] }, isRitual: true, elemento: match[1] };
        }
        return { id: mid, municao: { Nome_Item: mid.substring(7) }, isRitual: true };
      }
      let m = municoesHook?.municoesInventario.find((x: any) => x.id === mid);
    if (m) return m;
    let i = itensHook?.itensInventario.find((x: any) => x.id === mid);
    if (i) return { id: i.id, municao: i.item, qtd: i.qtd };
    return null;
  }).filter(Boolean) as any[];
  
  const activeAmmo = municoesAcopladasList.length > 0 ? municoesAcopladasList[0] : null;
    const ammoMods = activeAmmo && Array.isArray(activeAmmo.modificacoes) ? activeAmmo.modificacoes : [];
    const ammoMalds = activeAmmo && Array.isArray(activeAmmo.maldicoes) ? activeAmmo.maldicoes : [];
    
    const modsSafe = [...(Array.isArray(modificacoes) ? modificacoes : []), ...ammoMods];
    const maldsSafe = [...(Array.isArray(maldicoes) ? maldicoes : []), ...ammoMalds];
  
  const modsAtivas = modsSafe.map(id => modificacoesHook.modificacoes.find((m: any) => m.Codigo_Modif === id)).filter(Boolean);
  const maldicoesAtivas = maldsSafe.map(id => maldicoesHook.maldicoes.find((m: any) => m.Codigo_Mald === id)).filter(Boolean);

  const isAcrobacia = armaInv.id === 'golpe-desarmado-acrobacia-virtual' || arma.Nome_Item?.toLowerCase().includes('acrobata') || arma.Nome_Item?.toLowerCase().includes('acrobacia');
  const isPontaria = ['arremesso', 'disparo', 'fogo'].some(t => arma.Tipo_Arma?.toLowerCase().includes(t));
  const defaultPericia = isAcrobacia ? 'Acrobacia' : (isPontaria ? 'Pontaria' : 'Luta');
  const [pericia, setPericia] = React.useState(defaultPericia);
  const periciasOptions = React.useMemo(
    () => Object.keys(periciasHook?.pericias || {}).sort((a, b) => a.localeCompare(b, 'pt-BR')).map(nome => ({ label: nome, value: nome })),
    [periciasHook?.pericias]
  );
  const isAgil = arma['Agil?'] || isPontaria || isAcrobacia;
  const effectiveNivel = regras['nex_experiencia'] ? nivel : Math.floor(nex / 5);
  const temMiraElite = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 6 && (regras['nex_experiencia'] ? effectiveNivel >= 2 : effectiveNex >= 10)) || (trilhasHook.versatilidadeSelecionada?.Codigo_Trilha === 6 && (regras['nex_experiencia'] ? effectiveNivel >= 10 : effectiveNex >= 50));
  const usaBalaLonga = arma.Nome_Item?.toLowerCase().includes('fuzil') || (arma.Nome_Item?.toLowerCase().includes('metralhadora') && !arma.Nome_Item?.toLowerCase().includes('sub')) || arma.Nome_Item?.toLowerCase().includes('sniper');
  const proficienciasNorm = proficienciasTotais.map(p => p.trim().toLowerCase());
  const profArmaNorm = (arma.Proficiencia || '').trim().toLowerCase();
  const tipoArmaNorm = (arma.Tipo_Arma || '').trim().toLowerCase();
  const hasProficiencia =
    proficienciasNorm.includes(profArmaNorm) ||
    (profArmaNorm === 'armas táticas' && tipoArmaNorm.includes('fogo') && proficienciasNorm.includes('armas táticas (de fogo)')) ||
    (profArmaNorm === 'armas táticas' && !tipoArmaNorm.includes('fogo') && proficienciasNorm.includes('armas táticas (corpo a corpo e de disparo)')) ||
    Boolean(temMiraElite && usaBalaLonga);
  const isImprovisada = Boolean(
    arma['Improvisada?'] ||
    modsAtivas.some((m: any) => m?.Nome_Modif?.trim().toLowerCase() === 'apocalíptica' || m?.Nome_Modif?.trim().toLowerCase() === 'apocaliptica')
  );
  let automatica = false;
  modsAtivas.forEach(m => {
    if (!m) return;
    const nome = m.Nome_Modif?.toLowerCase() || '';
    if (nome.includes('automátic') || nome.includes('automatica')) {
      automatica = true;
    }
  });
  const defaultAtributo = (temMiraElite && usaBalaLonga && !arma.Nome_Item?.toLowerCase().includes('arco') && !arma.Nome_Item?.toLowerCase().includes('arremesso')) ? 'INT' : (isAgil ? 'AGI' : 'FOR');

  const [atributoDano, setAtributoDano] = React.useState(defaultAtributo);
  const [danoIdx, setDanoIdx] = React.useState(0);

  let extrasStr = '';
  let critico = Number(arma.Critico_Arma || 20);
  const isCorpoACorpo = arma.Tipo_Arma?.toLowerCase().includes('corpo') || arma.Alcance_Item?.toLowerCase().includes('corpo');
  if (temGuerreiro && isCorpoACorpo) critico -= 2;
  if (aniquiladorNivel99) critico -= 2;
  let multCrit = Number(arma.Multiplicador_Arma || 2);
  let alcance = arma.Alcance_Item || 'Corpo a Corpo';
  
  const ordAlcance = ['Curto', 'Médio', 'Longo', 'Extremo', 'Ilimitado'];
  const normAlc = (s: string) => s.replace(/[áàãâä]/gi, 'a').replace(/[éèêë]/gi, 'e').replace(/[íìîï]/gi, 'i').replace(/[óòõôö]/gi, 'o').replace(/[úùûü]/gi, 'u').trim().toLowerCase();
  const ordNorm = ordAlcance.map(normAlc);

  modsAtivas.forEach(m => {
    if (!m) return;
    const desc = m.Descricao_Modif || '';
    const nome = m.Nome_Modif?.toLowerCase() || '';
    if (nome === 'mira laser' || nome === 'perigosa') critico -= 2;
    if (nome === 'dum dum') multCrit += 1;
    if (nome === 'mira telescópica' || nome === 'mira telescopica') {
      const idx = ordNorm.indexOf(normAlc(alcance));
      if (idx !== -1 && idx < ordAlcance.length - 1) alcance = ordAlcance[idx + 1];
    }
    if (desc.toLowerCase().includes('+2 em rolagens de dano') || desc.toLowerCase().includes('+2 rolagens de dano') || desc.toLowerCase().includes('+2 no dano') || nome.includes('cruel')) {
       extrasStr += `+2`;
    }
    const match = (nome !== 'dum dum' && nome !== 'calibre grosso') ? desc.match(/\+\s*(\d+d\d+\*?)/i) : null;
    if (match) {
      extrasStr += `+${match[1]}`;
    }
  });

  maldicoesAtivas.forEach(m => {
    if (!m) return;
    const nomeM = m.Nome_Mald?.trim().toLowerCase() || '';
    if (nomeM === 'predadora') {
      const margemBase = 21 - Number(arma.Critico_Arma || 20);
      critico -= margemBase;
      const idx = ordNorm.indexOf(normAlc(alcance));
      if (idx !== -1 && idx < ordAlcance.length - 1) alcance = ordAlcance[idx + 1];
    }
    if (nomeM === 'empuxo') {
      const nAlc = normAlc(alcance);
      if (!nAlc || nAlc === '-' || nAlc.includes('corpo')) alcance = 'Curto';
      else {
        const idx = ordNorm.indexOf(nAlc);
        if (idx !== -1 && idx < ordAlcance.length - 1) alcance = ordAlcance[idx + 1];
      }
    }
    if (nomeM === 'erosiva') {
      extrasStr += `+1d8[Morte]`;
    } else if (nomeM === 'lancinante') {
      extrasStr += `+*1d8[Sangue]`;
    }
  });

  // Regra 104 (e 108): +1d6 (ou +1d8) de Sangue adicional em todos os ataques (+1 dado por ponto de INT devorado)
  if (regrasAutomaticasAtivas.has(104)) {
    const qtdDados104 = 1 + (devorarIntCount || 0);
    const faceDado104 = regrasAutomaticasAtivas.has(108) ? 8 : 6;
    extrasStr += `+${qtdDados104}d${faceDado104}[Sangue]`;
  }

  // Regra 27 (Balística Avançada): +2 em rolagens de dano com armas táticas de fogo
  const isArmaTatica = arma.Proficiencia?.toLowerCase().includes('tática') || arma.Proficiencia?.toLowerCase().includes('tatica');
  const isArmaFogo = arma.Tipo_Arma?.toLowerCase().includes('fogo');
  const isArmaDisparo = arma.Tipo_Arma?.toLowerCase().includes('disparo') && !isArmaFogo;
  if (regrasAutomaticasAtivas.has(27) && isArmaTatica && isArmaFogo) {
    extrasStr += `+2`;
  }
  // Regra 28 (Ninja Urbano): +2 em rolagens de dano com armas táticas corpo a corpo e de disparo
  // Regra 132 (Lutador - Mão Pesada): +2 em rolagens de dano com ataques corpo a corpo
  if (regrasAutomaticasAtivas.has(132) && isCorpoACorpo) {
    extrasStr += `+2`;
  }
  // Regra 133 (Militar - Para Bellum): +2 em rolagens de dano com armas de fogo
  if (regrasAutomaticasAtivas.has(133) && isArmaFogo) {
    extrasStr += `+2`;
  }
  // Regra 28 (Ninja Urbano): +2 em rolagens de dano com armas táticas corpo a corpo e de disparo
  if (regrasAutomaticasAtivas.has(28) && isArmaTatica && (isCorpoACorpo || isArmaDisparo)) {
    extrasStr += `+2`;
  }

  // Calcula bônus de atributo para o DANO
  let bonusDanoAtributo = 0;
  const isFogoDisparo = ['fogo', 'disparo'].some(t => arma.Tipo_Arma?.toLowerCase().includes(t));
  const isArcoComposto = arma.Nome_Item?.trim().toLowerCase() === 'arco composto';
  
  if (temMiraElite && usaBalaLonga && !isArcoComposto) {
    // Atirador de Elite (10%): Soma Intelecto em rolagens de dano de armas de fogo com balas longas.
    // Ignoramos a caixinha selecionada e aplicamos diretamente, mas se a pessoa quiser somar outro, tentamos alinhar.
    // Geralmente armas de fogo não somam atributo, então forçamos INT.
    if (atributoDano === 'INT' || atributoDano === 'FOR' || atributoDano === 'AGI') {
      bonusDanoAtributo = (atributosFinais.INT || 0);
    } else if (atributoDano === 'PRE') {
      bonusDanoAtributo = (atributosFinais.PRE || 0);
    } else if (atributoDano === 'VIG') {
      bonusDanoAtributo = (atributosFinais.VIG || 0);
    }
  } else if (isArcoComposto) {
    bonusDanoAtributo = (atributosFinais.FOR || 0);
  } else if (!isFogoDisparo) {
    if (atributoDano === 'FOR') {
      bonusDanoAtributo = (atributosFinais.FOR || 0);
    } else if (atributoDano === 'AGI' && isAgil) {
      bonusDanoAtributo = (atributosFinais.AGI || 0);
    } else if (atributoDano === 'INT') {
      bonusDanoAtributo = (atributosFinais.INT || 0);
    } else if (atributoDano === 'PRE') {
      bonusDanoAtributo = (atributosFinais.PRE || 0);
    } else if (atributoDano === 'VIG') {
      bonusDanoAtributo = (atributosFinais.VIG || 0);
    }
  }

  if (bonusDanoAtributo > 0) {
    extrasStr += `+${bonusDanoAtributo}`;
  } else if (bonusDanoAtributo < 0) {
    extrasStr += `${bonusDanoAtributo}`;
  }

  
  const isLancadorGranadas = arma.Nome_Item?.toLowerCase().includes('lançador de granadas') || arma.Nome_Item?.toLowerCase().includes('lancador de granadas');
  let granadaAcoplada: any = null;
  if (isLancadorGranadas && armaInv.municoesAcopladas && armaInv.municoesAcopladas.length > 0) {
    const mid = armaInv.municoesAcopladas[0];
    const itemInv = itensHook?.itensInventario.find((i: any) => i.id === mid);
    if (itemInv) granadaAcoplada = itemInv.item;
  }

  // ── Tipo de Dano: respeita o separador | para armas multi-forma (ex: Gancho do Bisão) ──
  // O currentDanoIdx é calculado abaixo, mas precisamos de uma referência antecipada
  // para resolver o tipo de dano. Usamos o danoIdx diretamente aqui.
  let rawTipoDano = arma.Tipo_Dano_Arma || 'Físico';
  // Se o tipo de dano tem |, vamos resolver depois que currentDanoIdx existir.
  // Por agora, guardamos as formas separadas.
  const _tipoDanoForms = rawTipoDano.includes('|') ? rawTipoDano.split('|').map(s => s.trim()) : null;

  let tipoBase = rawTipoDano;
  let tipoSecundario = rawTipoDano;

  // Será recalculado após currentDanoIdx ser definido
  function _resolverTipoDano(idx: number) {
    let td = _tipoDanoForms ? (_tipoDanoForms[idx] || _tipoDanoForms[0]) : rawTipoDano;
    let tb = td;
    let ts = td;
    if (td.includes('/')) {
      const parts = td.split('/');
      tb = parts[0].trim();
      ts = parts[1].trim();
    } else if (arma.Elemento_Arma) {
      ts = arma.Elemento_Arma.trim();
    }
    if (td.toLowerCase().replace(/\s/g, '') === 'perfuração/sangue') {
      tb = 'Perfuração';
      ts = 'Sangue';
    }
    if (activeAmmo && activeAmmo.municao?.Codigo_Municao === 63) {
      tb = 'Impacto';
      ts = 'Impacto';
    }
    tipoBase = tb;
    tipoSecundario = ts;
  }

  let rawDano = arma.Dano_Arma || '';
  
  if (isLancadorGranadas && granadaAcoplada) {
    const p = granadaAcoplada.Dano_Item?.split(',') || [];
    rawDano = p[0]?.trim() || '-';
  }

  let dtGranada = '-';
  if (isLancadorGranadas && granadaAcoplada) {
    const dtItem = granadaAcoplada.Dt_Item;
    if (dtItem) {
      let val = dtItem.trim();
      let periciaStr = '';
      if (val.includes(',')) {
        const arr = val.split(',');
        val = arr.pop()!.trim();
        periciaStr = arr.join(',').trim();
      }
      let calc: string | number = 0;
      if (['FOR','AGI','INT','PRE','VIG'].includes(val.toUpperCase())) {
        calc = 10 + (status?.peTurno || 0) + (atributosFinais[val.toUpperCase() as keyof typeof atributosFinais] || 0);
      } else {
        const num = Number(val);
          if (isNaN(num) || val.toLowerCase().includes('veja') || val.toLowerCase().includes('texto') || val.trim() === '') {
            calc = '-';
          } else {
            calc = num;
          }
      }
      if (regrasAutomaticasAtivas.has(29) && typeof calc === 'number') {
        calc += (temDobroPerito ? atributosFinais.INT * 2 : atributosFinais.INT);
      }
      if (typeof calc === 'number' && bonusMaldicoes?.bonusDT) {
        calc += bonusMaldicoes.bonusDT;
      }
      dtGranada = calc === '-' ? '-' : (periciaStr ? `${periciaStr} ${calc}` : `${calc}`);
      if (!dtGranada) dtGranada = '-';
    }
  }
  
  modsAtivas.forEach(m => {
    if (m?.Nome_Modif?.trim().toLowerCase() === 'calibre grosso') {
       rawDano = rawDano.replace(/(\d+)d(\d+)/gi, (match, p1, p2) => `${Number(p1) + 1}d${p2}`);
    }
  });

  if (regrasAutomaticasAtivas?.has(86) && (arma.Tipo_Arma?.toLowerCase() === 'corpo a corpo' || arma.Tipo_Arma?.toLowerCase() === 'corpo-a-corpo') && armaInv.id !== 'ataque-desarmado-virtual') {
    rawDano = rawDano.replace(/(\d+)d(\d+)/gi, (match, p1, p2) => `${Number(p1) + 1}d${p2}`);
  }

  const danoOptions = rawDano.includes('|') ? rawDano.split('|').map(s => s.trim()) : (rawDano.includes('/') ? rawDano.split('/').map(s => s.trim()) : [rawDano]);
  const currentDanoIdx = danoIdx >= danoOptions.length ? 0 : danoIdx;
  const danoSelecionado = danoOptions[currentDanoIdx];

  // Resolve o tipo de dano baseado na forma selecionada (respeita |)
  _resolverTipoDano(currentDanoIdx);

  // Se é lançador de granadas, sobrescreve o tipo
  if (isLancadorGranadas && granadaAcoplada) {
    const p = granadaAcoplada.Dano_Item?.split(',') || [];
    if (p.length > 1) {
      const gTipo = p[1].trim();
      tipoBase = gTipo;
      tipoSecundario = gTipo;
    }
  }

  let danoSelecionadoEditado = danoSelecionado;
  if (aniquiladorNivel99 && danoSelecionadoEditado) {
    danoSelecionadoEditado = danoSelecionadoEditado.replace(/(\d+)d(\d+)/gi, (m, p1, p2) => `${Number(p1) + 1}d${p2}`);
  }
  // Regra 137 (Cavaleiro - Armadura Real): vestindo Proteção Pesada, ataques corpo a corpo com arma de duas mãos somam metade da Defesa da proteção no dano
  if (regrasAutomaticasAtivas.has(137) && isCorpoACorpo && (protecoesHook || bonusVestimentas?.temProtecaoPesada)) {
    const empLower = (arma.Empunhadura_Arma || '').toLowerCase();
    const empParts = empLower.includes('/') ? empLower.split('/').map(s => s.trim()) : [empLower];
    const empAtual = empParts[currentDanoIdx] ?? empParts[0] ?? '';
    if (empAtual.includes('duas m') || empAtual.includes('2 m')) {
      const protecoesPesadasEquipadas = (protecoesHook?.protecoesInventario || []).filter(
        p => p.equipado && p.protecao.Proficiencia?.toLowerCase().includes('pesada') && !p.protecao.Nome_Protecao?.toLowerCase().includes('escudo')
      );
      let maxDefPesada = 0;
      protecoesPesadasEquipadas.forEach(p => {
        const baseDef = Number(String(p.protecao.Defesa_Protecao || '0').replace(/[^0-9.-]+/g, '')) || 0;
        const extraMod = (p.modificacoes || []).some(id => {
          const m = modificacoesHook?.modificacoes?.find((mod: any) => mod.Codigo_Modif === id);
          return m?.Nome_Modif?.trim().toLowerCase() === 'reforçada';
        }) ? 2 : 0;
        const extraMald = (p.maldicoes || []).reduce((acc, id) => {
          const m = maldicoesHook?.maldicoes?.find((mald: any) => mald.Codigo_Mald === id);
          const nm = m?.Nome_Mald?.trim().toLowerCase();
          if (nm === 'cinética' || nm === 'letárgica') return acc + 2;
          if (nm === 'defesa') return acc + 5;
          return acc;
        }, 0);
        const totalDef = baseDef + extraMod + extraMald;
        if (totalDef > maxDefPesada) maxDefPesada = totalDef;
      });
      if (bonusVestimentas?.temProtecaoPesada && maxDefPesada < 10) {
        maxDefPesada = 10;
      }
      const bonusCavaleiro = Math.floor(maxDefPesada / 2);
      if (bonusCavaleiro > 0) {
        extrasStr += `+${bonusCavaleiro}`;
      }
    }
  }
  const danoStrFull = danoSelecionadoEditado ? danoSelecionadoEditado + extrasStr : extrasStr;
  const parsedDano = parseDanoString(danoStrFull, tipoBase, tipoSecundario);

  if (isAcrobacia && (danoDeMovimento || 0) > 0) {
    parsedDano.push({ label: 'Dano de Movimento', valor: `+${danoDeMovimento}`, tipo: tipoBase });
  }

  // ── Dano Secundário: respeita o separador | para armas multi-forma ──
  const rawDanoSec = arma.Dano_Secundario || '';
  let danoSecStr = rawDanoSec;
  if (rawDanoSec.includes('|')) {
    const secForms = rawDanoSec.split('|').map(s => s.trim());
    danoSecStr = secForms[currentDanoIdx] || '';
  }
  if (danoSecStr && danoSecStr.trim() !== '' && danoSecStr.trim() !== '-') {
    parsedDano.push({ label: 'Dano Secundário', valor: danoSecStr, tipo: tipoSecundario });
  }
  const danoSecFull = danoSecStr && danoSecStr.trim() !== '' && danoSecStr !== '-' ? danoSecStr + extrasStr : '';
  parsedDano.sort((a, b) => {
      const aDice = a.valor.toLowerCase().includes('d');
      const bDice = b.valor.toLowerCase().includes('d');
      if (aDice && !bDice) return -1;
      if (!aDice && bDice) return 1;
      return 0;
    });

  // Para o cabeçalho "Dano:", agrupa os dados e consolida os números planos do mesmo tipo (ex: +1 e +8 viram +9)
  const dadosPorTipo: { valor: string; tipo: string }[] = [];
  const flatPorTipo: Record<string, number> = {};

  parsedDano.forEach(p => {
    if (p.valor.toLowerCase().includes('d')) {
      dadosPorTipo.push({ valor: p.valor, tipo: p.tipo });
    } else {
      const num = parseInt(p.valor.replace(/\s/g, ''), 10);
      if (!isNaN(num)) {
        flatPorTipo[p.tipo] = (flatPorTipo[p.tipo] || 0) + num;
      }
    }
  });

  const danoHeaderSegments: { texto: string; tipo: string }[] = [];
  dadosPorTipo.forEach((d, i) => {
    let v = d.valor.replace(/\[.*?\]/g, '');
    if (i > 0 && !v.startsWith('+') && !v.startsWith('-')) v = '+' + v;
    danoHeaderSegments.push({ texto: v, tipo: d.tipo });
  });
  Object.entries(flatPorTipo).forEach(([tipo, total]) => {
    if (total !== 0) {
      const sign = total > 0 ? '+' : '';
      danoHeaderSegments.push({ texto: `${sign}${total}`, tipo });
    }
  });

  const danoStrComMovimento = (isAcrobacia && (danoDeMovimento || 0) > 0) ? `${danoStrFull}+${danoDeMovimento}` : danoStrFull;
  const danoMedioPrincipal = arma.Nome_Item === 'Arcabuz dos Moretti' ? { normal: 'Veja Texto', critico: 'Veja Texto' } as any : calcularDanoMedio(danoStrComMovimento, multCrit);
  const danoMedioSecundario = danoSecFull ? calcularDanoMedio(danoSecFull, multCrit) : null;

  let bonusAtaque = 0;
    if (arma.Nome_Item?.trim().toLowerCase().includes('enraivecido') || arma.Nome_Item?.trim().toLowerCase().includes('arcabuz dos moretti')) {
      bonusAtaque += 2;
    }
    if (armaInv.id === 'arma-energetica-robusta-virtual' || armaInv.id === 'arma-energetica-esguia-virtual') {
      bonusAtaque += 10;
    }
    // Bônus de ataque vem apenas de modificações (como Certeira, Alongada, etc.)
  modsAtivas.forEach(m => {
    if (!m) return;
    const desc = m.Descricao_Modif?.toLowerCase() || '';
    const nome = m.Nome_Modif?.toLowerCase() || '';
    if (desc.includes('+2 em testes de ataque') || desc.includes('+2 nas rolagens de ataque') || nome.includes('certeira') || nome.includes('alongad')) {
      bonusAtaque += 2;
    }
  });
  
  const bonusAtaqueStr = bonusAtaque >= 0 ? `+${bonusAtaque}` : `${bonusAtaque}`;

  // Cálculo dos dados (d20) para o teste de ataque da arma
  const { qtdDadosAtaque, tooltipDadosAtaque } = (() => {
    let deltaDados = 0;
    const fontes: string[] = [];
    const addDelta = (delta: number, fonte: string) => {
      if (!delta) return;
      deltaDados += delta;
      fontes.push(`${delta > 0 ? `+${delta}` : delta} ${fonte}`);
    };

    const periciaBonusTrilha = trilhasHook.trilhaSelecionada && jaTinhaPericiaTrilha
      ? (
          trilhasHook.trilhaSelecionada.Codigo_Trilha === 16 && poderesExtras['agente_secreto_pericia']
            ? poderesExtras['agente_secreto_pericia']
            : (trilhasHook.trilhaSelecionada.nome_pericia || trilhasHook.nomePericia(trilhasHook.trilhaSelecionada.Perícia_Trilha))
        )
      : null;

    if (periciaBonusTrilha === pericia) {
      addDelta(1, trilhasHook.trilhaSelecionada?.Nome_Trilha || 'Trilha');
    }

    Object.values(poderesHook?.poderesEscolhidos || {}).forEach((poder: any) => {
      if (poder?.codigoRegra === 42 && poder?.periciaEscolhidaNome === pericia) {
        addDelta(1, poder.nome || 'Foco em Perícia');
      }
    });

    if (pericia === 'Acrobacia' && temMonstruoso10 && isMonstruosoAtivo10 && monstruosoElemento === 'Conhecimento') {
      const penMonst = (temMonstruoso40 && isMonstruosoAtivo40) ? -2 : -1;
      addDelta(penMonst, 'Monstruoso');
    }

    if (!hasProficiencia) {
      addDelta(-2, 'Sem proficiência');
    }

    if (isImprovisada) {
      addDelta(-1, 'Arma improvisada');
    }

    const qtdBase = atributosFinais[atributoDano as keyof typeof atributosFinais] ?? 0;
    const basePos = qtdBase <= 0 ? -1 : qtdBase - 1;
    const finalPos = basePos + deltaDados;
    const qtdTotal = finalPos >= 0 ? finalPos + 1 : finalPos;
    const isNeg = qtdTotal < 0;
    const resumoLabel = isNeg ? `${Math.abs(qtdTotal) + 1}d20 (menor)` : `${qtdTotal}d20`;
    const tooltip = `${resumoLabel} — ${pericia} (${qtdBase} ${atributoDano}${fontes.length > 0 ? `, ${fontes.join(', ')}` : ''})`;

    return {
      qtdDadosAtaque: qtdTotal,
      tooltipDadosAtaque: tooltip,
    };
  })();

  const getCorElementoTexto = (el: string) => {
    const e = el?.toLowerCase() || '';
    if (e.includes('sangue')) return 'text-red-500';
    if (e.includes('morte')) return 'text-zinc-400 font-bold';
    if (e.includes('energia')) return 'text-purple-500';
    if (e.includes('conhec')) return 'text-yellow-500';
    if (e.includes('medo')) return 'text-white';
    if (e.includes('varia') || e.includes('lista')) return 'text-blue-500';
    return 'text-zinc-400';
  };

  const getCorElementoBorda = (el: string) => {
    const e = el?.toLowerCase() || '';
    if (e.includes('sangue')) return 'bg-red-500/70';
    if (e.includes('morte')) return 'bg-zinc-400/70';
    if (e.includes('energia')) return 'bg-purple-500/70';
    if (e.includes('conhec')) return 'bg-yellow-500/70';
    if (e.includes('medo')) return 'bg-white/75';
    if (e.includes('varia') || e.includes('lista')) return 'bg-blue-500/70';
    return 'bg-zinc-700/90';
  };

  const getCorElementoChipTexto = (el: string) => {
    const e = el?.toLowerCase() || '';
    if (e.includes('sangue')) return 'text-red-500';
    if (e.includes('morte')) return 'text-zinc-200';
    if (e.includes('energia')) return 'text-purple-400';
    if (e.includes('conhec')) return 'text-yellow-400';
    if (e.includes('medo')) return 'text-white';
    if (e.includes('varia') || e.includes('lista')) return 'text-sky-400';
    return 'text-zinc-200';
  };

  return (
    <div className="group/card relative flex flex-col">
      {/* Fundo e borda chanfrados em camada separada para não cortar tooltips/dropdowns */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 combat-card-outer p-[1px] transition-colors duration-200 ${
          estaExpandida
            ? 'bg-green-500/85'
            : 'bg-green-800/80 group-hover/card:bg-green-500/75'
        }`}
      >
        <div
          className={`h-full w-full combat-card-inner transition-colors duration-200 ${
            estaExpandida
              ? 'bg-[#101113]'
              : 'bg-[#090a0b] group-hover/card:bg-[#101113]'
          }`}
        />
      </div>

      <div className="relative z-10 p-3 pl-3.5 flex flex-col">
      {/* CABEÇALHO */}
      <div 
        className="flex items-start justify-between cursor-pointer select-none"
        onClick={toggleExpandir}
      >
        <div className="flex flex-col gap-1 w-full min-w-0 pr-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-bold text-sm text-zinc-50 tracking-wide truncate">{arma.Nome_Item}</span>
            {isArmaFavorita && (
              <span className="shrink-0 border border-green-500/50 bg-green-950/60 px-1.5 py-[1px] text-[9px] font-bold uppercase tracking-wider text-green-300">
                Favorita
              </span>
            )}
            
            {(arma['Improvisada?'] || modsAtivas.some((m: any) => m?.Nome_Modif?.trim().toLowerCase() === 'apocalíptica' || m?.Nome_Modif?.trim().toLowerCase() === 'apocaliptica')) && (
                <span className="relative group/imp inline-flex items-center cursor-help shrink-0">
                  <span className="text-sm text-orange-400">🔨</span>
                  <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 w-56 -translate-y-1/2 whitespace-normal font-sans font-normal opacity-0 invisible transition-all duration-200 delay-0 group-hover/imp:opacity-100 group-hover/imp:visible group-hover/imp:delay-300">
                    <div className="border border-green-500/45 bg-[#060b07]/95 p-3 text-left text-xs leading-relaxed text-zinc-300 shadow-[0_0_20px_rgba(0,0,0,0.85)] backdrop-blur-md">
                      <p className="mb-1 font-mono font-bold uppercase tracking-wider text-green-400 text-[0.65rem]">
                        Arma Improvisada
                      </p>
                      <p>Sofre -1d20 em testes de ataque com essa arma.</p>
                    </div>
                    <div className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-green-500/45 bg-[#060b07]" />
                  </div>
                </span>
              )}
              {arma['Agil?'] && (
              <span className="relative group/agil inline-flex items-center cursor-help shrink-0">
                <Zap color="#facc15" className="h-3.5 w-3.5 text-yellow-400 inline-block align-middle -translate-y-[1.5px] shrink-0" strokeWidth={2.2} />
                <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 w-56 -translate-y-1/2 whitespace-normal font-sans font-normal opacity-0 invisible transition-all duration-200 delay-0 group-hover/agil:opacity-100 group-hover/agil:visible group-hover/agil:delay-300">
                  <div className="border border-green-500/45 bg-[#060b07]/95 p-3 text-left text-xs leading-relaxed text-zinc-300 shadow-[0_0_20px_rgba(0,0,0,0.85)] backdrop-blur-md">
                    <p className="mb-1 font-mono font-bold uppercase tracking-wider text-green-400 text-[0.65rem]">
                      Ágil
                    </p>
                    <p>Permite que você aplique sua Agilidade em vez de sua Força em testes de ataque e rolagens de dano.</p>
                  </div>
                  <div className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-green-500/45 bg-[#060b07]" />
                </div>
              </span>
            )}
            {automatica && (
              <span className="relative group/auto inline-flex items-center cursor-help shrink-0">
                <span className="text-sm text-blue-400">🔄</span>
                <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 w-56 -translate-y-1/2 whitespace-normal font-sans font-normal opacity-0 invisible transition-all duration-200 delay-0 group-hover/auto:opacity-100 group-hover/auto:visible group-hover/auto:delay-300">
                  <div className="border border-green-500/45 bg-[#060b07]/95 p-3 text-left text-xs leading-relaxed text-zinc-300 shadow-[0_0_20px_rgba(0,0,0,0.85)] backdrop-blur-md">
                    <p className="mb-1 font-mono font-bold uppercase tracking-wider text-green-400 text-[0.65rem]">
                      Automática
                    </p>
                    <p>Pode disparar rajadas. Quando dispara uma rajada, você sofre -1d20 no teste de ataque, mas causa 1 dado de dano adicional do mesmo tipo.</p>
                  </div>
                  <div className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-green-500/45 bg-[#060b07]" />
                </div>
              </span>
            )}
            {!hasProficiencia && (
              <span className="relative group/prof inline-flex items-center cursor-help shrink-0">
                <TriangleAlert color="#facc15" className="h-3.5 w-3.5 text-yellow-400 inline-block align-middle -translate-y-[1.5px] shrink-0" strokeWidth={2.2} />
                <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 w-56 -translate-y-1/2 whitespace-normal font-sans font-normal opacity-0 invisible transition-all duration-200 delay-0 group-hover/prof:opacity-100 group-hover/prof:visible group-hover/prof:delay-300">
                  <div className="border border-green-500/45 bg-[#060b07]/95 p-3 text-left text-xs leading-relaxed text-zinc-300 shadow-[0_0_20px_rgba(0,0,0,0.85)] backdrop-blur-md">
                    <p className="mb-1 font-mono font-bold uppercase tracking-wider text-green-400 text-[0.65rem]">
                      Sem Proficiência
                    </p>
                    <p>Você não possui proficiência com esta arma, recebendo -2d20 em testes de ataque com ela.</p>
                  </div>
                  <div className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-green-500/45 bg-[#060b07]" />
                </div>
              </span>
            )}

            {danoOptions.length > 1 && (
              <div className="flex items-center flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                <CustomSelect
                  value={danoSelecionado}
                  onChange={(val) => setDanoIdx(danoOptions.indexOf(val as string))}
                  options={danoOptions.map((o, i) => {
                      // Extrai nomes de formas do Especial_Arma (ex: "versão (Desamparado) e a versão (Conectado)")
                      const especial = arma.Especial_Arma || '';
                      const formMatches = especial.match(/vers[ãa]o\s*\(([^)]+)\)/gi);
                      let label = o;
                      if (formMatches && formMatches[i]) {
                        const nameMatch = formMatches[i].match(/\(([^)]+)\)/);
                        if (nameMatch) label = nameMatch[1];
                      }
                      return { label: `(${label})`, value: o };
                    })}
                  className="!p-0 !min-h-0 !border-transparent !bg-transparent text-sm text-zinc-400 font-bold hover:!text-white transition-colors"
                  hideIcon={true}
                  wrapperClassName="w-fit"
                />
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-y-0.5 text-xs text-zinc-200">
            <span className="inline-flex items-center" onClick={(e) => e.stopPropagation()}>
              <D20HexBadge
                qtd={qtdDadosAtaque}
                corTexto="!text-white"
                tooltip={tooltipDadosAtaque}
              />
            </span>
            <span className="mx-2 text-zinc-700">|</span>
            <span className="inline-flex items-baseline gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-green-400">Dano</span>
              <span className="inline-flex items-baseline font-bold text-zinc-100 tabular-nums">
                {danoHeaderSegments.length > 0
                  ? danoHeaderSegments.map((seg, idx) => {
                      const raw = seg.texto.trim();
                      const hasSign = raw.startsWith('+') || raw.startsWith('-');
                      const sign = hasSign ? raw[0] : (idx > 0 ? '+' : '');
                      const body = hasSign ? raw.slice(1) : raw;
                      const hasStar = body.endsWith('*');
                      const cleanBody = hasStar ? body.slice(0, -1) : body;
                      return (
                        <React.Fragment key={idx}>
                          {sign && (
                            <span className="mx-1 font-semibold text-zinc-300">{sign}</span>
                          )}
                          <span>
                            {cleanBody}
                            {hasStar && <span className="text-green-400 ml-[1px]">*</span>}
                          </span>
                        </React.Fragment>
                      );
                    })
                  : '-'}
              </span>
            </span>
            <span className="mx-2 text-zinc-700">|</span>
            {isLancadorGranadas ? (
                <span><span className="text-[10px] font-bold uppercase tracking-wider text-green-400">DT</span> <span className="font-bold text-zinc-100">{dtGranada}</span></span>
              ) : (
                <>
                  <span><span className="text-[10px] font-bold uppercase tracking-wider text-green-400">Crítico</span> <span className="font-bold text-zinc-100">{critico}/x{multCrit}</span></span>
                  
                  {armaInv.id === 'mordida-virtual' && arma.Especial_Arma && (
                    <>
                      <span className="mx-2 text-zinc-700">|</span>
                      <span><span className="text-[10px] font-bold uppercase tracking-wider text-green-400">Custo</span> <span className="text-zinc-100 font-bold">{arma.Especial_Arma}</span></span>
                    </>
                  )}

                  {arma.Resistencia_Item && String(arma.Resistencia_Item).trim() !== '-' && (
                    <>
                      <span className="mx-2 text-zinc-700">|</span>
                      <span><span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Resistência</span> <span className="font-bold text-zinc-100">{arma.Resistencia_Item}</span></span>
                    </>
                  )}
                </>
              )}
              
          </div>
          {(modsAtivas.length > 0 || maldicoesAtivas.length > 0) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[11px] font-bold uppercase tracking-wide min-w-0">
              {modsAtivas.map((m: any, idx: number) => (
                <React.Fragment key={`mod-${m!.Codigo_Modif}-${idx}`}>
                  {idx > 0 && <span className="text-green-700 select-none">•</span>}
                  <span className="text-green-400">{m!.Nome_Modif}</span>
                </React.Fragment>
              ))}
              {modsAtivas.length > 0 && maldicoesAtivas.length > 0 && (
                <span className="text-zinc-600 select-none">//</span>
              )}
              {maldicoesAtivas.map((m: any, idx: number) => {
                let el = m!.Elemento_Mald;
                const isVaria = el?.toLowerCase().includes('varia') || el?.toLowerCase().includes('lista');
                if (isVaria) {
                  el = armaInv.maldicoes_elementos?.[m!.Codigo_Mald] || el;
                }
                const cor = getCorElementoChipTexto(el);
                return (
                  <React.Fragment key={`mald-${m!.Codigo_Mald}-${idx}`}>
                    {idx > 0 && <span className="text-zinc-600 select-none">•</span>}
                    <span className={cor}>
                      {m!.Nome_Mald}
                      {isVaria && armaInv.maldicoes_elementos?.[m!.Codigo_Mald] ? ` (${armaInv.maldicoes_elementos[m!.Codigo_Mald]})` : ''}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>
        <span className={`text-[10px] transition-all mt-1 flex-shrink-0 ${estaExpandida ? 'rotate-180 text-green-400' : 'text-zinc-500 group-hover/card:text-green-400/80'}`}>▼</span>
      </div>

      <Collapse isOpen={estaExpandida}>
        <div className="mt-2.5 pt-2.5 border-t border-zinc-700/80 flex flex-col gap-2.5 relative z-10 text-xs">

          {/* MUNIÇÃO / RITUAL ACOPLADO */}
          {(((arma.Tipo_Arma?.toLowerCase() !== 'corpo a corpo' && arma.Tipo_Arma?.toLowerCase() !== 'corpo-a-corpo') || arma.Nome_Item?.trim().toLowerCase() === 'a antena' || arma.Nome_Item?.trim().toLowerCase() === 'a antena\r') && arma.Tipo_Arma && armaInv.id !== 'arma-energetica-esguia-virtual' && !(arma.Nome_Item?.toLowerCase().includes('arcabuz dos moretti') || arma.Nome_Item?.toLowerCase().includes('fuzil alheio'))) && (
            <div className="flex flex-col gap-1.5 border-b border-zinc-800/90 pb-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-green-400 shrink-0">
                    {municoesAcopladasList[0]?.isRitual ? 'Ritual' : 'Munição'}
                  </span>
                  <span className="h-3 w-[1px] bg-zinc-700 shrink-0" aria-hidden="true" />
                  {municoesAcopladasList.length > 0 ? (
                    <span className={`${municoesAcopladasList[0].isRitual ? getCorElementoMunicao(municoesAcopladasList[0].elemento) : 'text-zinc-100 font-semibold'} truncate text-xs inline-flex items-center gap-1.5`}>
                      <span className="truncate">{municoesAcopladasList[0].municao.Nome_Item}</span>
                      {municoesAcopladasList.length > 1 && (
                        <span className="shrink-0 text-green-300 font-bold bg-green-950/70 border border-green-900/80 px-1 text-[9px]">
                          +{municoesAcopladasList.length - 1}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-zinc-500 italic text-[11px]">Nenhuma acoplada</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {municoesAcopladasList.length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        armasHook?.desacoplarMunicao(armaInv.id, municoesAcopladasList[0].id);
                        municoesHook?.removerMunicao(municoesAcopladasList[0].id);
                      }}
                      className="h-4 w-4 inline-flex items-center justify-center border border-zinc-700 bg-[#060a07] text-zinc-400 hover:text-red-400 hover:border-red-500/70 transition-colors text-[9px] leading-none"
                      title="Remover Munição Atual"
                    >
                      ✕
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (arma.Nome_Item?.trim().toLowerCase() === 'a antena' || arma.Nome_Item?.toLowerCase().includes('lançador de granadas') || arma.Nome_Item?.toLowerCase().includes('lancador de granadas')) {
                        onAddMunicao?.();
                      } else {
                        const compativeis = municoesHook?.getMunicoesCompativeis?.(arma.Nome_Item, arma.Categoria_Item) || [];
                        if (compativeis.length === 1) {
                          const idM = municoesHook?.adicionarMunicao(compativeis[0]);
                          if (idM) armasHook?.acoplarMunicao(armaInv.id, idM);
                        } else if (onAddMunicao) {
                          onAddMunicao();
                        }
                      }
                    }}
                    className="h-4 w-4 inline-flex items-center justify-center leading-none bg-[#060a07] border border-green-900/80 text-zinc-300 hover:text-green-400 hover:border-green-400 transition-colors"
                    title="Acoplar Munição/Granada"
                  >
                    <Plus className="h-2.5 w-2.5" strokeWidth={2.6} />
                  </button>
                </div>
              </div>

              {activeAmmo?.municao?.granada_dano && (
                <div className="pt-1 border-t border-zinc-800/80 text-[11px] text-zinc-200">
                  <span className="font-bold text-green-400 uppercase text-[9px] tracking-wider mr-1.5">Explosivo</span>
                  {activeAmmo.municao.granada_dano} <span className="text-zinc-400">(DT {activeAmmo.municao.granada_dt || '-'})</span>
                </div>
              )}
            </div>
          )}

          {/* FAIXA DE ATRIBUTOS DA ARMA (GRADE ABERTA ESTILO DOSSIÊ) */}
          <div className={`grid border-y border-zinc-800/90 divide-x divide-zinc-800/80 py-1.5 ${
            arma.Alcance_Item && arma.Alcance_Item.trim() !== '-'
              ? 'grid-cols-2 sm:grid-cols-4'
              : 'grid-cols-3'
          }`}>
            <div className="px-2 first:pl-0.5 flex flex-col gap-0.5 min-w-0">
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">Ataque</span>
              <span className="text-xs font-bold tabular-nums text-zinc-100">{bonusAtaqueStr}</span>
            </div>

            <div className="px-2 flex flex-col gap-0.5 min-w-0">
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">Perícia</span>
              <div className="flex items-center min-w-0">
                <CustomSelect
                  value={pericia}
                  onChange={setPericia}
                  options={periciasOptions.length > 0 ? periciasOptions : [{ label: pericia, value: pericia }]}
                  align="left"
                  minDropdownWidth={145}
                  className="!p-0 !min-h-0 !border-b !border-dashed !border-green-600/70 !border-t-0 !border-x-0 !rounded-none !bg-transparent text-xs text-green-400 font-bold hover:!text-green-300 transition-colors"
                  wrapperClassName="w-fit max-w-full"
                  hideIcon={true}
                />
              </div>
            </div>

            <div className="px-2 flex flex-col gap-0.5 min-w-0">
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">Atributo</span>
              <div className="flex items-center">
                <CustomSelect
                  value={atributoDano}
                  onChange={setAtributoDano}
                  options={ATRIBUTO_OPTIONS}
                  className="!p-0 !min-h-0 !border-b !border-dashed !border-green-600/70 !border-t-0 !border-x-0 !rounded-none !bg-transparent text-xs text-green-400 font-bold hover:!text-green-300 transition-colors"
                  wrapperClassName="w-fit"
                  hideIcon={true}
                />
              </div>
            </div>

            {arma.Alcance_Item && arma.Alcance_Item.trim() !== '-' && (
              <div className="px-2 flex flex-col gap-0.5 min-w-0">
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">Alcance</span>
                <span className="text-xs font-bold text-zinc-100 truncate">{alcance}</span>
              </div>
            )}
          </div>

          {isAcrobacia && (
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1.5 px-0.5">
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-400">Dano de Movimento</span>
              <span className="text-xs font-bold text-green-400">+{danoDeMovimento}</span>
            </div>
          )}

          {/* COMPOSIÇÃO DE DANO (BADGES CHANFRADAS NO PADRÃO DA FICHA) */}
          {parsedDano.length > 0 && (
            <div className="mt-1 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-400 shrink-0">
                  Composição de Dano
                </span>
                <span className="h-[1px] flex-1 bg-zinc-800/80" aria-hidden="true" />
              </div>
              <div className="flex flex-wrap gap-2.5">
                {parsedDano.map((pd, index) => (
                  <div
                    key={index}
                    className="relative inline-flex"
                    title={pd.label}
                  >
                    <div
                      aria-hidden="true"
                      className={`badge-chamfer-outer pointer-events-none absolute inset-0 translate-x-[2.5px] translate-y-[2.5px] ${getCorElementoBorda(pd.tipo)}`}
                    />
                    <div className="badge-chamfer-outer relative z-10 bg-white/90 p-[1.5px]">
                      <div className="badge-chamfer-inner bg-[#060a07] px-2.5 py-1.5 flex flex-col gap-0.5 min-w-[78px]">
                        <span className={`text-[9px] font-bold uppercase tracking-[0.12em] leading-tight ${getCorElementoTexto(pd.tipo)}`}>
                          {pd.tipo}
                        </span>
                        <span className="text-xs font-bold text-zinc-50 tabular-nums">
                          {pd.valor}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EFEITO (ARMAS VIRTUAIS COM DESCRIÇÃO) */}
          {(armaInv.id === 'mordida-virtual' || armaInv.id === 'arma-energetica-robusta-virtual' || armaInv.id === 'arma-energetica-esguia-virtual') && armaInv.arma.Descricao_Item && (
            <div className="border-l-2 border-l-green-600/80 bg-zinc-900/50 px-2.5 py-2 text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
              <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-green-400 mb-1">
                Efeito
              </span>
              <div className="flex flex-col gap-1 text-zinc-300">
                {armaInv.arma.Descricao_Item}
              </div>
            </div>
          )}

          {/* RODAPÉ COMPACTO: MÉDIA DE DANO & ESTATÍSTICAS */}
          {(regras['media_dano'] || temGrupoStats) && (
            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-700/80">
              <div className="flex flex-wrap items-center gap-4">
                {regras['media_dano'] && (
                  <button
                    onClick={() => setMostrarDanoMedio(!mostrarDanoMedio)}
                    className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      mostrarDanoMedio ? 'text-green-400' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className={`text-[8px] transition-transform ${mostrarDanoMedio ? 'rotate-180' : ''}`}>▼</span>
                    Média de Dano
                  </button>
                )}

                {temGrupoStats && (
                  <button
                    onClick={() => setMostrarStatsGrupo(!mostrarStatsGrupo)}
                    className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      mostrarStatsGrupo ? 'text-green-400' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className={`text-[8px] transition-transform ${mostrarStatsGrupo ? 'rotate-180' : ''}`}>▼</span>
                    Estatísticas
                  </button>
                )}
              </div>

              {regras['media_dano'] && (
                <Collapse isOpen={mostrarDanoMedio}>
                  <div className="grid grid-cols-2 border-y border-zinc-800/80 divide-x divide-zinc-800/80 py-1.5">
                    <div className="px-2 first:pl-0.5 flex flex-col gap-0.5">
                      <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-500">Normal (x1 / x2 / x3)</span>
                      <span className="text-xs font-bold text-zinc-100 tabular-nums">
                        {danoMedioPrincipal.normal} / {danoMedioPrincipal.normal * 2} / {danoMedioPrincipal.normal * 3}
                      </span>
                    </div>
                    {!isLancadorGranadas && (
                      <div className="px-2 flex flex-col gap-0.5">
                        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-500">Média Crítica</span>
                        <span className="text-xs font-bold text-green-400 tabular-nums">{danoMedioPrincipal.critico}</span>
                      </div>
                    )}
                    {danoMedioSecundario && (
                      <>
                        <div className="px-2 pt-1.5 mt-1.5 border-t border-zinc-800/70 flex flex-col gap-0.5">
                          <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-500">Sec. (x1 / x2 / x3)</span>
                          <span className="text-xs font-bold text-zinc-100 tabular-nums">
                            {danoMedioSecundario.normal} / {danoMedioSecundario.normal * 2} / {danoMedioSecundario.normal * 3}
                          </span>
                        </div>
                        {!isLancadorGranadas && (
                          <div className="px-2 pt-1.5 mt-1.5 border-t border-zinc-800/70 flex flex-col gap-0.5">
                            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-500">Sec. Crítica</span>
                            <span className="text-xs font-bold text-green-400 tabular-nums">{danoMedioSecundario.critico}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </Collapse>
              )}

              {temGrupoStats && (
                <Collapse isOpen={mostrarStatsGrupo}>
                  <div className="grid grid-cols-2 border-y border-zinc-800/80 divide-x divide-zinc-800/80 py-1.5">
                    {finalRD != null && (
                      <div className="px-2 first:pl-0.5 flex flex-col gap-0.5">
                        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-500">RD da Arma</span>
                        <span className="text-xs font-bold text-zinc-100 tabular-nums">{finalRD}</span>
                      </div>
                    )}
                    {finalPV != null && (
                      <div className="px-2 flex flex-col gap-0.5">
                        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-500">PV da Arma</span>
                        <span className="text-xs font-bold text-zinc-100 tabular-nums">{finalPV}</span>
                      </div>
                    )}
                  </div>
                </Collapse>
              )}
            </div>
          )}

        </div>
      </Collapse>
      </div>
      </div>
    );
  });

const getCorElementoMunicao = (elemento?: string) => {
  if (!elemento) return 'text-zinc-300';
  const e = elemento.trim().toLowerCase();
  if (e === 'sangue') return 'text-red-500';
  if (e === 'morte') return 'text-zinc-100 bg-black/60 px-1';
  if (e === 'conhecimento') return 'text-yellow-500';
  if (e === 'energia') return 'text-purple-500';
  if (e === 'medo') return 'text-zinc-950 bg-zinc-200/90 px-1';
  return 'text-zinc-300';
};

export const CombatePanel: React.FC = React.memo(() => {
  const [modalMunicoesAberto, setModalMunicoesAberto] = React.useState(false);
  const [municaoTargetArmaId, setMunicaoTargetArmaId] = React.useState<string | undefined>(undefined);
  const [municaoFiltroNome, setMunicaoFiltroNome] = React.useState<string | undefined>(undefined);
  const [municaoFiltroCategoria, setMunicaoFiltroCategoria] = React.useState<string | undefined>(undefined);
  const [modalGranadasAberto, setModalGranadasAberto] = React.useState(false);
  const [modalAntenaAberto, setModalAntenaAberto] = React.useState(false);
  const [antenaTargetArmaId, setAntenaTargetArmaId] = React.useState<string | undefined>(undefined);
  const [granadaTargetArmaId, setGranadaTargetArmaId] = React.useState<string | undefined>(undefined);
  const [expandidos, setExpandidos] = React.useState<Record<string, boolean>>({});

  const toggleExpandir = (id: string) => {
    setExpandidos(prev => ({ ...prev, [id]: !prev[id] }));
  };
  const { armasHook, modificacoesHook, maldicoesHook, itensHook, regrasAutomaticasAtivas, municoesHook, rituaisHook } = useRPG();
  let armas = [...(armasHook?.armasInventario || [])];

  const soqueira = itensHook?.itensInventario.find(i => i.item.Nome_Item.toLowerCase().includes('soqueira'));
  if (soqueira) {
    const desarmadoIndex = armas.findIndex(a => a.id === 'ataque-desarmado-virtual');
    if (desarmadoIndex !== -1) {
      const desarmado = armas[desarmadoIndex];
      armas[desarmadoIndex] = {
        ...desarmado,
        arma: {
          ...desarmado.arma,
          Dano_Arma: (regrasAutomaticasAtivas?.has(86) ? desarmado.arma.Dano_Arma.replace(/(\d+)d(\d+)/gi, (m, p1, p2) => `${Number(p1) + 1}d${p2}`) : desarmado.arma.Dano_Arma) + '+1'
        },
        modificacoes: soqueira.modificacoes || [],
        maldicoes: soqueira.maldicoes || [],
        maldicoes_elementos: soqueira.maldicoes_elementos || {}
      };
    }
    const acrobataIndex = armas.findIndex(a => a.id === 'golpe-desarmado-acrobacia-virtual');
    if (acrobataIndex !== -1) {
      const acrobata = armas[acrobataIndex];
      armas[acrobataIndex] = {
        ...acrobata,
        arma: {
          ...acrobata.arma,
          Dano_Arma: (regrasAutomaticasAtivas?.has(86) ? acrobata.arma.Dano_Arma.replace(/(\d+)d(\d+)/gi, (m, p1, p2) => `${Number(p1) + 1}d${p2}`) : acrobata.arma.Dano_Arma) + '+1'
        },
        modificacoes: soqueira.modificacoes || [],
        maldicoes: soqueira.maldicoes || [],
        maldicoes_elementos: soqueira.maldicoes_elementos || {}
      };
    }
  }

  // Sort Duplas Obsessivas together, hide Punhos Enraivecidos
  armas = armas.filter(a => !(a.arma.Nome_Item?.trim().toLowerCase().includes('enraivecido')) || a.id === 'ataque-desarmado-virtual' || a.id === 'golpe-desarmado-acrobacia-virtual' || a.id === 'mordida-virtual').sort((a, b) => {
    if (a.arma.Nome_Item?.includes('Dupla Obsessiva') && b.arma.Nome_Item?.includes('Dupla Obsessiva')) return a.arma.Nome_Item.localeCompare(b.arma.Nome_Item);
    return 0; // maintain original order for others
  });
  const armasCorpoACorpo = armas.filter(a => a.arma.Tipo_Arma?.toLowerCase() === 'corpo a corpo' || a.arma.Tipo_Arma?.toLowerCase() === 'corpo-a-corpo');
  const armasFogo = armas.filter(a => a.arma.Tipo_Arma?.toLowerCase() !== 'corpo a corpo' && a.arma.Tipo_Arma?.toLowerCase() !== 'corpo-a-corpo');

  if (armas.length === 0) {
    return (
      <div className="iris-corners m-2 flex flex-col items-center justify-center p-8 text-center text-zinc-400">
        <svg className="mb-3 h-9 w-9 text-green-500/45" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path d="M14.5 17.5L3 6m0 0l2-2 11.5 11.5m-11.5-11.5l2 2m9.5 9.5l2 2m-2-2l2-2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <p className="font-display text-sm uppercase tracking-wider text-zinc-200">Seu inventário de armas está vazio.</p>
        <p className="mt-1 text-xs text-zinc-400">Adicione armas no inventário para ver seus atributos de combate aqui.</p>
      </div>
    );
  }

  const renderWeaponList = (lista: ArmaInventario[], titulo: string, tabVariant: 'status-tab-rough-1' | 'status-tab-rough-2') => {
    if (lista.length === 0) return null;
    return (
      <div className="flex flex-col gap-2.5">
        <div className="flex items-end mt-1 mb-1">
          <div className="relative shrink-0">
            <div
              aria-hidden="true"
              className={`${tabVariant} iris-retro-plate pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[3px]`}
            />
            <div className={`${tabVariant} relative z-10 bg-white pl-3 pr-6 pt-1 pb-[3px] select-none flex items-center`}>
              <h3 className="block translate-y-[1.5px] font-display text-[11px] font-bold text-zinc-950 uppercase tracking-[0.14em] leading-tight">
                {titulo}
              </h3>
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
          <span
            className="ml-2 mb-[2px] h-[2px] flex-1 bg-gradient-to-r from-green-500/75 via-green-800/40 to-transparent"
            aria-hidden="true"
          />
        </div>
        {lista.map((armaInv: ArmaInventario) => (
          <ArmaCombateCard 
            key={armaInv.id} 
            armaInv={armaInv} 
            estaExpandida={!!expandidos[armaInv.id]} 
            toggleExpandir={() => toggleExpandir(armaInv.id)} 
            modificacoesHook={modificacoesHook}
            maldicoesHook={maldicoesHook}
              armasHook={armasHook}
              municoesHook={municoesHook}
              itensHook={itensHook}
              onAddMunicao={() => {
                if (armaInv.arma.Nome_Item?.trim().toLowerCase() === 'a antena') {
                    setAntenaTargetArmaId(armaInv.id);
                    setModalAntenaAberto(true);
                  } else if (armaInv.arma.Nome_Item?.toLowerCase().includes('lançador de granadas') || armaInv.arma.Nome_Item?.toLowerCase().includes('lancador de granadas')) {
                  setGranadaTargetArmaId(armaInv.id);
                  setModalGranadasAberto(true);
                } else {
                  setMunicaoTargetArmaId(armaInv.id);
                  setMunicaoFiltroNome(armaInv.arma.Nome_Item);
                  setMunicaoFiltroCategoria(armaInv.arma.Categoria_Item);
                  setModalMunicoesAberto(true);
                }
              }}
            />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-2">
      {renderWeaponList(armasCorpoACorpo, 'Ataques Corpo a Corpo', 'status-tab-rough-1')}
      {renderWeaponList(armasFogo, 'Ataques à Distância', 'status-tab-rough-2')}
      {modalMunicoesAberto && (
        <ModalMunicoes
          onFechar={() => setModalMunicoesAberto(false)}
          armaFiltroNome={municaoFiltroNome}
          armaFiltroCategoria={municaoFiltroCategoria}
          onSelect={municao => {
            const idGerado = municoesHook?.adicionarMunicao(municao);
            if (idGerado && municaoTargetArmaId) {
              armasHook?.acoplarMunicao(municaoTargetArmaId, idGerado);
            }
            setModalMunicoesAberto(false);
          }}
        />
      )}
      
      {modalAntenaAberto && (
        <ModalAntena
          onFechar={() => setModalAntenaAberto(false)}
          onSelect={(nome, elemento) => {
             if (antenaTargetArmaId) {
                const armaInv = armasHook?.armasInventario.find(a => a.id === antenaTargetArmaId);
                if (armaInv?.municoesAcopladas) {
                   armaInv.municoesAcopladas.forEach(m => armasHook?.desacoplarMunicao(antenaTargetArmaId, m));
                }
                armasHook?.acoplarMunicao(antenaTargetArmaId, 'RITUAL_' + elemento + '_' + nome);
             }
             setModalAntenaAberto(false);
          }}
        />
      )}

      {modalGranadasAberto && (
        <ModalGranadas
          onFechar={() => setModalGranadasAberto(false)}
          onSelect={(granada) => {
            const newId = itensHook?.adicionarItem(granada);
            if (granadaTargetArmaId && newId) {
              armasHook?.acoplarMunicao(granadaTargetArmaId, newId);
            }
            setModalGranadasAberto(false);
          }}
        />
      )}
    </div>
  );
});
