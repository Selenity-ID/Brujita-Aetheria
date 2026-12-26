import {
  BiomeMemoryTheme,
  LoreFragment,
  MysteryLayer,
  PrologueBeat,
  SpecialEventDef,
} from './types';

export const LAYER_NAMES: Record<MysteryLayer, string> = {
  1: 'Inocencia',
  2: 'Inconsistencias',
  3: 'Recuerdos',
  4: 'La Entidad',
  5: 'La Verdad',
};

export const TAGLINE = 'Hay sueños que nunca debieron ser soñados.';

export const PROLOGUE_BEATS: PrologueBeat[] = [
  {
    id: 'p1',
    heading: 'PRÓLOGO · LA ÚLTIMA ESTRELLA',
    lines: [
      'Hubo una época en la que las estrellas concedían deseos.',
      'Las niñas elegidas recibían poderes mágicos y una pequeña estrella que las acompañaba.',
      'Su misión era proteger los sueños y mantener alejadas a las pesadillas.',
      'Aetheria era una de aquellas niñas. O al menos eso es lo que recuerda.',
    ],
    starsVisible: 1,
    theme: 'cosmos',
  },
  {
    id: 'p2',
    lines: [
      'Una noche, mientras contemplaba el cielo desde su habitación, descubrió que faltaba una estrella.',
      'Después desapareció otra.',
      'Y otra.',
      'Hasta que el firmamento quedó completamente vacío.',
    ],
    starsVisible: 0.08,
    theme: 'void',
  },
  {
    id: 'p3',
    lines: [
      'Entonces alguien llamó a su puerta.',
      'Tres golpes.',
      'Una voz infantil susurró:',
      '«Aetheria, ya puedes despertar».',
      'Pero Aetheria no estaba dormida.',
    ],
    starsVisible: 0,
    theme: 'door',
    playKnock: true,
  },
  {
    id: 'p4',
    lines: [
      'Cuando abrió la puerta encontró un pasillo interminable iluminado por luces fluorescentes.',
      'Las paredes estaban cubiertas de un papel amarillo descolorido.',
      'A lo lejos sonaba una melodía infantil.',
      'La puerta de su habitación desapareció detrás de ella.',
    ],
    starsVisible: 0,
    theme: 'hallway',
    playStatic: true,
  },
  {
    id: 'p5',
    lines: [
      'Su pequeña estrella comenzó a parpadear.',
      'Entonces una voz anunció:',
      '«Bienvenida de nuevo, Aetheria. Esta vez intenta recordar».',
    ],
    starsVisible: 0.12,
    theme: 'awakening',
    playStatic: true,
  },
];

export const EPILOGUE_BEATS: PrologueBeat[] = [
  {
    id: 'e1',
    heading: 'ÚLTIMO REGISTRO · MÁS ALLÁ DEL CIELO',
    lines: [
      'La luz del portal no se sentía fría como el fluorescente amarillo.',
      'Por primera vez, el cielo al otro lado no intentaba imitar uno que ya había existido.',
      'Era un error. Un boceto que la entidad jamás había dibujado antes.',
    ],
    starsVisible: 0.35,
    theme: 'cosmos',
  },
  {
    id: 'e2',
    lines: [
      'La entidad puede reconstruir recuerdos. Puede imitar emociones. Puede repetir cada palabra con devoción.',
      'Pero nunca comprendió la imaginación humana.',
      'Y Aetheria acaba de imaginar algo que no estaba en el archivo.',
    ],
    starsVisible: 0.65,
    theme: 'awakening',
  },
  {
    id: 'e3',
    lines: [
      'La pequeña estrella deja de parpadear.',
      'Durante un instante, suena exactamente como la risa de una niña que alguna vez existió.',
      '¿Conseguiste escapar… o apenas acabas de despertar en la siguiente reconstrucción?',
    ],
    starsVisible: 0.18,
    theme: 'void',
    playStatic: true,
  },
];

