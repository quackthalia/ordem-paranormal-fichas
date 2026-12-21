import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRPG } from '../../context/RPGContext';
import { CustomSelect } from '../../components/CustomSelect';
import { Collapse } from '../../components/Collapse';
import { NEX_OPTIONS, capMaximoAtributo } from '../../utils/rpgRules';
import { StatusPanel } from './StatusPanel';
import { PericiasTable } from './PericiasTable';
import { AbasPanel } from './AbasPanel';
import { ModalPoderes } from '../../components/ModalPoderes';
import { obterCorBadge } from '../../utils/rpgRules';
import { CharacterHeader } from './CharacterHeader';
import { BonusCondicionaisPanel } from './BonusCondicionaisPanel';
import { MatrixBackground } from './MatrixBackground';

export const FichaScreen: React.FC = () => {
  const {
    trilhasHook, bonusTrilhasAtributos,
    rituaisHook,
    nex,
    nivel,
    regras,
    classe,
    setBonusAtributos,
    setTelaAtual,
    status,
    setSkillCombatente1,
    setSkillCombatente2,
    nexModalAberto,
    nexPoderEditando,
    afinidadeAtiva,
    afinidadeEscolhida,
    itensHook,
    poderesExtras,
    setPoderesExtras,
    temMonstruoso99,
    monstruosoElemento,
    regrasAutomaticasAtivas,
    temMonstruosoOcult65,
    isMonstruosoOcultAtivo,
    temGraduado40,
    temLamina10,
    temIlusionista10
  } = useRPG();

    const effectiveNex = regras["nex_experiencia"] ? nivel * 5 : nex;

  useEffect(() => {
    const temConduite99 = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 11 && (regras['nex_experiencia'] ? nivel >= 20 : effectiveNex >= 99));
    const jaTemCanalizarMedo = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_conduite' || r.codigo_ritual === 10);

    if (temConduite99 && !jaTemCanalizarMedo) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 10);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 10,
          nome: `${baseRitual.Nome_Ritual} (Conduíte)`,
          origem: 'trilha_conduite',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!temConduite99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_conduite')) {
      rituaisHook.esquecerRitual('trilha_conduite');
    }

    const temFlagelador99 = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 12 && (regras['nex_experiencia'] ? nivel >= 20 : effectiveNex >= 99));
    const jaTemMedoTangivel = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_flagelador' || r.codigo_ritual === 53);

    if (temFlagelador99 && !jaTemMedoTangivel) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 53);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 53,
          nome: `${baseRitual.Nome_Ritual} (Flagelador)`,
          origem: 'trilha_flagelador',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!temFlagelador99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_flagelador')) {
      rituaisHook.esquecerRitual('trilha_flagelador');
    }

    // TRILHA 13: GRADUADO
    const temGraduado99 = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 13 && (regras['nex_experiencia'] ? nivel >= 20 : effectiveNex >= 99));
    const jaTemConhecendoMedo = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_graduado' || r.codigo_ritual === 17);

    if (temGraduado99 && !jaTemConhecendoMedo) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 17);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 17,
          nome: `${baseRitual.Nome_Ritual} (Graduado)`,
          origem: 'trilha_graduado',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!temGraduado99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_graduado')) {
      rituaisHook.esquecerRitual('trilha_graduado');
    }

    // TRILHA 14: INTUITIVO
    const temIntuitivo99 = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 14 && (regras['nex_experiencia'] ? nivel >= 20 : effectiveNex >= 99));
    const jaTemPresencaMedo = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_intuitivo' || r.codigo_ritual === 64);

    if (temIntuitivo99 && !jaTemPresencaMedo) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 64);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 64,
          nome: `${baseRitual.Nome_Ritual} (Intuitivo)`,
          origem: 'trilha_intuitivo',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!temIntuitivo99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_intuitivo')) {
      rituaisHook.esquecerRitual('trilha_intuitivo');
    }

    // TRILHA 15: LÂMINA PARANORMAL
    const jaTemAmaldicoarArmaTrilha = (rituaisHook.rituaisAprendidos || []).find((r: any) => Number(r.codigo_ritual) === 3 && r.origem === 'trilha_lamina_paranormal');
    const jaTemAmaldicoarArmaNormal = (rituaisHook.rituaisAprendidos || []).find((r: any) => Number(r.codigo_ritual) === 3 && r.origem !== 'trilha_lamina_paranormal');

    if (temLamina10 && !jaTemAmaldicoarArmaTrilha && !jaTemAmaldicoarArmaNormal) {
      const baseRitual = (rituaisHook.rituais || []).find(r => Number(r.Codigo_Ritual) === 3);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 3,
          nome: `${baseRitual.Nome_Ritual} (Lâmina Paranormal)`,
          origem: 'trilha_lamina_paranormal',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual,
          elemento_escolhido: poderesExtras.lamina_elemento || 'Sangue'
        });
      }
    } else if (temLamina10 && jaTemAmaldicoarArmaNormal) {
       // Já tem o ritual por outra fonte: a cópia da trilha some e o ritual existente vira Movimento (+1 PE)
       if (jaTemAmaldicoarArmaTrilha) {
         rituaisHook.esquecerRitual('trilha_lamina_paranormal');
       }
       if (jaTemAmaldicoarArmaNormal.elemento_escolhido && poderesExtras.lamina_elemento !== jaTemAmaldicoarArmaNormal.elemento_escolhido) {
         setPoderesExtras(prev => ({ ...prev, lamina_elemento: jaTemAmaldicoarArmaNormal.elemento_escolhido }));
       }
       if (!jaTemAmaldicoarArmaNormal.customProps?.normal?.Execucao_Ritual?.includes('Movimento')) {
         const existingProps = jaTemAmaldicoarArmaNormal.customProps || {};
         rituaisHook.editarRitual(jaTemAmaldicoarArmaNormal.origem, jaTemAmaldicoarArmaNormal.customNome, jaTemAmaldicoarArmaNormal.customDesc, {
             ...existingProps,
             normal: { ...(existingProps.normal || {}), Execucao_Ritual: 'Movimento (+1 PE)' },
             discente: { ...(existingProps.discente || {}), Execucao_Ritual: 'Movimento (+1 PE)' },
             verdadeiro: { ...(existingProps.verdadeiro || {}), Execucao_Ritual: 'Movimento (+1 PE)' }
         });
       }
    } else if (!temLamina10) {
      if (jaTemAmaldicoarArmaTrilha) {
        rituaisHook.esquecerRitual('trilha_lamina_paranormal');
      }
      if (jaTemAmaldicoarArmaNormal && jaTemAmaldicoarArmaNormal.customProps?.normal?.Execucao_Ritual?.includes('Movimento')) {
        const existingProps = jaTemAmaldicoarArmaNormal.customProps || {};
        const { Execucao_Ritual: _e1, ...normalRest } = existingProps.normal || {};
        const { Execucao_Ritual: _e2, ...discenteRest } = existingProps.discente || {};
        const { Execucao_Ritual: _e3, ...verdadeiroRest } = existingProps.verdadeiro || {};
        rituaisHook.editarRitual(jaTemAmaldicoarArmaNormal.origem, jaTemAmaldicoarArmaNormal.customNome, jaTemAmaldicoarArmaNormal.customDesc, {
          ...existingProps,
          normal: normalRest,
          discente: discenteRest,
          verdadeiro: verdadeiroRest
        });
      }
    }

    const temLamina99 = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 15 && (regras['nex_experiencia'] ? nivel >= 20 : effectiveNex >= 99));
    const jaTemLaminaMedo = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_lamina_paranormal_99' || r.codigo_ritual === 49);

    if (temLamina99 && !jaTemLaminaMedo) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 49);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 49,
          nome: `${baseRitual.Nome_Ritual} (Lâmina Paranormal)`,
          origem: 'trilha_lamina_paranormal_99',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!temLamina99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_lamina_paranormal_99')) {
      rituaisHook.esquecerRitual('trilha_lamina_paranormal_99');
    }

    // MONSTRUOSO OCULTISTA: 65% MORTE (CICATRIZAÇÃO)
    const temMonstOcultMorte65 = temMonstruosoOcult65 && monstruosoElemento === 'Morte';
    const jaTemCicatrizaTrilha = (rituaisHook.rituaisAprendidos || []).find((r: any) => Number(r.codigo_ritual) === 13 && r.origem === 'trilha_monstruoso_ocult_cicatrizacao');
    const jaTemCicatrizaNormal = (rituaisHook.rituaisAprendidos || []).find((r: any) => Number(r.codigo_ritual) === 13 && r.origem !== 'trilha_monstruoso_ocult_cicatrizacao');

    if (temMonstOcultMorte65 && !jaTemCicatrizaTrilha && !jaTemCicatrizaNormal) {
      const baseRitual = (rituaisHook.rituais || []).find(r => Number(r.Codigo_Ritual) === 13);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 13,
          nome: `${baseRitual.Nome_Ritual} (Monstruoso)`,
          origem: 'trilha_monstruoso_ocult_cicatrizacao',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (temMonstOcultMorte65 && jaTemCicatrizaNormal && jaTemCicatrizaTrilha) {
      rituaisHook.esquecerRitual('trilha_monstruoso_ocult_cicatrizacao');
    } else if (!temMonstOcultMorte65 && jaTemCicatrizaTrilha) {
      rituaisHook.esquecerRitual('trilha_monstruoso_ocult_cicatrizacao');
    }

    // TRILHA 29: ILUSIONISTA
    const jaTemTecerIlusaoTrilha = (rituaisHook.rituaisAprendidos || []).find((r: any) => Number(r.codigo_ritual) === 70 && r.origem === 'trilha_ilusionista');
    const jaTemTecerIlusaoNormal = (rituaisHook.rituaisAprendidos || []).find((r: any) => Number(r.codigo_ritual) === 70 && r.origem !== 'trilha_ilusionista');

    if (temIlusionista10 && !jaTemTecerIlusaoTrilha && !jaTemTecerIlusaoNormal) {
      const baseRitual = (rituaisHook.rituais || []).find(r => Number(r.Codigo_Ritual) === 70);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 70,
          nome: `${baseRitual.Nome_Ritual} (Ilusionista)`,
          origem: 'trilha_ilusionista',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (temIlusionista10 && jaTemTecerIlusaoNormal) {
       if (jaTemTecerIlusaoTrilha) {
         rituaisHook.esquecerRitual('trilha_ilusionista');
       }
       const baseRitual = (rituaisHook.rituais || []).find(r => Number(r.Codigo_Ritual) === 70);
       const nomeBase = baseRitual ? baseRitual.Nome_Ritual : 'Tecer Ilusão';
       const nomeComIlusionista = `${nomeBase} (Ilusionista)`;
       const nomeAtual = jaTemTecerIlusaoNormal.customNome || jaTemTecerIlusaoNormal.nome || '';
       const precisaAjustarNome = !nomeAtual.includes('(Ilusionista)');
       if (!jaTemTecerIlusaoNormal.customProps?.normal?.Execucao_Ritual?.includes('Movimento') || precisaAjustarNome) {
         const existingProps = jaTemTecerIlusaoNormal.customProps || {};
         rituaisHook.editarRitual(jaTemTecerIlusaoNormal.origem, nomeComIlusionista, jaTemTecerIlusaoNormal.customDesc, {
             ...existingProps,
             normal: { ...(existingProps.normal || {}), Execucao_Ritual: 'Movimento (+1 PE)' },
             discente: { ...(existingProps.discente || {}), Execucao_Ritual: 'Movimento (+1 PE)' },
             verdadeiro: { ...(existingProps.verdadeiro || {}), Execucao_Ritual: 'Movimento (+1 PE)' }
         });
       }
    } else if (!temIlusionista10) {
      if (jaTemTecerIlusaoTrilha) {
        rituaisHook.esquecerRitual('trilha_ilusionista');
      }
      if (jaTemTecerIlusaoNormal) {
        const existingProps = jaTemTecerIlusaoNormal.customProps || {};
        const { Execucao_Ritual: _e1, ...normalRest } = existingProps.normal || {};
        const { Execucao_Ritual: _e2, ...discenteRest } = existingProps.discente || {};
        const { Execucao_Ritual: _e3, ...verdadeiroRest } = existingProps.verdadeiro || {};
        const nomeAtual = jaTemTecerIlusaoNormal.customNome || jaTemTecerIlusaoNormal.nome || '';
        const precisaRemoverIlusionista = nomeAtual.includes('(Ilusionista)');
        const nomeLimpo = precisaRemoverIlusionista ? nomeAtual.replace(/\s*\(Ilusionista\)/gi, '').trim() : jaTemTecerIlusaoNormal.customNome;
        if (existingProps.normal?.Execucao_Ritual?.includes('Movimento') || precisaRemoverIlusionista) {
          rituaisHook.editarRitual(jaTemTecerIlusaoNormal.origem, nomeLimpo, jaTemTecerIlusaoNormal.customDesc, {
            ...existingProps,
            normal: normalRest,
            discente: discenteRest,
            verdadeiro: verdadeiroRest
          });
        }
      }
    }

    // TRILHA 44: VIAJANTE DAS SOMBRAS
    const temViajanteDasSombras99 = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 44 && (regras['nex_experiencia'] ? nivel >= 20 : effectiveNex >= 99));
    const jaTemControlarSombras = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_viajante_das_sombras' || r.codigo_ritual === 116);

    if (temViajanteDasSombras99 && !jaTemControlarSombras) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 116);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 116,
          nome: `${baseRitual.Nome_Ritual} (Viajante das Sombras)`,
          origem: 'trilha_viajante_das_sombras',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!temViajanteDasSombras99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_viajante_das_sombras')) {
      rituaisHook.esquecerRitual('trilha_viajante_das_sombras');
    }

    // TRILHA 18: MONSTRUOSO (99%)
    const isSangue99 = temMonstruoso99 && monstruosoElemento === 'Sangue';
    const jaTemFormaMonstruosa = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_monstruoso_99_sangue' || r.codigo_ritual === 44);
    if (isSangue99 && !jaTemFormaMonstruosa) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 44);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 44,
          nome: `${baseRitual.Nome_Ritual} (Monstruoso)`,
          origem: 'trilha_monstruoso_99_sangue',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!isSangue99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_monstruoso_99_sangue')) {
      rituaisHook.esquecerRitual('trilha_monstruoso_99_sangue');
    }

    const isMorte99 = temMonstruoso99 && monstruosoElemento === 'Morte';
    const jaTemFimInevitavel = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_monstruoso_99_morte' || r.codigo_ritual === 42);
    if (isMorte99 && !jaTemFimInevitavel) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 42);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 42,
          nome: `${baseRitual.Nome_Ritual} (Monstruoso)`,
          origem: 'trilha_monstruoso_99_morte',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!isMorte99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_monstruoso_99_morte')) {
      rituaisHook.esquecerRitual('trilha_monstruoso_99_morte');
    }

    const isEnergia99 = temMonstruoso99 && monstruosoElemento === 'Energia';
    const jaTemDeflagracao = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_monstruoso_99_energia' || r.codigo_ritual === 27);
    if (isEnergia99 && !jaTemDeflagracao) {
      const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === 27);
      if (baseRitual) {
        rituaisHook.aprenderRitual({
          codigo_ritual: 27,
          nome: `${baseRitual.Nome_Ritual} (Monstruoso)`,
          origem: 'trilha_monstruoso_99_energia',
          circulo: baseRitual.Circulo_Ritual,
          elemento: baseRitual.Elemento_Ritual
        });
      }
    } else if (!isEnergia99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'trilha_monstruoso_99_energia')) {
      rituaisHook.esquecerRitual('trilha_monstruoso_99_energia');
    }

    const isConhecimento99 = temMonstruoso99 && monstruosoElemento === 'Conhecimento';
    if (!isConhecimento99 && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === 'monstruoso_99_conhecimento')) {
      rituaisHook.esquecerRitual('monstruoso_99_conhecimento');
    }

    // REGRAS 112, 113, 114, 115: Rituais automáticos dos poderes de 99% (Monstruoso Especialista)
    const rituaisRegras112_115 = [
      { regra: 112, codigo: 80, origem: 'regra_112_vinculo_sangue' },
      { regra: 113, codigo: 33, origem: 'regra_113_distorcao_temporal' },
      { regra: 114, codigo: 21, origem: 'regra_114_controle_mental' },
      { regra: 115, codigo: 72, origem: 'regra_115_teletransporte' },
    ];
    rituaisRegras112_115.forEach(({ regra, codigo, origem }) => {
      const temRegra = regrasAutomaticasAtivas.has(regra);
      const jaTem = (rituaisHook.rituaisAprendidos || []).some(r => r.origem === origem || r.codigo_ritual === codigo);
      if (temRegra && !jaTem) {
        const baseRitual = (rituaisHook.rituais || []).find(r => r.Codigo_Ritual === codigo);
        if (baseRitual) {
          rituaisHook.aprenderRitual({
            codigo_ritual: codigo,
            nome: `${baseRitual.Nome_Ritual} (Monstruoso)`,
            origem,
            circulo: baseRitual.Circulo_Ritual,
            elemento: baseRitual.Elemento_Ritual
          });
        }
      } else if (!temRegra && (rituaisHook.rituaisAprendidos || []).some(r => r.origem === origem)) {
        rituaisHook.esquecerRitual(origem);
      }
    });

    // MALDIÇÃO CONJURAÇÃO (Código 24 - Acessórios)
    if (rituaisHook.rituais && rituaisHook.rituais.length > 0 && itensHook.itensInventario) {
      const activeConjuracaoOrigins = new Set<string>();
      itensHook.itensInventario.forEach(i => {
        const nomeItem = (i.item.Nome_Item || '').toLowerCase();
        const grupoItem = (i.item.Grupo_Item || '').toLowerCase();
        const requerEquipar = nomeItem.includes('vestimenta') || nomeItem.includes('amuleto sagrado') || grupoItem === 'proteções' || grupoItem === 'protecoes';
        const estaAtivo = requerEquipar ? Boolean(i.equipado) : true;
        const ritualNomeMald = i.maldicoes_elementos?.[24];
        if (estaAtivo && Array.isArray(i.maldicoes) && i.maldicoes.includes(24) && ritualNomeMald) {
          const baseRitual = rituaisHook.rituais.find(r => r.Nome_Ritual.trim().toLowerCase() === ritualNomeMald.trim().toLowerCase());
          if (baseRitual) {
            const originKey = `maldicao_conjuracao_${i.id}`;
            const jaConhecePorOutraOrigem = (rituaisHook.rituaisAprendidos || []).some(
              r => r.codigo_ritual === baseRitual.Codigo_Ritual && !r.origem?.startsWith('maldicao_conjuracao_')
            );
            if (!jaConhecePorOutraOrigem) {
              activeConjuracaoOrigins.add(originKey);
              const jaInjetado = (rituaisHook.rituaisAprendidos || []).find(r => r.origem === originKey);
              if (!jaInjetado) {
                rituaisHook.aprenderRitual({
                  codigo_ritual: baseRitual.Codigo_Ritual,
                  nome: baseRitual.Nome_Ritual,
                  origem: originKey,
                  circulo: baseRitual.Circulo_Ritual,
                  elemento: baseRitual.Elemento_Ritual
                });
              } else if (jaInjetado.codigo_ritual !== baseRitual.Codigo_Ritual) {
                rituaisHook.esquecerRitual(originKey);
              }
            }
          }
        }
      });

      (rituaisHook.rituaisAprendidos || []).forEach(r => {
        if (r.origem?.startsWith('maldicao_conjuracao_') && !activeConjuracaoOrigins.has(r.origem)) {
          rituaisHook.esquecerRitual(r.origem);
        }
      });
    }

    const isInventarioLoaded = itensHook.itensInventario !== undefined && itensHook.itensInventario !== null;
    const temAgenteSecreto10 = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 16 && (regras['nex_experiencia'] ? nivel >= 2 : effectiveNex >= 10));
    if (temAgenteSecreto10 && isInventarioLoaded) {
      const temDocumentos = itensHook.itensInventario.some((i) => i.item.Nome_Item === 'Documentos (Agente Secreto)');
      if (!temDocumentos) {
         itensHook.adicionarItem({
           Codigo_Item: 9998,
           Nome_Item: 'Documentos (Agente Secreto)',
           Categoria_Item: '0',
           Espacos_Itens: '0',
           Desc_Item: 'Fornecem privilégios jurídicos especiais, como acesso a locais restritos, permissão para portar armas de fogo e autoridade investigativa. Pessoas comuns não percebem que são falsos (se aplicável).',
           Grupo_Item: 'Itens Operacionais'
         });
      }
    }

    if (temGraduado40 && isInventarioLoaded) {
      const grimorioItem = itensHook.itensInventario.find((i) => Number(i.item.Codigo_Item) === 9999 || (i.item.Nome_Item || '').toLowerCase().includes('grimório') || (i.item.Nome_Item || '').toLowerCase().includes('grimorio'));
      if (!grimorioItem) {
         itensHook.adicionarItem({
           Codigo_Item: 9999,
           Nome_Item: 'Grimório Ritualístico',
           Categoria_Item: '0',
           Espacos_Itens: '1',
           Desc_Item: 'Seu Grimório. Quando o segura, você pode conjurar rituais sem precisar de gestos ou componentes materiais.',
           Grupo_Item: 'Itens Operacionais'
         });
      } else if (grimorioItem.item.Categoria_Item !== '0') {
         itensHook.editarItem(grimorioItem.id, { Categoria_Item: '0' });
      }
    } else if (!temGraduado40 && isInventarioLoaded) {
      const grimorioItem = itensHook.itensInventario.find((i) => Number(i.item.Codigo_Item) === 9999 || i.item.Nome_Item === 'Grimório Ritualístico');
      if (grimorioItem) {
        itensHook.removerItem(grimorioItem.id);
      }
    }
  }, [trilhasHook.trilhaSelecionada, trilhasHook.versatilidadeSelecionada, effectiveNex, nivel, regras, rituaisHook.rituais, rituaisHook.rituaisAprendidos, itensHook.itensInventario, poderesExtras, regrasAutomaticasAtivas, temGraduado40, temLamina10, temIlusionista10]);

  const afinidade = afinidadeAtiva ? afinidadeEscolhida : null;

  return (
    <div className="relative w-full min-h-screen flex flex-col overflow-x-clip">
      {/* Animação de fundo mantida no código, porém desativada */}
      {/* <MatrixBackground afinidade={afinidade} active={false} /> */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col p-4 md:p-6">
        <div className="flex flex-col xl:flex-row w-full justify-between gap-4 xl:gap-6 2xl:gap-10">
        
        {/* BLOCO ESQUERDO: Header + (Atributos e Perícias) */}
        <div className="flex xl:flex-[1.7_1.7_63%] 2xl:flex-[1.78_1.78_64%] flex-col gap-6 min-w-0">
          <CharacterHeader />
          
          <div className="flex flex-col md:flex-row w-full justify-between gap-4 xl:gap-5 2xl:gap-7 min-w-0">
            {/* COLUNA ESQUERDA: Atributos + Status + Defesa + Proteções (aberta e solta no canvas) */}
            <div className="flex flex-1 md:flex-[0.92] xl:flex-[0.92] flex-col gap-3 pb-10 min-w-0">
              <AtributosFicha />
              <div className="mt-2">
                <StatusPanel />
              </div>
              <DefesaPanel />
              <ProtecoesPanel />
            </div>

            {/* COLUNA MEIO: Perícias */}
            <div className="flex flex-1 md:flex-[1.08] xl:flex-[1.08] md:min-w-[390px] 2xl:min-w-[445px] flex-col pb-10">
              <PericiasTable />
            </div>
          </div>
        </div>

        {/* COLUNA DIREITA: Abas (Combate, Habilidades, Rituais...) */}
        <div className="relative w-full xl:w-auto xl:min-w-[300px] xl:flex-[1_1_37%] 2xl:flex-[1_1_36%] xl:self-stretch">
          <div className="h-[72vh] min-h-[520px] xl:h-auto xl:min-h-0 xl:absolute xl:inset-0 pb-10">
            <AbasPanel />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {(nexModalAberto !== null || nexPoderEditando !== null) && (
          <ModalPoderes key={nexPoderEditando !== null ? 'edit-poder' : 'escolher-poder'} />
        )}
      </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================
// COMPONENTE INTERNO: ATRIBUTOS NA FICHA
// ============================================================
const NIVEL_OPTIONS = Array.from({ length: 20 }, (_, i) => i + 1);

const AtributosFicha = React.memo(function AtributosFicha() {
  const [opcoesAbertas, setOpcoesAbertas] = React.useState(false);
  const [nexDraft, setNexDraft] = React.useState<string | null>(null);
  const { 
    atributos, setAtributos, bonusAtributos, setBonusAtributos, bloquearLetras, atributosFinais, 
    nex, setNex, regras, regrasAtivasAtributos, setRegrasAtivasAtributos, pontosRestantes, alterarAtributo, nivel, setNivel,
    trilhasHook, bonusTrilhasAtributos, bonusMaldicoes,
    regrasAutomaticasAtivas, poderesExtras, setPoderesExtras,
    devorarIntCount, necrosarForCount, inexistirAgiCount, queimarVigCount,
    maxDevorarInt, maxNecrosarFor, maxInexistirAgi, maxQueimarVig
  } = useRPG();
  
  const capMaximo = capMaximoAtributo(nivel);

  const handleMudarAtributo = (nome: AtributoKey, rawVal: string) => {
    const diferenca = atributosFinais[nome] - atributos[nome];
    const limpo = rawVal.trim();
    if (limpo === '') {
      const baseDesejada = 0;
      setAtributos({ ...atributos, [nome]: baseDesejada });
      if (bonusAtributos[nome] !== 0) {
        setBonusAtributos({ ...bonusAtributos, [nome]: 0 });
      }
      return;
    }
    const numValue = Number(limpo);
    if (isNaN(numValue)) return;

    if (regrasAtivasAtributos) {
      let baseDesejada = numValue - diferenca;
      const valorAntigo = atributos[nome];
      if (baseDesejada > valorAntigo) {
        let cost = 0;
        let current = valorAntigo;
        while (current < baseDesejada && current < capMaximo) {
          current++;
          cost++;
          if (cost > pontosRestantes) {
            current--;
            break;
          }
        }
        baseDesejada = current;
      } else {
        if (baseDesejada < 0) baseDesejada = 0;
      }
      setAtributos({ ...atributos, [nome]: baseDesejada });
    } else {
      // Modo Livre: permite alterar diretamente o valor base do atributo livremente (sem limite de cap ou pontos)
      const baseDesejada = Math.max(0, numValue - diferenca);
      setAtributos({ ...atributos, [nome]: baseDesejada });
      if (bonusAtributos[nome] !== 0) {
        setBonusAtributos({ ...bonusAtributos, [nome]: 0 });
      }
    }
  };

  const renderAtributo = (nome: AtributoKey, posClasses: string) => {
    return (
      <div key={nome} className={`absolute flex flex-col items-center justify-center ${posClasses}`}>
          <input
            type="number"
            onKeyDown={bloquearLetras}
            onFocus={(e) => e.target.select()}
            value={atributosFinais[nome] === 0 ? '' : atributosFinais[nome]}
            placeholder="0"
            onChange={(e) => handleMudarAtributo(nome, e.target.value)}
            className="phosphor-focus relative z-0 w-16 bg-transparent text-center text-[2rem] font-black text-white outline-none placeholder:text-zinc-600"
          />
      </div>
    );
  };

  const nexPct = Math.max(0, Math.min(100, nex));
  const nivelPct = Math.max(0, Math.min(100, (nivel / 20) * 100));
  const hexPerimeter = 160;

  return (
    <div className="mb-0 mt-1 flex flex-col items-center w-full relative iris-corners px-3 pt-2 pb-3">
      <div className="w-full h-6 mb-2.5 flex items-center justify-between gap-2 z-50 px-0.5 min-w-0">
        <div className="flex items-center gap-1.5 2xl:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setOpcoesAbertas(!opcoesAbertas)}
            className={`relative p-1 bg-transparent border-none transition-colors cursor-pointer shrink-0 ${
              opcoesAbertas ? 'text-green-400' : 'text-zinc-500 hover:text-green-400'
            }`}
            title="Regras de Atributos"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform duration-300 ${opcoesAbertas ? 'rotate-90' : ''}`}
            >
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {regrasAtivasAtributos && pontosRestantes > 0 && !opcoesAbertas && (
              <span
                className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.95)]"
                title={`${pontosRestantes} ponto(s) disponível(is)`}
              />
            )}
          </button>

          <AnimatePresence>
            {opcoesAbertas && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex items-center gap-2 whitespace-nowrap font-mono"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={regrasAtivasAtributos}
                  onClick={() => setRegrasAtivasAtributos(!regrasAtivasAtributos)}
                  className="group inline-flex cursor-pointer items-center gap-1.5 bg-transparent border-none p-0 text-[11px] 2xl:text-xs uppercase tracking-wide text-zinc-200 font-bold hover:text-green-300 transition-colors select-none"
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-3 w-3 items-center justify-center border transition-colors ${
                      regrasAtivasAtributos
                        ? 'border-green-400 bg-[#050b06] shadow-[0_0_6px_rgba(74,222,128,0.4)]'
                        : 'border-green-800/80 bg-[#050b06] group-hover:border-green-500/80'
                    }`}
                  >
                    {regrasAtivasAtributos && <span className="h-1.5 w-1.5 bg-green-400" />}
                  </span>
                  <span>{regrasAtivasAtributos ? 'Regras' : 'Livre'}</span>
                </button>
                {regrasAtivasAtributos && (
                  <>
                    <span className="text-[11px] text-green-500/45 select-none" aria-hidden="true">//</span>
                    <span className={`text-[11px] 2xl:text-xs uppercase tracking-wide font-bold select-none tabular-nums ${pontosRestantes > 0 ? 'text-green-400' : 'text-zinc-500'}`}>
                      Pontos: {pontosRestantes}
                    </span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="relative w-full max-w-[336px] pt-7">
        {/* HEXÁGONO ESCULTURAL DE NEX (VIBE PERSONA + ANEL DE PROGRESSO VERDE) */}
        <div className="absolute -top-1 -left-[2%] z-40 flex flex-col items-center group">
          <div className="relative w-[60px] h-[64px] flex items-center justify-center transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]">
            <svg
              viewBox="0 0 60 66"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              fill="none"
            >
              <defs>
                <pattern id="iris-scan-nex" width="4" height="3" patternUnits="userSpaceOnUse">
                  <rect width="4" height="2" fill="#0ec452" />
                  <rect y="2" width="4" height="1" fill="#065a24" />
                </pattern>
              </defs>
              {/* Placa de sombra sólida verde com scanlines CRT */}
              <polygon
                points="32,7 56,21 56,49 32,63 8,49 8,21"
                fill="url(#iris-scan-nex)"
              />
              {/* Corpo do hexágono */}
              <polygon
                points="28,3 52,17 52,45 28,59 4,45 4,17"
                fill="#060b07"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinejoin="miter"
              />
              {/* Anel de progresso dinâmico do NEX */}
              <polygon
                points="28,3 52,17 52,45 28,59 4,45 4,17"
                fill="none"
                stroke="#11d458"
                strokeWidth="2.6"
                strokeLinejoin="miter"
                strokeDasharray={hexPerimeter}
                strokeDashoffset={hexPerimeter - (hexPerimeter * nexPct) / 100}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="relative z-10 -translate-x-[2px] -translate-y-[2px] flex items-center justify-center w-full h-full">
              {regras['nex_experiencia'] ? (() => {
                const nexExibido = nexDraft !== null ? nexDraft : String(nex);
                return (
                  <label className="flex items-center justify-center w-full h-full cursor-text font-mono">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={nexExibido}
                      onFocus={(e) => {
                        setNexDraft(String(nex));
                        requestAnimationFrame(() => e.target.select());
                      }}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
                        setNexDraft(digits);
                        if (digits !== '') {
                          const val = Math.max(0, Math.min(99, Number(digits)));
                          setNex(Math.max(0, val - (regrasAutomaticasAtivas.has(83) ? 5 : 0)));
                        }
                      }}
                      onBlur={() => {
                        if (nexDraft === '') {
                          setNex(0);
                        }
                        setNexDraft(null);
                      }}
                      style={{ width: `${Math.max(1, nexExibido.length)}ch` }}
                      className="bg-transparent p-0 text-center font-mono text-sm font-black leading-none text-white outline-none"
                    />
                    <span className="font-mono text-[10px] font-bold leading-none text-green-400 select-none">%</span>
                  </label>
                );
              })() : (
                <CustomSelect
                  value={(NEX_OPTIONS.includes(nex) ? nex : Math.max(5, Math.ceil(nex / 5) * 5)).toString()}
                  onChange={(val) => {
                    const numVal = Number(val);
                    setNex(Math.max(0, numVal - (regrasAutomaticasAtivas.has(83) ? 5 : 0)));
                  }}
                  options={NEX_OPTIONS.map(n => ({ value: n.toString(), label: n + '%' }))}
                  minDropdownWidth={76}
                  hideIcon={true}
                  unstyled={true}
                  wrapperClassName="w-full h-full flex items-center justify-center"
                  className="w-full h-full text-center font-mono text-[13px] font-black !text-white hover:!text-green-300 cursor-pointer"
                />
              )}
            </div>
          </div>
          <div className="status-tag-attr -mt-4 -translate-x-[1px] relative z-20 bg-white px-3.5 py-[2px] select-none flex items-center justify-center">
            <span className="block translate-y-[2px] font-display text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-950 leading-tight">
              NEX
            </span>
          </div>
        </div>

        {/* HEXÁGONO ESCULTURAL DE NÍVEL (VIBE PERSONA + ANEL DE PROGRESSO VERDE) */}
        {regras['nex_experiencia'] && (
          <div className="absolute -top-1 -right-[2%] z-40 flex flex-col items-center group">
            <div className="relative w-[60px] h-[64px] flex items-center justify-center transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]">
              <svg
                viewBox="0 0 60 66"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                fill="none"
              >
                <defs>
                  <pattern id="iris-scan-nvl" width="4" height="3" patternUnits="userSpaceOnUse">
                    <rect width="4" height="2" fill="#0ec452" />
                    <rect y="2" width="4" height="1" fill="#065a24" />
                  </pattern>
                </defs>
                {/* Placa de sombra sólida verde com scanlines CRT */}
                <polygon
                  points="32,7 56,21 56,49 32,63 8,49 8,21"
                  fill="url(#iris-scan-nvl)"
                />
                {/* Corpo do hexágono */}
                <polygon
                  points="28,3 52,17 52,45 28,59 4,45 4,17"
                  fill="#060b07"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinejoin="miter"
                />
                {/* Anel de progresso dinâmico do Nível */}
                <polygon
                  points="28,3 52,17 52,45 28,59 4,45 4,17"
                  fill="none"
                  stroke="#11d458"
                  strokeWidth="2.6"
                  strokeLinejoin="miter"
                  strokeDasharray={hexPerimeter}
                  strokeDashoffset={hexPerimeter - (hexPerimeter * nivelPct) / 100}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="relative z-10 -translate-x-[2px] -translate-y-[2px] flex items-center justify-center w-full h-full">
                <CustomSelect
                  value={(NIVEL_OPTIONS.includes(nivel) ? nivel : Math.max(1, nivel)).toString()}
                  onChange={(val) => {
                    const rawNivel = Math.max(1, Number(val) - (regrasAutomaticasAtivas.has(83) ? 1 : 0));
                    setNivel(rawNivel);
                  }}
                  options={NIVEL_OPTIONS.map(n => ({ value: n.toString(), label: n.toString() }))}
                  minDropdownWidth={68}
                  hideIcon={true}
                  unstyled={true}
                  wrapperClassName="w-full h-full flex items-center justify-center"
                  className="w-full h-full text-center font-mono text-sm font-black !text-white hover:!text-green-300 cursor-pointer"
                />
              </div>
            </div>
            <div className="status-tag-attr-2 -mt-4 -translate-x-[1px] relative z-20 bg-white px-3.5 py-[2px] select-none flex items-center justify-center">
              <span className="block translate-y-[2px] font-display text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-950 leading-tight">
                NVL
              </span>
            </div>
          </div>
        )}

        <div className="relative w-full aspect-square">
          <img src="/images/atributos-bg.png" alt="Atributos" className="w-full h-full object-contain pointer-events-none drop-shadow-[0_0_20px_rgba(17,212,88,0.08)]" />
          
          {renderAtributo('AGI', 'top-[16%] left-[50%] -translate-x-1/2 -translate-y-1/2')}
          {renderAtributo('INT', 'top-[36%] right-[19%] translate-x-1/2 -translate-y-1/2')}
          {renderAtributo('VIG', 'top-[74%] right-[28%] translate-x-1/2 -translate-y-1/2')}
          {renderAtributo('PRE', 'top-[74%] left-[27%] -translate-x-1/2 -translate-y-1/2')}
          {renderAtributo('FOR', 'top-[36%] left-[19%] -translate-x-1/2 -translate-y-1/2')}
        </div>
      </div>

      <div className="w-full px-2">
        <Collapse isOpen={Boolean(regrasAutomaticasAtivas.has(104))}>
          <div className="pt-2.5">
            <div className="iris-hud-card flex flex-col gap-1.5 border border-green-950/70 bg-[#060b07] p-2.5 transition">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-100 truncate">Devorar Intelecto</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={devorarIntCount <= 0}
                    onClick={() => setPoderesExtras(prev => ({ ...prev, devorar_int: String(Math.max(0, devorarIntCount - 1)) }))}
                    className="h-7 w-7 border border-green-900/70 bg-[#080f0a] font-mono text-xs font-bold text-zinc-300 transition hover:border-green-500/70 hover:text-green-300 disabled:opacity-25 disabled:border-zinc-800 disabled:bg-zinc-950 disabled:text-zinc-600 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
                    title="Restaurar 1 ponto de Intelecto"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    disabled={devorarIntCount >= maxDevorarInt}
                    onClick={() => setPoderesExtras(prev => ({ ...prev, devorar_int: String(Math.min(maxDevorarInt, devorarIntCount + 1)) }))}
                    className={`h-7 border px-3 font-mono text-xs font-bold uppercase tracking-wider transition flex items-center justify-center ${
                      devorarIntCount >= maxDevorarInt
                        ? 'border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed'
                        : 'border-red-800/70 bg-red-950/35 text-red-400 hover:bg-red-950/65 hover:border-red-600 hover:text-red-300 cursor-pointer'
                    }`}
                    title="Devorar 1 ponto de Intelecto"
                  >
                    Devorar ({devorarIntCount}/{maxDevorarInt})
                  </button>
                </div>
              </div>
              <div className="font-mono text-[10.5px] text-zinc-400 leading-snug">
                +{1 + devorarIntCount}d{regrasAutomaticasAtivas.has(108) ? 8 : 6} Sangue • RD Dano {2 + devorarIntCount * 2} {devorarIntCount > 0 && <span className="text-red-400 font-semibold">(–{devorarIntCount} INT)</span>}
              </div>
            </div>
          </div>
        </Collapse>

        <Collapse isOpen={Boolean(regrasAutomaticasAtivas.has(105))}>
          <div className="pt-2.5">
            <div className="iris-hud-card flex flex-col gap-1.5 border border-green-950/70 bg-[#060b07] p-2.5 transition">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-100 truncate">Necrosar Força</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={necrosarForCount <= 0}
                    onClick={() => setPoderesExtras(prev => ({ ...prev, necrosar_for: String(Math.max(0, necrosarForCount - 1)) }))}
                    className="h-7 w-7 border border-green-900/70 bg-[#080f0a] font-mono text-xs font-bold text-zinc-300 transition hover:border-green-500/70 hover:text-green-300 disabled:opacity-25 disabled:border-zinc-800 disabled:bg-zinc-950 disabled:text-zinc-600 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
                    title="Restaurar 1 ponto de Força"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    disabled={necrosarForCount >= maxNecrosarFor}
                    onClick={() => setPoderesExtras(prev => ({ ...prev, necrosar_for: String(Math.min(maxNecrosarFor, necrosarForCount + 1)) }))}
                    className={`h-7 border px-3 font-mono text-xs font-bold uppercase tracking-wider transition flex items-center justify-center ${
                      necrosarForCount >= maxNecrosarFor
                        ? 'border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed'
                        : 'border-zinc-700/80 bg-black/60 text-zinc-200 hover:bg-zinc-900 hover:border-zinc-500 hover:text-white cursor-pointer'
                    }`}
                    title="Necrosar 1 ponto de Força"
                  >
                    Necrosar ({necrosarForCount}/{maxNecrosarFor})
                  </button>
                </div>
              </div>
              <div className="font-mono text-[10.5px] text-zinc-400 leading-snug">
                +{1 + necrosarForCount} turno(s) morrendo {necrosarForCount > 0 && <span className="text-zinc-300 font-semibold">(–{necrosarForCount} FOR)</span>}
              </div>
            </div>
          </div>
        </Collapse>

        <Collapse isOpen={Boolean(regrasAutomaticasAtivas.has(106))}>
          <div className="pt-2.5">
            <div className="iris-hud-card flex flex-col gap-1.5 border border-green-950/70 bg-[#060b07] p-2.5 transition">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-100 truncate">Inexistir Agilidade</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={inexistirAgiCount <= 0}
                    onClick={() => setPoderesExtras(prev => ({ ...prev, inexistir_agi: String(Math.max(0, inexistirAgiCount - 1)) }))}
                    className="h-7 w-7 border border-green-900/70 bg-[#080f0a] font-mono text-xs font-bold text-zinc-300 transition hover:border-green-500/70 hover:text-green-300 disabled:opacity-25 disabled:border-zinc-800 disabled:bg-zinc-950 disabled:text-zinc-600 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
                    title="Restaurar 1 ponto de Agilidade"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    disabled={inexistirAgiCount >= maxInexistirAgi}
                    onClick={() => setPoderesExtras(prev => ({ ...prev, inexistir_agi: String(Math.min(maxInexistirAgi, inexistirAgiCount + 1)) }))}
                    className={`h-7 border px-3 font-mono text-xs font-bold uppercase tracking-wider transition flex items-center justify-center ${
                      inexistirAgiCount >= maxInexistirAgi
                        ? 'border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed'
                        : 'border-amber-800/70 bg-amber-950/35 text-amber-300 hover:bg-amber-950/65 hover:border-amber-600 hover:text-amber-200 cursor-pointer'
                    }`}
                    title="Inexistir 1 ponto de Agilidade"
                  >
                    Inexistir ({inexistirAgiCount}/{maxInexistirAgi})
                  </button>
                </div>
              </div>
              <div className="font-mono text-[10.5px] text-zinc-400 leading-snug">
                +{inexistirAgiCount * 2} em testes de INT {inexistirAgiCount > 0 && <span className="text-amber-400 font-semibold">(–{inexistirAgiCount} AGI)</span>}
              </div>
            </div>
          </div>
        </Collapse>

        <Collapse isOpen={Boolean(regrasAutomaticasAtivas.has(107))}>
          <div className="pt-2.5">
            <div className="iris-hud-card flex flex-col gap-1.5 border border-green-950/70 bg-[#060b07] p-2.5 transition">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-100 truncate">Queimar Vigor</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={queimarVigCount <= 0}
                    onClick={() => setPoderesExtras(prev => ({ ...prev, queimar_vig: String(Math.max(0, queimarVigCount - 1)) }))}
                    className="h-7 w-7 border border-green-900/70 bg-[#080f0a] font-mono text-xs font-bold text-zinc-300 transition hover:border-green-500/70 hover:text-green-300 disabled:opacity-25 disabled:border-zinc-800 disabled:bg-zinc-950 disabled:text-zinc-600 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
                    title="Restaurar 1 ponto de Vigor"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    disabled={queimarVigCount >= maxQueimarVig}
                    onClick={() => setPoderesExtras(prev => ({ ...prev, queimar_vig: String(Math.min(maxQueimarVig, queimarVigCount + 1)) }))}
                    className={`h-7 border px-3 font-mono text-xs font-bold uppercase tracking-wider transition flex items-center justify-center ${
                      queimarVigCount >= maxQueimarVig
                        ? 'border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed'
                        : 'border-purple-800/70 bg-purple-950/35 text-purple-300 hover:bg-purple-950/65 hover:border-purple-600 hover:text-purple-200 cursor-pointer'
                    }`}
                    title="Queimar 1 ponto de Vigor"
                  >
                    Queimar ({queimarVigCount}/{maxQueimarVig})
                  </button>
                </div>
              </div>
              <div className="font-mono text-[10.5px] text-zinc-400 leading-snug">
                +{2 + queimarVigCount * 2} Defesa{queimarVigCount > 0 ? ` • +${queimarVigCount}d4 Ataque` : ''} {queimarVigCount > 0 && <span className="text-purple-400 font-semibold">(–{queimarVigCount} VIG)</span>}
              </div>
            </div>
          </div>
        </Collapse>
      </div>
    </div>
  );
});

// ============================================================
// COMPONENTE INTERNO: DEFESA
// ============================================================
const DefesaPanel = React.memo(function DefesaPanel() {
  const { defesaTotal, defEquip, setDefEquip, defOutros, setDefOutros, defOutrosBonusVampiro, bloquearLetras, periciasHook, origensHook, poderesHook, atributosFinais, regrasAutomaticasAtivas, protecoesHook, totalDefesaProtecoes, bonusVestimentas, bonusMaldicoes, trilhasHook, status, regras, nivel, nex, bonusDefesaTrilha34, defOutrosBonusRegra72, defOutrosBonusRegra107, deslocQ, setDeslocQ, setDeslocM, bonusDeslocTotal, deslocamentoTotalM, sobrecarregado } = useRPG();

  const [bloqueio, setBloqueio] = React.useState(0);
  const [esquiva, setEsquiva] = React.useState(0);
  const bloqueioOverride = useRef(false);
  const esquivaOverride = useRef(false);

  // Auto calcula bloqueio a partir de Fortitude (código 10) e esquiva a partir de Reflexos (código 23) ou Acrobacia (Regra 2602 - Ossos de Borracha Afinidade)
  useEffect(() => {
    const { pericias, nomesPericias } = periciasHook;

    // Fortitude
    const nomeFortitude = nomesPericias[10];
    if (nomeFortitude && pericias[nomeFortitude] && !bloqueioOverride.current) {
      const bonusBloqueioRegra73 = regrasAutomaticasAtivas.has(73) ? atributosFinais.AGI : 0;
      const total = pericias[nomeFortitude].treino + pericias[nomeFortitude].outros + bonusBloqueioRegra73;
      setBloqueio(total);
    }

    // Reflexos (ou Acrobacia se tiver Ossos de Borracha com Afinidade - Regra 2602)
    const usaAcrobacia = regrasAutomaticasAtivas.has(2602);
    const nomePericiaEsquiva = usaAcrobacia ? (nomesPericias[1] || 'Acrobacia') : nomesPericias[23];
    if (nomePericiaEsquiva && pericias[nomePericiaEsquiva] && !esquivaOverride.current) {
      const total = defesaTotal + pericias[nomePericiaEsquiva].treino + pericias[nomePericiaEsquiva].outros;
      setEsquiva(total);
    }
  }, [periciasHook.pericias, periciasHook.nomesPericias, atributosFinais, defesaTotal, regrasAutomaticasAtivas]);

  const qtdRegra4 = (origensHook.origemSelecionada?.Codigo_Regra === 4 ? 1 : 0) +
    Object.values(poderesHook.poderesEscolhidos).filter(p => p.codigoRegra === 4 || p.nome?.trim().toLowerCase() === 'patrulha').length;
  const bonusDefesaRegra4 = qtdRegra4 > 0 ? qtdRegra4 * 2 : (regrasAutomaticasAtivas.has(4) ? 2 : 0);

  return (
    <div className="mt-2 pt-6 relative">
      {/* Linha separatória com brilho verde IRIS */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-green-500/75 via-green-800/40 to-transparent" />

      <div className="flex items-end justify-between gap-3.5">
      {/* DEFESA — ESCUDO + BLOCO CHANFRADO DA FÓRMULA + FAIXA BRANCA */}
      <div className="relative flex flex-1 min-w-0 items-end group">
        {/* Escudo sobreposto à esquerda com placa de sombra sólida verde (vibe Persona) */}
        <div className="relative z-20 -mb-2 flex h-[82px] w-[72px] shrink-0 items-center justify-center transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]">
          <svg
            viewBox="0 0 64 72"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            fill="none"
          >
            <defs>
              <pattern id="iris-scan-defesa" width="4" height="3" patternUnits="userSpaceOnUse">
                <rect width="4" height="2" fill="#0ec452" />
                <rect y="2" width="4" height="1" fill="#065a24" />
              </pattern>
            </defs>
            {/* Placa de sombra sólida verde com scanlines CRT */}
            <path
              d="M34 6 L60 14 L57.5 42 C55.5 55.5 45 64.5 34 69.5 C23 64.5 12.5 55.5 10.5 42 L8 14 Z"
              fill="url(#iris-scan-defesa)"
            />
            {/* Corpo principal preto com contorno branco forte */}
            <path
              d="M30 2 L56 10 L53.5 38 C51.5 51.5 41 60.5 30 65.5 C19 60.5 8.5 51.5 6.5 38 L4 10 Z"
              fill="#060b07"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinejoin="miter"
            />
          </svg>
          <span className="relative z-10 -mt-2 -ml-1 font-mono text-2xl font-black text-white select-none transition-colors group-hover:text-green-300">
            {defesaTotal}
          </span>
        </div>

        {/* Bloco chanfrado + aba branca DEFESA saindo atrás do escudo */}
        <div className="relative -ml-9 flex flex-1 min-w-0 flex-col">
          <div className="relative z-0 flex items-end">
            <div className="status-tab-rough-1 -mb-[6px] bg-white pl-12 pr-8 pt-1 pb-[6px] select-none flex items-center">
              <span className="block translate-y-[2px] font-display text-[13px] font-bold uppercase tracking-[0.15em] text-zinc-950 leading-tight">
                Defesa
              </span>
            </div>
            <div className="-ml-4 -mb-[6px] flex items-end gap-1 pb-[3px] select-none pointer-events-none" aria-hidden="true">
              <span
                className="block h-[19px] w-[14px] iris-retro-plate"
                style={{ clipPath: 'polygon(0 0, 58% 0, 100% 100%, 42% 100%)' }}
              />
              <span
                className="block h-[14px] w-[9px] iris-retro-plate-soft"
                style={{ clipPath: 'polygon(0 0, 58% 0, 100% 100%, 42% 100%)' }}
              />
            </div>
          </div>
          <div className="relative z-10">
            <div
              aria-hidden="true"
              className="chamfer-bar-outer pointer-events-none absolute inset-0 translate-x-[4px] translate-y-[4px] iris-retro-plate"
            />
            <div className="chamfer-bar-outer relative z-10 p-[2px] bg-white flex">
              <div className="chamfer-bar-inner flex flex-1 items-center gap-1 whitespace-nowrap bg-[#060a07] pl-9 pr-2 pt-3 pb-5 font-mono text-[11px] 2xl:text-xs text-white">
                <span className="font-bold text-white">= 10 + AGI +</span>
                <div className="relative flex flex-col items-center">
                  <input
                    type="number"
                    onKeyDown={bloquearLetras}
                    value={defEquip || ''}
                    placeholder="0"
                    title="Defesa de equipamento"
                    onChange={e => setDefEquip(Math.max(0, Number(e.target.value)))}
                    className="phosphor-focus w-6 2xl:w-7 border-b border-green-400/80 bg-transparent text-center font-mono font-bold text-white placeholder:text-zinc-200 outline-none transition focus:border-green-300"
                  />
                  <span className="absolute top-full font-mono text-[9px] font-bold uppercase tracking-wider text-green-300 mt-0.5">Equip.</span>
                </div>
                <span className="font-bold text-white">+</span>
                <div className="relative flex flex-col items-center">
                  <input
                    type="number"
                    onKeyDown={bloquearLetras}
                    value={(() => {
                      const defOutrosBonusRegra = bonusDefesaRegra4 + (regrasAutomaticasAtivas.has(12) ? 2 : 0) + (regrasAutomaticasAtivas.has(136) ? 3 : 0) + (defOutrosBonusRegra72 || 0) + (defOutrosBonusRegra107 || 0);
                      const temProtecaoPesada = protecoesHook?.protecoesInventario.some(p => p.equipado && p.protecao.Proficiencia?.toLowerCase().includes('pesada')) || bonusVestimentas?.temProtecaoPesada || false;
                      const bonusRegra21 = (regrasAutomaticasAtivas.has(21) && temProtecaoPesada) ? 2 : 0;
                      const temProtecaoLeve = protecoesHook?.protecoesInventario.some(p => p.equipado && p.protecao.Proficiencia?.toLowerCase().includes('leve')) || bonusVestimentas?.temProtecaoLeve || false;
                      const bonusRegra25 = (regrasAutomaticasAtivas.has(25) && temProtecaoLeve) ? 2 : 0;
                      const isMachucado = status.pvAtual !== null && status.pvMax > 0 && status.pvAtual <= Math.floor(status.pvMax / 2);
                      const temInquebravel = trilhasHook.trilhaSelecionada?.Codigo_Trilha === 5 && (regras['nex_experiencia'] ? (nivel >= 20) : (nex >= 99));
                      const bonusTrilha5 = (temInquebravel && isMachucado) ? 5 : 0;
                      const bonusDefesa34 = bonusDefesaTrilha34 || 0;
                      const bonusVamp = defOutrosBonusVampiro || 0;
                      return defOutros + defOutrosBonusRegra + bonusRegra21 + bonusRegra25 + bonusTrilha5 + bonusDefesa34 + bonusVamp + totalDefesaProtecoes + (bonusVestimentas?.defesa || 0) + (bonusMaldicoes?.defesa || 0) || '';
                    })()}
                    placeholder="0"
                    title="Outros bônus de defesa"
                    onChange={e => {
                      const valDigitado = Math.max(0, Number(e.target.value));
                      const defOutrosBonusRegra = bonusDefesaRegra4 + (regrasAutomaticasAtivas.has(12) ? 2 : 0) + (regrasAutomaticasAtivas.has(136) ? 3 : 0) + (defOutrosBonusRegra72 || 0) + (defOutrosBonusRegra107 || 0);
                      const temProtecaoPesada = protecoesHook?.protecoesInventario.some(p => p.equipado && p.protecao.Proficiencia?.toLowerCase().includes('pesada')) || bonusVestimentas?.temProtecaoPesada || false;
                      const bonusRegra21 = (regrasAutomaticasAtivas.has(21) && temProtecaoPesada) ? 2 : 0;
                      const temProtecaoLeve = protecoesHook?.protecoesInventario.some(p => p.equipado && p.protecao.Proficiencia?.toLowerCase().includes('leve')) || bonusVestimentas?.temProtecaoLeve || false;
                      const bonusRegra25 = (regrasAutomaticasAtivas.has(25) && temProtecaoLeve) ? 2 : 0;
                      const isMachucado = status.pvAtual !== null && status.pvMax > 0 && status.pvAtual <= Math.floor(status.pvMax / 2);
                      const temInquebravel = trilhasHook.trilhaSelecionada?.Codigo_Trilha === 5 && (regras['nex_experiencia'] ? (nivel >= 20) : (nex >= 99));
                      const bonusTrilha5 = (temInquebravel && isMachucado) ? 5 : 0;
                      const bonusDefesa34 = bonusDefesaTrilha34 || 0;
                      const bonusVamp = defOutrosBonusVampiro || 0;
                      setDefOutros(Math.max(0, valDigitado - defOutrosBonusRegra - bonusRegra21 - bonusRegra25 - bonusTrilha5 - bonusDefesa34 - bonusVamp - totalDefesaProtecoes - (bonusVestimentas?.defesa || 0) - (bonusMaldicoes?.defesa || 0)));
                    }}
                    className="phosphor-focus w-7 border-b border-green-400/80 bg-transparent text-center font-mono font-bold text-white placeholder:text-zinc-200 outline-none transition focus:border-green-300"
                  />
                  <span className="absolute top-full font-mono text-[9px] font-bold uppercase tracking-wider text-green-300 mt-0.5">Outros</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BLOQUEIO E ESQUIVA — BEM PRÓXIMOS ENTRE SI (VIBE PERSONA) */}
      <div className="flex shrink-0 items-end gap-2">
        {/* BLOQUEIO — OCTÓGONO */}
        <div className="flex flex-col items-center group">
          <div className="relative flex h-[62px] w-[62px] items-center justify-center transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]">
            <svg
              viewBox="0 0 52 52"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              fill="none"
            >
              <defs>
                <pattern id="iris-scan-bloqueio" width="4" height="3" patternUnits="userSpaceOnUse">
                  <rect width="4" height="2" fill="#0ec452" />
                  <rect y="2" width="4" height="1" fill="#065a24" />
                </pattern>
              </defs>
              <polygon
                points="17.5,5.5 37.5,5.5 49.5,17.5 49.5,37.5 37.5,49.5 17.5,49.5 5.5,37.5 5.5,17.5"
                fill="url(#iris-scan-bloqueio)"
              />
              <polygon
                points="14,2 34,2 46,14 46,34 34,46 14,46 2,34 2,14"
                fill="#060b07"
                stroke="#ffffff"
                strokeWidth="2.2"
              />
            </svg>
            <input
              type="number"
              onKeyDown={bloquearLetras}
              value={bloqueio || ''}
              placeholder="0"
              onChange={e => { bloqueioOverride.current = true; setBloqueio(Math.max(0, Number(e.target.value))); }}
              className="phosphor-focus relative z-10 -translate-x-[1.5px] -translate-y-[1.5px] w-12 bg-transparent text-center font-mono text-xl font-black text-white outline-none"
            />
          </div>
          <div className="status-tab-rough-2 -mt-3 ml-1 relative z-20 bg-white pl-2 pr-4 py-[2px] select-none flex items-center shadow-[2px_2px_0_#060a07]">
            <span className="block translate-y-[2px] font-display text-[11px] font-bold uppercase tracking-wider text-zinc-950 leading-tight">
              Bloqueio
            </span>
          </div>
        </div>

        {/* ESQUIVA — PARALELOGRAMO */}
        <div className="flex flex-col items-center group">
          <div className="relative flex h-[62px] w-[68px] items-center justify-center transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]">
            <svg
              viewBox="0 0 58 52"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              fill="none"
            >
              <defs>
                <pattern id="iris-scan-esquiva" width="4" height="3" patternUnits="userSpaceOnUse">
                  <rect width="4" height="2" fill="#0ec452" />
                  <rect y="2" width="4" height="1" fill="#065a24" />
                </pattern>
              </defs>
              <polygon
                points="14.5,5.5 56.5,5.5 46.5,49.5 4.5,49.5"
                fill="url(#iris-scan-esquiva)"
              />
              <polygon
                points="11,2 53,2 43,46 1,46"
                fill="#060b07"
                stroke="#ffffff"
                strokeWidth="2.2"
              />
            </svg>
            <input
              type="number"
              onKeyDown={bloquearLetras}
              value={esquiva || ''}
              placeholder="0"
              onChange={e => { esquivaOverride.current = true; setEsquiva(Math.max(0, Number(e.target.value))); }}
              className="phosphor-focus relative z-10 -translate-x-[1.5px] -translate-y-[1.5px] w-12 bg-transparent text-center font-mono text-xl font-black text-white outline-none"
            />
          </div>
          <div className="status-tab-rough-3 -mt-3 -translate-x-1 relative z-20 bg-white pl-2.5 pr-4 py-[2px] select-none flex items-center shadow-[2px_2px_0_#060a07]">
            <span className="block translate-y-[2px] font-display text-[11px] font-bold uppercase tracking-wider text-zinc-950 leading-tight">
              Esquiva
            </span>
          </div>
        </div>
      </div>
      </div>

      {/* DESLOCAMENTO — AGRUPADO COM DEFESA / BLOQUEIO / ESQUIVA */}
      <div className="mt-5 flex items-center justify-center">
        <div
          title={sobrecarregado ? 'Sobrecarregado: –3m de deslocamento' : undefined}
          className="group flex flex-col items-start"
        >
          <div className="relative z-0 flex w-full items-end justify-center pl-2.5">
            <div className={`status-tab-rough-1 -mb-[5px] pl-4 pr-5 pt-1 pb-[5px] select-none flex items-center justify-center ${sobrecarregado ? 'bg-red-500' : 'bg-white'}`}>
              <span className={`block translate-y-[1px] font-display text-[11px] font-bold uppercase tracking-wider leading-tight ${sobrecarregado ? 'text-white' : 'text-zinc-950'}`}>
                Deslocamento
              </span>
            </div>
          </div>
          <div className="relative z-10 flex items-center">
            <svg
              viewBox="0 0 26 44"
              className={`-mr-2 h-[44px] w-[26px] shrink-0 transition-all duration-200 ${
                sobrecarregado
                  ? 'opacity-40 text-red-500'
                  : 'text-green-600 group-hover:text-green-500 group-hover:-translate-x-1'
              }`}
              fill="none"
            >
              <polyline
                points="2,6 11,22 2,38"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="2.2"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
              <polyline
                points="10,3 21,22 10,41"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
            <div className="relative transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]">
              <div
                aria-hidden="true"
                className={`speed-arrow-outer pointer-events-none absolute inset-0 translate-x-[4px] translate-y-[4px] ${
                  sobrecarregado ? 'bg-red-600' : 'iris-retro-plate'
                }`}
              />
              <div className={`speed-arrow-outer relative z-10 py-[2px] pl-[2.5px] pr-[2.5px] transition-colors ${sobrecarregado ? 'bg-red-500' : 'bg-white'}`}>
                <div className="speed-arrow-inner flex h-[41px] items-center justify-center bg-[#060b07] pl-5 pr-6 font-mono font-black">
                  <div className="inline-flex items-baseline">
                    <input
                      type="number"
                      value={deslocamentoTotalM}
                      onChange={(e) => {
                        const totalM = Number(e.target.value);
                        const m = totalM - bonusDeslocTotal;
                        setDeslocM(m);
                        setDeslocQ(Math.floor(m / 1.5));
                      }}
                      className={`w-7 bg-transparent text-right text-lg font-black leading-none outline-none transition-colors ${sobrecarregado ? 'text-red-400 focus:text-red-300' : 'text-white phosphor-focus'}`}
                    />
                    <span className={`ml-0.5 text-xs font-bold leading-none ${sobrecarregado ? 'text-red-400/75' : 'text-green-400/85'}`}>m</span>
                  </div>
                  <span className="mx-2 h-4 w-[1.5px] rotate-[18deg] bg-green-900/80" aria-hidden="true" />
                  <div className="inline-flex items-baseline">
                    <input
                      type="number"
                      value={Math.max(0, deslocQ + Math.floor(bonusDeslocTotal / 1.5))}
                      onChange={(e) => {
                        const bonusDeslocQ = Math.floor(bonusDeslocTotal / 1.5);
                        const totalQ = Number(e.target.value);
                        const q = totalQ - bonusDeslocQ;
                        setDeslocQ(q);
                        setDeslocM(q * 1.5);
                      }}
                      className={`w-6 bg-transparent text-right text-lg font-black leading-none outline-none transition-colors ${sobrecarregado ? 'text-red-400 focus:text-red-300' : 'text-white phosphor-focus'}`}
                    />
                    <span className={`ml-0.5 text-xs font-bold leading-none ${sobrecarregado ? 'text-red-400/75' : 'text-green-400/85'}`}>q</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

// ============================================================
// COMPONENTE INTERNO: PROTEÇÕES, RESISTÊNCIAS, PROFICIÊNCIAS
// ============================================================
const ProtecoesPanel = React.memo(function ProtecoesPanel() {
  const {
    protecoes, setProtecoes,
    resistencias, setResistencias,
    proficiencias, setProficiencias,
    sentidos, setSentidos,
    imunidades, setImunidades,
    vulnerabilidades, setVulnerabilidades,
    regrasAutomaticasAtivas, atributosFinais, poderesHook, rituaisHook, periciasHook, status, poderesExtras,
    protecoesHook, modificacoesHook, bonusVestimentas, bonusMaldicoes, origensHook,
    trilhasHook, regras, nivel, nex,
    temMonstruoso10, temMonstruoso40, temMonstruoso65, temMonstruoso99, monstruosoElemento,
    isMonstruosoAtivo10, isMonstruosoAtivo40, isMonstruosoAtivo65,
    temVampiro40, vampiroArquetipo,
    temIntuitivo10, temIntuitivo65,
    devorarIntCount
  } = useRPG();
  const [mostrarOutros, setMostrarOutros] = React.useState(false);

  const protecoesExtras: string[] = [];
  const resistenciasExtras: string[] = [...(bonusVestimentas?.resistenciasExtras || []), ...(bonusMaldicoes?.resistenciasExtras || [])];
  const vulnerabilidadesExtras: string[] = [...(bonusVestimentas?.vulnerabilidadesExtras || [])];
  
  // REGRA 5: Resistência Mental +INT
  if (regrasAutomaticasAtivas.has(5) && atributosFinais.INT > 0) {
    resistenciasExtras.push(`Mental ${atributosFinais.INT}`);
  }

  // REGRA 139: Perturbado (Furacão Mental) - Resistência Mental 10
  if (regrasAutomaticasAtivas.has(139)) {
    resistenciasExtras.push('Mental 10');
  }

  // TRILHA VAMPÍRICA (Ancião): 40% Opção 2 - Resistência Mental +10
  if (temVampiro40 && vampiroArquetipo === 'Ancião' && poderesExtras['vampiro_opcao_40'] === '2') {
    resistenciasExtras.push('Mental 10');
  }
  // REGRA 9, 60 e 104: Resistência a Dano
  let danoResist = 0;
  if (regrasAutomaticasAtivas.has(9)) {
    danoResist += 2;
  }
  if (regrasAutomaticasAtivas.has(104)) {
    danoResist += 2 + (devorarIntCount * 2);
  }
  if (regrasAutomaticasAtivas.has(60)) {
    const machucado = status.pvAtual !== null && status.pvMax > 0 && status.pvAtual <= Math.floor(status.pvMax / 2);
    if (machucado) {
      danoResist += 5;
    }
  }

  // TRILHA 5: Inquebrável (99%) - Resistência a Dano 5 quando machucado
  const temInquebravelTrilha5 = trilhasHook.trilhaSelecionada?.Codigo_Trilha === 5 && (regras['nex_experiencia'] ? (nivel >= 20) : (nex >= 99));
  const isMachucadoTrilha5 = status.pvAtual !== null && status.pvMax > 0 && status.pvAtual <= Math.floor(status.pvMax / 2);
  if (temInquebravelTrilha5 && isMachucadoTrilha5) {
    danoResist += 5;
  }

  if (danoResist > 0) {
    resistenciasExtras.push(`Dano ${danoResist}`);
  }

  // REGRA 63 e 64: Resistência a Morte
  if (regrasAutomaticasAtivas.has(63)) {
    const valorMorte = regrasAutomaticasAtivas.has(64) ? 10 : 5;
    resistenciasExtras.push(`Morte ${valorMorte}`);
  }

  // REGRA 11: Resistência Mental 2 + (+1 pra cada 2 poderes/rituais de Sangue)
  if (regrasAutomaticasAtivas.has(11)) {
    let qtdSangue = 0;
    Object.values(poderesHook.poderesEscolhidos || {}).forEach(poder => {
      if (poder.elemento === 'Sangue') qtdSangue++;
    });
    (rituaisHook.rituaisAprendidos || []).forEach((aprendido: any) => {
      const ritualCompleto = (rituaisHook.rituais || []).find((r: any) => r.Codigo_Ritual === aprendido.codigo_ritual);
      if (ritualCompleto) {
        const isLista = ritualCompleto.Elemento_Ritual?.toLowerCase() === 'lista' || ritualCompleto.Elemento_Ritual?.toLowerCase() === 'varia';
        const elemento = isLista ? (aprendido.elemento_escolhido || 'Sangue') : ritualCompleto.Elemento_Ritual;
        if (elemento === 'Sangue') qtdSangue++;
      }
    });
    const rdMental = 2 + Math.floor(qtdSangue / 2);
    resistenciasExtras.push(`Mental ${rdMental}`);
  }

  // REGRA 15: Resistência Mental igual a metade de Intimidação (Treino + Outros), arredondado pra cima
  if (regrasAutomaticasAtivas.has(15)) {
    const intimida = periciasHook.pericias['Intimidação'];
    if (intimida) {
      const bonus = intimida.treino + intimida.outros;
      const rdMental = Math.ceil(bonus / 2);
      resistenciasExtras.push(`Mental ${rdMental}`);
    }
  }

  // REGRA 18 e 19: Resistência 10 (ou 20) ao elemento escolhido
  const poderesRegra18 = Object.values(poderesHook.poderesEscolhidos || {}).filter(p => p.codigoRegra === 18 || p.nome?.trim().toLowerCase().startsWith('o que restou'));
  const elementoExtraido18 = poderesRegra18[0]?.nome?.match(/\(([^)]+)\)\s*$/)?.[1]?.trim();
  const elementoRegra18 = poderesRegra18[0]?.elemento || elementoExtraido18 || origensHook.origemSelecionada?.elemento_escolhido;

  if (regrasAutomaticasAtivas.has(18) && elementoRegra18) {
    const temAfinidade = regrasAutomaticasAtivas.has(19) || poderesRegra18.length >= 2;
    const valorResistencia = temAfinidade ? 20 : 10;
    resistenciasExtras.push(`${elementoRegra18} ${valorResistencia}`);
  }

  // TRILHA 18: Monstruoso RD
  const rdMonstruoso = temMonstruoso99 ? 20 : (temMonstruoso65 && isMonstruosoAtivo65) ? 15 : (temMonstruoso40 && isMonstruosoAtivo40) ? 10 : (temMonstruoso10 && isMonstruosoAtivo10) ? 5 : 0;
  if (rdMonstruoso > 0) {
    if (monstruosoElemento === 'Sangue') {
      resistenciasExtras.push(`Balístico ${rdMonstruoso}`);
      resistenciasExtras.push(`Sangue ${rdMonstruoso}`);
    } else if (monstruosoElemento === 'Morte') {
      resistenciasExtras.push(`Perfuração ${rdMonstruoso}`);
      if (!temMonstruoso99) {
        resistenciasExtras.push(`Morte ${rdMonstruoso}`);
      }
    } else if (monstruosoElemento === 'Conhecimento') {
      resistenciasExtras.push(`Balístico ${rdMonstruoso}`);
      resistenciasExtras.push(`Conhecimento ${rdMonstruoso}`);
    } else if (monstruosoElemento === 'Energia') {
      resistenciasExtras.push(`Corte ${rdMonstruoso}`);
      resistenciasExtras.push(`Eletricidade ${rdMonstruoso}`);
      resistenciasExtras.push(`Fogo ${rdMonstruoso}`);
      resistenciasExtras.push(`Energia ${rdMonstruoso}`);
      if (temMonstruoso65 && isMonstruosoAtivo65) {
        resistenciasExtras.push(`Químico ${rdMonstruoso}`);
      }
    }
  }

  // REGRA 17: Adiciona "Armas Pesadas" em Proficiências
  const proficienciasExtras = [];
  // REGRA 17: Armas Pesadas
  if (regrasAutomaticasAtivas.has(17)) {
    proficienciasExtras.push('Armas Pesadas');
  }
  // REGRA 20: Proteções Pesadas
  if (regrasAutomaticasAtivas.has(20)) {
    proficienciasExtras.push('Proteções Pesadas');
  }
  // REGRA 27: Armas Táticas (de fogo)
  if (regrasAutomaticasAtivas.has(27)) {
    proficienciasExtras.push('Armas Táticas (de fogo)');
  }
  // REGRA 28: Armas Táticas (corpo a corpo e de disparo)
  if (regrasAutomaticasAtivas.has(28)) {
    proficienciasExtras.push('Armas Táticas (corpo a corpo e de disparo)');
  }
  // REGRA 38: Proteções Leves
  if (regrasAutomaticasAtivas.has(38)) {
    proficienciasExtras.push('Proteções Leves');
  }
  
  // TRILHA 6: Atirador de Elite (10%)
  const effectiveNivel = regras['nex_experiencia'] ? nivel : Math.floor(nex / 5);
  const effectiveNex = regras['nex_experiencia'] ? nivel * 5 : nex;
  const temMiraElite = (trilhasHook.trilhaSelecionada?.Codigo_Trilha === 6 && (regras['nex_experiencia'] ? effectiveNivel >= 2 : effectiveNex >= 10)) || (trilhasHook.versatilidadeSelecionada?.Codigo_Trilha === 6 && (regras['nex_experiencia'] ? effectiveNivel >= 10 : effectiveNex >= 50));
  if (temMiraElite && !proficiencias.includes('Armas de Fogo (Balas Longas)')) {
    proficienciasExtras.push('Armas de Fogo (Balas Longas)');
  }

  const temProtecaoPesada = protecoesHook?.protecoesInventario.some(p => p.equipado && p.protecao.Proficiencia?.toLowerCase().includes('pesada')) || bonusVestimentas?.temProtecaoPesada || false;
  let bonusDefesaRegra21 = 0;
  let bonusResistenciaFisica = 0;

  if (regrasAutomaticasAtivas.has(21) && temProtecaoPesada) {
    bonusDefesaRegra21 = 2;
    bonusResistenciaFisica += 2;
  }
  
  // RD nativa de Proteções Equipadas e Modificação: Blindada
  let rdProtecao = 0;
  if (protecoesHook && modificacoesHook) {
    const protecoesEquipadas = protecoesHook.protecoesInventario.filter(p => p.equipado);
    protecoesEquipadas.forEach(p => {
       const isPesada = p.protecao.Proficiencia?.toLowerCase().includes('pesada');
       const temBlindada = p.modificacoes?.some(id => {
         const m = modificacoesHook.modificacoes.find(mod => mod.Codigo_Modif === id);
         return m?.Nome_Modif.trim().toLowerCase() === 'blindada';
       });
       
       if (temBlindada) {
         if (rdProtecao < 5) rdProtecao = 5;
       } else if (isPesada) {
         if (rdProtecao < 2) rdProtecao = 2;
       }
       
       // Preencher protecoesExtras baseado na proficiência do item equipado
       const prof = p.protecao.Proficiencia?.toLowerCase() || '';
       if (prof.includes('leves') && !protecoesExtras.includes('Proteção Leve')) {
         protecoesExtras.push('Proteção Leve');
       } else if (prof.includes('pesadas') && !protecoesExtras.includes('Proteção Pesada')) {
         protecoesExtras.push('Proteção Pesada');
       } else if (prof.includes('escudos') && !protecoesExtras.includes('Escudo (Proteção Pesada)')) {
         protecoesExtras.push('Escudo (Proteção Pesada)');
       }
    });
  }
  if (bonusVestimentas?.temProtecaoPesada) {
    if (rdProtecao < 2) rdProtecao = 2;
    if (!protecoesExtras.includes('Proteção Pesada')) {
      protecoesExtras.push('Proteção Pesada');
    }
  }
  if (bonusVestimentas?.temProtecaoLeve && !protecoesExtras.includes('Proteção Leve')) {
    protecoesExtras.push('Proteção Leve');
  }
  bonusResistenciaFisica += rdProtecao;
  
  // REGRA 65: Resistência Física +7
  if (regrasAutomaticasAtivas.has(65)) {
    bonusResistenciaFisica += 7;
  }

  if (bonusResistenciaFisica > 0) {
    resistenciasExtras.push(`Balístico ${bonusResistenciaFisica}`);
    resistenciasExtras.push(`Corte ${bonusResistenciaFisica}`);
    resistenciasExtras.push(`Impacto ${bonusResistenciaFisica}`);
    resistenciasExtras.push(`Perfuração ${bonusResistenciaFisica}`);
  }

  const imunidadesExtras = [...imunidades];
  // TRILHA 14: Intuitivo
  if (temIntuitivo10 || temIntuitivo65) {
    if (temIntuitivo65) {
      resistenciasExtras.push('Paranormal 15');
      resistenciasExtras.push('Mental 10');
    } else {
      resistenciasExtras.push('Paranormal 5');
    }
  }

  // REGRA 46: Imunidades extras Frio e Calor
  if (regrasAutomaticasAtivas.has(46)) {
    if (!imunidadesExtras.includes('Frio')) imunidadesExtras.push('Frio');
    if (!imunidadesExtras.includes('Calor')) imunidadesExtras.push('Calor');
  }
  // REGRA 48: Imunidade a Desprevenido
  if (regrasAutomaticasAtivas.has(48)) {
    if (!imunidadesExtras.includes('Desprevenido')) imunidadesExtras.push('Desprevenido');
  }
  // REGRA 52: Imunidade a Venenos e Doenças
  if (regrasAutomaticasAtivas.has(52)) {
    if (!imunidadesExtras.includes('Venenos')) imunidadesExtras.push('Venenos');
    if (!imunidadesExtras.includes('Doenças')) imunidadesExtras.push('Doenças');
  }
  // Monstruoso Imunidades
  if (temMonstruoso10 && isMonstruosoAtivo10 && monstruosoElemento === 'Morte') {
    if (!imunidadesExtras.includes('Fatigado')) imunidadesExtras.push('Fatigado');
  }
  if (temMonstruoso40 && isMonstruosoAtivo40 && monstruosoElemento === 'Morte') {
    if (!imunidadesExtras.includes('Fome')) imunidadesExtras.push('Fome');
    if (!imunidadesExtras.includes('Sede')) imunidadesExtras.push('Sede');
  }
  if (temMonstruoso99 && monstruosoElemento === 'Morte') {
    if (!imunidadesExtras.includes('Morte')) imunidadesExtras.push('Morte');
  }
  if (temMonstruoso99 && monstruosoElemento === 'Energia') {
    if (!imunidadesExtras.includes('Paralisia física')) imunidadesExtras.push('Paralisia física');
  }

  const sentidosExtras = [];
  // REGRA 56: Visão no Escuro
  if (regrasAutomaticasAtivas.has(56)) {
    sentidosExtras.push('Visão no Escuro');
  }
  // REGRA 59: Visão no Escuro e Faro
  if (regrasAutomaticasAtivas.has(59)) {
    if (!sentidosExtras.includes('Visão no Escuro')) sentidosExtras.push('Visão no Escuro');
    sentidosExtras.push('Faro');
  }
  // Monstruoso Sentidos
  if (temMonstruoso10 && isMonstruosoAtivo10 && monstruosoElemento === 'Sangue') {
    if (!sentidosExtras.includes('Faro')) sentidosExtras.push('Faro');
  }
  if (temMonstruoso10 && isMonstruosoAtivo10 && monstruosoElemento === 'Conhecimento') {
    if (!sentidosExtras.includes('Visão no Escuro')) sentidosExtras.push('Visão no Escuro');
  }
  if (temMonstruoso99 && monstruosoElemento === 'Conhecimento') {
    if (!sentidosExtras.includes('Percepção às Cegas')) sentidosExtras.push('Percepção às Cegas');
  }

  return (
    <div className="mt-5 flex w-full flex-col gap-4 iris-corners px-3.5 pt-3.5 pb-6">
      <BadgeBlock titulo="Proteção" itens={protecoes} setItens={setProtecoes} itensExtras={protecoesExtras} />

      <BadgeBlock titulo="Resistências" itens={resistencias} setItens={setResistencias} itensExtras={resistenciasExtras} />
      <BadgeBlock titulo="Proficiências" itens={proficiencias} setItens={setProficiencias} itensExtras={proficienciasExtras} />
      
      <div className="mt-4 pt-3 border-t border-green-950/70 flex flex-col">
        <button 
          type="button"
          onClick={() => setMostrarOutros(!mostrarOutros)}
          className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-green-400 hover:text-green-300 transition w-fit cursor-pointer select-none"
        >
          <span className="text-[10px] leading-none" aria-hidden="true">
            {mostrarOutros ? '▼' : '▶'}
          </span>
          <span>Outros</span>
        </button>

        <Collapse isOpen={mostrarOutros}>
          <div className="flex flex-col gap-4 pt-3.5">
            <BadgeBlock titulo="Vulnerabilidades" itens={vulnerabilidades} setItens={setVulnerabilidades} itensExtras={vulnerabilidadesExtras} />
            <BadgeBlock titulo="Imunidades" itens={imunidades} setItens={setImunidades} itensExtras={imunidadesExtras} />
            <BadgeBlock titulo="Sentidos" itens={sentidos} setItens={setSentidos} itensExtras={sentidosExtras} />
          </div>
        </Collapse>
      </div>
    </div>
  );
});

// ============================================================
// COMPONENTE INTERNO: ALTURA ANIMADA SUAVE (evita pulos secos)
// ============================================================
function AnimatedHeight({ children }: { children: React.ReactNode }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number | 'auto'>('auto');

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    setHeight(el.getBoundingClientRect().height);
    const observer = new ResizeObserver(() => {
      if (innerRef.current) {
        setHeight(innerRef.current.getBoundingClientRect().height);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      animate={{ height }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="overflow-hidden"
    >
      <div ref={innerRef}>{children}</div>
    </motion.div>
  );
}

// ============================================================
// COMPONENTE INTERNO: BADGE (para Proteções, Resistências, etc.)
// ============================================================
function BadgeBlock({
  titulo,
  itens,
  setItens,
  itensExtras = []
}: {
  titulo: string;
  itens: string[];
  setItens: React.Dispatch<React.SetStateAction<string[]>>;
  itensExtras?: string[];
}) {
  const [inputValue, setInputValue] = React.useState('');

  const ordemCustomizada: Record<string, number> = {
    'armas simples': 1,
    'armas táticas': 2,
    'armas táticas (de fogo)': 2,
    'armas táticas (corpo a corpo e de disparo)': 2,
    'armas pesadas': 3,
    'proteções leves': 4,
    'proteções pesadas': 5
  };

  const isResistencia = titulo.toLowerCase().includes('resistência');
  let listaItens: { text: string; isExtra: boolean; originalIndex?: number; indicesNormais?: number[]; id: string }[] = [];

  if (isResistencia) {
    const map = new Map<string, { tipoDisplay: string; valorTotal: number; hasValor: boolean; indicesNormais: number[]; temExtra: boolean; id: string }>();

    const processItem = (text: string, isExtra: boolean, originalIndex: number) => {
      const trimmed = text.trim();
      const match = trimmed.match(/^(.*?)(?:\s+(\d+))$/);
      if (match) {
        const tipo = match[1].trim();
        const valor = parseInt(match[2], 10);
        const key = tipo.toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            tipoDisplay: tipo,
            valorTotal: valor,
            hasValor: true,
            indicesNormais: isExtra ? [] : [originalIndex],
            temExtra: isExtra,
            id: `res-${key}`
          });
        } else {
          const existing = map.get(key)!;
          existing.valorTotal += valor;
          if (!isExtra) existing.indicesNormais.push(originalIndex);
          if (isExtra) existing.temExtra = true;
        }
      } else {
        const key = trimmed.toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            tipoDisplay: trimmed,
            valorTotal: 0,
            hasValor: false,
            indicesNormais: isExtra ? [] : [originalIndex],
            temExtra: isExtra,
            id: `res-${key}`
          });
        } else {
          const existing = map.get(key)!;
          if (!isExtra) existing.indicesNormais.push(originalIndex);
          if (isExtra) existing.temExtra = true;
        }
      }
    };

    itensExtras.forEach((text, i) => processItem(text, true, i));
    itens.forEach((text, i) => processItem(text, false, i));

    listaItens = Array.from(map.values()).map(entry => ({
      text: entry.hasValor ? `${entry.tipoDisplay} ${entry.valorTotal}` : entry.tipoDisplay,
      isExtra: entry.temExtra,
      indicesNormais: entry.indicesNormais,
      id: entry.id
    }));
  } else {
    const contagemKeys: Record<string, number> = {};
    const nextId = (prefix: string, text: string) => {
      const k = `${prefix}-${text.trim().toLowerCase()}`;
      contagemKeys[k] = (contagemKeys[k] || 0) + 1;
      return `${k}-${contagemKeys[k]}`;
    };
    listaItens = [
      ...itensExtras.map((text, i) => ({ text, isExtra: true, originalIndex: i, id: nextId('extra', text) })),
      ...itens.map((text, i) => ({ text, isExtra: false, originalIndex: i, id: nextId('normal', text) }))
    ];
  }

  const todosItens = listaItens.sort((a, b) => {
    const pesoA = ordemCustomizada[a.text.toLowerCase()] || 99;
    const pesoB = ordemCustomizada[b.text.toLowerCase()] || 99;
    if (pesoA !== pesoB) return pesoA - pesoB;
    return a.text.localeCompare(b.text);
  });

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2.5">
        <span className="min-w-36 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-200 select-none">
          <span className="text-green-500/75 mr-1" aria-hidden="true">›</span>
          {titulo}
        </span>
        <input
          type="text"
          value={inputValue}
          placeholder="Digite e aperte Enter..."
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && inputValue.trim()) {
              setItens([...itens, inputValue.trim()]);
              setInputValue('');
            }
          }}
          className="flex-1 border-b border-green-900/70 bg-transparent py-1 font-mono text-xs text-zinc-100 outline-none placeholder:text-zinc-500 transition-colors focus:border-green-400"
        />
      </div>
      <AnimatedHeight>
        <div className={`flex flex-wrap gap-2 pl-[154px] transition-[padding] duration-200 ${todosItens.length > 0 ? 'pt-2.5' : 'pt-0'}`}>
          <AnimatePresence mode="popLayout">
            {todosItens.map(item => {
              const cor = obterCorBadge(item.text);
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.78, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.7, y: 4 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="badge-chamfer-outer p-[1px] max-w-full"
                  style={{ backgroundColor: cor }}
                  title={item.isExtra ? "Fornecido por uma Regra (não pode ser apagado)" : undefined}
                >
                  <div
                    className="badge-chamfer-inner flex items-center gap-1.5 bg-[#060a07] px-2.5 py-1 text-xs font-bold tracking-wide"
                    style={{ color: cor }}
                  >
                    <span className="break-all leading-tight">{item.text}</span>
                    {!item.isExtra && (
                      <button
                        type="button"
                        onClick={() => {
                          if (item.indicesNormais && item.indicesNormais.length > 0) {
                            setItens(itens.filter((_, j) => !item.indicesNormais!.includes(j)));
                          } else if (item.originalIndex !== undefined) {
                            setItens(itens.filter((_, j) => j !== item.originalIndex));
                          }
                        }}
                        className="ml-0.5 leading-none opacity-65 transition-opacity hover:opacity-100 cursor-pointer"
                        title="Remover"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </AnimatedHeight>
    </div>
  );
}
