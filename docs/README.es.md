> *"The basic form of many coiled gastropod shells can be defined by four parameters. A digital computer with automatic plotting equipment can be used to make graphical reconstructions of a shell from any given values of the four parameters."*
>
> *«La forma básica de muchas conchas enrolladas de gasterópodos puede definirse mediante cuatro parámetros. Un ordenador digital con un trazador automático puede usarse para reconstruir gráficamente una concha a partir de cualquier valor de esos cuatro parámetros.»*
>
> — David M. Raup, *Science* (1962)

# Conchas en espiral: forma y color

[![Tests](https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/actions/workflows/tests.yml/badge.svg)](https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/actions/workflows/tests.yml)
[![Licencia: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue.svg)](../LICENSE)
[![Contenido: CC BY 4.0](https://img.shields.io/badge/contenido-CC%20BY%204.0-lightgrey.svg)](LICENSE-CONTENT.md)
[![App en línea](https://img.shields.io/badge/app-en%20l%C3%ADnea-2a9d8f.svg)](https://albertogonzalezcasarrubios.github.io/coiling-shells/)

[English](../README.md) · **Español** · [Introducción divulgativa](introduccion-divulgativa.md)

Un explorador 3D interactivo de la **morfología teórica de las conchas enrolladas**. La forma procede del modelo de enrollamiento de conchas de David M. Raup (1962, 1966); sobre su superficie se pueden añadir costillas, cordones y espinas como relieve; y el patrón de color procede de los modelos de reacción-difusión de Hans Meinhardt para la pigmentación de las conchas. Funciona por completo en el navegador, sin instalación, en inglés y en español.

**▶ Abrir la app: https://albertogonzalezcasarrubios.github.io/coiling-shells/**

**📖 [Manual de uso (PDF, en inglés)](manual/coiling-shells-manual.pdf):** una guía paso a paso para estudiantes y público general, con capturas de cada parte de la app.

En la primera visita, una guía breve muestra las partes de una concha enrollada, costillas, cordones y espinas incluidos, sobre un modelo 3D interactivo, y explica en seis pasos, el último el reto, cómo funciona la app. *Ayuda → Guía* la vuelve a abrir, y añadir `?guide` a la dirección la muestra siempre. La app se abre en inglés; el español se elige en la guía o con el botón EN / ES, y la elección se recuerda.

![La guía de bienvenida: un caracol generado con el modelo, con costillas, cordones y espinas añadidos y sus partes señaladas, y seis pasos breves sobre cómo usar la simulación](images/guide-es.png)

Al cerrar la guía, la app muestra un caracol de jardín dibujado como su malla de triángulos, listo para explorar:

![La app tras la guía: una concha de caracol de jardín dibujada como su malla de triángulos, con los parámetros de Raup en la barra lateral y la barra de herramientas con los menús Ver, Apariencia, Actividades y Ayuda](images/app.png)

El menú **Actividades** de la barra de herramientas reúne dos accesos directos a la app, aparte de los controles de los modelos. **Crea tu propia concha** abre una ventana que recorre cinco pasos con controles simplificados: forma, ornamento, color, aspecto y exportación. En los pasos de forma, ornamento y color, un recuadro breve dice qué representa esa parte de la concha (el crecimiento en el borde de la abertura y los cuatro parámetros de Raup, cómo se forman las costillas y los cordones, y el pigmento como registro del borde descrito por los modelos de Meinhardt), con un enlace a su página de la ventana Teoría. Parte del caracol de jardín con el que se abre la app, y un botón trae en su lugar la concha de la vista principal. Es la propia app, no una copia: la vista 3D se traslada a la ventana, así que deshacer, la dirección de la página y todas las exportaciones funcionan como siempre, y el último paso descarga la ficha en PDF, el modelo 3D con color, el archivo para imprimir en 3D o una imagen de la vista.

![El creador de conchas en su paso de color: un caracol de jardín con las llamas del patrón Nautilus a la izquierda; a la derecha los cinco pasos, el recuadro que dice qué representa el patrón, los tipos de patrón y sus deslizadores simplificados](images/wizard.png)

**Reto: imita la concha**, también en ese menú, es un juego para aprender qué hace cada parámetro. Muestra una concha objetivo, una real con el nombre oculto o una variante suya, junto a la tuya, las dos en 3D y girando a la vez, y tú cambias la tuya hasta que se parezcan. *Comprobar* da el parecido en porcentaje y una pista sobre qué cambiar; al superar un nivel se revela el nombre y se ponen tus valores junto a los del objetivo, con las dos conchas en el plano W–D del morfoespacio de Raup en los niveles que juzgan la forma, porque valores algo distintos pueden dar conchas muy parecidas. Tras tres intentos fallidos aparece *Mostrar solución*: después de confirmarlo, pone en tu concha los valores del objetivo y compara con ellos tu último intento; ese nivel no cuenta como superado. Los ocho niveles se agrupan en tres bloques y se vuelven más difíciles poco a poco. *Forma*: W; W y T; W, D y T, y toda la forma, con objetivos más alejados de las conchas reales y pistas que dicen en qué fijarse pero no hacia dónde. *Ornamentación*: el relieve de una concha ornamentada, y después su forma y su relieve a la vez. *Color*: el patrón de una forma dada, eligiendo su tipo, sus ajustes y sus dos colores, y por último todo a la vez: forma, relieve y color. La nota necesaria sube del 85 % al 90 %; cuando un nivel juzga varias cosas, el parecido es el de la que más se aleja, así que no se puede saltar ninguna. El parecido compara los contornos de las dos conchas vistas de frente, de lado y desde arriba, centrados, a la misma escala y ligeramente suavizados, de modo que las conchas que se parecen a la vista puntúan alto; en los niveles de relieve, que apenas cambia el contorno, compara el propio relieve, y en los de color, los ajustes y colores que dibujan el patrón. Siguiendo las pistas siempre se supera un nivel, y el juego no toca tu propia concha. El navegador recuerda el nivel más alto superado. *Empezar de nuevo desde el nivel 1* olvida ese progreso en cualquier momento, y el botón de la esquina de cada bloque repite ese bloque desde su primer nivel.

![El reto tras Mostrar solución en el segundo nivel de forma: el objetivo, un trompo (Trochus), arriba y la concha del jugador, ya con los valores del objetivo, abajo; los niveles en tres cajas, una por bloque, la tabla con los valores del objetivo y el último intento del jugador, y las dos conchas en el plano W–D de Raup con una leyenda, el anillo para el objetivo y el punto para el último intento](images/challenge.png)

## Para qué sirve

- **Explorar el modelo de Raup:** cambia W, D, T y S y la concha se reconstruye al instante, con las ecuaciones, agrupadas por partes del modelo, en forma general y con los valores actuales.
- **Explorar el morfoespacio:** sitúa la concha en el morfoespacio de Raup y mira qué regiones ocupan las conchas reales y cuáles quedan vacías.
- **Añadir ornamentación:** costillas, cordones, nódulos, una quilla y espinas, sobre cualquier forma o partiendo de conchas ornamentadas reales, con un modelo mecánico que explica el número de cordones.
- **Hacer crecer un patrón de pigmentación:** aplica uno de los modelos de Meinhardt a la concha y observa el activador y el inhibidor (o el sustrato) que lo producen.
- **Sacar el resultado de la pantalla:** exporta imágenes, una lámina con las vistas estándar de la malacología, un informe en PDF con todos los valores y ecuaciones, modelos 3D o un sólido cerrado listo para una impresora 3D.
- **Enseñar:** la ventana *Teoría*, en el menú *Ayuda*, explica los dos modelos en detalle. La app está pensada para asignaturas de paleontología, biología evolutiva y formación de patrones, y para cualquiera que tenga curiosidad por saber por qué las conchas tienen el aspecto que tienen.

## Cómo funciona

### Forma: el modelo de enrollamiento de Raup

Una curva generadora, aquí una elipse que representa la abertura, gira alrededor del eje de enrollamiento z. Tras una revolución completa, todas las dimensiones lineales se han multiplicado por W:

```
P(θ, φ) = W^(θ/2π) · ( (r_c + a·cos φ)·cos θ,
                      ε·(r_c + a·cos φ)·sin θ,
                        −T·r_c + b·sin φ )

r_c = (1 + D)/2,   a = (1 − D)/2,   b = S·a,   θ ∈ [−2πN, 0],   φ ∈ [0, 2π)
```

| Parámetro | Significado | Efecto |
|---|---|---|
| **W** | Tasa de expansión de la espiral | Los valores bajos dan muchas vueltas apretadas; los valores muy altos (10²–10⁴) dan bivalvos |
| **D** | Distancia de la abertura al eje | D = 0 cierra el ombligo; los valores mayores lo abren hasta que las vueltas se separan |
| **T** | Tasa de traslación a lo largo del eje | T = 0 da conchas planispirales (nautilos, ammonites); los valores altos dan espiras altas |
| **S** | Forma de la abertura | Razón entre sus semiejes axial y radial |

El número de vueltas N y el sentido de enrollamiento (dextral, ε = −1, o sinistral, ε = +1) completan la concha. Opcionalmente, la abertura puede girarse en su propio plano (α) e inclinarse fuera del plano que contiene al eje (Γ y Δ, las inclinaciones medidas en 390 conchas por Noshita, Asami y Ubukata 2012), como en las conchas reales, donde rara vez está en un plano que contiene al eje; con los tres a 0 la concha es la de Raup, y la mayoría de los presets de gasterópodos usan las inclinaciones medidas en su especie o su género. Los deslizadores se detienen donde la superficie se plegaría sobre sí misma o se separarían vueltas que se tocan. Una valva especular convierte una sola valva en un bivalvo equivalvo. Los presets cubren formas reales: caracol de jardín, *Turritella*, *Trochus*, *Planorbis*, *Physa*, *Peringia*, *Nautilus*, un ammonites evoluto y una almeja. La concha se puede dibujar con líneas, como sólido o de las dos formas, verse desde las seis vistas estándar de la malacología y animarse mientras crece. El visor puede mantener vertical el eje de enrollamiento, tumbarlo para ver de frente las conchas planispirales o dejarte girar la concha libremente.

### Ornamentación: costillas, cordones y espinas

La ornamentación se construye en el borde de la abertura, como el resto de la concha. La pestaña *Ornamento* la añade como relieve: la curva generatriz se desplaza hacia fuera a lo largo de su normal **n**(φ), en una cantidad proporcional al tamaño de la abertura, así que el relieve crece con la concha:

```
P*(θ, φ) = P(θ, φ) + W^(θ/2π) · a · δ(θ, φ) · n(φ)

δ = f(s) · [ h_r·R(θ) + h_c·C(u) + h_k·K(u) + h_s·Σ(θ, u) ]
```

- Las **costillas axiales** R cruzan las vueltas, paralelas a las líneas de crecimiento; una asimetría las hace abruptas hacia la abertura, como las **várices** que dejan los labios antiguos.
- Los **cordones espirales** C recorren las vueltas (en los bivalvos, las costillas radiales). Junto con las costillas forman un dibujo **reticulado**, o **nódulos** donde ambos se multiplican.
- Una **quilla** K es un solo cordón fuerte, y las **espinas** Σ son conos en una fila o en varias, una banda de espinas o una valva entera cubierta de ellas.
- f(s) permite que el relieve **se desvanezca o aparezca** a medida que crece la concha.

![Cuatro conchas ornamentadas generadas con la app: un ammonites con costillas (Dactylioceras), un caracol de jardín con cordones espirales y los puntos del patrón Naticarius, un ammonites con costillas y espinas dibujado con líneas, y la venus espinosa Pitar lupanaria con costillas concéntricas y una fila de espinas largas](images/ornament.png)

Los ejemplos cargan la forma y el relieve de conchas reales: *Epitonium clathrus*, *Turritella*, *Calliostoma*, *Cancellaria*, *Cerithium*, la concha sol *Astraea*, un ammonites con costillas (*Dactylioceras*) y otro con espinas, un berberecho y la almeja espinosa *Pitar lupanaria*, un bivalvo con una fila de espinas largas a lo largo de su borde posterior. Las conchas cuya forma no puede dibujar el modelo de Raup, como *Murex* con su largo canal sifonal, quedan fuera. Con ornamentación, el dibujo de líneas sigue el relieve, como una ilustración científica: líneas de crecimiento en las crestas de las costillas, líneas espirales en las crestas de los cordones y cada espina perfilada como un cono. El relieve aparece también en la ecuación, en la ficha PDF y en los archivos 3D. En la pestaña, costillas, cordones, espinas, quilla y cambio con el crecimiento son secciones plegables del mismo rango; al cargar un ejemplo se abren solas las que tiene esa concha.

Esta parte es **descriptiva**, como el modelo de Raup (Fowler, Meinhardt y Prusinkiewicz, 1992; Cortie, 1993). Para los cordones espirales la app ofrece además una **explicación mecánica**, según Moulton, Goriely y Chirat (2012): el borde del manto es una varilla elástica unida a la concha que acaba de construir (una base de Winkler). Si crece más deprisa que el borde, se pandea en ondas, y cada onda deja un cordón. La carga necesaria para pandearse en n ondas es

```
P(n) / P_c = ½ · [ (n/n*)² + (n*/n)² ],    n* = Λ^(1/4) / 2π,    Λ = k·L₀⁴ / B
```

así que la primera onda que aparece, y el número de cordones, los fija la razón entre la rigidez de la unión k y la rigidez a flexión del borde del manto B. Un panel interactivo dibuja esta curva y hace crecer en la concha los cordones predichos. Las páginas de *Teoría* explican los dos modelos, y cómo surgen las costillas y las espinas desde el mismo punto de vista mecánico (Moulton et al., 2015; Chirat et al., 2013). La ventana *Info* explica los dos modelos y cómo surgen las costillas y las espinas desde el mismo punto de vista mecánico (Moulton y cols., 2015; Chirat y cols., 2013).

### Morfoespacio

El panel W–D muestra el morfoespacio de Raup con la curva de contacto D = 1/W, donde las vueltas sucesivas de una concha planispiral (T = 0) justo se tocan (por debajo se solapan y por encima se separan), y las regiones que ocupan los gasterópodos y los ammonoideos, trazadas a partir de medidas publicadas de 359 y 177 especies, y la región aproximada de los bivalvos y braquiópodos.

El plano es un **corte del cubo W–D–T de Raup con el T actual**. Los grupos se distinguen sobre todo por T, así que las regiones de los grupos que no existen con ese T aparecen atenuadas. Al pinchar en el nombre de un grupo se carga una concha típica de ese grupo. Al pinchar en cualquier otro punto, la concha se mueve a ese punto y solo cambian W y D. El eje W puede abarcar de 1 a 10, para ver caracoles y cefalópodos en detalle, o de 1 a 10⁴, para incluir los bivalvos. El morfoespacio también puede mostrarse sobre la vista 3D.

### Pigmentación: los modelos de Meinhardt

Un molusco solo añade pigmento en el borde que crece, así que un patrón de concha es un **registro en el tiempo de un proceso unidimensional**: el espacio va a lo largo del borde y el tiempo, en la dirección de crecimiento. La app simula el borde con los modelos de reacción-difusión de Meinhardt y envuelve el registro espacio-tiempo resultante sobre la superficie de Raup, como hicieron Fowler, Meinhardt y Prusinkiewicz (1992).

![Un caracol en vista 3/4 con las líneas que se ramifican y los triángulos en tienda del preset Oliva porphyria, con la galería de patrones en la barra lateral y, sobre la vista 3D, el morfoespacio y el perfil del activador y el inhibidor a lo largo del borde](images/pigmentation.png)

Los modelos mantienen la notación habitual de la literatura de reacción–difusión: aquí a, b y h son concentraciones y D_a, D_b, D_h constantes de difusión, sin relación con los semiejes a, b ni con la distancia D del modelo de Raup.

- **Modelo activador-inhibidor.** Un activador que se refuerza a sí mismo y un inhibidor rápido y de largo alcance dan picos estables, que dibujan bandas a lo largo de la espiral (*Cepaea nemoralis*). Si el inhibidor dura más que el activador, el borde oscila y dibuja rayas paralelas a las líneas de crecimiento. Con las dos cosas a la vez, un inhibidor de alcance medio que además dura más que el activador, cada pico se queda en su sitio pero se enciende y se apaga, y deja una fila espiral de puntos (los *Naticarius*).

  ```
  ∂a/∂t = s·(a²/(h·(1 + κa²)) + b_a) − r_a·a + D_a·∂²a/∂x²
  ∂h/∂t = s·a² − r_h·h + D_h·∂²h/∂x² + b_h
  ```

  Son las ecuaciones 2.1 y 2.3 de Meinhardt (2009).

- **Modelo activador-sustrato.** El activador consume un sustrato que se recupera despacio, así que la activación avanza como ondas que dibujan líneas oblicuas y se aniquilan al encontrarse. Con un control global débil (abajo) las ondas se mantienen y dibujan líneas oblicuas y uves.
- **Control global: *Oliva porphyria*.** Meinhardt y Klingler (1987) explicaron las líneas que se ramifican y los triángulos de *Oliva porphyria* con una hormona que fabrican las células activas y que mide cuántas ondas hay. En el modelo activador-inhibidor con control global, cuando la hormona baja el inhibidor desaparece deprisa, así que las células activas siguen activas y lanzan ondas hacia atrás: muchas líneas se ramifican a la vez. Con la hormona las ecuaciones cambian en dos cosas más: la producción de activador, también la basal, se divide entre 0,1 + h, y el inhibidor se produce a partir del activador saturado. Es la ecuación 2 de Meinhardt y Klingler con los cambios de su figura 8, el mismo sistema que la ecuación 9 de Fowler, Meinhardt y Prusinkiewicz (1992) con h₀ = 0,1 y una sola tasa g para la hormona (su ρ′ = η). El preset *Oliva porphyria* usa las constantes del propio programa de Meinhardt para esta concha, con células excitables, como defendió en su libro posterior (Meinhardt 2009). En el modelo activador-sustrato la misma hormona aumenta la producción de sustrato, así que las células entre ramas quedan en una activación baja y pigmentada: triángulos blancos sobre una red oscura, como en el cono marmóreo (preset *Conus marmoreus*, figura 9 de Meinhardt y Klingler; Fowler et al. muestran esta concha pero no dan sus ecuaciones, y su control global solo está en el modelo activador-inhibidor). En su libro posterior, Meinhardt (2009) explica en cambio esta concha con una reacción de extinción aparte, que apaga la pigmentación de golpe en una zona amplia; las páginas de *Teoría* describen las dos.
- **Gradiente a lo largo del borde: *Nautilus*.** En el *Nautilus*, el lado externo de la vuelta deposita más o menos el doble de rayas que el lado junto al ombligo (Meinhardt 2009). El *Gradiente a lo largo del borde* G hace que cada reacción de una célula vaya hasta 1 + G veces más rápido en el lado externo, en los dos modelos, así que las rayas que sobran se funden o terminan camino del interior. El preset *Nautilus* sigue la simulación de Meinhardt: un modelo activador-sustrato con saturación fuerte, en el que cada célula oscila, y G = 1.

En los presets con control global cada célula del borde está muy poco acoplada a sus vecinas, así que un frente no se desliza, sino que salta de célula en célula, y en las últimas vueltas cada salto se ve. Esas células forman parte del modelo, como en los propios programas de Meinhardt: dividirlas cambiaría el patrón. Las células se unen con un ligero suavizado, menor que una célula, y el registro tiene 4096 filas, así que los bordes no se dibujan como escaleras.

Cinco presets reproducen tipos de patrón reales: las rayas en llama del *Nautilus*, las bandas espirales de *Cepaea nemoralis*, los puntos en filas espirales de *Naticarius*, los triángulos que se ramifican de *Oliva porphyria* y los triángulos blancos sobre red oscura de *Conus marmoreus*.

Los **controles simples** fijan magnitudes reales del modelo: el número de células a lo largo del borde, el tiempo de crecimiento, la irregularidad entre células y el umbral de pigmento. Una semilla elige las diferencias al azar entre células. Los **controles avanzados** dan acceso a todas las constantes de las ecuaciones, a la elección del modelo y a la inserción de células nuevas a medida que el borde crece. El registro espacio-tiempo se puede ver en el tiempo, que es el diagrama de Meinhardt, con cada vuelta tan alta como la última vuelta de la concha, o desenrollado con las proporciones reales de la concha. Un **perfil del borde** representa el activador y el inhibidor o el sustrato en cualquier instante del crecimiento. Si un conjunto de valores no forma ningún patrón, la app lo indica en lugar de mostrar una concha vacía.

## Exportación

El botón **Export…** de la parte inferior de la barra lateral abre una ventana con todas las opciones de exportación. Puedes poner un nombre a tu concha, que pasa a ser el título del PDF y el nombre de los archivos descargados, y cada imagen se descarga al tamaño y en el formato (PNG, JPG o TIFF) que se eligen junto a ella. Una sola casilla añade el eje de enrollamiento a las imágenes, a la lámina y al PDF, aunque esté oculto en la vista 3D. Lo exportado sigue el modo de dibujo: en el modo *Lines* no lleva color.

| Salida | Formato | Contenido |
|---|---|---|
| Vista actual | PNG, JPG, TIFF | Exactamente lo que muestra la vista 3D, a una, dos o cuatro veces la resolución de la pantalla, o a un tamaño fijo como 16:9 4K, 21:9 o la pantalla de un móvil, para fondos de pantalla. Con otras proporciones, el encuadre se ensancha o se estrecha para que la concha nunca quede cortada |
| Lámina de vistas estándar | PNG, JPG, TIFF | Vistas apertural, dorsal, apical, umbilical, de perfil y 3/4, en proyección ortográfica, rotuladas, sobre fondo blanco o el fondo actual. También a los mismos tamaños fijos que la vista actual: las vistas se colocan en 3 × 2, 2 × 3 o en una sola fila o columna para llenar el formato |
| Informe | PDF (A4) | Lámina, valores de los parámetros y de la ornamentación, posición en el morfoespacio y un enlace que vuelve a abrir la misma concha, sobre blanco, con las imágenes de la concha sobre el color de fondo actual o con toda la ficha en ese color. De forma opcional, una página con las seis vistas dibujadas solo con líneas; allí donde la hoja lleva líneas, pueden ser las líneas de crecimiento y espirales (por defecto), la malla con la resolución elegida o el dibujo de la vista 3D. Con un patrón, una página con el registro espacio-tiempo, el perfil del borde y las constantes del modelo. De forma opcional, las ecuaciones completas en forma general y con los valores actuales, agrupadas por partes de cada modelo: las de la forma en una página y las de la pigmentación en otra |
| Impresión 3D | STL, 3MF | Un sólido cerrado y estanco con una pared de grosor real, en milímetros, con el ápice hacia arriba y la base sobre la cama de impresión. Tú eliges el tamaño y el grosor de la pared. Con espinas, un aviso indica cuándo las más grandes quedarían demasiado finas para imprimirse bien. En lugar del sólido, se pueden exportar las líneas de crecimiento y espirales o una malla de triángulos (de 3 a 24 celdas alrededor de la abertura) como tubos del grosor que elijas, como una escultura de alambre. Una vista previa muestra el modelo sobre la cama de impresión. El 3MF puede llevar además el color de la concha o de su patrón de pigmento, en color completo o con un color por triángulo para imprimir con filamentos, y los modelos de líneas el color de las líneas en Apariencia |
| Modelo 3D | GLB (glTF) | La superficie con su color y su patrón, para visores 3D, Blender o realidad aumentada |
| Patrón | PNG, JPG, TIFF | El registro espacio-tiempo de la pigmentación |

La dirección de la página también guarda la concha, el patrón y el aspecto actuales (colores, resolución de la malla, bandas de crecimiento y eje), así que al copiar el enlace se comparte exactamente lo que se ve en pantalla. Los colores pasan a la dirección en cuanto los eliges; hasta entonces, cada visitante ve la paleta de su propio tema claro u oscuro.

**Informe de ejemplo** (nautilo con el patrón de *Nautilus*, cinco páginas con las opcionales):

<p>
  <img src="images/report-page-1.png" width="32%" alt="Página 1 del informe: lámina de vistas estándar, parámetros y morfoespacio" />
  <img src="images/report-page-2.png" width="32%" alt="Página 2 del informe: las seis vistas estándar dibujadas como la rejilla de líneas del modelo" />
  <img src="images/report-page-3.png" width="32%" alt="Página 3 del informe: registro espacio-tiempo con los ejes rotulados, vistas pigmentadas, perfil del borde y constantes del modelo" />
  <img src="images/report-page-4.png" width="32%" alt="Página 4 del informe: las ecuaciones del modelo de Raup en forma general y con los valores actuales" />
  <img src="images/report-page-5.png" width="32%" alt="Página 5 del informe: las ecuaciones del modelo de pigmentación, por partes, en forma general y con los valores actuales" />
</p>

**Lámina de vistas estándar** (*Turritella*, dibujada con líneas, con su abertura inclinada y el eje de enrollamiento):

![Lámina con las seis vistas estándar de una concha de Turritella, dibujada como su malla de triángulos en resolución baja, con su abertura inclinada y el eje de enrollamiento](images/standard-views.png)

## Ejecución local

La app es un sitio estático sin paso de compilación. Los módulos ES no se cargan desde `file://`, así que hay que servir la carpeta:

```bash
git clone https://github.com/AlbertoGonzalezCasarrubios/coiling-shells.git
cd coiling-shells
python3 -m http.server 8000      # o bien: npm run serve
# abre http://localhost:8000
```

Three.js, MathJax y jsPDF se cargan desde un CDN, así que hace falta conexión a internet.

**Teclado:** `Ctrl`/`⌘` `Z` deshacer · `F` pantalla completa · `H` ocultar o mostrar todos los paneles · `Esc` salir de la pantalla completa o volver a mostrar los paneles. *Ayuda → Controles* reúne todos los controles de ratón, táctiles y de teclado.

**Manual de uso:** `npm run manual` regenera el PDF del manual a partir de `docs/manual/en.html`. Abre la app en Chrome sin ventana, hace todas las capturas e imprime la página en A4; `npm run manual -- --pdf` solo la vuelve a imprimir, con las capturas ya hechas, y `-- --only=cover,overview` repite algunas de ellas. Necesita Chrome o Chromium y Node.js 22 o posterior, como la prueba del navegador.

## Tests

```bash
npm ci            # herramientas de desarrollo y copias locales de las librerías del CDN (opcional)
npm test          # Node.js ≥ 20
npm run test:fast # sin la prueba en el navegador
npm run lint      # ESLint, Prettier y la comprobación de tipos
npm run coverage  # tests de los módulos que se ejecutan en Node, con cobertura
```

Los tests en sí no necesitan dependencias. `npm ci` instala ESLint y Prettier, y copias de Three.js, MathJax y jsPDF en las mismas versiones que la app carga del CDN; con ellas, la prueba en el navegador no depende del CDN.

Los tests comprueban, entre otras cosas, que:

- W, D, T y S medidos sobre la malla generada, como en una concha cortada a lo largo de su eje, coinciden con los valores con que se construyó, así que los deslizadores son los parámetros de Raup;
- doce conchas fósiles medidas en fotografías por Contreras-Figueroa y Aragón (2023), convertidas a los parámetros de Raup, caen en la región de su grupo del morfoespacio (salvo el *Nautilus* y dos ammonites cretácicos), y la abertura elíptica de Raup reproduce la sección axial de los cefalópodos con un error de menos del 2,3 % ([VALIDATION.md](VALIDATION.md), en inglés, explica el método, la tabla y los límites);
- el método que mide W, D, T y S en escaneos 3D de conchas reales recupera los parámetros de conchas generadas por el modelo, también con ruido, ápice roto y costillas; en 21 escaneos de colecciones de museo mide W con un margen de ±7 % (dos mitades de cada concha) y la concha de Raup construida con esas medidas queda a un 0,8–4,1 % (RMS) del escaneo ([VALIDATION.md](VALIDATION.md), sección 3);
- el mismo método, sobre los contornos de una sección axial (una concha cortada, un corte de TAC, un dibujo), recupera los parámetros de secciones dibujadas por el modelo, también con ruido de trazado o con un corte desviado del eje; su error esperado, y cuándo falla, están medidos ([VALIDATION.md](VALIDATION.md), sección 4);
- una abertura girada en su propio plano acerca la elipse de Raup a la mitad de distancia de las secciones publicadas de gasterópodos y bivalvos ([VALIDATION.md](VALIDATION.md), sección 2);
- una abertura inclinada sigue siendo plana, la mayoría de los presets de gasterópodos usan las inclinaciones medidas en su especie, y los deslizadores se detienen justo antes de que la superficie se pliegue sobre sí misma o se separen vueltas que se tocan;
- las regiones del morfoespacio se trazan a partir de medidas publicadas de 359 gasterópodos y 177 ammonoideos ([VALIDATION.md](VALIDATION.md), sección 5);
- los patrones de pigmentación se miden (fracción pigmentada, líneas, espectro, velocidad de los frentes): el motor da las medidas del propio programa de Meinhardt para *Oliva porphyria* dentro de la variación entre semillas, y no dependen del paso de tiempo ([VALIDATION.md](VALIDATION.md), sección 6);
- cada valor de cada preset tiene una fuente: medido, publicado, un rasgo de la concha real o elegido a ojo ([PRESETS.md](PRESETS.md), en inglés, los recoge todos);
- las vueltas planispirales se tocan exactamente en D = 1/W para cualquier forma de la abertura;
- las células del patrón quedan igual de espaciadas a lo largo de las aberturas elípticas;
- cada preset de pigmentación forma un patrón, y la misma semilla da siempre el mismo patrón;
- con la hormona del control global, las ondas de *Oliva* siguen ramificándose y las células de *Conus* dejan triángulos blancos sobre un fondo pigmentado, y sin ella ninguno de los dos patrones se forma;
- con el gradiente a lo largo del borde, el preset *Nautilus* dibuja más o menos el doble de rayas en el lado externo de la vuelta que en el interno, y sin él el mismo número;
- cada preset de forma cae en la región del morfoespacio de su grupo;
- el sólido imprimible está cerrado, mira hacia fuera y tiene exactamente el tamaño pedido. Se comprueba con cada preset, cada ejemplo ornamentado y parámetros extremos;
- costillas, cordones, nódulos, quilla y espinas aparecen exactamente donde deben, y las espinas nunca abren el labio de la abertura;
- el reto puntúa 100 a conchas idénticas y bajo a grupos distintos, y siguiendo sus pistas siempre se supera cada nivel;
- el modelo mecánico se pandea primero en el número de ondas del mínimo de su curva de carga, y queda liso por debajo del umbral;
- las imágenes TIFF se decodifican en los mismos píxeles, y la lámina de vistas se adapta a cualquier formato;
- los archivos STL y 3MF están bien formados;
- los textos en inglés y en español están completos;
- toda la interfaz funciona en un navegador real: una prueba abre la app en Chrome sin ventana y recorre la guía, las pestañas, los modos de dibujo, las orientaciones, las ecuaciones, el patrón siguiendo a un deslizador mientras se arrastra, el aspecto en la dirección, deshacer, el creador de conchas, el reto, las páginas de Info y las exportaciones, y falla ante cualquier error en la página. Necesita Chrome y Node.js ≥ 22, y se omite sin ellos;
- las librerías que se cargan del CDN tienen las mismas versiones que las copias locales;
- la interfaz no tiene problemas de accesibilidad graves (auditada con axe-core en los dos temas) y cumple el contraste WCAG AA.

Además, se comprueban los tipos del código (TypeScript sobre el JSDoc del JavaScript) y las pruebas cubren casi todas las líneas de los módulos que se ejecutan en Node (todas salvo el problema inverso, cuyos ajustes son demasiado lentos para medir su cobertura y se prueban aparte).

Se ejecutan en cada subida mediante GitHub Actions. [ARCHITECTURE.md](ARCHITECTURE.md), en inglés, describe cómo está organizado el programa y qué cubre cada test.

## Limitaciones

Son modelos mínimos:

- **El modelo de Raup** supone que la abertura conserva la misma forma y orientación durante toda la vida (sin alometría), y no incluye estructuras internas ni charnela.
- **La ornamentación** es descriptiva: sus perfiles se eligen, no crecen. Las espinas apuntan según la normal de la superficie, y las conchas con canal sifonal no se pueden dibujar. El modelo mecánico solo cubre los cordones espirales, y solo el comienzo del pandeo.
- **Las regiones del morfoespacio** de gasterópodos y ammonoideos contienen el 95 % de dos muestras publicadas, que no cubren todos los linajes; la de bivalvos y braquiópodos es un contorno aproximado.
- **Los modelos de Meinhardt** tratan el borde como un anillo cerrado de células equivalentes, y no se conocen con certeza las moléculas que intervienen.
- **Los presets** reproducen el tipo de forma o de patrón de cada especie, no ejemplares concretos.

[ROADMAP.md](ROADMAP.md) (en inglés) recoge ideas que cualquiera puede desarrollar: una base de datos compartida para el reto y la clase, canales sifonales y aberturas que no son elipses, y ajustar los parámetros a una foto de una concha real.

## Cómo citar

> González Casarrubios, A. (2026). *Coiling Shells: Form and Colour* (versión 1.7.0) [Software]. https://github.com/AlbertoGonzalezCasarrubios/coiling-shells

Los datos de cita están en [CITATION.cff](../CITATION.cff); GitHub los muestra en *Cite this repository*. Los cambios de cada versión están en el [registro de cambios](CHANGELOG.md), en inglés.

## Licencia

- **Código fuente:** [licencia MIT](../LICENSE).
- **Textos, explicaciones e imágenes:** [Creative Commons Atribución 4.0 Internacional (CC BY 4.0)](LICENSE-CONTENT.md).
- **Bibliotecas de terceros:** Three.js (MIT), MathJax (Apache-2.0) y jsPDF (MIT) se cargan desde un CDN con sus propias licencias.

## Contacto

Alberto González Casarrubios, Universidad Complutense de Madrid · [albert23@ucm.es](mailto:albert23@ucm.es). Los avisos de errores y las sugerencias son bienvenidos como [issues](https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/issues).

## Referencias

- Chirat, R., Moulton, D. E., & Goriely, A. (2013). Mechanical basis of morphogenesis and convergent evolution of spiny seashells. *Proceedings of the National Academy of Sciences*, 110, 6015–6020.
- Contreras-Figueroa, G., & Aragón, J. L. (2023). A mathematical model for mollusc shells based on parametric surfaces and the construction of theoretical morphospaces. *Diversity*, 15, 431. https://doi.org/10.3390/d15030431
- Cortie, M. B. (1993). Digital seashells. *Computers & Graphics*, 17, 79–84.
- Ermentrout, B., Campbell, J., & Oster, G. (1986). A model for shell patterns based on neural activity. *The Veliger*, 28, 369–388.
- Fowler, D. R., Meinhardt, H., & Prusinkiewicz, P. (1992). Modeling seashells. *Computer Graphics (SIGGRAPH '92)*, 26(2), 379–387.
- Gierer, A., & Meinhardt, H. (1972). A theory of biological pattern formation. *Kybernetik*, 12, 30–39.
- Meinhardt, H. (2009). *The Algorithmic Beauty of Sea Shells* (4.ª ed.). Springer.
- Meinhardt, H., & Klingler, M. (1987). A model for pattern formation on the shells of molluscs. *Journal of Theoretical Biology*, 126, 63–89.
- Moulton, D. E., Goriely, A., & Chirat, R. (2012). Mechanical growth and morphogenesis of seashells. *Journal of Theoretical Biology*, 311, 69–79.
- Moulton, D. E., Goriely, A., & Chirat, R. (2015). The morpho-mechanical basis of ammonite form. *Journal of Theoretical Biology*, 364, 220–230.
- Noshita, K., Asami, T., & Ubukata, T. (2012). Functional constraints on coiling geometry and aperture inclination in gastropods. *Paleobiology*, 38, 322–334.
- Raup, D. M. (1961). The geometry of coiling in gastropods. *Proceedings of the National Academy of Sciences*, 47, 602–609.
- Raup, D. M. (1962). Computer as aid in describing form in gastropod shells. *Science*, 138, 150–152.
- Raup, D. M. (1966). Geometric analysis of shell coiling: general problems. *Journal of Paleontology*, 40, 1178–1190.
- Raup, D. M. (1967). Geometric analysis of shell coiling: coiling in ammonoids. *Journal of Paleontology*, 41, 43–65.
- Raup, D. M., & Michelson, A. (1965). Theoretical morphology of the coiled shell. *Science*, 147, 1294–1295.
- Turing, A. M. (1952). The chemical basis of morphogenesis. *Philosophical Transactions of the Royal Society B*, 237, 37–72.
- Walton, S. A., & Korn, D. (2017). Iterative ontogenetic development of ammonoid conch shapes from the Devonian through to the Jurassic. *Palaeontology*, 60, 703–726.