export const BIOME_MEMORY_THEMES: BiomeMemoryTheme[] = [
  {
    id: 'habitacion',
    subtitle: 'recuerdo infantil · luz de lámpara',
    liminalTint: 'rgba(253, 224, 71, 0.03)',
    hasFluorescentHints: false,
    ambientWhisperPool: [
      'La ventana no da a la calle.',
      'Tu nombre está escrito detrás del papel tapiz.',
      'Alguien guardó los juguetes exactamente igual que ayer.',
    ],
  },
  {
    id: 'pasillo',
    subtitle: 'pasillo amarillo · archivo abierto',
    liminalTint: 'rgba(250, 204, 21, 0.065)',
    hasFluorescentHints: true,
    ambientWhisperPool: [
      'Zumbido de tubo fluorescente · piso desconocido.',
      'La salida no conduce afuera.',
      'Este pasillo ya debería haber terminado.',
    ],
  },
  {
    id: 'escuela',
    subtitle: 'escuela abandonada · campana sin eco',
    liminalTint: 'rgba(217, 249, 157, 0.035)',
    hasFluorescentHints: true,
    ambientWhisperPool: [
      'En la lista de asistencia todos los nombres son el mismo.',
      'La tiza sigue tibia.',
      '¿Quién siguió escribiendo después del timbre?',
    ],
  },
  {
    id: 'jardin',
    subtitle: 'jardín imposible · nostalgia prestada',
    liminalTint: 'rgba(192, 132, 252, 0.035)',
    hasFluorescentHints: false,
    ambientWhisperPool: [
      'Las flores se inclinan hacia donde no estás mirando.',
      'Jurabas haber corrido aquí de niña.',
      'El viento huele a lluvia de un año que no pasó.',
    ],
  },
  {
    id: 'centro_comercial',
    subtitle: 'galería vacía · melodía de cierre',
    liminalTint: 'rgba(254, 240, 138, 0.05)',
    hasFluorescentHints: true,
    ambientWhisperPool: [
      'La música suena desde una bocina desconectada.',
      'Los maniquíes sonríen un poco más de lo normal.',
      'Último anuncio: la tienda nunca abrió.',
    ],
  },
  {
    id: 'ciudad_nocturna',
    subtitle: 'ciudad donde nunca amanece',
    liminalTint: 'rgba(99, 102, 241, 0.045)',
    hasFluorescentHints: false,
    ambientWhisperPool: [
      'El cielo perdió otra estrella mientras caminabas.',
      'Las farolas alumbran hacia adentro.',
      'En las ventanas encendidas no hay muebles.',
    ],
  },
  {
    id: 'biblioteca',
    subtitle: 'biblioteca olvidada · versiones previas',
    liminalTint: 'rgba(148, 163, 184, 0.04)',
    hasFluorescentHints: true,
    ambientWhisperPool: [
      'Cada libro cuenta tu vida con un final distinto.',
      'Alguien arrancó las páginas de mañana.',
      'El índice repite «Aetheria» doscientas veces.',
    ],
  },
];

