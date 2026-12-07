import type { AtributoKey, ItemAmaldicoadoInventario, ItemGeralInventario, VariacaoArmaduraRobotica } from '../types';

export interface VestimentasBonus {
  pv: number;
  pe: number;
  defesa: number;
  deslocamento: number; // in meters
  pericias: Record<string, number>;
  resistenciasExtras: string[];
  vulnerabilidadesExtras: string[];
  atributos: Partial<Record<AtributoKey, number>>;
  temProtecaoPesada: boolean;
  temProtecaoLeve: boolean;
  bonusDtEnergia: number;
}

/**
 * Bônus de perícia dos itens gerais (Vestimenta, Amuleto Sagrado e Utensílio).
 * - Vestimenta e Amuleto Sagrado só contam se estiverem equipados.
 * - O bônus é +2 (ou +5 se a perícia estiver marcada com * pela modificação Aprimorado).
 * - As perícias vêm do nome do item, ex.: "Vestimenta (Atletismo)" ou "Utensílio (Ciências*, Tecnologia)".
 * - O Amuleto Sagrado dá +2 em Religião e Vontade por padrão.
 */
export function calcularBonusPericiasItensGerais(
  itensInventario: ItemGeralInventario[]
): Record<string, number> {
  const total: Record<string, number> = {};

  for (const inv of itensInventario || []) {
    const nome = String(inv.item.Nome_Item || '');
    const nomeLower = nome.toLowerCase();
    const isAmuleto = nomeLower.includes('amuleto sagrado');
    const isVestimenta = nomeLower.includes('vestimenta');
    const isUtensilio = nomeLower.includes('utensílio') || nomeLower.includes('utensilio');
    const isGrimorio = nomeLower.includes('grimório') || nomeLower.includes('grimorio') || Number(inv.item.Codigo_Item) === 9999;
    if (!isAmuleto && !isVestimenta && !isUtensilio && !isGrimorio) continue;
    if ((isAmuleto || isVestimenta || isUtensilio) && !inv.equipado) continue;

    const doItem: Record<string, number> = {};
    if (isAmuleto) {
      doItem['Religião'] = 2;
      doItem['Vontade'] = 2;
    }

    const match = nome.match(/\((.*?)\)/);
    if (match) {
      match[1].split(',').forEach(parte => {
        const aprimorada = parte.includes('*');
        const pericia = parte.replace('*', '').trim();
        if (!pericia) return;
        const valor = aprimorada ? 5 : 2;
        doItem[pericia] = Math.max(doItem[pericia] || 0, valor);
      });
    }

    Object.entries(doItem).forEach(([pericia, valor]) => {
      total[pericia] = (total[pericia] || 0) + valor;
    });
  }

  return total;
}

export function isArmaduraRobotica(item: {
  Codigo_Item_Ama: number;
  Nome_Ama?: string | null;
}): boolean {
  const nome = String(item.Nome_Ama || '').trim().toLowerCase();
  return (
    item.Codigo_Item_Ama === 70 ||
    nome.includes('armadura robótica inteligente') ||
    nome.includes('armadura robotica inteligente')
  );
}

export function extrairVariacaoArmadura(
  inv: ItemAmaldicoadoInventario
): VariacaoArmaduraRobotica | null {
  if (inv.variacaoArmadura) return inv.variacaoArmadura;
  const nome = String(inv.item?.Nome_Ama || '').trim().toLowerCase();
  if (nome.includes('(robusta)')) return 'Robusta';
  if (nome.includes('(esguia)')) return 'Esguia';
  if (nome.includes('(mística)') || nome.includes('(mistica)')) return 'Mística';
  return null;
}

