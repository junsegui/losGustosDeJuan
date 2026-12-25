// Fórmulas de chacinados basadas en el Excel de referencia.
// Cada ingrediente define su porcentaje (%) y sobre qué base se calcula:
// - "base": sobre el peso del ingrediente principal ingresado
// - "carnes": sobre la suma de las carnes (según cada receta)
// - "masa": sobre carne + tocino + líquido base (Morcilla blanca)
// - "leche": sobre el peso de la leche pasteurizada (Morcilla blanca)

export const CHACINADOS = [
  {
    id: "jamon-cocido",
    nombre: "Jamón cocido",
    baseLabel: "Pulpa de jamón",
    defaultBaseG: 10500,
    salmueraLabel: "Total de salmuera",
    grupos: [
      {
        titulo: "Salmuera",
        mostrarTotal: true,
        items: [
          { nombre: "Sal", pct: 2.88, base: "base" },
          { nombre: "Estabilizante", pct: 0.8, base: "base" },
          { nombre: "Sal de cura", pct: 0.384, base: "base" },
          { nombre: "Sabor jamón", pct: 0.8, base: "base" },
          { nombre: "Humo líquido", pct: 0.4, base: "base" },
          { nombre: "Colorante", pct: 0.08, base: "base" },
          { nombre: "Azúcar", pct: 1.0, base: "base" },
          { nombre: "Antioxidante", pct: 0.32, base: "base" },
          { nombre: "Ligante (almidón)", pct: 2.4, base: "base" },
          { nombre: "Gelificante (proteína)", pct: 2.4, base: "base" },
          { nombre: "Agua helada", pct: 46.4, base: "base" },
          { nombre: "Carragenina", pct: 1.3, base: "base" },
        ],
      },
    ],
    pasos: [],
    nota: "Todos los porcentajes de la salmuera se calculan sobre la pulpa de jamón.",
  },
  {
    id: "morcillon",
    nombre: "Morcillón",
    subtitulo: "Morcilla con lengua (Zungenwurst)",
    baseLabel: "Cuero cocido y emulsionado",
    defaultBaseG: 465,
    grupos: [
      {
        titulo: "Ingredientes (sobre cuero cocido)",
        items: [
          { nombre: "Sangre en polvo", pct: 14.0, base: "base" },
          { nombre: "Agua", pct: 54.0, base: "base" },
          { nombre: "Tocino para tropezón", pct: 50.0, base: "base" },
          { nombre: "Lengua o jamón curado", pct: 80.0, base: "base" },
          { nombre: "Sal", pct: 4.6, base: "base" },
          { nombre: "Nuez moscada", pct: 0.24, base: "base" },
          { nombre: "Orégano", pct: 0.12, base: "base" },
          { nombre: "Pimienta negra molida", pct: 0.18, base: "base" },
          { nombre: "Comino", pct: 0.24, base: "base" },
          { nombre: "Clavo", pct: 0.02, base: "base" },
          { nombre: "Canela", pct: 0.06, base: "base" },
          { nombre: "Pimienta de jamaica", pct: 0.24, base: "base" },
          { nombre: "Cebolla", pct: 14.0, base: "base" },
          { nombre: "Sal de cura", pct: 0.36, base: "base" },
          { nombre: "Fosfatos", pct: 0.45, base: "base" },
          { nombre: "Gelificante", pct: 4.5, base: "base" },
          { nombre: "Azúcar", pct: 2.0, base: "base" },
          { nombre: "Ligante", pct: 2.2, base: "base" },
          { nombre: "Glutamato", pct: 0.24, base: "base" },
          { nombre: "Carragenina", pct: 0.3, base: "base" },
        ],
      },
    ],
    pasos: [
      "Curar la lengua con método de curado en salmuera y reservar (tropezón).",
      "Trozar tocino de 5 mm x 5 mm (tropezón).",
      "Trozar la lengua: alrededor de 5 veces el tamaño del tocino, proporcional al diámetro de la tripa (tripones: ~3×3 cm; calibre 50/55: no más de 2,5 cm).",
      "Cocinar el cuero hirviendo por dos horas hasta que se rompa con los dedos. En caliente procesar o picar con disco chico.",
      "Entibiar el tocino y los trozos de lengua con agua tibia, o colocarlos a temperatura ambiente dentro del cuero caliente para maridar temperaturas.",
      "Hidratar la sangre con el agua y mantenerla alrededor de 40 °C en la batea.",
      "Mezclar en seco la carragenina con el azúcar.",
      "Colocar primero los fosfatos y luego el resto de condimentos y aditivos dentro de la sangre.",
      "Agregar la sangre al cuero emulsionado y revolver para homogeneizar.",
      "Embutir.",
      "Cocinar en agua a 80 °C hasta alcanzar 72 °C en el corazón.",
      "Abatir temperatura y dejar 24 horas en heladera.",
    ],
  },
  {
    id: "terrina",
    nombre: "Terrina",
    subtitulo: "Terrina de carne y aceitunas",
    baseLabel: "Cerdo picado",
    defaultBaseG: 800,
    carnesExtra: [{ nombre: "Tocino", pct: 25.0, base: "base" }],
    grupos: [
      {
        titulo: "Carnes",
        items: [{ nombre: "Tocino", pct: 25.0, base: "base", notaBase: "sobre cerdo" }],
      },
      {
        titulo: "Condimentos y aditivos (sobre total carnes)",
        items: [
          { nombre: "Sal fina", pct: 2.2, base: "carnes" },
          { nombre: "Sal de cura", pct: 0.3, base: "carnes" },
          { nombre: "Ajo fresco", pct: 1.0, base: "carnes" },
          { nombre: "Pimienta negra", pct: 0.3, base: "carnes" },
          { nombre: "Fosfatos", pct: 0.3, base: "carnes" },
          { nombre: "Antioxidante", pct: 0.3, base: "carnes" },
          { nombre: "GMS", pct: 0.2, base: "carnes" },
          { nombre: "Ligante", pct: 3.0, base: "carnes" },
          { nombre: "Gelificante", pct: 2.0, base: "carnes" },
          { nombre: "Aceitunas negras picadas en cuartos", pct: 12.0, base: "carnes" },
          { nombre: "Cayena", pct: 0.2, base: "carnes" },
          { nombre: "Cilantro", pct: 0.05, base: "carnes" },
          { nombre: "Nuez moscada", pct: 0.1, base: "carnes" },
          { nombre: "Agua", pct: 10.0, base: "carnes" },
          { nombre: "Leche en polvo", pct: 1.0, base: "carnes" },
          { nombre: "Oporto", pct: 2.0, base: "carnes" },
        ],
      },
    ],
    pasos: [
      "Picar la carne con disco 6 u 8. Picar el tocino a cuchillo si se quiere que se vea, o con la misma carne si no.",
      "Colocar el fosfato e hidratar con la carne.",
      "Colocar los líquidos.",
      "Colocar el resto de condimentos y aditivos.",
      "Mezclar hasta lograr abrir proteínas.",
      "Colocar film en la terrina (se puede hacer una cobertura de panceta).",
      "Envolver bien en film la terrina y colocar en bolsa Ziploc o al vacío.",
      "Escaldar en agua a 80 °C hasta alcanzar los 72 °C.",
      "Abatir temperatura.",
    ],
    nota: "El tocino se calcula al 25% del cerdo (800 g cerdo + 200 g tocino = 1.000 g carnes).",
  },
  {
    id: "cracovia",
    nombre: "Cracovia",
    subtitulo: "Salchicha de Cracovia",
    baseLabel: "Carne de cerdo en trozo",
    defaultBaseG: 430,
    grupos: [
      {
        titulo: "Carnes",
        items: [
          { nombre: "Carne de cerdo (disco 6 mm)", pct: 50.0, base: "base", notaBase: "sobre cerdo trozo" },
          { nombre: "Carne de vaca (disco 6 mm)", pct: 50.0, base: "base", notaBase: "sobre cerdo trozo" },
          { nombre: "Tocino", pct: 20.0, base: "subcarnes", notaBase: "sobre cerdo + vaca" },
        ],
      },
      {
        titulo: "Condimentos y aditivos (sobre total carnes)",
        items: [
          { nombre: "Clavo", pct: 0.15, base: "carnes" },
          { nombre: "Jerez", pct: 10.0, base: "carnes" },
          { nombre: "Canela", pct: 0.07, base: "carnes" },
          { nombre: "Nuez moscada", pct: 0.15, base: "carnes" },
          { nombre: "Cardamomo", pct: 0.06, base: "carnes" },
          { nombre: "Coriandro", pct: 0.29, base: "carnes" },
          { nombre: "Antioxidante", pct: 0.3, base: "carnes" },
          { nombre: "Pimienta blanca", pct: 0.3, base: "carnes" },
          { nombre: "Ajo deshidratado", pct: 0.34, base: "carnes" },
          { nombre: "Sal fina", pct: 2.2, base: "carnes" },
          { nombre: "Sal de cura", pct: 0.3, base: "carnes" },
          { nombre: "Carragenina", pct: 0.5, base: "carnes" },
          { nombre: "Fosfatos (belfos)", pct: 0.3, base: "carnes" },
        ],
      },
    ],
    pasos: [],
  },
  {
    id: "morcilla-blanca",
    nombre: "Morcilla blanca",
    baseLabel: "Carne de cerdo (bondiola)",
    defaultBaseG: 400,
    grupos: [
      {
        titulo: "Base",
        items: [
          { nombre: "Tocino", pct: 20.0, base: "base", notaBase: "sobre cerdo" },
          { nombre: "Infusión de leche (ya reducida)", pct: 70.0, base: "base", notaBase: "sobre cerdo" },
          { nombre: "Ligante", pct: 15.0, base: "base", notaBase: "sobre cerdo" },
          { nombre: "Gelificante", pct: 8.0, base: "base", notaBase: "sobre cerdo" },
        ],
      },
      {
        titulo: "Condimentos y aditivos (sobre carne + tocino + infusión)",
        items: [
          { nombre: "Tripolifosfatos", pct: 0.19, base: "masa" },
          { nombre: "Sal", pct: 2.2, base: "masa" },
          { nombre: "Licor de naranja", pct: 1.6, base: "masa" },
          { nombre: "Pimienta blanca molida", pct: 1.0, base: "masa" },
          { nombre: "Nuez moscada", pct: 0.05, base: "masa" },
          { nombre: "Sal de cura (solo con nitritos)", pct: 0.2, base: "masa" },
        ],
      },
      {
        titulo: "Infusión de leche",
        esSubBloque: true,
        items: [
          { nombre: "Leche pasteurizada", pct: 100.0, base: "base", notaBase: "igual al cerdo" },
          { nombre: "Cebolla", pct: 4.0, base: "leche", notaBase: "sobre leche" },
          { nombre: "Zanahoria", pct: 4.0, base: "base", notaBase: "sobre cerdo" },
          { nombre: "Clavo", pct: 0.2, base: "masa", notaBase: "fórmula Excel" },
          { nombre: "Laurel", pct: 0.01, base: "masa", notaBase: "fórmula Excel" },
          { nombre: "Puerro", pct: 2.0, base: "masa", notaBase: "fórmula Excel" },
          { nombre: "Hongos de pino", pct: 0.05, base: "masa", notaBase: "fórmula Excel" },
          { nombre: "Tomillo", pct: 0.01, base: "masa", notaBase: "fórmula Excel" },
          { nombre: "Cáscara de naranja", pct: 0.5, base: "masa", notaBase: "fórmula Excel" },
        ],
      },
    ],
    pasos: [
      "Picar la carne junto con el tocino con el disco de menor tamaño disponible.",
      "Realizar la infusión de leche hasta que pierda al menos el 30% por evaporación. Colar y dejar enfriar.",
      "Colocar la carne en procesadora junto con los fosfatos y comenzar a picar suavemente; luego sumar el resto de los condimentos y aditivos (menos el ligante y el gelificante).",
      "Agregar la leche y luego el ligante y el gelificante.",
      "Emulsionar.",
      "Embutir en tripa de cordero y colágeno de 22 mm.",
      "Escaldar en agua a 80 °C por alrededor de 30 minutos, hasta llegar a 72 °C en el centro.",
    ],
    nota: "El bloque de infusión reproduce exactamente las fórmulas del Excel (revisar con tu papá si prefiere calcular esas especias solo sobre la leche).",
  },
  {
    id: "salchicha-alemana",
    nombre: "Salchicha alemana",
    subtitulo: "Salchicha Frankfurt",
    baseLabel: "Carne de cerdo",
    defaultBaseG: 6000,
    grupos: [
      {
        titulo: "Grasa",
        items: [{ nombre: "Tocino", pct: 25.0, base: "base", notaBase: "sobre cerdo" }],
      },
      {
        titulo: "Líquidos, condimentos y aditivos (sobre carne + tocino)",
        items: [
          { nombre: "Agua helada", pct: 32.0, base: "carnes" },
          { nombre: "GMS", pct: 0.2, base: "carnes" },
          { nombre: "Humo líquido", pct: 0.2, base: "carnes" },
          { nombre: "Sal", pct: 2.2, base: "carnes" },
          { nombre: "Pimienta blanca", pct: 0.2, base: "carnes" },
          { nombre: "Nuez moscada", pct: 0.1, base: "carnes" },
          { nombre: "Mostaza en polvo", pct: 0.15, base: "carnes" },
          { nombre: "Tomate en polvo", pct: 0.1, base: "carnes" },
          { nombre: "Coriandro", pct: 0.1, base: "carnes" },
          { nombre: "Ajo en polvo", pct: 0.1, base: "carnes" },
          { nombre: "Leche en polvo descremada", pct: 2.5, base: "carnes" },
          { nombre: "Pimienta de jamaica", pct: 0.1, base: "carnes" },
          { nombre: "Sal de cura", pct: 0.3, base: "carnes" },
          { nombre: "Carmín de cochinilla", pct: 0.15, base: "carnes" },
          { nombre: "Fosfatos", pct: 0.3, base: "carnes" },
          { nombre: "Gelificante", pct: 0.8, base: "carnes" },
          { nombre: "Ligante", pct: 3.0, base: "carnes" },
          { nombre: "Antioxidante", pct: 0.3, base: "carnes" },
        ],
      },
    ],
    pasos: [
      "Picar carne y tocino lo más chico posible: ideal con disco 6 y luego con disco 3.",
      "Mezclar las carnes con fosfatos, luego condimentos y colocar en cutter; agregar los líquidos y las ligas.",
      "Emulsionar cuidando temperaturas.",
      "Embutir en colágeno comestible (no se moja antes de embutir).",
      "Atar cada 25 cm.",
      "Escaldar o ahumar, o hacer un mix: ahumar en caliente a 85–90 °C por 20 minutos y luego escaldar en agua a 80 °C hasta 72 °C en corazón como mínimo.",
      "Abatir temperatura.",
    ],
  },
  {
    id: "bresaola",
    nombre: "Bresaola",
    baseLabel: "Ojo de bife o peceto",
    baseHint: "Diámetro no mayor a 7,5 cm",
    defaultBaseG: 5300,
    mermaPct: 30,
    grupos: [
      {
        titulo: "Cura para frotado",
        items: [
          { nombre: "Sal fina", pct: 3.73, base: "base" },
          { nombre: "Clavo", pct: 0.08, base: "base" },
          { nombre: "Sal de cura", pct: 0.3, base: "base" },
          { nombre: "Antioxidante", pct: 0.46, base: "base" },
          { nombre: "Azúcar", pct: 2.0, base: "base" },
          { nombre: "Enebro", pct: 0.13, base: "base" },
          { nombre: "Coriandro", pct: 0.2, base: "base" },
          { nombre: "Pimienta negra molida", pct: 0.3, base: "base" },
          { nombre: "Pimienta de jamaica", pct: 0.33, base: "base" },
        ],
      },
      {
        titulo: "Opcional",
        esOpcional: true,
        items: [
          { nombre: "Romero", pct: 0.13, base: "base" },
          { nombre: "Tomillo", pct: 0.13, base: "base" },
          { nombre: "Laurel", pct: 0.08, base: "base" },
        ],
      },
    ],
    pasos: [
      "Retirar colgajos y no dejar nada de grasa ni aponeurosis.",
      "Pinchar la carne al menos hasta 1 cm de profundidad.",
      "Moler bien finamente sales y especias y frotar toda la pieza.",
      "Calcular tiempo: 1,5 días por centímetro de ancho (girar a la mitad de los días).",
      "No tirar el líquido que exuda.",
      "Retirar la cura y lavar con abundante agua.",
      "Envolver en celofán o tripón, colocar red y pesar la pieza.",
      "Dejar curar hasta que pierda el 30% de su peso original.",
    ],
  },
  {
    id: "fuet",
    nombre: "Fuet",
    baseLabel: "Carne de cerdo",
    defaultBaseG: 10000,
    grupos: [
      {
        titulo: "Grasa",
        items: [{ nombre: "Tocino", pct: 25.0, base: "base", notaBase: "sobre cerdo" }],
      },
      {
        titulo: "Condimentos y aditivos (sobre carne + tocino)",
        items: [
          { nombre: "Pimienta blanca", pct: 0.5, base: "carnes" },
          { nombre: "Sal de cura", pct: 0.24, base: "carnes" },
          { nombre: "Azúcar", pct: 0.3, base: "carnes" },
          { nombre: "Dextrosa", pct: 0.3, base: "carnes" },
          { nombre: "Sal", pct: 2.8, base: "carnes" },
          { nombre: "Ajo picado", pct: 1.0, base: "carnes" },
          { nombre: "Jerez", pct: 5.0, base: "carnes" },
          { nombre: "Agua destilada", pct: 2.5, base: "carnes" },
          { nombre: "Starter", pct: 0.01, base: "carnes" },
        ],
      },
    ],
    pasos: [
      "Disolver el starter en agua destilada, dejar descansar 10 minutos a temperatura ambiente y colocarlo primero en la carne.",
      "En mortero machacar el ajo con la sal y formar un ajosal.",
      "Mezclar la dextrosa, el azúcar, la sal de cura y el ajosal.",
      "Mezclar el vino (jerez) con la pimienta blanca.",
      "Picar la carne con disco 6 mm y cortar el tocino en dados.",
      "Mezclar las carnes hasta que quede pegajosa (recordar que no tiene ligante). Colocar las sales y el vino hasta que sea absorbido.",
      "Dejar en heladera hasta preparar el embutido.",
      "Embutir en tripa 35.",
    ],
    nota: "En el Excel estaba cargado 10.00 (kilos en la columna de gramos); acá está pasado a 10.000 g para que el starter muestre el peso exacto.",
  },
  {
    id: "nduja",
    nombre: "Nduja",
    subtitulo: "Nduja di Calabria",
    baseLabel: "Panceta o pechito deshuesado picado chico",
    defaultBaseG: 500,
    grupos: [
      {
        titulo: "Condimentos y aditivos",
        items: [
          { nombre: "Pimentón picante", pct: 13.2, base: "base" },
          { nombre: "Pimentón dulce", pct: 6.2, base: "base" },
          { nombre: "Sal", pct: 2.5, base: "base" },
          { nombre: "Dextrosa", pct: 0.5, base: "base" },
          { nombre: "Sal de cura", pct: 0.31, base: "base" },
          { nombre: "Starter", pct: 0.03, base: "base" },
          { nombre: "Agua destilada", pct: 1.3, base: "base" },
        ],
      },
    ],
    pasos: [
      "Con la carne semi-congelada picar primero con disco 6 y luego con disco 3.",
      "Colocar todos los condimentos y aditivos y mezclar a velocidad media en máquina.",
      "Disolver el starter en agua destilada y colocar en la carne.",
      "Embutir en tripa natural (si es vacuna se puede atar cada 12 cm para Nduji, o en tripón tipo Morcón).",
      "Tener cuidado de no dejar aire; pinchar luego de embutir.",
      "Estufar.",
      "Ahumar en frío durante 4 horas (opcional).",
      "Dejar curar durante 3 semanas (si se deja entre 6 y 8 semanas pasa a ser un salame colorado picante).",
    ],
  },
];