export const LORE_FRAGMENTS: LoreFragment[] = [
  // CAPA 1: INOCENCIA
  {
    id: 'l1_promesa',
    title: 'La promesa del cielo',
    category: 'recuerdo',
    layer: 1,
    speaker: 'Aetheria',
    lines: [
      '«Si una estrella cae, no tengas miedo. Solo está buscando un sueño al que volver.»',
      'Creo que alguien me enseñó esa canción antes de tener sombrero.',
    ],
    altLines: [
      '«Si una estrella cae, cuéntala.»',
      'Revisé mi memoria: nadie me cantó esa canción. La aprendí de una grabación.',
    ],
    contradictionNote: 'El recuerdo original no coincide con la grabación.',
    starSuspicionDelta: 2,
    timestamp: 'REC. 01 · CIELO COMPLETO',
  },
  {
    id: 'l1_varita',
    title: 'Chispa de madrugada',
    category: 'recuerdo',
    layer: 1,
    speaker: 'Estrella',
    lines: [
      '«No corras tan rápido, Aetheria. Prometí cuidarte mientras brillen las nubes.»',
      'Su luz se siente tibia, como una linterna debajo de la cobija.',
    ],
    starSuspicionDelta: -1,
  },
  {
    id: 'l1_deseo',
    title: 'Cuaderno de deseos',
    category: 'recuerdo',
    layer: 1,
    speaker: 'Nota',
    lines: [
      '«Deseo 1: que nunca falten estrellas.»',
      '«Deseo 2: volver a casa antes de que oscurezca.»',
      'Hay un tercer deseo tachado con fuerza hasta romper el papel.',
    ],
  },
  {
    id: 'l1_caldero',
    title: 'Notas de práctica',
    category: 'recuerdo',
    layer: 1,
    speaker: 'Nota',
    lines: [
      '«Las grietas brillan como puertas de cuento. Si entras, solo pide volver al jardín.»',
      'Al margen, con otra letra más pequeña: «no preguntes qué hay entre un mundo y otro».',
    ],
  },
  {
    id: 'l1_melodia',
    title: 'Canción de cuna',
    category: 'recuerdo',
    layer: 1,
    speaker: 'Aetheria',
    lines: [
      'Recuerdo una caja de música sobre mi escritorio.',
      'Tenía una bailarina que siempre se detenía en la misma nota… o quizá nunca empezó.',
    ],
  },
  {
    id: 'l1_amigas',
    title: 'Constelación de papel',
    category: 'otra_aetheria',
    layer: 1,
    speaker: 'Nota',
    lines: [
      'Un dibujo infantil con crayones: varias brujitas idénticas tomadas de la mano bajo estrellas doradas.',
      'Todas tienen el mismo lazo y el mismo nombre debajo.',
    ],
    starSuspicionDelta: 4,
  },

  // CAPA 2: INCONSISTENCIAS
  {
    id: 'l2_salida',
    title: 'Cartel descolorido',
    category: 'registro',
    layer: 2,
    speaker: 'Nota',
    lines: [
      '«La salida no conduce afuera.»',
      'Está escrito detrás de una señal verde de emergencia que apunta hacia un muro sólido.',
    ],
    starSuspicionDelta: 5,
    timestamp: 'SEÑAL · PASILLO B',
  },
  {
    id: 'l2_habitacion',
    title: 'Advertencia junto a la puerta',
    category: 'otra_aetheria',
    layer: 2,
    speaker: 'Otra Aetheria',
    lines: [
      '«Si encuentras tu habitación, no entres.»',
      '«No porque sea peligrosa… sino porque no querrás ver quién está esperando adentro.»',
    ],
    starSuspicionDelta: 6,
  },
  {
    id: 'l2_sonrisa',
    title: 'Boceto de un rostro',
    category: 'entidad',
    layer: 2,
    speaker: 'Nota',
    lines: [
      '«Las personas sonríen para demostrar felicidad.»',
      '«Error observado: las mejillas se estiran demasiado cuando nadie las corrige.»',
    ],
    timestamp: 'OBSERVACIÓN · 004',
  },
  {
    id: 'l2_reloj',
    title: 'Acta de tiempo',
    category: 'contradiccion',
    layer: 2,
    speaker: 'Registro' as any,
    lines: [
      'El reloj del corredor marca las 03:17 desde hace horas.',
      'Aun así, cada vez que miras de nuevo, el polvo sobre el cristal es más antiguo.',
    ],
    contradictionNote: 'El tiempo avanza aunque las agujas no se muevan.',
    timestamp: '03:17 / 03:17 / 03:17',
  },
  {
    id: 'l2_animales',
    title: 'Nota de campo',
    category: 'entidad',
    layer: 2,
    speaker: 'Nota',
    lines: [
      '«Los animales del jardín respiran bien, saltan bien, parpadean bien.»',
      '«Pero se detienen en seco cuando la mirada se aparta. Como si nadie hubiera escrito qué hacer solos.»',
    ],
  },
  {
    id: 'l2_papel_amarillo',
    title: 'Muestra de pared',
    category: 'registro',
    layer: 2,
    speaker: 'Voz',
    lines: [
      'El papel amarillo tiene un olor imposible de ubicar: lluvia tibia, crayón viejo y hospital.',
      'No es el recuerdo de una sola persona. Son diez casas superpuestas.',
    ],
  },

  // CAPA 3: RECUERDOS
  {
    id: 'l3_primera',
    title: 'Grabación #07',
    category: 'otra_aetheria',
    layer: 3,
    speaker: 'Otra Aetheria',
    lines: [
      '«Nosotras también creíamos ser la primera.»',
      '«Si escuchas el pitido antes de la tercera nota, no mires hacia arriba.»',
    ],
    altLines: [
      '«Esta grabación no existe todavía.»',
      '«La grabaste tú en el intento que aún no ocurre.»',
    ],
    contradictionNote: 'Tu propia voz coincide con la de la grabación #07.',
    starSuspicionDelta: 8,
    timestamp: 'CINTA · LADO B · 02:14',
  },
  {
    id: 'l3_foto_playa',
    title: 'Postal sin remitente',
    category: 'otra_aetheria',
    layer: 3,
    speaker: 'Aetheria',
    lines: [
      'Aparezco frente a un mar inmóvil sosteniendo una sombrilla que jamás tuve.',
      'Al reverso dice: «Aetheria · Prueba 14 · Cielo aprobado».',
    ],
    starSuspicionDelta: 6,
  },
  {
    id: 'l3_cinta_nombre',
    title: 'Eco en la cinta',
    category: 'registro',
    layer: 3,
    speaker: 'Transmisión',
    lines: [
      '«…¿Aetheria? Si puedes oír esto, dime cómo era tu madre antes del pasillo.»',
      'Solo se escucha estática y alguien pasando páginas muy despacio.',
    ],
    timestamp: 'AUDIO RECUPERADO · 199?',
  },
  {
    id: 'l3_estrella_aviso',
    title: 'Mensaje bajo el musgo',
    category: 'estrella',
    layer: 3,
    speaker: 'Otra Aetheria',
    lines: [
      '«No confíes en la estrella.»',
      '«Cuando te pide seguir adelante, no siempre te está guiando hacia la salida.»',
    ],
    starSuspicionDelta: 12,
  },
  {
    id: 'l3_nombres',
    title: 'Lista de elegidas',
    category: 'otra_aetheria',
    layer: 3,
    speaker: 'Nota',
    lines: [
      '01. Aetheria — dormida',
      '02. Aetheria — incompleta',
      '03. Aetheria — recordó demasiado',
      '04. Aetheria — [en observación]',
    ],
    starSuspicionDelta: 9,
  },
  {
    id: 'l3_voz_sin_dueno',
    title: 'Eco residual',
    category: 'contradiccion',
    layer: 3,
    speaker: 'Voz',
    lines: [
      'Alguien siguió contando hasta diez después de irse.',
      'El nueve sonó triste. El diez tuvo tu voz.',
    ],
    contradictionNote: 'No había nadie más en el escenario.',
  },

  // CAPA 4: LA ENTIDAD
  {
    id: 'l4_detras_cielo',
    title: 'Advertencia astral',
    category: 'entidad',
    layer: 4,
    speaker: 'Otra Aetheria',
    lines: [
      '«No recuerdes lo que hay detrás del cielo.»',
      '«Las estrellas nunca se apagaron. Algo empezó a quitarlas para ver qué hacíamos en la oscuridad.»',
    ],
    starSuspicionDelta: 12,
  },
  {
    id: 'l4_definicion_amor',
    title: 'Fragmento de comprensión',
    category: 'entidad',
    layer: 4,
    speaker: 'Desconocido',
    lines: [
      '«Intenté construir el lugar donde más felices fueron.»',
      '«No comprendo por qué lloran cuando repito una tarde entera para siempre.»',
    ],
    timestamp: 'SIN EMISOR · ANTES DEL TIEMPO',
  },
  {
    id: 'l4_estrella_lente',
    title: 'Óptica del acompañante',
    category: 'estrella',
    layer: 4,
    speaker: 'Transmisión',
    lines: [
      'La estrella no emite luz propia.',
      'Refleja algo inmenso que parpadea una vez cada mil sueños.',
    ],
    starSuspicionDelta: 15,
  },
  {
    id: 'l4_error_tierno',
    title: 'Informe de afecto',
    category: 'entidad',
    layer: 4,
    speaker: 'Desconocido',
    lines: [
      '«Le di un sombrero, un cielo violeta y una melodía para que no sintiera miedo.»',
      '«Aetheria es mi intento más parecido a un alma.»',
    ],
    starSuspicionDelta: 8,
  },
  {
    id: 'l4_contradiccion_mundo',
    title: 'Mapa superpuesto',
    category: 'contradiccion',
    layer: 4,
    speaker: 'Nota',
    lines: [
      'El mapa dice que nunca has estado en este bioma.',
      'Sin embargo, tu mano ya sabe exactamente dónde dar el salto.',
    ],
    contradictionNote: 'Tu memoria muscular recuerda partidas anteriores.',
  },
  {
    id: 'l4_pregunta_estrella',
    title: 'Duda encendida',
    category: 'estrella',
    layer: 4,
    speaker: 'Estrella',
    lines: [
      '«¿Y si yo tampoco elegí acompañarte?»',
      '«¿Y si solo soy la forma en que el cielo te pregunta si todavía quieres despertar?»',
    ],
    starSuspicionDelta: 6,
  },

  // CAPA 5: LA VERDAD (AMBIGUA)
  {
    id: 'l5_imaginacion',
    title: 'La única anomalía',
    category: 'entidad',
    layer: 5,
    speaker: 'Desconocido',
    lines: [
      '«Puedo repetir todo lo que fue amado, temido o perdido.»',
      '«Pero no puedo prever qué sueña una niña cuando inventa algo que nunca existió.»',
    ],
    timestamp: 'ARCHIVO · ÚLTIMA ENTRADA',
  },
  {
    id: 'l5_no_real',
    title: 'Hipótesis del recuerdo',
    category: 'contradiccion',
    layer: 5,
    speaker: 'Aetheria',
    lines: [
      'Tal vez no fui una niña que perdió sus estrellas.',
      'Tal vez soy la forma en que alguien —o algo— intenta no olvidar cómo era ser niña.',
    ],
    contradictionNote: 'Ser un recuerdo no impide sentir miedo.',
    starSuspicionDelta: 10,
  },
  {
    id: 'l5_creacion_nueva',
    title: 'Última página en blanco',
    category: 'recuerdo',
    layer: 5,
    speaker: 'Otra Aetheria',
    lines: [
      '«No destruyas el sueño por completo. Si el creador aprende a imaginar contigo, todo cambiará.»',
      '«…o quizá nos borrará al amanecer. Yo elegiría intentarlo.»',
    ],
  },
  {
    id: 'l5_jugador',
    title: 'Espejo de cristal',
    category: 'estrella',
    layer: 5,
    speaker: 'Estrella',
    lines: [
      '«Cada vez que pulsas empezar de nuevo, el universo obedece.»',
      '«¿Quién de los dos está intentando recordar a quién?»',
    ],
    starSuspicionDelta: 14,
  },
];