export function filtrarDescricaoArmaduraRobotica(
  descCompleta: string,
  variacao: VariacaoArmaduraRobotica
): string {
  const linhas = String(descCompleta || '').split(/\r?\n/);
  const bulletRegex = /^\s*•\s*\*?(Robusta|Esguia|M[íi]stica)\b/i;

  const firstBulletIdx = linhas.findIndex(l => bulletRegex.test(l));
  if (firstBulletIdx === -1) return descCompleta;

  let lastBulletIdx = firstBulletIdx;
  for (let i = firstBulletIdx; i < linhas.length; i++) {
    if (bulletRegex.test(linhas[i])) lastBulletIdx = i;
  }

  const normalizar = (s: string) =>
    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const alvoNorm = normalizar(variacao);

  const introLines = linhas
    .slice(0, firstBulletIdx)
    .map(l =>
      l
        .replace(/Quando pega este item,?\s*escolha um tipo entre Robusta,\s*Esguia ou M[íi]stica:?/gi, '')
        .trim()
    )
    .filter(Boolean);

  const chosenBulletLines = linhas
    .slice(firstBulletIdx, lastBulletIdx + 1)
    .filter(l => {
      const m = l.match(bulletRegex);
      return m ? normalizar(m[1]) === alvoNorm : false;
    });

  const outroLines = linhas
    .slice(lastBulletIdx + 1)
    .map(l => l.trim())
    .filter(Boolean);

  return [...introLines, ...chosenBulletLines, ...outroLines].join('\n');
}

export function isVestimentaAmaldicoada(item: {
  Codigo_Item_Ama: number;
  Nome_Ama?: string | null;
  'Vestimenta?'?: string | null;
}): boolean {
  if (String(item['Vestimenta?'] || '').toLowerCase() === 'true') return true;
  if (isArmaduraRobotica(item)) return true;
  const nome = String(item.Nome_Ama || '').toLowerCase();
  return (
    item.Codigo_Item_Ama === 14 ||
    item.Codigo_Item_Ama === 24 ||
    nome.includes('máscara das pessoas nas sombras') ||
    nome.includes('máscara das pessoas das sombras') ||
    nome.includes('mascara das pessoas nas sombras') ||
    nome.includes('mascara das pessoas das sombras') ||
    nome.includes('jaqueta de veríssimo') ||
    nome.includes('jaqueta do veríssimo') ||
    nome.includes('jaqueta de verissimo') ||
    nome.includes('jaqueta do verissimo')
  );
}

