// Datos de los niveles, módulos, ejercicios y ranking para el Duolingo Financiero

export const LEVELS = [
  { id: 'muy_facil', name: 'Muy Fácil', desc: 'Fundamentos financieros y conceptos iniciales' },
  { id: 'facil', name: 'Fácil', desc: 'Planificación, herramientas y gestión del crédito' },
  { id: 'normal', name: 'Normal', desc: 'Realidad económica argentina e inflación' }
];

export const ACHIEVEMENTS = [
  // Logros Positivos
  {
    id: 'pionero',
    name: 'Pionero del Peso',
    desc: 'Completá el primer módulo del nivel Muy Fácil.',
    icon: '🎖️',
    type: 'positive',
    ref: 'Manuel Belgrano (creador de la bandera y promotor del comercio/agricultura local)'
  },
  {
    id: 'cazador',
    name: 'Cazador de Ofertas',
    desc: 'Completá un módulo con el 100% de respuestas correctas.',
    icon: '🛒',
    type: 'positive',
    ref: 'Lita de Lazzari ("Camine, señora, camine")'
  },
  {
    id: 'sarmiento',
    name: 'Sarmiento del Presupuesto',
    desc: 'Terminá todos los módulos del nivel Muy Fácil.',
    icon: '✍️',
    type: 'positive',
    ref: 'Domingo Faustino Sarmiento (Padre de la educación pública)'
  },
  {
    id: 'especulador',
    name: 'Especulador del Blue',
    desc: 'Respondé correctamente 3 preguntas seguidas sobre tipos de cambio y dólar.',
    icon: '💸',
    type: 'positive',
    ref: 'Referencia humorística al mercado informal'
  },
  {
    id: 'alberdi',
    name: 'Alberdi del Ahorro',
    desc: 'Completá todos los módulos del nivel Fácil.',
    icon: '🏛️',
    type: 'positive',
    ref: 'Juan Bautista Alberdi (Padre de las bases económicas de la Constitución)'
  },
  {
    id: 'mitre',
    name: 'Mitre del Mercado',
    desc: 'Completá todos los módulos del nivel Normal.',
    icon: '📈',
    type: 'positive',
    ref: 'Bartolomé Mitre (Fundador del diario La Nación y propulsor de las finanzas)'
  },
  {
    id: 'racha_fuego',
    name: 'Racha de Fuego',
    desc: 'Mantené una racha activa de 5 días seguidos.',
    icon: '🔥',
    type: 'positive',
    ref: 'El Sol de Mayo en su versión más encendida'
  },
  
  // Logros de Errores (Negativos / Humorísticos)
  {
    id: 'veraz',
    name: 'Deudor en el Veraz',
    desc: 'Equivocate 3 veces en preguntas sobre tarjetas de crédito o deuda.',
    icon: '💳',
    type: 'negative',
    ref: 'Ingreso simulado al registro nacional de deudores'
  },
  {
    id: 'default',
    name: 'El Patrón del Default',
    desc: 'Perdé una racha de días activa o fallá todas las vidas en un módulo.',
    icon: '📉',
    type: 'negative',
    ref: 'Homenaje a los reiterados reordenamientos de deuda argentinos'
  },
  {
    id: 'corralito',
    name: 'Víctima del Corralito',
    desc: 'Perdé más de 200 de XP acumulados en preguntas de ahorro.',
    icon: '🏦',
    type: 'negative',
    ref: 'Recordatorio histórico del año 2001'
  },
  {
    id: 'trueque',
    name: 'Rey del Trueque',
    desc: 'Fallá la definición libre sobre dinero o inflación.',
    icon: '🔄',
    type: 'negative',
    ref: 'Regreso al Club del Trueque de principios del 2000'
  }
];