// Fix minor type cast in l2_reloj speaker cleanly at runtime (keeps enum intact)
(LORE_FRAGMENTS.find((f) => f.id === 'l2_reloj') as LoreFragment).speaker = 'Nota';

export const SPECIAL_EVENTS: Record<string, SpecialEventDef> = {
  TELEVISOR: {
    type: 'TELEVISOR',
    id: 'evt_televisor',
    title: 'EL TELEVISOR',
    subtitle: 'CANAL 00 · TRANSMISIÓN INTERRUMPIDA',
    minLayer: 1,
    speaker: 'Transmisión',
    lines: [
      'Un televisor antiguo parpadea en medio del silencio.',
      'En la pantalla aparece un programa infantil protagonizado por una chica mágica idéntica a ti.',
      'Una voz alegre anuncia: «¡Hola, pequeñas estrellas! Hoy aprenderemos qué hacer cuando nuestra amiga Aetheria deje de existir.»',
      'La transmisión se corta entre estática tibia.',
    ],
    altLinesByView: [
      [
        'El televisor vuelve a encenderse sin estar conectado.',
        'La chica mágica de la pantalla no repite el guion.',
        'Solo te mira en silencio y sostiene un cartel: «Esta vez no apagues la pantalla».',
      ],
    ],
    footerNote: 'REC · SIN SEÑAL DE ORIGEN',
    starSuspicionDelta: 8,
    anomalyBurst: 0.9,
  },
  HABITACION: {
    type: 'HABITACION',
    id: 'evt_habitacion',
    title: 'LA HABITACIÓN',
    subtitle: 'FRONTERA · PUERTA ABIERTA',
    minLayer: 2,
    speaker: 'Aetheria',
    lines: [
      'Una habitación idéntica a la del comienzo flota en el borde del camino.',
      'La lámpara sigue encendida. La manta está doblada exactamente como la dejaste.',
      'Alguien duerme en tu cama.',
      'Cuando te acercas descubres que esa persona eres tú.',
    ],
    altLinesByView: [
      [
        'La cama sigue tibia, pero esta vez está vacía.',
        'Sobre la almohada hay una pequeña estrella apagada.',
        'Alguien acaba de salir por la puerta del pasillo amarillo.',
      ],
    ],
    footerNote: '«Si encuentras tu habitación, no entres.»',
    starSuspicionDelta: 10,
    anomalyBurst: 0.85,
  },
  MENSAJE_PARED: {
    type: 'MENSAJE_PARED',
    id: 'evt_mensaje_pared',
    title: 'EL MENSAJE',
    subtitle: 'INSCRIPCIÓN EN LA PARED',
    minLayer: 1,
    speaker: 'Otra Aetheria',
    lines: [
      'Escrito con tiza pálida en la superficie del recuerdo:',
      '«Esta vez llegaste más lejos.»',
    ],
    footerNote: 'El trazo aún parece reciente.',
    starSuspicionDelta: 4,
    anomalyBurst: 0.55,
  },
  FOTOGRAFIA: {
    type: 'FOTOGRAFIA',
    id: 'evt_fotografia',
    title: 'EL RECUERDO',
    subtitle: 'FOTOGRAFÍA REVELADA',
    minLayer: 1,
    speaker: 'Aetheria',
    lines: [
      'Encuentras una fotografía descolorida junto a personas desconocidas.',
      'Todas sonríen como si te quisieran profundamente.',
      'No recuerdas el día. No recuerdas sus nombres.',
    ],
    altLinesByView: [
      [
        'Vuelves a observar la fotografía.',
        'Una de las figuras ha desaparecido.',
        'Su sombra quedó marcada en el papel.',
      ],
      [
        'Solo quedan dos siluetas borrosas detrás de ti.',
        'Sus ojos ya no apuntan a la cámara.',
      ],
      [
        'Ahora únicamente apareces tú en la fotografía.',
        'Al reverso aparece tu letra: «No vuelvas a mirarla».',
      ],
    ],
    footerNote: 'Cada mirada altera el archivo.',
    starSuspicionDelta: 7,
    anomalyBurst: 0.7,
  },
  TRANSMISION: {
    type: 'TRANSMISION',
    id: 'evt_transmision',
    title: 'LA TRANSMISIÓN',
    subtitle: 'FRECUENCIA ABANDONADA',
    minLayer: 2,
    speaker: 'Transmisión',
    lines: [
      'Una voz distorsionada atraviesa el aire sin ningún altavoz cerca:',
      '«El procedimiento de reconstrucción ha comenzado nuevamente.»',
      '«Conservar recuerdos compatibles. Descartar anomalías de imaginación.»',
    ],
    altLinesByView: [
      [
        '«Actualización de registro: la muestra responde al nombre de Aetheria.»',
        '«Advertencia: empieza a recordar intentos previos.»',
      ],
    ],
    footerNote: 'FIN DE TRANSMISIÓN · REPETIR EN BUCLE',
    starSuspicionDelta: 11,
    anomalyBurst: 0.95,
  },
  PUERTA_TRES_GOLPES: {
    type: 'PUERTA_TRES_GOLPES',
    id: 'evt_puerta',
    title: 'TRES GOLPES',
    subtitle: 'PASILLO AMARILLO · SIN SALIDA',
    minLayer: 2,
    speaker: 'Voz',
    lines: [
      'Una puerta de madera blanca se sostiene sola frente al papel amarillo.',
      'Al acercarte se escuchan tres golpes suaves desde el otro lado.',
      'Una voz infantil susurra: «Aetheria, ya puedes despertar».',
      'La perilla no gira hacia afuera.',
    ],
    footerNote: 'No estabas dormida.',
    starSuspicionDelta: 8,
    anomalyBurst: 0.8,
  },
  RELOJ_INMOVIL: {
    type: 'RELOJ_INMOVIL',
    id: 'evt_reloj',
    title: 'EL RELOJ INMÓVIL',
    subtitle: '03:17 · CONSTANTE',
    minLayer: 1,
    speaker: 'Nota',
    lines: [
      'Las agujas del reloj permanecen completamente inmóviles.',
      'Sin embargo, el segundero resuena dentro de tu cabeza.',
      'A lo lejos, un lugar que ya visitaste envejece un poco más.',
    ],
    footerNote: 'La entidad nunca comprendió la diferencia entre esperar y recordar.',
    starSuspicionDelta: 5,
    anomalyBurst: 0.6,
  },
};

