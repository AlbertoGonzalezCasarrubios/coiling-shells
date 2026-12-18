/**
 * Long pages of the Theory window in Spanish: the theory of each model, the
 * controls and the credits (HTML with TeX, typeset by MathJax when shown).
 */
import {
  GENERAL_TEX,
  DEFS_TEX,
  MIRROR_TEX,
  ORN_REFS,
  REFS,
  AI_TEX,
  AS_TEX,
  GLOBAL_TEX,
  GRADIENT_TEX,
  HORMONE_TEX,
  MEIN_REFS,
  ornamentFigure,
  APERTURE_TEX,
} from './tex.js';

/** Sketch of the kinds of ornament, with the labels of this language. */
const ORN_FIGURE = ornamentFigure({
  ribs: 'Costillas axiales',
  cords: 'Cordones espirales',
  net: 'Retícula y nódulos',
  keel: 'Quilla y espinas',
  margin: 'línea gruesa: borde de la abertura',
  growth: 'crecimiento',
  periphery: 'periferia',
  alt: 'Esquema de un trozo de vuelta visto desde fuera, con el crecimiento hacia la derecha y el borde de la abertura a la derecha: las costillas axiales son paralelas al borde, los cordones espirales van a lo largo de la vuelta, la retícula los combina con nódulos en los cruces, y la quilla es un cordón fuerte con una fila de espinas.',
});