// Calcula todos los gramos y totales para una fórmula y peso base en gramos
export function calcularChacinado(receta, baseGramos) {
  const base = Number.isFinite(baseGramos) && baseGramos > 0 ? baseGramos : 0;

  let subcarnes = base;
  let carnes = base;
  let masa = base;
  const leche = base;

  if (receta.id === "terrina") {
    carnes = base + base * 0.25; // cerdo + tocino (25%)
  } else if (receta.id === "cracovia") {
    const cerdo6 = base * 0.5;
    const vaca6 = base * 0.5;
    subcarnes = base + cerdo6 + vaca6;
    const tocino = subcarnes * 0.2;
    carnes = subcarnes + tocino;
  } else if (receta.id === "morcilla-blanca") {
    const tocino = base * 0.2;
    const infusion = base * 0.7;
    masa = base + tocino + infusion;
  } else if (receta.id === "salchicha-alemana" || receta.id === "fuet") {
    carnes = base + base * 0.25;
  }

  function resolverBase(tipo) {
    if (tipo === "subcarnes") return subcarnes;
    if (tipo === "carnes") return carnes;
    if (tipo === "masa") return masa;
    if (tipo === "leche") return leche;
    return base;
  }

  let totalProducto = base;
  let totalSalmuera = 0;

  const gruposCalculados = receta.grupos.map((grupo) => {
    const items = grupo.items.map((item) => {
      const ref = resolverBase(item.base);
      const gramos = ref * (item.pct / 100);
      return { ...item, gramos };
    });

    const totalGrupo = items.reduce((s, it) => s + it.gramos, 0);

    if (!grupo.esOpcional && !grupo.esSubBloque) {
      totalProducto += totalGrupo;
    }
    if (grupo.mostrarTotal) {
      totalSalmuera = totalGrupo;
    }

    return { ...grupo, items, totalGrupo };
  });

  const pesoFinal = receta.mermaPct
    ? base * (1 - receta.mermaPct / 100)
    : totalProducto;

  return {
    base,
    carnes,
    totalSalmuera,
    totalProducto,
    pesoFinal,
    grupos: gruposCalculados,
  };
}