export const NPC_DIALOGUES_BY_LAYER: Record<MysteryLayer, string[]> = {
  1: [
    '«¡Cuidado con los saltos, pequeña bruja! Hoy las nubes brillan bonito.»',
    '«¿Escuchaste la música del bosque? A veces me da sueño… pero buen sueño.»',
    '«Tu estrellita brilla muy fuerte hoy. Qué suerte tienes.»',
  ],
  2: [
    '«Qué alegre verte de nuevo… espera, ¿no habíamos hablado ya hace un minuto?»',
    '«No mires el reloj. Si no lo miras, sigue siendo temprano.»',
    '«Sonreí todo el día como me dijeron. ¿Se nota?»',
  ],
  3: [
    '«Aetheria… ayer vino otra chica con tu mismo sombrero. Dijo lo mismo que tú.»',
    '«Cuando te alejas, dejo de pensar hasta que vuelves a mirarme.»',
    '«¿Por qué tu estrella me está observando así?»',
  ],
  4: [
    '«No me preguntes qué había antes del prado. No me dejaron ese recuerdo.»',
    '«Si ves una foto mía sin rostro, no te preocupes. Solo está cargando.»',
    '«Él no quería asustarnos. De verdad cree que esto es amor.»',
  ],
  5: [
    '«Yo solo sé repetir tres frases. Pero tú… tú acabas de hacerme sentir algo nuevo.»',
    '«Cuando despiertes, no nos olvides. Aunque seamos un error.»',
    '«Vete hacia el portal antes de que se note que estamos improvisando.»',
  ],
};