export default {
  'info.raup': `
    <blockquote class="quote">
      <p>“The basic form of many coiled gastropod shells can be defined by four parameters. A digital computer with automatic plotting equipment can be used to make graphical reconstructions of a shell from any given values of the four parameters.”</p>
      <cite>— David M. Raup, <i>Science</i> (1962)</cite>
      <p class="translation">«La forma básica de muchas conchas enrolladas de gasterópodos puede definirse mediante cuatro parámetros. Un ordenador digital con un trazador automático puede usarse para reconstruir gráficamente una concha a partir de cualquier valor de esos cuatro parámetros.»</p>
    </blockquote>

    <h3>Crecer sin cambiar de forma</h3>
    <p>Un caracol, un ammonites o una almeja nunca rehacen la parte de la concha que ya han construido: solo añaden material nuevo en el borde de la abertura. Si cada incremento tiene las mismas proporciones que el anterior, la concha se hace más grande, pero conserva su forma. Este es el crecimiento gnomónico o autosemejante, y la curva matemática que genera se denomina <strong>espiral logarítmica</strong>: en cada vuelta, la distancia al centro se multiplica por el mismo factor. Por eso un caracol joven parece una copia diminuta de un adulto.</p>
    <p>En los años 60, el paleontólogo David M. Raup formalizó este principio y lo convirtió en un programa de ordenador capaz de dibujar una concha enrollada a partir de solo cuatro parámetros. Así, pudo estudiar no solo las conchas que existen, sino todas las que podrían existir.</p>

    <h3>Los cuatro parámetros</h3>
    <p>Imagina la abertura como una curva cerrada (aquí, una elipse) situada en un plano que contiene el eje de enrollamiento. A medida que el animal crece, esa curva gira alrededor del eje, aumenta de tamaño y se desliza a lo largo de él. Cuatro números describen ese movimiento:</p>
    <ul>
      <li><strong>\\(W\\): Tasa de expansión de la espiral.</strong> Cuánto crece la abertura en una vuelta completa: con \\(W = 2\\), cada vuelta mide el doble que la anterior. Con valores bajos (entre 1,2 y 3, aproximadamente) salen muchas vueltas apretadas, como en la mayoría de caracoles y ammonites. Con valores muy altos (de cientos a miles), la concha es casi toda abertura y apenas recorre una fracción de vuelta, como en los bivalvos.</li>
      <li><strong>\\(D\\): Distancia al eje.</strong> La distancia del eje al borde interno de la abertura dividida entre la distancia a su borde externo. Con \\(D = 0\\), el borde interno toca el eje y las vueltas lo cierran por completo (no hay ombligo). Al aumentar \\(D\\) se abre un hueco a lo largo del eje, el ombligo, hasta que el tubo se enrolla suelto.</li>
      <li><strong>\\(T\\): Tasa de traslación.</strong> Cuánto se desplaza la abertura a lo largo del eje en comparación con lo que se aleja de él. Con \\(T = 0\\), todas las vueltas quedan en un mismo plano: son las conchas planispirales, como el nautilus, los ammonites o <i>Planorbis</i>. Con valores pequeños, la espira es baja, como en el caracol de jardín; con valores intermedios, cónica, como en <i>Trochus</i> o <i>Peringia</i>; con valores grandes, alta y esbelta, como en <i>Turritella</i>.</li>
      <li><strong>\\(S\\): Forma de la abertura.</strong> La razón entre el semieje axial y el radial de la elipse. \\(S = 1\\) es un círculo; con \\(S > 1\\), la abertura es más alta que ancha, y con \\(S < 1\\), aplanada.</li>
    </ul>
    <p>Para dibujar una concha hacen falta dos ajustes más, aunque no cambian sus proporciones. Uno es el <strong>sentido de enrollamiento</strong>. La mayoría de las conchas de gasterópodos son dextrales (o dextrorsas): vista desde el ápice, la espiral avanza hacia la abertura en el sentido de las agujas del reloj. Las conchas sinistrales (o sinistrorsas), como las de <i>Physa</i>, son su imagen especular. El otro es el <strong>número de vueltas</strong> \\(N\\), que solo indica qué parte de la espiral se dibuja.</p>

    <h3>La ecuación</h3>
    <p>Todo este movimiento se describe con una sola ecuación. Cada punto de la concha se sitúa con dos ángulos: uno dice en qué punto de la espiral está, desde el ápice hasta la abertura final, y el otro en qué punto del contorno de la abertura. Tras cada vuelta completa, todas las longitudes se han multiplicado por \\(W\\). La ecuación, con los términos desglosados, está en la página <a href="#eq-raup" class="eq-link" data-eq-section="eq-raup">Ecuaciones</a>.</p>

    <h3>Cómo leer el dibujo</h3>
    <p>En el modo de líneas, la malla muestra la geometría. Cada casilla de la malla se divide en dos triángulos, las piezas con las que se dibuja la superficie; sus filas y columnas son las dos familias de líneas del modelo, y en Apariencia se pueden dibujar algunas de ellas solas y más gruesas. Las líneas que siguen la espiral (\\(\\varphi\\) constante) recorren el camino de un mismo punto de la abertura mientras la concha crece, como los cordones espirales de muchos caracoles. Las líneas que rodean el tubo (\\(\\theta\\) constante) son líneas de crecimiento, equivalentes a las finas líneas que se ven en las conchas reales, que indican las posiciones donde estuvo la abertura.</p>
    <p>Los botones de vista dan las orientaciones estándar en malacología: <em>apertural</em> (de frente a la abertura, con el ápice arriba), <em>dorsal</em> o abapertural (desde el lado opuesto), <em>apical</em> (desde el ápice, mirando a lo largo del eje), <em>umbilical</em> (desde abajo) y <em>perfil</em> (de lado, con la abertura de canto).</p>

    <h3>El morfoespacio teórico</h3>
    <p>Cada combinación de \\(W, D, T\\) y \\(S\\) es un punto de un espacio de conchas posibles: el <strong>morfoespacio teórico</strong>. Raup lo representó como un cubo cuyos ejes son \\(W\\), \\(D\\) y \\(T\\). En las conchas planispirales (\\(T = 0\\)) hay un límite importante en el plano \\(W\\)–\\(D\\): las vueltas sucesivas se tocan cuando \\(D = 1/W\\). Por debajo de esa curva, cada vuelta se solapa con la anterior; por encima, las vueltas se separan y el tubo se enrolla suelto, dejando espacio vacío entre las vueltas. Este enrollamiento abierto es una forma rara en la naturaleza, posiblemente porque, al no apoyarse una vuelta sobre otra, la concha resulta más frágil. Aun así, aparece en algunos grupos fósiles, en algunos caracoles actuales y en el cefalópodo <i>Spirula</i>.</p>
    <p>Cuando Raup situó conchas reales en este espacio, vio que todas las formas conocidas ocupan únicamente unas pocas regiones pequeñas. 
    La mayoría de los gasterópodos tienen \\(W\\) bajo y \\(D\\) pequeño; los ammonoideos, \\(W\\) bajo y un intervalo de \\(D\\) más amplio, 
    y los bivalvos y braquiópodos, \\(W\\) muy alto. La mayor parte del espacio teórico está vacío. 
    Esto ocurre por varias razones: muchas de las geometrías teóricas serían frágiles o poco funcionales para el animal,
    otras resultarían imposibles de fabricar debido al crecimiento de los organismos, y otros diseños sí podrían ser viables, pero simplemente nunca fueron «explorados» por la evolución.
    El morfoespacio permite visualizar y medir no solo qué formas existen, existieron o no existen, sino también plantear cuáles son los límites físicos y evolutivos de la forma de las conchas.</p>
    <p>El panel <em>Morfoespacio</em> de la barra lateral muestra dónde se encuentra la concha representada en el morfoespacio teórico, y también puede verse sobre la vista 3D desde el menú <em>Ver</em>. Haz clic o arrastra sobre él para moverte a otro punto.</p>
    <p>Ese panel es un <strong>corte</strong> plano del cubo de Raup: muestra \\(W\\) y \\(D\\) con el valor actual de \\(T\\). Al moverte por él solo cambian \\(W\\) y \\(D\\); \\(T\\), \\(S\\) y \\(N\\) se mantienen. Esto es importante, porque muchos grupos se distinguen sobre todo por \\(T\\): gasterópodos y ammonoideos se solapan en el plano \\(W\\)–\\(D\\), pero los ammonoideos son planispirales (\\(T = 0\\)) y la mayoría de los gasterópodos no. Un caracol llevado a la región de los ammonoideos conserva su espira, así que no se convierte en un ammonites. El panel atenúa las regiones de los grupos que no existen con el \\(T\\) actual, y al pinchar en el nombre de un grupo carga una concha típica de ese grupo, con todos sus parámetros. La curva de contacto \\(D = 1/W\\) es exacta para \\(T = 0\\), sea cual sea la forma de la abertura \\(S\\); con \\(T > 0\\) las vueltas también se separan a lo largo del eje, así que pueden quedar separadas por debajo de la curva.</p>

    <h3>Bivalvos</h3>
    <p>Aunque parezca contraintuitivo, muchos bivalvos (como las almejas y los berberechos) también se pueden describir con esta ecuación.
     Cada valva es una espiral logarítmica con una \\(W\\) muy alta (aproximadamente entre \\(10^2\\) y \\(10^4\\), o más), una \\(D\\) pequeña y una \\(T\\) pequeña, 
     de modo que solo recorre parte de una vuelta. El umbo es el ápice. Con una \\(W\\) mayor la valva es más plana; con una \\(W\\) menor, el umbo es prominente y curvado.</p>
    <p>En los bivalvos equivalvos, la segunda valva es la imagen especular de la primera respecto al plano en el que se juntan las dos (la comisura). Eso es lo que dibuja el botón <em>Valva especular</em>.</p>
    <p>Esta construcción no sirve para las conchas cuyas valvas son distintas (inequivalvas, como las ostras o las vieiras).</p>

    <h3>Qué deja fuera el modelo</h3>
    <p>El modelo de Raup es deliberadamente mínimo. Supone que la abertura conserva la misma forma y orientación durante toda la vida (así que ignora los cambios de proporción con la edad, la alometría), que está en un plano que contiene el eje y que el crecimiento es perfectamente regular.
    El modelo básico no incluye la ornamentación (costillas, espinas, várices, quillas; la pestaña <em>Ornamento</em> los añade, y se explican en su propia página), el labio engrosado de los caracoles adultos, las estructuras internas, como los septos de ammonites y nautilos, ni la charnela de los bivalvos.
    Y aun así, con una fórmula muy sencilla y muy pocos parámetros capta una gran parte de la diversidad de las conchas enrolladas.</p>
    <p>Modelos posteriores relajan estas suposiciones. Contreras-Figueroa y Aragón (2023), por ejemplo, dejan que la abertura se incline y gire a lo largo de la espiral, y proponen cómo medir sus parámetros en fotos de conchas reales.</p>
    <p>El panel <em>Orientación de la abertura</em> permite inclinar la abertura, que en el modelo de Raup está siempre en un plano que contiene el eje:</p>
    <ul>
      <li><strong>Giro</strong> \\(\\alpha\\): la abertura gira sobre sí misma, dentro de su propio plano.</li>
      <li><strong>Inclinación horizontal</strong> \\(\\Gamma\\): ángulo entre la abertura y el radio de la concha. Por debajo de 0, la abertura mira hacia fuera.</li>
      <li><strong>Inclinación vertical</strong> \\(\\Delta\\): ángulo entre la abertura y el eje. Por encima de 0, la abertura mira hacia la base.</li>
    </ul>
    <p>Las dos inclinaciones son las de Noshita, Asami y Ubukata (2012), medidas en gasterópodos reales, y la mayoría de los presets de gasterópodos de la aplicación usan sus valores. Con los tres ángulos a 0 se recupera la concha de Raup. Su lugar en la ecuación está en <a href="#eq-aperture" class="eq-link" data-eq-section="eq-aperture">Ecuaciones</a>.</p>

    <h3>Referencias</h3>
    ${REFS}`,
  'info.ornament': `
    <p>Las conchas no son solo tubos enrollados y coloreados: muchas tienen costillas, cordones, quillas o espinas. Este relieve, igual que el patrón de color, se forma en el borde de la abertura mientras la concha crece, y después queda fijo.</p>

    <h3>Antes de empezar: cómo orientarse</h3>
    <p>Todo el relieve se describe respecto al <strong>borde de la abertura</strong>, que es donde el animal fabrica concha nueva. Imagina un fragmento de una vuelta visto desde fuera y estirado: el crecimiento avanza hacia la derecha y el borde de la abertura es la línea gruesa de la derecha.</p>
    ${ORN_FIGURE}
    <ul>
      <li>La <strong>sutura</strong> es la línea donde una vuelta se apoya en la anterior; el <strong>ápice</strong> es la punta de la concha.</li>
      <li>La <strong>periferia</strong> es la parte más saliente de la vuelta, la que queda más lejos del eje.</li>
      <li>El <strong>hombro</strong> es el ángulo que forman algunas vueltas justo por debajo de la sutura.</li>
    </ul>

    <h3>Tipos de ornamentación</h3>
    <ul>
      <li><strong>Costillas axiales.</strong> Son paralelas al borde de la abertura, así que cruzan cada vuelta de sutura a sutura, como las líneas de crecimiento. Cada costilla es un momento en que el animal hizo un borde más grueso o más saliente, como en <i>Epitonium</i> o en muchos ammonites. Cuando hay pocas por vuelta, fuertes y abruptas por el lado de la abertura, se llaman <strong>várices</strong>: marcan bordes antiguos de la abertura, donde el crecimiento se detuvo un tiempo.</li>
      <li><strong>Cordones espirales.</strong> Son perpendiculares al borde, así que recorren la vuelta a lo largo, paralelos a la sutura. Cada cordón es un punto del borde que fabrica siempre más concha que sus vecinos, como en <i>Turritella</i>. En los bivalvos, los cordones son equivalentes a las costillas radiales que van del umbo al borde, como en un berberecho.</li>
      <li><strong>Retícula y nódulos.</strong> Si hay costillas y cordones a la vez, forman una cuadrícula (<i>Cancellaria</i>). A veces, el relieve solo sube donde se cruzan, y quedan <strong>nódulos</strong>, bultos en filas (<i>Cerithium</i>).</li>
      <li><strong>Quilla.</strong> Un solo cordón fuerte y afilado, a menudo en la periferia.</li>
      <li><strong>Espinas.</strong> Puntas que sobresalen a intervalos a lo largo de la vuelta, normalmente sobre las costillas o en el hombro.</li>
    </ul>
    <p>En los textos técnicos, las costillas axiales equivalen aproximadamente a la ornamentación <em>comarginal</em> (que sigue el borde) y los cordones, a la <em>antimarginal</em> o <em>radial</em> (que lo corta).</p>

    <h3>Cómo lo dibuja la app</h3>
    <p>La pestaña <em>Ornamento</em> parte de la concha lisa de Raup y empuja su superficie hacia fuera allí donde hay relieve. La altura del relieve se mide en proporción al radio de la abertura, así que crece con la concha: una costilla de la última vuelta es mucho mayor que una de las primeras, igual que en una concha real.</p>
    <table class="keys plain">
      <tr><td>Costillas axiales</td><td><em>Costillas por vuelta</em>, <em>Altura</em>; en avanzado, <em>Anchura</em> (1 = ondulación suave) y <em>Asimetría</em> (para várices).</td></tr>
      <tr><td>Cordones espirales</td><td><em>Cordones</em>, <em>Altura</em>; en avanzado, <em>Anchura</em>. La casilla <em>Nódulos</em> deja el relieve solo en los cruces con las costillas.</td></tr>
      <tr><td>Espinas</td><td><em>Espinas por vuelta</em>, <em>Longitud</em>, <em>Posición</em> (0 = periferia), <em>Filas</em> (centradas en la posición) y <em>Separación entre filas</em>; en avanzado, <em>Base</em> y filas reflejadas respecto a la periferia.</td></tr>
      <tr><td>Quilla</td><td>En avanzado: <em>Altura</em>, <em>Anchura</em> y <em>Posición</em>.</td></tr>
      <tr><td>Cambio con el crecimiento</td><td>En avanzado. Por debajo de 0, el relieve se va borrando hacia la abertura (muchas conchas son lisas de adultas); por encima de 0, aparece tarde.</td></tr>
    </table>
    <p>Las espinas no aparecen donde la concha es muy pequeña, porque allí no se verían: faltan en las primeras vueltas y en la parte de la concha que no llega a una quinta parte de su tamaño final. Por eso un bivalvo, que tiene una sola vuelta, las lleva en la parte exterior de su valva, como la almeja espinosa <i>Pitar lupanaria</i>.</p>

    <h3>Cómo se calcula</h3>
    <p>Cada punto de la superficie de Raup se empuja hacia fuera, en perpendicular a la superficie. La distancia es la altura del relieve en ese punto, que suma las costillas, los cordones, la quilla y las espinas, cada uno con su altura, y se mide en proporción al radio de la abertura, por eso crece con la concha. El cambio con el crecimiento la aumenta o la reduce desde el ápice hasta la abertura. La fórmula y cada uno de sus términos están en <a href="#eq-ornament" class="eq-link" data-eq-section="eq-ornament">Ecuaciones</a>.</p>

    <h3>Limitaciones</h3>
    <p>Esta parte es <strong>descriptiva</strong>, como el modelo de Raup: reproduce la forma del relieve sin explicar por qué aparece (Fowler, Meinhardt y Prusinkiewicz, 1992; Cortie, 1993). También hereda los límites de Raup. La abertura conserva siempre la misma forma, así que no se pueden dibujar conchas con un canal largo, como <i>Murex</i>, y quedan fuera de los ejemplos. Las espinas salen siempre perpendiculares a la superficie, mientras que las reales en ocasiones se curvan hacia atrás o son canales abiertos.</p>

    <h3 id="mech-theory">¿Por qué ese número de cordones? Una explicación mecánica</h3>
    <p>¿Por qué una concha tiene nueve cordones espirales y no veinte? Moulton, Goriely y Chirat (2012) propusieron una respuesta mecánica. Quien fabrica la concha es el <strong>borde del manto</strong>, una tira de tejido blanda que recorre el borde de la abertura y está pegada a la concha recién hecha. Si el manto crece un poco más deprisa que la concha, le sobra longitud; como está pegado, no puede estirarse sin más y se <strong>arruga en ondas</strong>, como una alfombra empujada contra la pared. Cada onda deja un cordón en la concha.</p>
    <p>¿Cuántas ondas? Hay dos costes que compiten:</p>
    <ul>
      <li><strong>Doblar el manto</strong> cuesta, y cuesta más cuantas más ondas haya (en el modelo, en proporción al cuadrado de su número), porque cada una es más cerrada.</li>
      <li><strong>Despegarlo de la concha</strong> también cuesta, y cuesta más cuantas menos ondas haya (en el modelo, en proporción inversa al cuadrado de su número), porque cada una es más larga y más alta y lo separa más.</li>
    </ul>
    <p>El número de ondas que aparece es el que hace mínima la suma de ambos costes. En la app, el control <em>Unión / flexión</em> dice cuánto se sujeta el manto frente a lo rígido que es: con más sujeción o un manto más flexible salen <strong>más cordones y más finos</strong>. El control <em>Empuje del crecimiento</em> dice cuánto le sobra al manto: por debajo de 1 no llega para arrugarse y la concha queda lisa; por encima, las ondas crecen.</p>
    <p>En los controles avanzados de la pestaña <em>Ornamento</em>, el gráfico <em>¿Por qué ese número de cordones?</em> muestra el empuje que necesita cada número de ondas: la línea discontinua es el empuje elegido, la banda sombreada los números de ondas que ese empuje puede producir y el punto, el que aparece primero. Las fórmulas están en <a href="#eq-mech" class="eq-link" data-eq-section="eq-mech">Ecuaciones</a>.</p>

    <h3>Costillas y espinas</h3>
    <p>Las mismas ideas sirven para el resto del relieve. Las costillas axiales pueden ser una oscilación en el tiempo: la unión elástica frena al manto mientras crece, el borde se pasa y retrocede, y cada ciclo deja una costilla (Moulton, Goriely y Chirat, 2015, para los ammonites). Las espinas aparecen cuando el exceso de crecimiento se concentra en unos pocos puntos del borde, que se doblan hacia fuera; eso explica que grupos sin parentesco tengan espinas tan parecidas (Chirat, Moulton y Goriely, 2013). En la app, costillas y espinas se dibujan con el modelo descriptivo; solo los cordones tienen un modelo mecánico interactivo, porque su teoría es la más sencilla.</p>

    <h3>Qué deja fuera el modelo mecánico</h3>
    <p>Es un modelo simplificado: el manto es una tira uniforme sobre una unión uniforme, y solo describe el momento en que empiezan las arrugas. Los mantos reales varían de grosor y rigidez a lo largo del borde, las arrugas grandes interaccionan entre sí y la fabricación del carbonato cálcico tiene sus propias reglas. El modelo explica por qué deberían aparecer cordones regulares y qué fija su número, no la forma exacta de una concha concreta.</p>

    <h3>Referencias</h3>
    ${ORN_REFS}`,
  'info.meinhardt': `
    <h3>Un patrón que registra su propia historia</h3>
    <p>El pigmento de una concha solo se puede añadir mientras la concha se forma; es decir, en el borde de la abertura, donde el manto segrega nuevo material. Una vez depositado, el pigmento ya no cambia. La consecuencia es que el patrón de pigmentación de la concha es un <strong>registro en el tiempo de un proceso unidimensional</strong>: observar el patrón de una concha desde el ápice hasta la abertura es ver lo que ha ocurrido en el borde durante toda la vida del animal.</p>
    <p>Esto es lo que se muestra en la pestaña <em>Pigmento</em>, un <strong>registro espacio-tiempo</strong>: el eje horizontal es el borde y el eje vertical es el tiempo. Esta es la imagen que se envuelve sobre la malla 3D de la concha. Hans Meinhardt desarrolló esta idea con modelos de reacción-difusión como los que se simulan en esta pestaña (Meinhardt y Klingler, 1987; Meinhardt, 2009).</p>

    <h3>Activación local e inhibición de largo alcance</h3>
    <p>¿Cómo pueden unas células que solo se relacionan con sus vecinas formar un patrón regular? Alan Turing (1952) demostró que dos sustancias que reaccionan y difunden pueden generar un patrón regular a partir de un estado uniforme. Gierer y Meinhardt (1972) identificaron los componentes necesarios: un <strong>activador</strong> que estimula su propia producción (autocatálisis) y un <strong>antagonista</strong> que difunde a mayor distancia.</p>
    <p>Un pequeño exceso de activador en un punto crece porque el activador se amplifica a sí mismo. El antagonista difunde más lejos y frena la activación en los alrededores. El resultado es un pico de activación rodeado de una zona inhibida, y el borde de la concha se llena de picos separados por distancias bastante regulares. Ninguna célula «conoce» el patrón: emerge de las interacciones entre las dos sustancias, a partir de pequeñas diferencias al azar entre unas células y otras.</p>
    <p>El antagonista puede ser de dos tipos: un inhibidor que se produce o un sustrato que se consume, y cada uno da lugar a una familia distinta de patrones.</p>

    <h3>Modelo activador-inhibidor</h3>
    <p>El activador estimula su propia producción y también la de un inhibidor, que lo frena. Cada sustancia se degrada a su propio ritmo y pasa a las células vecinas por difusión. La capacidad de cada célula para llevar a cabo la reacción, la <strong>densidad de fuente</strong>, varía ligeramente de una célula a otra, y esas pequeñas diferencias son la semilla del patrón. Una pequeña producción basal mantiene un poco de activador en todas partes, para que la activación pueda volver a empezar después de apagarse, y la <strong>saturación</strong> impide que la producción crezca sin límite, así que los picos se vuelven más anchos y planos. Los términos y las ecuaciones completas están en la página <a href="#eq-meinhardt" class="eq-link" data-eq-section="eq-meinhardt">Ecuaciones</a>.</p>
    <p>El tipo de patrón depende sobre todo de lo rápido y lo lejos que actúa el inhibidor en comparación con el activador:</p>
    <ul>
      <li>Si el inhibidor llega mucho más lejos que el activador y reacciona deprisa, los picos son <strong>estables</strong>. Cada punto activo del borde sigue activo mucho tiempo y dibuja una <strong>banda en la dirección de crecimiento</strong>.</li>
      <li>Si el inhibidor apenas difunde pero dura más que el activador, cada brote de activación acumula el inhibidor que después lo apaga, y la célula <strong>oscila</strong>. Las células vecinas se arrastran unas a otras hasta sincronizarse, se encienden y se apagan a la vez, y cada brote dibuja una <strong>raya perpendicular a la dirección de crecimiento</strong>, es decir, paralela al borde.</li>
    </ul>

    <h3>Modelo activador-sustrato</h3>
    <p>Aquí el antagonista no es un inhibidor, sino un <strong>sustrato</strong> que el activador necesita y <strong>consume</strong>. El sustrato se produce en todas partes y difunde. Donde la activación es alta, el sustrato se agota y la activación no puede mantenerse. La activación pasa entonces a las células vecinas, que aún tienen sustrato, y la célula que queda atrás se vuelve <strong>refractaria</strong>: necesita tiempo para reponer su sustrato antes de poder activarse de nuevo.</p>
    <p>Así, la activación recorre el borde como una <strong>onda</strong>, y a medida que la concha crece, la onda deja una <strong>línea oblicua</strong>. Cuando dos ondas que avanzan en sentidos opuestos se encuentran, cada una choca con la estela agotada de la otra y las dos <strong>desaparecen</strong>, cerrando una V con el vértice hacia la abertura. Donde el sustrato se ha recuperado puede surgir espontáneamente una onda nueva que se divide en dos ondas que se alejan, y eso abre una V invertida.</p>
    <p>Con una saturación fuerte y un sustrato que apenas difunde, cada célula puede también oscilar por sí sola: se enciende, agota su sustrato, se apaga y espera a que el sustrato se reponga. Las células vecinas se arrastran unas a otras a través del activador, y cada pulso dibuja una raya perpendicular a la dirección de crecimiento (paralela al borde). Así dibujó Meinhardt (2009) las llamas del <i>Nautilus</i>.</p>

    <h3>Control global: los triángulos de <i>Oliva porphyria</i></h3>
    <p>Las ondas viajeras dibujan líneas oblicuas y, al encontrarse, desaparecen las dos. En <i>Oliva porphyria</i> las líneas no se acaban: se <strong>ramifican</strong>. Una línea emite otra en sentido contrario, y las dos abren un triángulo. Las ramas aparecen en muchas líneas a la vez, algo que ninguna señal local podría coordinar a lo largo de todo el borde.</p>
    <p>Meinhardt y Klingler (1987) lo explicaron con una sustancia compartida por todo el animal, como una hormona, que fabrican las células activas. Su concentración mide cuántas ondas hay. Cuando hay muchas ondas, la hormona está alta y el inhibidor decae despacio: cada célula se enciende una vez y se apaga, y las ondas avanzan de manera normal. Cuando los choques dejan pocas ondas, la hormona baja y el inhibidor se elimina deprisa, así que no llega a apagar las células activas en ese momento. Cuando las células vecinas se han recuperado, la activación vuelve hacia ellas y genera una onda hacia atrás: una rama. Como la hormona es la misma en todas partes, se generan muchas ramas a la vez. Las ondas nuevas hacen subir la hormona y el ciclo vuelve a empezar (<a href="#eq-hormone" class="eq-link" data-eq-section="eq-hormone">ecuaciones</a>).</p>
    <p>En la app es el <em>Control global</em> del modelo activador-inhibidor. El preset <i>Oliva porphyria</i> usa las constantes del propio programa de Meinhardt para esta concha (<code>OLIVA.BAS</code>, publicado con Meinhardt, 2009); sin la hormona, esas mismas constantes no forman ningún patrón.</p>
    <p><em>Nota:</em> esto es una simplificación. Meinhardt (2009) añade más elementos, como un segundo inhibidor de efecto duradero para explicar las líneas que nacen en medio de una zona blanca grande, que la app no incluye. Para la explicación completa, véase el original.</p>

    <h3>Triángulos blancos sobre fondo oscuro: <i>Conus marmoreus</i></h3>
    <p>El cono marmóreo tiene el patrón contrario: triángulos blancos sobre una red oscura. Meinhardt y Klingler (1987) lo explicaron con la misma hormona, ahora en el modelo activador-sustrato, donde frena la <strong>producción de sustrato</strong> (<a href="#eq-hormone" class="eq-link" data-eq-section="eq-hormone">ecuaciones</a>). Cuando quedan pocas ondas, la hormona baja y hay más sustrato. Las células activas pasan entonces a una <strong>activación estable</strong>, baja pero por encima del umbral de pigmento, así que la región entre dos ramas queda <strong>pigmentada</strong>. Las ondas siguen su camino y las células que dejan atrás esperan, sin pigmento, hasta la siguiente ramificación: son los triángulos blancos.</p>
    <p>En la app es el <em>Control global</em> del modelo activador-sustrato. Más tarde Meinhardt propuso otra explicación para esta concha (2009, cap. 7); el preset sigue la de 1987.</p>

    <h3>Células que no llevan el mismo ritmo: <i>Nautilus</i></h3>
    <p>En la concha del <i>Nautilus</i>, el lado externo de la vuelta tiene más o menos el doble de rayas que el lado junto al ombligo (Meinhardt, 2009, §4.5). Las células del borde no oscilan, por tanto, todas al mismo ritmo. Meinhardt supuso una señal graduada a lo largo del borde que acelera las células del lado externo. Ese lado funciona como un marcapasos: como las células vecinas se arrastran unas a otras, las rayas se mantienen continuas donde pueden, y las que sobran se funden o terminan hacia el interior.</p>
    <p>En la app es el <em>Gradiente a lo largo del borde</em>, en los controles avanzados: las reacciones de cada célula van más rápido en el lado externo de la vuelta, y cada vez menos hacia el interno (<a href="#eq-gradient" class="eq-link" data-eq-section="eq-gradient">ecuaciones</a>). Funciona con los dos modelos. El preset <i>Nautilus</i> usa el modelo activador-sustrato con saturación fuerte, y el lado externo oscila más o menos el doble de rápido, como en la concha real.</p>

    <h3>Qué patrón sale de cada mecanismo</h3>
    <ul>
      <li><strong>Bandas a lo largo de la espiral</strong>, como en el caracol <i>Cepaea nemoralis</i>: picos de activador estables (activador-inhibidor con un inhibidor de largo alcance).</li>
      <li><strong>Rayas paralelas a las líneas de crecimiento</strong>, como las llamas del <i>Nautilus</i>: oscilaciones sincronizadas entre células vecinas (activador-inhibidor con un inhibidor de vida larga, o activador-sustrato con saturación fuerte, como en el preset). Su contorno irregular y ramificado se debe a las diferencias entre células, y un ritmo más rápido en el lado externo de la vuelta hace que algunas se fundan hacia dentro (gradiente a lo largo del borde).</li>
      <li><strong>Puntos en filas espirales</strong>, como en los <i>Naticarius</i>: las dos cosas a la vez. El inhibidor mantiene separados los picos a lo largo del borde, como en las bandas, y dura más que el activador, así que cada pico se enciende y se apaga en su sitio, como en las llamas. Meinhardt (2009, §4.8) vio que un solo sistema da esas filas solo dentro de márgenes estrechos, y propuso dos: uno estable que dibuja bandas e inhibe a otro que oscila, que entonces solo puede encenderse entre las bandas. El preset mantiene el sistema único.</li>
      <li><strong>Líneas oblicuas y uves</strong>, como en muchos conos y volutas: ondas viajeras que se aniquilan al encontrarse (activador-sustrato).</li>
      <li><strong>Líneas que se ramifican en triángulos</strong>, como en <i>Oliva porphyria</i>: ondas viajeras y una hormona que, cuando quedan pocas ondas, las hace ramificarse en muchas líneas a la vez (activador-inhibidor con control global).</li>
      <li><strong>Triángulos blancos sobre fondo oscuro</strong>, como en <i>Conus marmoreus</i>: la misma ramificación, pero las células entre ramas quedan en una activación estable, baja y pigmentada (activador-sustrato con control global, como en 1987; Meinhardt propuso después una reacción de extinción).</li>
    </ul>
    <p>Un pequeño cambio en una sola constante puede convertir un tipo de patrón en otro. El mismo mecanismo, con ritmos algo distintos, explica conchas muy diferentes.</p>
    <p>Los detalles de todos estos modelos están en la página <a href="#eq-meinhardt" class="eq-link" data-eq-section="eq-meinhardt">Ecuaciones</a>.</p>

    <h3>Ver el antagonista en acción</h3>
    <p>El pigmento solo refleja el activador, pero es el antagonista el que da forma al patrón. El <em>perfil del borde</em> representa, en un instante del crecimiento, el activador y el inhibidor (o el sustrato) a lo largo del borde, junto con el umbral de pigmento. En un patrón de bandas, cada pico de activador descansa sobre un colchón ancho de inhibidor; en un patrón de ondas, el sustrato cae justo detrás de cada pico en movimiento. Elige el instante con el deslizador que hay bajo el perfil, del ápice (0 %) a la abertura (100 %), o haciendo clic sobre el registro espacio-tiempo en los controles avanzados. El mismo perfil, con su deslizador, puede mostrarse sobre la vista 3D (menú <em>Ver</em>).</p>

    <h3>Un borde que crece</h3>
    <p>Una espiral logarítmica que gira a ritmo constante implica que la concha crece con una tasa relativa constante, así que cada vuelta dura lo mismo. Pero el borde también se alarga: con \\(W = 2\\), el perímetro de la abertura se duplica en cada vuelta (en general, se multiplica por \\(W\\)). Hay dos posibilidades:</p>
    <ul>
      <li>Si se <strong>insertan células nuevas</strong> en el borde a medida que crece, los elementos del patrón mantienen su tamaño real y aparecen rayas o bandas nuevas entre las antiguas, como en muchas conchas reales.</li>
      <li>Si el número de células no cambia, las células simplemente se hacen más grandes y todo el patrón se ensancha con la concha, como las bandas de <i>Cepaea</i>, que ya existen cerca del ápice y solo se ensanchan.</li>
    </ul>
    <p>La opción <em>Borde que crece</em>, en los controles avanzados, elige entre estas dos opciones.</p>

    <h3>Del registro a la concha</h3>
    <p>El registro espacio-tiempo se envuelve sobre la superficie de Raup: la posición a lo largo del borde pasa a ser el ángulo \\(\\varphi\\) alrededor de la abertura, y el tiempo, el ángulo de enrollamiento \\(\\theta\\). Fowler, Meinhardt y Prusinkiewicz (1992) unieron así los dos modelos. Las células se reparten por igual a lo largo de la longitud real del borde, también en las aberturas elípticas. Como cada vuelta dura lo mismo, pero es \\(W\\) veces mayor que la anterior, el registro y la concha tienen proporciones distintas: el registro da a todas las vueltas la misma altura, mientras que en la concha las primeras vueltas son diminutas. La vista <em>Concha desenrollada</em> vuelve a dibujar el registro con las proporciones de la concha, como un abanico que se abre desde el ápice.</p>

    <h3>Qué significa cada control</h3>
    <ul>
      <li><strong>Tamaño del patrón</strong>: el número de células a lo largo del borde. La difusión actúa entre células vecinas, así que con menos células cada elemento ocupa una parte mayor de la concha.</li>
      <li><strong>Tiempo de crecimiento</strong>: el tiempo que transcurre desde el ápice hasta la abertura. Con más tiempo, las oscilaciones y las ondas completan más ciclos y dejan más rayas y líneas.</li>
      <li><strong>Irregularidad</strong>: cuánto varía la densidad de fuente entre células. Con valores bajos salen patrones regulares; con valores altos, irregulares y ramificados.</li>
      <li><strong>Cantidad de pigmento</strong>: desplaza el umbral a partir del cual se deposita pigmento. Ensancha o estrecha las zonas oscuras sin cambiar la dinámica que hay debajo.</li>
      <li><strong>Semilla</strong>: elige las diferencias al azar entre células. Cada semilla da un individuo distinto pero igual de válido, igual que no hay dos conchas idénticas de la misma especie.</li>
    </ul>
    <p>Los controles avanzados dan acceso a todas las constantes de las ecuaciones. Cerca de ciertos valores, el patrón cambia de golpe de un tipo a otro: son umbrales reales del modelo, no errores. Si una combinación no forma ningún patrón, porque el activador se extingue o el borde queda uniforme, la app lo indica en lugar de mostrar una concha vacía.</p>

    <h3>Límites de los modelos</h3>
    <p>Como en el modelo de Raup, estos modelos de pigmentación son modelos mínimos. Las moléculas reales no se conocen con certeza, y el borde se trata como un anillo cerrado de células equivalentes, salvo por el gradiente de ritmo opcional. Ermentrout, Campbell y Oster (1986) propusieron, en cambio, que el patrón lo controlan los nervios del manto, una idea que conduce a una dinámica muy parecida de excitación local e inhibición lateral. Los presets reproducen el tipo de patrón de cada especie, no un ajuste a ejemplares reales. Aun así, los modelos reproducen una gama amplia de patrones reales: unas pocas reglas, con distintos ritmos, permiten explicar desde bandas y llamas hasta zigzags y triángulos, incluidos detalles que se observan en las conchas, como líneas que se ramifican o que se aniquilan al encontrarse.</p>

    <h3>Referencias</h3>
    ${MEIN_REFS}`,
  'info.equations': `
    <p>Esta página incluye las ecuaciones de los modelos de la app, incluyendo el significado de cada término.</p>

    <h3 id="eq-raup">El modelo de Raup</h3>
    <p>Cada punto de la concha se sitúa con dos ángulos, y tras cada vuelta completa todas las longitudes se han multiplicado por \\(W\\):</p>
    ${GENERAL_TEX}
    ${DEFS_TEX}
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(\\mathbf{P}(\\theta,\\varphi)\\): un punto de la superficie de la concha, con sus tres coordenadas \\((x, y, z)\\). El eje \\(z\\) es el eje de enrollamiento.</li>
      <li>\\(\\theta\\): ángulo a lo largo de la espiral. \\(\\theta = 0\\) es la abertura final, y los valores negativos retroceden hacia el ápice: una vuelta atrás es \\(\\theta = -2\\pi\\).</li>
      <li>\\(\\varphi\\): ángulo alrededor del contorno de la abertura, de 0 a \\(2\\pi\\). \\(\\varphi = 0\\) es el punto más alejado del eje.</li>
      <li>\\(N\\): número de vueltas que se dibujan; \\(\\theta\\) va de \\(-2\\pi N\\) a 0.</li>
      <li>\\(W\\): tasa de expansión de la espiral. \\(W^{\\theta/2\\pi}\\) es el factor de escala en el ángulo \\(\\theta\\): vale 1 en la abertura final y se divide entre \\(W\\) en cada vuelta hacia el ápice.</li>
      <li>\\(D\\): distancia al eje. Es la distancia del eje al borde interno de la abertura dividida entre la distancia a su borde externo.</li>
      <li>\\(r_c = (1+D)/2\\): distancia del centro de la abertura al eje.</li>
      <li>\\(a = (1-D)/2\\): semieje radial de la elipse, en la dirección que se aleja del eje.</li>
      <li>\\(S\\) y \\(b = S\\,a\\): \\(b\\) es el semieje axial de la elipse, paralelo al eje, y \\(S\\) la razón entre los dos semiejes, \\(b/a\\).</li>
      <li>\\(T\\): tasa de traslación. Por el término \\(-T\\,r_c\\), el centro de la abertura queda por debajo del ápice a una distancia igual a \\(T\\) veces su distancia al eje.</li>
      <li>\\(\\cos\\theta\\) y \\(\\sin\\theta\\): hacen girar la abertura alrededor del eje.</li>
      <li>\\(\\varepsilon\\): sentido de enrollamiento, \\(-1\\) en las conchas dextrales y \\(+1\\) en las sinistrales. Cambia el signo de \\(y\\), así que una concha es la imagen especular de la otra.</li>
    </ul>
    <p>Con esta normalización, el borde externo de la abertura final queda a distancia 1 del eje y el interno a distancia \\(D\\), tal como lo definió Raup. El ápice está en el origen, al que la espiral se acerca sin llegar nunca (\\(\\theta \\to -\\infty\\)).</p>

    <h3 id="eq-mirror">Valva especular</h3>
    ${MIRROR_TEX}
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(\\mathbf{P}'(\\theta,\\varphi)\\): el punto correspondiente de la segunda valva.</li>
      <li>\\(\\operatorname{diag}(1,-1,1)\\): una matriz que deja igual \\(x\\) y \\(z\\) y cambia el signo de \\(y\\). Es una reflexión respecto al plano \\(y = 0\\), que contiene el eje y la abertura final: el plano de la comisura, donde se juntan las dos valvas.</li>
    </ul>

    <h3 id="eq-aperture">Orientación de la abertura</h3>
    <p>Con la abertura girada o inclinada, la elipse se gira primero en su propio plano y después se saca del plano que contiene al eje:</p>
    ${APERTURE_TEX}
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(\\alpha\\): giro de la elipse en su propio plano, alrededor de su centro, en radianes. Por encima de 0, su parte alta se acerca al eje.</li>
      <li>\\(e_r\\) y \\(e_z\\): coordenadas de un punto de la elipse ya girada, medidas desde su centro: \\(e_r\\) en la dirección que se aleja del eje y \\(e_z\\) paralela al eje.</li>
      <li>\\(\\Gamma\\): inclinación horizontal. Gira el plano de la abertura alrededor de la recta que pasa por su centro paralela al eje. Por debajo de 0, el labio externo queda por detrás del interno y la abertura mira hacia fuera.</li>
      <li>\\(\\Delta\\): inclinación vertical. Inclina el plano de la abertura alrededor de su diámetro radial. Por encima de 0, la parte cercana al ápice va por delante y la abertura mira hacia la base.</li>
      <li>\\(\\rho\\): distancia del punto al eje, antes del factor de escala.</li>
      <li>\\(\\eta\\): desplazamiento del punto a lo largo del crecimiento, en la dirección en la que avanza la espiral. Por eso se combina con \\(\\cos\\theta\\) y \\(\\sin\\theta\\): gira con la espiral.</li>
      <li>\\(\\zeta\\): altura del punto respecto al centro de la abertura, a lo largo del eje, hacia el ápice.</li>
      <li>El resto de términos son los del modelo de Raup.</li>
    </ul>
    <p>Con \\(\\alpha = \\Gamma = \\Delta = 0\\) queda \\(\\rho = r_c + a\\cos\\varphi\\), \\(\\eta = 0\\) y \\(\\zeta = b\\sin\\varphi\\): la ecuación de Raup.</p>

    <h3 id="eq-ornament">El relieve</h3>
    <p>Cada punto de la superficie de Raup se desplaza hacia fuera, en perpendicular a la superficie, una distancia proporcional al radio de la abertura:</p>
    \\[ \\mathbf{P}^{*}(\\theta,\\varphi) = \\mathbf{P}(\\theta,\\varphi) + W^{\\theta/2\\pi}\\,a\\,\\delta(\\theta,\\varphi)\\,\\mathbf{n}(\\varphi) \\]
    \\[ \\delta = f(s)\\,\\bigl[\\,h_r R(\\theta) + h_c C(u) + h_k K(u) + h_s \\Sigma(\\theta,u)\\,\\bigr] \\]
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(\\mathbf{P}^{*}\\): el punto de la concha con relieve; \\(\\mathbf{P}\\), el de la concha lisa de Raup.</li>
      <li>\\(\\mathbf{n}(\\varphi)\\): la normal, la dirección perpendicular al contorno de la abertura, hacia fuera.</li>
      <li>\\(W^{\\theta/2\\pi}\\,a\\): el radio de la abertura en ese punto de la espiral. Como el relieve se mide en esta unidad, crece con la concha.</li>
      <li>\\(\\delta\\): la altura del relieve, en unidades de ese radio. Es la suma de los cuatro tipos de relieve, cada uno con su altura \\(h\\).</li>
      <li>\\(u\\): posición alrededor de la abertura, como fracción de la longitud de su contorno (0 en la periferia).</li>
      <li>\\(R(\\theta)\\) y \\(h_r\\): las costillas axiales y su altura. Hay \\(n_r\\) por vuelta; cada una es un bulto suave con forma de \\(\\cos^2\\) que ocupa una fracción \\(w_r\\) del espacio entre costillas (con \\(w_r = 1\\), una ondulación continua). La asimetría \\(k\\) hace cada costilla abrupta por el lado de la abertura y suave por detrás, como las várices.</li>
      <li>\\(C(u)\\) y \\(h_c\\): los cordones espirales y su altura. Hay \\(n_c\\) alrededor de la abertura, con anchura \\(w_c\\). Con nódulos, costillas y cordones se multiplican, \\((h_r + h_c)\\,R\\,C\\), así que el relieve solo sube donde coinciden los dos.</li>
      <li>\\(K(u)\\) y \\(h_k\\): la quilla, un cordón en la posición \\(u_k\\), y su altura.</li>
      <li>\\(\\Sigma(\\theta,u)\\) y \\(h_s\\): las espinas, conos de longitud \\(h_s\\). Hay \\(n_s\\) por vuelta, en \\(m_s\\) filas separadas \\(\\Delta u_s\\) y centradas en \\(u_s\\) (y reflejadas en \\(-u_s\\) si se pide). La base de cada cono ocupa una fracción \\(w_s\\) del espacio entre espinas.</li>
      <li>\\(f(s) = 1 + c\\,(2s-1)\\), limitado entre 0 y 2: el cambio con el crecimiento. \\(s\\) es la fracción de crecimiento (0 en el ápice, 1 en la abertura) y \\(c\\) el valor del control: por debajo de 0, el relieve se borra hacia la abertura; por encima de 0, aparece tarde.</li>
    </ul>

    <h3 id="eq-mech">Los cordones como arrugas del manto</h3>
    <p>El borde del manto se trata como una varilla elástica pegada a una base elástica (una base de Winkler). El empuje necesario para que se arrugue en ondas es</p>
    \\[ P(q) = B\\,q^2 + \\frac{k}{q^2}, \\qquad P_c = 2\\sqrt{kB}, \\qquad q^{*} = \\left(\\frac{k}{B}\\right)^{1/4}. \\]
    <p>Alrededor de un borde de longitud \\(L_0\\) caben \\(n = qL_0/2\\pi\\) ondas, y en forma adimensional:</p>
    \\[ \\frac{P(n)}{P_c} = \\frac{1}{2}\\left[\\left(\\frac{n}{n^{*}}\\right)^2 + \\left(\\frac{n^{*}}{n}\\right)^2\\right], \\qquad n^{*} = \\frac{\\Lambda^{1/4}}{2\\pi}, \\qquad \\Lambda = \\frac{kL_0^4}{B}, \\qquad \\eta = \\frac{P}{P_c}. \\]
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(B\\): rigidez a flexión del manto, lo que cuesta doblarlo.</li>
      <li>\\(k\\): rigidez de la unión entre el manto y la concha, lo que cuesta despegarlo.</li>
      <li>\\(q\\): número de onda, cuántas ondas caben por unidad de longitud del borde (multiplicado por \\(2\\pi\\)).</li>
      <li>\\(P(q)\\): empuje necesario para arrugar el manto en ondas de número de onda \\(q\\). El primer término, \\(B\\,q^2\\), es el coste de doblar, que crece con el número de ondas; el segundo, \\(k/q^2\\), el de despegar, que decrece.</li>
      <li>\\(P_c\\) y \\(q^{*}\\): el empuje mínimo que arruga el manto y el número de onda en el que se alcanza.</li>
      <li>\\(L_0\\): longitud del borde de la abertura.</li>
      <li>\\(n\\) y \\(n^{*}\\): número de ondas alrededor del borde, y el que necesita menos empuje. Cada onda deja un cordón, y la app redondea \\(n^{*}\\) a un número entero.</li>
      <li>\\(\\Lambda\\): el control <em>Unión / flexión</em>, la rigidez de la unión frente a la del manto. Con un \\(\\Lambda\\) mayor salen más cordones y más finos.</li>
      <li>\\(\\eta\\): el control <em>Empuje del crecimiento</em>, el empuje relativo al mínimo. Con \\(\\eta < 1\\) no hay ninguna onda posible y la concha es lisa; justo por encima de 1 aparecen primero \\(n^{*}\\) ondas.</li>
      <li>Altura de los cordones: crece como \\(\\sqrt{\\eta - 1}\\). La teoría no da la constante, y la app usa \\(0{,}08\\,a\\sqrt{\\eta - 1}\\), con \\(a\\) el radio de la abertura.</li>
    </ul>
    <p>Como \\(n^{*}\\) crece con \\(L_0\\), una abertura que crece admite cada vez más ondas, lo que encaja con que muchas conchas añadan cordones nuevos entre los antiguos.</p>

    <h3 id="eq-meinhardt">Los modelos de Meinhardt</h3>
    <p><strong>Nota:</strong> aquí se mantiene la notación habitual de la literatura de reacción–difusión, así que algunas letras significan otra cosa que en el modelo de Raup: \\(a\\) y \\(b\\) son concentraciones (activador y sustrato), no los semiejes de la abertura; \\(D_a\\), \\(D_b\\) y \\(D_h\\) son constantes de difusión, no la distancia \\(D\\) al eje; \\(t\\) es el tiempo, no la traslación \\(T\\); \\(R\\) es la hormona, no el perfil de las costillas; y el borde tiene \\(n\\) células, no \\(N\\) vueltas.</p>
    <p><strong>Activador-inhibidor.</strong></p>
    ${AI_TEX}
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(a\\) y \\(h\\): concentraciones del activador y del inhibidor en cada célula del borde.</li>
      <li>\\(t\\): tiempo. Como la concha crece mientras tanto, el tiempo es también la dirección de crecimiento.</li>
      <li>\\(x\\): posición de la célula a lo largo del borde.</li>
      <li>\\(\\partial a/\\partial t\\) y \\(\\partial h/\\partial t\\): cuánto cambia cada concentración por unidad de tiempo.</li>
      <li>\\(s\\): densidad de fuente, la capacidad de cada célula para llevar a cabo la reacción. Varía ligeramente al azar de una célula a otra, y esas diferencias son la semilla del patrón.</li>
      <li>\\(a^2/h\\): la autocatálisis. El activador estimula su propia producción (\\(a^2\\)), y el inhibidor la frena (\\(h\\) en el denominador).</li>
      <li>\\(\\kappa\\): saturación. Con \\(\\kappa > 0\\), la producción de activador no crece sin límite, así que los picos se vuelven más anchos y planos.</li>
      <li>\\(b_a\\) y \\(b_h\\): pequeñas producciones basales de activador y de inhibidor. \\(b_a\\) mantiene un poco de activador en todas partes, para que la activación pueda volver a empezar después de apagarse.</li>
      <li>\\(s\\,a^2\\): producción de inhibidor, que el activador estimula.</li>
      <li>\\(r_a\\) y \\(r_h\\): ritmos a los que se degradan el activador y el inhibidor.</li>
      <li>\\(D_a\\) y \\(D_h\\): constantes de difusión, lo deprisa que cada sustancia pasa a las células vecinas. \\(\\partial^2/\\partial x^2\\) compara cada célula con sus vecinas: la sustancia fluye de donde hay más a donde hay menos.</li>
    </ul>
    <p><strong>Activador-sustrato.</strong></p>
    ${AS_TEX}
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(b\\): concentración del sustrato, que el activador necesita para producirse.</li>
      <li>\\(s\\,b\\,(\\ldots)\\): producción de activador. El mismo término aparece restando en la ecuación del sustrato: cada molécula de activador que se produce consume sustrato.</li>
      <li>\\(b_b\\): producción de sustrato, igual en todas partes.</li>
      <li>\\(r_b\\) y \\(D_b\\): ritmo de degradación y constante de difusión del sustrato.</li>
      <li>El resto de términos significan lo mismo que en el modelo activador-inhibidor.</li>
    </ul>

    <h3 id="eq-hormone">Control global</h3>
    <p>En el modelo activador-inhibidor (<i>Oliva</i>), la hormona frena la eliminación del inhibidor:</p>
    ${HORMONE_TEX}
    <p>En el modelo activador-sustrato (<i>Conus</i>), frena la producción de sustrato:</p>
    ${GLOBAL_TEX}
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(R\\): concentración de la hormona, la misma en todo el borde.</li>
      <li>\\(\\langle a \\rangle\\): media del activador a lo largo de todo el borde, una medida de cuántas células están activas.</li>
      <li>\\(g\\): el control <em>Control global</em>, lo deprisa que la hormona sigue a esa media. Con \\(g = 0\\) no hay hormona y las ecuaciones son las de siempre.</li>
      <li>\\(r_h/R\\): degradación del inhibidor. Con poca hormona (pocas ondas), el inhibidor se elimina deprisa.</li>
      <li>\\(b_b/R\\): producción de sustrato. Con poca hormona, se produce más sustrato.</li>
      <li>\\(a^{*2} = a^2/(1+\\kappa a^2)\\): la autocatálisis con saturación, que aquí también produce el inhibidor.</li>
      <li>\\(0{,}1\\): una constante que limita la producción de activador cuando apenas hay inhibidor.</li>
    </ul>

    <h3 id="eq-gradient">Gradiente a lo largo del borde</h3>
    ${GRADIENT_TEX}
    <p><strong>Qué significa cada término</strong></p>
    <ul>
      <li>\\(c\\): cualquiera de las sustancias del modelo (activador, inhibidor o sustrato), y \\(D_c\\) su constante de difusión.</li>
      <li>\\(F(c)\\): todos los términos de reacción de su ecuación (producción y degradación), es decir, todo salvo la difusión.</li>
      <li>\\(\\rho(u)\\): ritmo de cada célula. Las reacciones van \\(\\rho(u)\\) veces más rápido; la difusión no cambia.</li>
      <li>\\(G\\): el control <em>Gradiente a lo largo del borde</em>. El ritmo va de \\(1 + G\\) en el lado externo de la vuelta a 1 en el interno.</li>
      <li>\\(u = x/n\\): posición de la célula a lo largo del borde, como fracción de las \\(n\\) células: \\(u = 0\\) en el lado externo de la vuelta y \\(u = 1/2\\) en el interno.</li>
    </ul>

    <h3>De dónde salen las ecuaciones</h3>
    <p>Las referencias completas están al final de la página de cada modelo.</p>
    <ul>
      <li><strong>Modelo de Raup:</strong> los cuatro parámetros \\(W\\), \\(D\\), \\(T\\) y \\(S\\), y la abertura elíptica que crece a lo largo de una espiral logarítmica, son los de Raup (1961, 1962, 1966). La forma explícita de la ecuación es una adaptación de la app a partir de sus definiciones: el borde externo de la abertura final a distancia 1 del eje, \\(r_c\\), \\(a\\) y \\(b\\) escritos en función de \\(D\\) y \\(S\\), el ápice en el origen y el signo \\(\\varepsilon\\) para el sentido de enrollamiento. La validación comprueba que \\(W\\), \\(D\\), \\(T\\) y \\(S\\) medidos sobre la concha dibujada son los de Raup.</li>
      <li><strong>Valva especular:</strong> propia de la app; es una reflexión geométrica.</li>
      <li><strong>Orientación de la abertura:</strong> las inclinaciones \\(\\Gamma\\) y \\(\\Delta\\), y sus signos, son las de Noshita, Asami y Ubukata (2012). La forma de escribirlas sobre la ecuación de Raup (\\(\\rho\\), \\(\\eta\\), \\(\\zeta\\)) es una adaptación de la app. El giro \\(\\alpha\\) es propio de la app; en la validación se compara con las secciones de conchas medidas por Contreras-Figueroa y Aragón (2023).</li>
      <li><strong>Relieve:</strong> un modelo descriptivo propio de la app, del mismo tipo que los de Fowler, Meinhardt y Prusinkiewicz (1992) y Cortie (1993): el relieve se suma a la superficie a lo largo de la normal. Las formas concretas (los bultos en \\(\\cos^2\\), los conos de las espinas y \\(f(s)\\)) son elecciones de la app.</li>
      <li><strong>Cordones como arrugas del manto:</strong> el modelo de la varilla elástica sobre una base de Winkler es el de Moulton, Goriely y Chirat (2012), simplificado; la forma adimensional con \\(\\Lambda\\) y \\(\\eta\\) es una forma de escribirlo de la app. La constante 0,08 de la altura de los cordones es propia de la app, porque la teoría no la da.</li>
      <li><strong>Activador–inhibidor, sin hormona:</strong> Meinhardt (2009), ecuaciones 2.1 y 2.3. La producción basal \\(b_a\\) no la frena el inhibidor, y el inhibidor se produce en proporción a \\(a^2\\), sin saturación.</li>
      <li><strong>Activador–inhibidor, con hormona</strong> (<i>Oliva</i>): Meinhardt y Klingler (1987), ecuación 2 con los cambios de su Fig. 8. El inhibidor se degrada a \\(r_h/R\\), toda la producción de activador, \\(b_a\\) incluida, se divide entre \\(0{,}1 + h\\), y el inhibidor se produce a partir de \\(a^{*2}\\), saturado. Es el mismo sistema que la ecuación 9 de Fowler, Meinhardt y Prusinkiewicz (1992) con \\(h_0 = 0{,}1\\). Allí la hormona sigue \\(dc/dt = \\rho'\\langle a \\rangle - \\eta c\\), con dos constantes; aquí una sola, \\(g\\), hace el papel de ambas (\\(\\rho' = \\eta = g\\), como en su figura de <i>Oliva</i>). No se pierde nada: con \\(\\rho' \\neq \\eta\\) la hormona solo es \\(\\rho'/\\eta\\) veces mayor, que es lo mismo que dividir \\(r_h\\) entre ese factor.</li>
      <li><strong>Activador–sustrato</strong>, con o sin hormona (<i>Conus</i>): Meinhardt y Klingler (1987), ecuación 1, con \\(b_b\\) sustituido por \\(b_b/R\\) como en su Fig. 9. Fowler, Meinhardt y Prusinkiewicz (1992) muestran el cono marmóreo pero no dan sus ecuaciones, y en su artículo el control global solo aparece en el modelo activador–inhibidor.</li>
      <li><strong>Gradiente a lo largo del borde:</strong> la idea y qué términos se gradúan son de Meinhardt (2009, cap. 4, Fig. 4.2), que gradúa la producción de sustrato, la degradación del activador y la densidad de fuente; acelerar así todas las reacciones de una célula equivale a multiplicarlas por un mismo ritmo. La forma de \\(\\rho(u)\\), un coseno, es una elección de la app.</li>
    </ul>
    <p>Las ecuaciones de reacción–difusión se resuelven célula a célula con pasos de Euler explícitos, lo bastante cortos para que la difusión y la degradación sean estables. Reducir el paso a la mitad cambia dónde cae cada línea, porque las ondas y las oscilaciones amplifican cualquier diferencia pequeña, pero no el tipo de patrón: la parte pigmentada de la concha, el número de líneas y su frecuencia se mantienen dentro de un pequeño porcentaje.</p>`,
  'info.controls': `
    <h3>Vista 3D</h3>
    <table class="keys">
      <tr><td>Arrastrar</td><td>Girar alrededor de la concha. Con el giro libre (el botón del globo, abajo a la derecha) gira la propia concha, en cualquier dirección.</td></tr>
      <tr><td>Rueda · pellizco</td><td>Acercar y alejar.</td></tr>
      <tr><td>Arrastrar con botón derecho · dos dedos</td><td>Desplazar la vista.</td></tr>
      <tr><td>3/4 · Apertural · Dorsal…</td><td>Las vistas estándar de la malacología. Con el giro libre, además vuelven a enderezar la concha.</td></tr>
      <tr><td>↕ · ↔ · globo</td><td>Eje de enrollamiento vertical, horizontal (conchas planispirales vistas de frente) o giro libre.</td></tr>
    </table>
    <h3>Teclado</h3>
    <table class="keys">
      <tr><td><kbd>Ctrl</kbd> <kbd>Z</kbd> · <kbd>⌘</kbd> <kbd>Z</kbd></td><td>Deshacer el último cambio (también la flecha de la barra de herramientas).</td></tr>
      <tr><td><kbd>F</kbd></td><td>Pantalla completa.</td></tr>
      <tr><td><kbd>H</kbd></td><td>Ocultar o mostrar los paneles, para ver solo la concha.</td></tr>
      <tr><td><kbd>Esc</kbd></td><td>Volver a mostrar los paneles o cerrar una ventana.</td></tr>
    </table>
    <h3>Barra de herramientas</h3>
    <table class="keys">
      <tr><td>Líneas · Sólido · Ambos</td><td>Cómo se dibuja la concha; el modo activo va resaltado.</td></tr>
      <tr><td>Deshacer</td><td>Deshace el último cambio (Ctrl+Z / ⌘Z).</td></tr>
      <tr><td>Ver</td><td>Las ecuaciones del modelo, los ejes x, y, z de la esquina, y el morfoespacio y el perfil del pigmento sobre la vista 3D.</td></tr>
      <tr><td>Apariencia</td><td>Colores, fondo, resolución de la malla, líneas y eje de enrollamiento.</td></tr>
      <tr><td>Ayuda</td><td>La guía de bienvenida, esta ventana de controles y la teoría.</td></tr>
      <tr><td>Tres líneas</td><td>Oculta o muestra el panel lateral, para dar a la vista 3D todo el ancho.</td></tr>
      <tr><td>Pantalla completa · Ocultar info</td><td>Los dos iconos de la derecha (F y H).</td></tr>
    </table>
    <h3>Deslizadores</h3>
    <p>Arrastra un deslizador o escribe un valor en su casilla. Las flechas del teclado mueven paso a paso el deslizador seleccionado. Cada cambio se guarda en la dirección de la página, así que al copiar el enlace se comparte exactamente lo que se ve.</p>`,
  'info.app': `
    <h3>Autor</h3>
    <p><strong>Alberto González Casarrubios</strong>, Universidad Complutense de Madrid. Para dudas, sugerencias o errores, escribe a <a href="mailto:albert23@ucm.es">albert23@ucm.es</a>.</p>

    <h3>Cómo citar</h3>
    <p>González Casarrubios, A. (2026). <i>Conchas en espiral: forma y color</i>. <a href="https://albertogonzalezcasarrubios.github.io/coiling-shells/" target="_blank" rel="noopener">albertogonzalezcasarrubios.github.io/coiling-shells</a></p>

    <h3>Código fuente</h3>
    <p>El código fuente y su documentación técnica están en <a href="https://github.com/AlbertoGonzalezCasarrubios/coiling-shells" target="_blank" rel="noopener">GitHub</a>.</p>

    <h3>Licencia</h3>
    <p>El código fuente se publica con la <a href="https://opensource.org/license/mit" target="_blank" rel="noopener">licencia MIT</a>. Los textos, explicaciones e imágenes están bajo una licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">Creative Commons Atribución 4.0 Internacional (CC BY 4.0)</a>. Puedes usar, compartir y adaptar ambos libremente, también con fines comerciales, siempre que reconozcas la autoría.</p>`,
};