export const MODULES_DATA = [
  // --- NIVEL 1: MUY FÁCIL ---
  {
    id: 'm1',
    level: 'muy_facil',
    title: '¿Qué es el Dinero?',
    description: 'Comprendé el concepto de ingresos, gastos y cómo funciona un presupuesto personal básico.',
    exercises: [
      {
        id: 'm1_e1',
        type: 'true_false',
        question: 'El dinero físico moderno (billetes) tiene valor porque está respaldado por reservas de oro puro en las bóvedas del Banco Central.',
        correctAnswer: false,
        explanation: 'Incorrecto. El dinero moderno es "fiduciario". No posee respaldo en oro, sino que su valor se sustenta en la confianza de la sociedad y en el respaldo legal y económico del gobierno emisor.',
        aiContext: 'Dinero fiduciario versus patrón oro. Explica brevemente la historia de la abolición del patrón oro en 1971 y por qué los billetes actuales se basan en la confianza colectiva y el curso forzoso.'
      },
      {
        id: 'm1_e2',
        type: 'multiple_choice',
        question: '¿Cuál de las siguientes opciones describe de manera correcta la diferencia fundamental entre un gasto fijo y uno variable?',
        options: [
          'Los gastos fijos son obligatorios por ley, mientras que los variables son opcionales.',
          'Los gastos fijos son constantes e independientes del consumo (como el alquiler), mientras que los variables cambian según el uso o decisión (como salidas).',
          'Los gastos fijos solo se pagan con tarjeta y los variables con efectivo.',
          'Los gastos fijos aumentan con la racha del usuario y los variables disminuyen.'
        ],
        correctAnswer: 1,
        explanations: [
          'Incorrecto. Algunos gastos fijos no son de carácter legal (por ejemplo, una suscripción de streaming). La diferencia radica en su variabilidad y previsibilidad respecto al consumo.',
          '¡Correcto! Los gastos fijos son previsibles y recurrentes, facilitando la planeación. Los gastos variables fluctúan y son más sencillos de recortar en caso de necesidad.',
          'Incorrecto. Ambos tipos de gastos se pueden pagar con cualquier medio de pago; no es una distinción metodológica.',
          'Incorrecto. La racha de la aplicación no afecta la clasificación real de las finanzas de una persona.'
        ],
        aiContext: 'Gastos fijos vs. variables en la economía personal. Brinda pautas para identificar gastos hormiga como variables perjudiciales.'
      },
      {
        id: 'm1_e3',
        type: 'match_pairs',
        prompt: 'Uní cada componente del presupuesto con su definición correspondiente:',
        pairs: [
          { left: 'Ingreso', right: 'Dinero percibido regularmente por trabajo o rentas' },
          { left: 'Gasto Fijo', right: 'Salida de dinero recurrente con monto previsible' },
          { left: 'Gasto Variable', right: 'Erogación de dinero que cambia según el consumo diario' },
          { left: 'Ahorro', right: 'Porción del ingreso reservada para necesidades futuras' }
        ],
        aiContext: 'Estructura clásica del presupuesto familiar. Regla 50/30/20 (50% necesidades básicas/gastos fijos, 30% deseos/variables, 20% ahorro e inversión).'
      },
      {
        id: 'm1_e4',
        type: 'fill_blank',
        prompt: 'Completá la definición sobre la planificación financiera:',
        sentence: 'El presupuesto es la herramienta básica que permite registrar de forma estimada los _______ y egresos de dinero, con el objetivo de planificar y controlar nuestras finanzas personales.',
        options: ['ingresos', 'dólares', 'préstamos', 'activos'],
        correctAnswer: 'ingresos',
        explanation: '¡Correcto! El presupuesto equilibra la balanza financiera comparando ingresos (entradas de capital) contra egresos (salidas), previniendo el sobreendeudamiento.',
        aiContext: 'Uso del presupuesto como brújula financiera personal. Explica por qué registrar ingresos es el paso inicial para cualquier plan de ahorro.'
      },
      {
        id: 'm1_e5',
        type: 'definition',
        prompt: 'Definí con tus palabras qué es la **educación financiera** y cuál es su objetivo principal.',
        keywords: ['decisiones', 'dinero', 'informar', 'administrar', 'bienestar', 'recursos'],
        explanation: 'La educación financiera es la capacidad de comprender cómo funciona el dinero, cómo se obtiene, administra e invierte, permitiendo tomar decisiones informadas para lograr el bienestar económico personal.',
        aiContext: 'Definición formal de Educación Financiera de la OCDE. Explicación de la diferencia entre saber ahorrar y saber invertir, y la importancia de adquirir competencias financieras desde temprana edad.'
      }
    ]
  },
  {
    id: 'm2',
    level: 'muy_facil',
    title: 'El Ahorro bajo el Colchón',
    description: 'Conocé los riesgos de guardar dinero físico en efectivo y la importancia del concepto de pérdida de poder adquisitivo.',
    exercises: [
      {
        id: 'm2_e1',
        type: 'true_false',
        question: 'Guardar tus ahorros en dólares físicos ("bajo el colchón") te protege completamente de la pérdida de valor y poder de compra en el tiempo.',
        correctAnswer: false,
        explanation: 'Incorrecto. Si bien el dólar es más estable que el peso, también sufre inflación (históricamente entre 2% y 4% anual en EE.UU., alcanzando picos mayores). Con los años, el dólar físico guardado compra menos bienes reales.',
        aiContext: 'La inflación internacional y la depreciación del dólar físico. Explica que la Reserva Federal emite moneda y eso genera inflación, afectando al tenedor de billetes físicos.'
      },
      {
        id: 'm2_e2',
        type: 'multiple_choice',
        question: '¿Qué es el "poder adquisitivo" del dinero?',
        options: [
          'La cantidad de billetes físicos que una persona puede acumular físicamente.',
          'La cantidad de bienes y servicios que se pueden adquirir con una cantidad fija de dinero.',
          'El tipo de cambio oficial regulado por el Banco Central.',
          'El estatus social que otorga poseer cuentas bancarias en el exterior.'
        ],
        correctAnswer: 1,
        explanations: [
          'Incorrecto. La cantidad nominal de billetes no sirve si esos billetes no pueden comprar nada debido a la hiperinflación.',
          '¡Correcto! El poder adquisitivo refleja el valor real de la moneda. Si los precios de la economía suben y tus ingresos nominales se mantienen iguales, tu poder adquisitivo cae.',
          'Incorrecto. El tipo de cambio es el precio de una moneda en términos de otra, no mide directamente el poder de compra local.',
          'Incorrecto. Es un concepto económico objetivo de capacidad de consumo, no un aspecto sociológico de prestigio.'
        ],
        aiContext: 'Poder adquisitivo nominal versus real. Cómo la inflación deteriora los saldos monetarios si no se indexan o invierten.'
      },
      {
        id: 'm2_e3',
        type: 'match_pairs',
        prompt: 'Uní la estrategia financiera con el riesgo que conlleva:',
        pairs: [
          { left: 'Pesos en Efectivo', right: 'Rápida licuación de valor por inflación de dos o tres dígitos' },
          { left: 'Dólares en Efectivo', right: 'Pérdida moderada del 2% al 4% anual por inflación americana' },
          { left: 'Inversión Conservadora', right: 'Bajo riesgo, busca igualar o superar levemente la inflación' },
          { left: 'Inversión Especulativa', right: 'Potencial de alta ganancia aparejado con riesgo de pérdida de capital' }
        ],
        aiContext: 'Relación riesgo-retorno y la preservación del capital. Por qué no hacer nada con el dinero (colchón) también implica una decisión con costo financiero (costo de oportunidad).'
      },
      {
        id: 'm2_e4',
        type: 'fill_blank',
        prompt: 'Completá la frase sobre el costo del dinero inactivo:',
        sentence: 'El concepto de costo de _______ representa el beneficio que perdemos al elegir guardar el dinero físicamente en lugar de colocarlo en una alternativa de inversión productiva.',
        options: ['oportunidad', 'transacción', 'inflación', 'financiamiento'],
        correctAnswer: 'oportunidad',
        explanation: '¡Correcto! El costo de oportunidad mide lo que dejas de ganar (por ejemplo, los intereses de un depósito) por mantener el dinero líquido e inactivo.',
        aiContext: 'Costo de Oportunidad financiero. Ejemplos cotidianos: pesos parados en la cuenta sueldo versus colocados a tasa de interés diaria.'
      },
      {
        id: 'm2_e5',
        type: 'crossword',
        prompt: 'Resolvé este crucigrama sobre conceptos de valor en el mercado:',
        gridSize: 5,
        // Crucigrama diseñado:
        // Row 0: . V . . .  (V1: VALOR)
        // Row 1: T A S A .  (H1: TASA)
        // Row 2: . L . . .
        // Row 3: B O L S A  (H2: BOLSA)
        // Row 4: . R . . .
        clues: [
          { number: 1, direction: 'horizontal', row: 1, col: 0, clue: 'Porcentaje de interés que se aplica sobre un capital (4 letras)', answer: 'TASA' },
          { number: 2, direction: 'horizontal', row: 3, col: 0, clue: 'Mercado financiero donde se negocian valores públicos y privados (5 letras)', answer: 'BOLSA' },
          { number: 3, direction: 'vertical', row: 0, col: 1, clue: 'Grado de utilidad o aptitud de las cosas para satisfacer necesidades (5 letras)', answer: 'VALOR' }
        ],
        aiContext: 'Conceptos de Bolsa, Tasa de Interés y Valor Financiero. Cómo interactúan para permitir que el pequeño ahorrista invierta en corporaciones medianas o grandes.'
      }
    ]
  },

  // --- NIVEL 2: FÁCIL ---
  {
    id: 'm3',
    level: 'facil',
    title: 'El Banco como Aliado',
    description: 'Conocé el funcionamiento de las cajas de ahorro, cuentas corrientes y el uso adecuado de las tarjetas de débito.',
    exercises: [
      {
        id: 'm3_e1',
        type: 'true_false',
        question: 'Una tarjeta de débito permite realizar compras a crédito, es decir, el cobro se posterga hasta el mes siguiente permitiendo pagar en cuotas.',
        correctAnswer: false,
        explanation: 'Incorrecto. La tarjeta de débito descuenta el dinero de forma inmediata y directa de los fondos disponibles en tu caja de ahorro. Si no hay saldo suficiente en la cuenta, la transacción es rechazada.',
        aiContext: 'Débito versus Crédito. La tarjeta de débito funciona puramente como un medio electrónico de pago de fondos propios ya existentes, mientras que la de crédito es un préstamo de consumo a corto plazo.'
      },
      {
        id: 'm3_e2',
        type: 'multiple_choice',
        question: '¿Qué es una Caja de Ahorro en el sistema bancario argentino?',
        options: [
          'Una cuenta destinada a depositar fondos, generalmente gratuita en pesos, que permite retirar efectivo y realizar transferencias.',
          'Un préstamo de dinero a tasa fija para la compra de una vivienda familiar.',
          'Una caja física de seguridad que se alquila en la bóveda del banco.',
          'Una cuenta exclusiva para empresas multinacionales que operan en bolsa.'
        ],
        correctAnswer: 0,
        explanations: [
          '¡Correcto! En Argentina, las cajas de ahorro en pesos son gratuitas por regulación del BCRA, incluyendo tarjeta de débito asociada, transferencias bancarias y uso de cajeros de la propia entidad.',
          'Incorrecto. Eso describe a un crédito hipotecario, no a una caja de ahorro.',
          'Incorrecto. Eso es un cofre de seguridad físico, un servicio bancario complementario con costo de alquiler.',
          'Incorrecto. Está orientada principalmente a personas físicas y es el instrumento básico de bancarización obligatoria.'
        ],
        aiContext: 'Regulaciones del Banco Central de la República Argentina (BCRA) sobre la gratuidad de la caja de ahorro básica. Fomento de la inclusión financiera digital.'
      },
      {
        id: 'm3_e3',
        type: 'fill_blank',
        prompt: 'Completá la frase sobre las claves de seguridad bancaria:',
        sentence: 'La clave _______ de 4 dígitos se utiliza en cajeros automáticos, mientras que el código de seguridad (CVV) del reverso se solicita para compras online.',
        options: ['PIN', 'CBU', 'ALIAS', 'TOKEN'],
        correctAnswer: 'PIN',
        explanation: '¡Correcto! El PIN es tu clave numérica personal para operaciones físicas en cajeros. El CBU y ALIAS identifican tu cuenta para recibir dinero, y el CVV autentica transacciones electrónicas de la tarjeta.',
        aiContext: 'Ciberseguridad bancaria. Consejos de protección: nunca compartir claves PIN, claves de home banking (Token) o fotos de las tarjetas.'
      },
      {
        id: 'm3_e4',
        type: 'match_pairs',
        prompt: 'Uní cada código de identificación bancaria con su función exacta:',
        pairs: [
          { left: 'CBU', right: 'Código único de 22 dígitos numéricos que identifica una cuenta' },
          { left: 'ALIAS', right: 'Nombre de texto personalizado y fácil de recordar para transferir' },
          { left: 'CVU', right: 'Identificador de cuenta virtual para billeteras no bancarias' },
          { left: 'Token de Seguridad', right: 'Clave temporal dinámica para autorizar transacciones web' }
        ],
        aiContext: 'CBU (Clave Bancaria Uniforme) vs. CVU (Clave Virtual Uniforme). Coexistencia e interoperabilidad total en el sistema de pagos argentino.'
      },
      {
        id: 'm3_e5',
        type: 'crossword',
        prompt: 'Resolvé este crucigrama sobre identificación y cuentas bancarias:',
        gridSize: 5,
        // Crucigrama diseñado:
        // Row 0: . B . . .  (V1: BANCO)
        // Row 1: C B U . .  (H1: CBU)
        // Row 2: . N . . .
        // Row 3: P I N . .  (H2: PIN)
        // Row 4: . O . . .
        clues: [
          { number: 1, direction: 'horizontal', row: 1, col: 0, clue: 'Clave Bancaria Uniforme de 22 dígitos (3 letras)', answer: 'CBU' },
          { number: 2, direction: 'horizontal', row: 3, col: 0, clue: 'Clave numérica personal para cajeros (3 letras)', answer: 'PIN' },
          { number: 3, direction: 'vertical', row: 0, col: 1, clue: 'Entidad financiera autorizada a captar depósitos y otorgar créditos (5 letras)', answer: 'BANCO' }
        ],
        aiContext: 'El rol de los bancos comerciales y la intermediación financiera. Cómo canalizan el ahorro del público hacia la inversión productiva mediante préstamos.'
      }
    ]
  },
  {
    id: 'm4',
    level: 'facil',
    title: 'El Crédito no es Plata Gratis',
    description: 'Entendé el costo del financiamiento, el uso de las tarjetas de crédito y los peligros del endeudamiento descontrolado.',
    exercises: [
      {
        id: 'm4_e1',
        type: 'true_false',
        question: 'Pagar únicamente el "pago mínimo" del resumen mensual de la tarjeta de crédito es una buena estrategia para mantener la deuda controlada sin generar sobrecostos.',
        correctAnswer: false,
        explanation: 'Incorrecto. Realizar el pago mínimo es sumamente nocivo. El saldo restante no cancelado se financia con intereses altísimos (tasa de interés de tarjeta de crédito). La deuda puede crecer de forma exponencial, atrapando al usuario.',
        aiContext: 'El peligro del pago mínimo. Explica el concepto de interés compuesto aplicado a la deuda y por qué es aconsejable pagar siempre el "saldo total al vencimiento".'
      },
      {
        id: 'm4_e2',
        type: 'multiple_choice',
        question: '¿Qué representa el CFT (Costo Financiero Total) al solicitar un préstamo o financiar compras?',
        options: [
          'La suma de las cuotas del préstamo sin incluir los impuestos.',
          'La verdadera tasa que pagarás, ya que incluye la tasa de interés nominal, comisiones, cargos e impuestos.',
          'El cargo de mantenimiento administrativo que cobra la tarjeta por cada compra realizada.',
          'El dinero disponible que te queda después de pagar el alquiler.'
        ],
        correctAnswer: 1,
        explanations: [
          'Incorrecto. El CFT incluye obligatoriamente intereses, cargos administrativos y seguros. Mirar solo la tasa pura engaña sobre el costo real.',
          '¡Correcto! En Argentina, el CFT es el indicador clave a comparar al contraer una deuda. Dos préstamos con la misma tasa de interés (TNA) pueden tener CFT muy diferentes debido a comisiones y cargos ocultos.',
          'Incorrecto. Ese es el cargo administrativo periódico, el CFT es una tasa porcentual anualizadora global.',
          'Incorrecto. Eso es flujo de caja o superávit personal, no un concepto de costo de financiación.'
        ],
        aiContext: 'El Costo Financiero Total (CFT) como herramienta transparente para la protección del consumidor financiero. Explicación de TNA vs. TEA vs. CFT.'
      },
      {
        id: 'm4_e3',
        type: 'fill_blank',
        prompt: 'Completá la advertencia sobre el historial crediticio:',
        sentence: 'Si una persona acumula retrasos reiterados en el pago de sus cuotas de préstamos, caerá con una mala calificación en bases de datos de deudores como el _______, afectando su acceso futuro a créditos bancarios.',
        options: ['Veraz', 'CBU', 'Merval', 'Indec'],
        correctAnswer: 'Veraz',
        explanation: '¡Correcto! El Veraz (y la central de deudores del BCRA) recopila el comportamiento de pago de las personas. Una mala calificación dificulta alquilar, sacar tarjetas o pedir préstamos.',
        aiContext: 'Historial crediticio y calificación del BCRA (del 1 al 6, siendo 1 Situación Normal y superior a 3 problemas graves de pago). Cómo cuidar el perfil financiero.'
      },
      {
        id: 'm4_e4',
        type: 'match_pairs',
        prompt: 'Uní el término de crédito con su descripción operativa:',
        pairs: [
          { left: 'Límite de Compra', right: 'Monto máximo autorizado por la tarjeta para gastar' },
          { left: 'Fecha de Cierre', right: 'Día en que se consolida el consumo del mes y se emite el resumen' },
          { left: 'Fecha de Vencimiento', right: 'Último día disponible para abonar el resumen sin recargos' },
          { left: 'Interés Punitorio', right: 'Recargo cobrado por retrasarse más allá del vencimiento' }
        ],
        aiContext: 'Mecánica de la tarjeta de crédito. Explicación del período de gracia (lapso entre el cierre y el vencimiento donde se compra a tasa 0% si se paga el total).'
      },
      {
        id: 'm4_e5',
        type: 'definition',
        prompt: 'Explicá qué es una **tasa de interés** y cuál es la diferencia entre tasa de interés activa y pasiva en un banco.',
        keywords: ['precio', 'dinero', 'préstamo', 'deposita', 'cobra', 'paga'],
        explanation: 'La tasa de interés es el precio por el uso del dinero en el tiempo. La tasa activa es la que el banco cobra a quienes piden préstamos (más alta), y la pasiva es la que el banco paga a quienes depositan ahorros (más baja).',
        aiContext: 'Spread bancario. Explicación del negocio tradicional del banco de captación y colocación de dinero, y el margen bruto que esto genera.'
      }
    ]
  },

  // --- NIVEL 3: NORMAL ---
  {
    id: 'm5',
    level: 'normal',
    title: 'Sobreviviendo a la Inflación',
    description: 'Entendé qué es la inflación, cómo se mide a través del IPC, y cómo impacta en las decisiones diarias de los argentinos.',
    exercises: [
      {
        id: 'm5_e1',
        type: 'true_false',
        question: 'La inflación es el aumento del precio de un único producto particular (como la carne o el pan) debido a problemas de producción estacional.',
        correctAnswer: false,
        explanation: 'Incorrecto. La inflación se define como el aumento generalizado y sostenido del nivel de precios de la economía de un país a lo largo del tiempo. Un aumento puntual de un producto estacional no constituye inflación sistémica.',
        aiContext: 'Definición macroeconómica de inflación. Explicación del fenómeno multicausal y cómo la emisión monetaria excedente, la devaluación y las expectativas retroalimentan el proceso.'
      },
      {
        id: 'm5_e2',
        type: 'multiple_choice',
        question: '¿Qué organismo público oficial se encarga de medir la inflación en la Argentina mediante el Índice de Precios al Consumidor (IPC)?',
        options: [
          'El Banco Central de la República Argentina (BCRA).',
          'El Instituto Nacional de Estadística y Censos (INDEC).',
          'La Bolsa de Comercio de Buenos Aires.',
          'La AFIP.'
        ],
        correctAnswer: 1,
        explanations: [
          'Incorrecto. El BCRA regula la política monetaria y financiera, pero no es el encargado de relevar los precios minoristas directamente.',
          '¡Correcto! El INDEC mide mensualmente la variación de precios de una canasta de bienes y servicios representativa de los hogares (IPC), publicando la inflación mensual e interanual.',
          'Incorrecto. La Bolsa registra transacciones de acciones y bonos privados, no mide variables macroeconómicas generales.',
          'Incorrecto. La AFIP es la agencia de recaudación fiscal e impositiva del Estado nacional.'
        ],
        aiContext: 'Funcionamiento del INDEC y la metodología del IPC. Cómo se conforma la canasta básica total y alimentaria para medir pobreza e indigencia.'
      },
      {
        id: 'm5_e3',
        type: 'fill_blank',
        prompt: 'Completá el concepto de tasa en términos de inflación:',
        sentence: 'La tasa de interés _______ es aquella que descuenta el efecto de la inflación sobre los rendimientos nominales obtenidos, determinando si realmente ganamos o perdimos poder de compra.',
        options: ['real', 'nominal', 'ficticia', 'variable'],
        correctAnswer: 'real',
        explanation: '¡Correcto! Tasa Real = Tasa Nominal - Inflación. Si un plazo fijo paga 80% nominal pero la inflación es del 100%, la tasa de interés real es negativa (-20%).',
        aiContext: 'Ecuación de Fisher y tasas de interés reales positivas. Por qué las políticas de tasas reales positivas buscan incentivar el ahorro en moneda local.'
      },
      {
        id: 'm5_e4',
        type: 'match_pairs',
        prompt: 'Uní el término macroeconómico con su definición conceptual:',
        pairs: [
          { left: 'Inflación', right: 'Suba generalizada y persistente de todos los precios de la economía' },
          { left: 'Deflación', right: 'Caída generalizada y prolongada del nivel de precios' },
          { left: 'Hiperinflación', right: 'Aumento descontrolado de precios de extrema gravedad (ej. >50% mensual)' },
          { left: 'Estanflación', right: 'Coexistencia de alta inflación con recesión económica y desempleo' }
        ],
        aiContext: 'Tipos y escalas de inflación. Casos históricos de hiperinflación en Argentina (1989/1990) y el concepto de velocidad de circulación del dinero.'
      },
      {
        id: 'm5_e5',
        type: 'crossword',
        prompt: 'Resolvé este crucigrama sobre organismos e índices de inflación:',
        gridSize: 5,
        // Crucigrama diseñado:
        // Row 0: . I . . .  (V1: INDEC)
        // Row 1: . N . . .
        // Row 2: I P C . .  (H1: IPC)
        // Row 3: . E . . .
        // Row 4: . C . . .
        clues: [
          { number: 1, direction: 'horizontal', row: 2, col: 0, clue: 'Índice de Precios al Consumidor (3 letras)', answer: 'IPC' },
          { number: 2, direction: 'vertical', row: 0, col: 1, clue: 'Instituto nacional de estadísticas de Argentina (5 letras)', answer: 'INDEC' }
        ],
        aiContext: 'Relevancia de los datos macroeconómicos abiertos. Cómo los agentes económicos utilizan el IPC para ajustar contratos de alquiler, paritarias salariales y cuotas financieras.'
      }
    ]
  },
  {
    id: 'm6',
    level: 'normal',
    title: 'Plazo Fijo vs. Billeteras Virtuales',
    description: 'Analizá las diferencias entre una inversión de plazo fijo tradicional y los fondos comunes de inversión remunerados de las billeteras virtuales.',
    exercises: [
      {
        id: 'm6_e1',
        type: 'true_false',
        question: 'Una billetera virtual remunerada (como Mercado Pago o Ualá) ofrece liquidez inmediata, lo que significa que podés usar el dinero en cualquier momento sin esperar un plazo de vencimiento.',
        correctAnswer: true,
        explanation: '¡Correcto! A diferencia de un Plazo Fijo (donde el dinero queda inmovilizado un mínimo de 30 días), los saldos remunerados de billeteras virtuales permiten realizar pagos, transferencias o retiros instantáneos mientras generan rendimientos diarios.',
        aiContext: 'Liquidez inmediata versus inmovilización de capital. Explicación de cómo las billeteras virtuales invierten en Fondos Comunes de Inversión (FCI) de dinero (Money Market) de rescate inmediato.'
      },
      {
        id: 'm6_e2',
        type: 'multiple_choice',
        question: '¿Qué sucede si constituís un "Plazo Fijo UVA" en lugar de un Plazo Fijo tradicional?',
        options: [
          'Tu dinero se invierte en la bolsa en acciones de tecnología.',
          'Los pesos se convierten en dólares físicos que te devuelven al final del mes.',
          'El rendimiento se ajusta por la inflación oficial más un pequeño interés adicional, requiriendo un plazo mínimo de 180 días.',
          'El banco te cobra una comisión diaria del 10% por el resguardo.'
        ],
        correctAnswer: 2,
        explanations: [
          'Incorrecto. La UVA (Unidad de Valor Adquisitivo) está atada al coeficiente CER (inflación del INDEC), no al rendimiento de acciones bursátiles.',
          'Incorrecto. Es un depósito en pesos indexados, no se dolariza el capital depositado.',
          '¡Correcto! El Plazo Fijo UVA garantiza que tu dinero no pierda poder de compra frente a la inflación oficial de INDEC, pero a cambio exige inmovilizar el dinero por un lapso sustancialmente mayor (mínimo 180 días).',
          'Incorrecto. El plazo fijo es un depósito remunerado a tu favor, no te cobran comisión de custodia.'
        ],
        aiContext: 'Plazo Fijo UVA precancelable. Concepto de indexación por inflación y la conveniencia según el perfil del ahorrista y las expectativas de inflación futura.'
      },
      {
        id: 'm6_e3',
        type: 'fill_blank',
        prompt: 'Completá el concepto de rendimiento anual en pesos:',
        sentence: 'La Tasa Nominal Anual (TNA) es la tasa de referencia sin capitalización, mientras que la Tasa Efectiva Anual (_______) contempla la reinversión de los intereses ganados período tras período.',
        options: ['TEA', 'TVA', 'UVA', 'CFT'],
        correctAnswer: 'TEA',
        explanation: '¡Correcto! La TEA mide el rendimiento real acumulado al cabo de un año si cada mes volvés a colocar el capital inicial más los intereses percibidos (efecto de interés compuesto).',
        aiContext: 'El milagro del interés compuesto y la TEA. Cómo la capitalización mensual incrementa exponencialmente el rendimiento total nominal.'
      },
      {
        id: 'm6_e4',
        type: 'match_pairs',
        prompt: 'Uní el instrumento de inversión local con su característica principal:',
        pairs: [
          { left: 'Plazo Fijo Tradicional', right: 'Mínimo de 30 días, tasa de interés fija preestablecida' },
          { left: 'Plazo Fijo UVA', right: 'Mínimo de 180 días, ajusta capital según la inflación oficial' },
          { left: 'Billetera Remunerada', right: 'Genera rendimientos diarios con disponibilidad total e inmediata' },
          { left: 'Acciones de Bolsa', right: 'Renta variable, sin garantía de rendimiento y con volatilidad de precio' }
        ],
        aiContext: 'Instrumentos de renta fija versus renta variable en Argentina. Concepto de perfil de riesgo del inversor (conservador, moderado, agresivo).'
      },
      {
        id: 'm6_e5',
        type: 'definition',
        prompt: 'Definí qué es un **Fondo Común de Inversión (FCI)** de rescate inmediato (Money Market) y explicá cómo genera sus ganancias diarias.',
        keywords: ['ahorristas', 'administra', 'liquidez', 'intereses', 'bancos', 'cartera'],
        explanation: 'Un FCI Money Market reúne aportes de muchos ahorristas para invertirlos de forma diversificada en depósitos a plazo fijo, cuentas remuneradas y cauciones bancarias de muy bajo riesgo. Genera rendimientos que se distribuyen diariamente a las cuentas de los usuarios.',
        aiContext: 'Estructura legal de los Fondos Comunes de Inversión: Sociedad Gerente (administra) y Sociedad Depositaria (custodia). Regulación de la CNV (Comisión Nacional de Valores).'
      }
    ]
  },
  {
    id: 'm7',
    level: 'normal',
    title: 'El Laberinto del Dólar',
    description: 'Entendé los distintos tipos de cambio en Argentina (Oficial, MEP, Blue) y los conceptos de cepo cambiario y brecha.',
    exercises: [
      {
        id: 'm7_e1',
        type: 'true_false',
        question: 'El "Dólar MEP" (también conocido como Dólar Bolsa) es un mercado informal e ilegal donde los billetes se compran y venden en cuevas de la city porteña.',
        correctAnswer: false,
        explanation: 'Incorrecto. El Dólar MEP es una operatoria legal, formal y registrada. Se obtiene comprando en pesos bonos soberanos que cotizan tanto en pesos como en dólares (ej. AL30) en el mercado financiero local, y vendiéndolos luego por dólares tras cumplir un plazo de retención ("parking").',
        aiContext: 'Mecánica del Dólar MEP. Explicación de la legalidad de la operatoria financiera de arbitraje de títulos públicos regulada por la CNV.'
      },
      {
        id: 'm7_e2',
        type: 'multiple_choice',
        question: '¿A qué se denomina "brecha cambiaria" en la economía argentina?',
        options: [
          'A la diferencia de cotización entre el dólar estadounidense y el euro europeo.',
          'Al margen de ganancia que se quedan las casas de cambio al vender billetes.',
          'A la distancia porcentual entre el tipo de cambio oficial regulado por el Banco Central y los tipos de cambio alternativos (MEP, CCL, Blue).',
          'A la cantidad máxima de dólares que los bancos pueden prestar a empresas exportadoras.'
        ],
        correctAnswer: 2,
        explanations: [
          'Incorrecto. Esa es la paridad cambiaria cruzada internacional, no la brecha local.',
          'Incorrecto. Ese es el spread cambiario minorista (compra-venta), que suele ser menor al 5%.',
          '¡Correcto! Cuando existen severas restricciones al acceso de divisa oficial ("cepo"), surgen cotizaciones alternativas libres. La brecha cambiaria mide la disparidad entre la cotización controlada y la libre.',
          'Incorrecto. Ese es un límite técnico de liquidez bancaria en moneda extranjera.'
        ],
        aiContext: 'Efectos económicos de la brecha cambiaria: distorsión en la liquidación de exportaciones, sobrefacturación de importaciones y presiones sobre las reservas del BCRA.'
      },
      {
        id: 'm7_e3',
        type: 'fill_blank',
        prompt: 'Completá la frase sobre regulaciones cambiarias:',
        sentence: 'El _______ cambiario es la denominación popular para las restricciones cuantitativas e impositivas impuestas por el gobierno al acceso y compra de divisas extranjeras.',
        options: ['cepo', 'bono', 'mercado', 'impuesto'],
        correctAnswer: 'cepo',
        explanation: '¡Correcto! El cepo cambiario busca frenar la salida de dólares de las reservas brutas del Banco Central, racionando el acceso del público y empresas al mercado oficial.',
        aiContext: 'Historia de los controles de cambio en la economía argentina contemporánea y los incentivos que crean para los mercados financieros alternativos.'
      },
      {
        id: 'm7_e4',
        type: 'match_pairs',
        prompt: 'Uní el tipo de dólar con su método de adquisición y regulación legal:',
        pairs: [
          { left: 'Dólar Oficial Mayorista', right: 'Operaciones comerciales de importación/exportación autorizadas por el BCRA' },
          { left: 'Dólar Ahorro', right: 'Cupo mensual con recargo de impuesto PAIS y percepciones de ganancias' },
          { left: 'Dólar MEP (Bolsa)', right: 'Adquirido legalmente liquidando bonos de deuda local en dólares' },
          { left: 'Dólar Blue', right: 'Transado en efectivo en cuevas del circuito informal no regulado' }
        ],
        aiContext: 'Comparativa de cotizaciones y el concepto de arbitraje (rulo financiero) cuando las brechas entre cotizaciones son muy amplias.'
      },
      {
        id: 'm7_e5',
        type: 'crossword',
        prompt: 'Resolvé este crucigrama sobre tipos de cambio y cotizaciones:',
        gridSize: 5,
        // Crucigrama diseñado:
        // Row 0: . M . . .  (V1: MEP)
        // Row 1: . E . . .
        // Row 2: C E P O .  (H1: CEPO)
        // Row 3: . . . . .
        // Row 4: . B L U E  (H2: BLUE - starting col 1)
        clues: [
          { number: 1, direction: 'horizontal', row: 2, col: 0, clue: 'Control, restricción o traba cambiaria que limita la compra de divisas (4 letras)', answer: 'CEPO' },
          { number: 2, direction: 'horizontal', row: 4, col: 1, clue: 'Dólar informal, paralelo o de mercado negro (4 letras)', answer: 'BLUE' },
          { number: 3, direction: 'vertical', row: 0, col: 1, clue: 'Dólar Bolsa que se obtiene de la compraventa de bonos (3 letras)', answer: 'MEP' }
        ],
        aiContext: 'Dinámica cambiaria argentina. Cómo se calcula la brecha y el impacto de los dólares financieros en la formación de precios internos.'
      }
    ]
  }
];