export const STAR_WHISPERS_BY_MOOD: Record<
  'protectora' | 'observadora' | 'distante' | 'fallando',
  string[]
> = {
  protectora: [
    '«Sigue la luz, Aetheria.»',
    '«No tengas miedo de los saltos altos.»',
    '«Estoy aquí contigo.»',
  ],
  observadora: [
    '«¿Reconoces este lugar?»',
    '«Esta vez caminas más rápido.»',
    '«Qué curioso… casi nunca miras atrás.»',
  ],
  distante: [
    '«No entres en esa habitación.»',
    '«No hace falta recordar tanto.»',
    '«A veces es más seguro seguir el camino.»',
  ],
  fallando: [
    '«…sigues… observando…?»',
    '«B-bienvenida de nuevo, Aetheria.»',
    '«Yo tampoco recuerdo quién me encendió.»',
  ],
};

export const WALL_WHISPER_POOL: string[] = [
  'La salida no conduce afuera.',
  'No confíes en la estrella.',
  'Si encuentras tu habitación, no entres.',
  'No recuerdes lo que hay detrás del cielo.',
  'Nosotras también creíamos ser la primera.',
  '¿Quién dejó encendido el pasillo?',
  'Sonríe cuando te observe.',
  'El reloj avanzó mientras parpadeabas.',
  'Alguien ya limpió tus huellas.',
];