export function calcularBonusVestimentas(
  itensAmaldicoadosInventario: ItemAmaldicoadoInventario[],
  itensGeraisInventario: ItemGeralInventario[] = []
): VestimentasBonus {
  let pv = 0;
  let pe = 0;
  let defesa = 0;
  let deslocamento = 0;
  const pericias: Record<string, number> = { ...calcularBonusPericiasItensGerais(itensGeraisInventario) };
  const resistenciasExtras: string[] = [];
  const vulnerabilidadesExtras: string[] = [];
  const atributos: Partial<Record<AtributoKey, number>> = {};
  let temProtecaoPesada = false;
  let temProtecaoLeve = false;
  let bonusDtEnergia = 0;

  const equipadas = itensAmaldicoadosInventario.filter(
    i => i.equipado && isVestimentaAmaldicoada(i.item)
  );

  for (const inv of equipadas) {
    const id = inv.item.Codigo_Item_Ama;
    const nomeAmaLower = String(inv.item.Nome_Ama || '').toLowerCase();

    // Máscara das Pessoas nas Sombras
    if (
      id === 14 ||
      nomeAmaLower.includes('máscara das pessoas nas sombras') ||
      nomeAmaLower.includes('máscara das pessoas das sombras') ||
      nomeAmaLower.includes('mascara das pessoas nas sombras') ||
      nomeAmaLower.includes('mascara das pessoas das sombras')
    ) {
      resistenciasExtras.push('Conhecimento 10');
    }
    // Jaqueta de Veríssimo / Jaqueta do Veríssimo
    if (
      id === 24 ||
      nomeAmaLower.includes('jaqueta de veríssimo') ||
      nomeAmaLower.includes('jaqueta do veríssimo') ||
      nomeAmaLower.includes('jaqueta de verissimo') ||
      nomeAmaLower.includes('jaqueta do verissimo')
    ) {
      resistenciasExtras.push('Paranormal 15');
    }
    // Casaco de Lodo
    if (id === 7) {
      resistenciasExtras.push('Corte 5', 'Impacto 5', 'Morte 5', 'Perfuração 5');
      vulnerabilidadesExtras.push('Balístico', 'Energia');
    }
    // Faixas da Vidência
    if (id === 49) {
      pericias['Intimidação'] = (pericias['Intimidação'] || 0) + 2;
    }
    // Joias da Mente
    if (id === 50) {
      pericias['Diplomacia'] = (pericias['Diplomacia'] || 0) + 2;
      resistenciasExtras.push('Mental 10');
    }
    // Elmo do Colosso
    if (id === 51) {
      resistenciasExtras.push('Dano 5');
    }
    // Tênis Lépidos
    if (id === 54) {
      pericias['Atletismo'] = (pericias['Atletismo'] || 0) + 12;
      deslocamento += 3;
    }
    // Máscara do Assassino Regicida
    if (id === 57) {
      pv += 20;
      pe += 10;
      defesa += 10;
    }
    // Proteção Torácica
    if (id === 60 || nomeAmaLower.includes('proteção torácica') || nomeAmaLower.includes('proteção toráxica')) {
      const defesaToracica = inv.defesaAtualToracica !== undefined ? inv.defesaAtualToracica : 10;
      defesa += defesaToracica;
      if (defesaToracica <= 0) {
        vulnerabilidadesExtras.push('Balístico', 'Corte', 'Impacto', 'Perfuração', 'Fogo', 'Energia');
      }
    }
    // Máscara do Assassino Sobrevivente
    if (id === 62) {
      resistenciasExtras.push('+2d20 Percepção para armadilhas');
    }
    // Kamikaze
    if (id === 72 || nomeAmaLower.includes('kamikaze')) {
      defesa += 2;
    }
    // Armadura Robótica Inteligente
    if (isArmaduraRobotica(inv.item)) {
      const variacao = extrairVariacaoArmadura(inv);
      if (variacao === 'Robusta') {
        temProtecaoPesada = true;
        defesa += 10;
        pv += 30;
        atributos.FOR = (atributos.FOR || 0) + 1;
        resistenciasExtras.push('Dano 10');
        if (inv.armaEnergeticaAtiva) {
          vulnerabilidadesExtras.push('Balístico', 'Corte', 'Impacto', 'Perfuração');
        }
      } else if (variacao === 'Esguia') {
        temProtecaoLeve = true;
        defesa += 5;
        atributos.AGI = (atributos.AGI || 0) + 1;
        pericias['Reflexos'] = (pericias['Reflexos'] || 0) + 15;
        if (inv.armaEnergeticaAtiva) {
          vulnerabilidadesExtras.push('Balístico', 'Corte', 'Impacto', 'Perfuração');
        }
      } else if (variacao === 'Mística') {
        atributos.PRE = (atributos.PRE || 0) + 1;
        atributos.INT = (atributos.INT || 0) + 1;
        if (inv.catalisadorArmadura === 'Perturbador') {
          bonusDtEnergia += 2;
        }
        if (inv.campoProtetorAtivo) {
          resistenciasExtras.push('Balístico/Corte/Impacto/Perfuração 30 (Médio+)');
          vulnerabilidadesExtras.push('Balístico/Corte/Impacto/Perfuração (Curto/Adjacente)');
        }
      }
    }
  }

  return {
    pv,
    pe,
    defesa,
    deslocamento,
    pericias,
    resistenciasExtras,
    vulnerabilidadesExtras,
    atributos,
    temProtecaoPesada,
    temProtecaoLeve,
    bonusDtEnergia
  };
}