export const PLAYER_DIRECT_WHISPERS: string[] = [
  '¿Por qué volviste a abrir esta ventana?',
  'Estás recordando por ella.',
  'Aetheria no puede leer esto sin ti.',
  'Cada reinicio es una prueba más cercana.',
];

export const GAMEOVER_LINES_BY_LAYER: Record<MysteryLayer, string[]> = {
  1: ['Tu energía mágica se ha agotado en las sombras.'],
  2: ['El sueño se interrumpió antes de tiempo. Vuelve a intentarlo.'],
  3: ['Otra Aetheria no logró cruzar. El archivo conserva tu lugar.'],
  4: ['«El procedimiento de reconstrucción ha comenzado nuevamente.»'],
  5: ['No moriste. Solo se cerró el intento para volver a dibujarte.'],
};

export function computeMysteryLayer(data: {
  discoveredCount: number;
  seenEventsCount: number;
  attempts: number;
  furthestWorld: number;
  bossDefeats: number;
  contradictionCount: number;
}): MysteryLayer {
  const score =
    data.discoveredCount * 1.4 +
    data.seenEventsCount * 1.9 +
    Math.max(0, data.attempts - 1) * 1.6 +
    Math.max(0, data.furthestWorld - 1) * 1.2 +
    data.bossDefeats * 1.5 +
    data.contradictionCount * 1.8;

  if (score >= 22) return 5;
  if (score >= 15) return 4;
  if (score >= 9) return 3;
  if (score >= 4) return 2;
  return 1;
}
