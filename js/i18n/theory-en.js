/**
 * Long pages of the Theory window in English: the theory of each model, the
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
  ribs: 'Axial ribs',
  cords: 'Spiral cords',
  net: 'Reticulation, nodules',
  keel: 'Keel and spines',
  margin: 'thick line: margin of the aperture',
  growth: 'growth',
  periphery: 'periphery',
  alt: 'Sketch of a piece of whorl seen from outside, with growth to the right and the margin of the aperture on the right: axial ribs run parallel to the margin, spiral cords run along the whorl, a reticulation combines them with nodules where they cross, and a keel is a strong cord with a row of spines.',
});

export default {
  'info.raup': `
    <blockquote class="quote">
      <p>“The basic form of many coiled gastropod shells can be defined by four parameters. A digital computer with automatic plotting equipment can be used to make graphical reconstructions of a shell from any given values of the four parameters.”</p>
      <cite>— David M. Raup, <i>Science</i> (1962)</cite>
    </blockquote>

    <h3>Growing without changing shape</h3>
    <p>A snail, an ammonite or a clam never remodels the part of the shell it has already built: it only adds new material at the edge of the aperture. If each new increment has the same proportions as the previous one, the shell gets larger but keeps its shape. This is gnomonic or self-similar growth, and the mathematical curve it produces is called the <strong>logarithmic spiral</strong>: in every turn, the distance to the centre is multiplied by the same factor. That is why a young snail looks like a tiny copy of an adult.</p>
    <p>In the 1960s the palaeontologist David M. Raup formalised this principle and turned it into a computer program that could draw a coiled shell from just four parameters. This let him study not only the shells that exist, but every shell that could exist.</p>

    <h3>The four parameters</h3>
    <p>Imagine the aperture as a closed curve, here an ellipse, lying in a plane that contains the coiling axis. As the animal grows, this curve turns around the axis, gets larger and slides along the axis. Four numbers describe that movement:</p>
    <ul>
      <li><strong>\\(W\\): Whorl expansion rate.</strong> How much the aperture grows in one full turn: with \\(W = 2\\) each whorl is twice as large as the one before. Low values (about 1.2 to 3) give many tightly packed whorls, as in most snails and ammonites. Very high values (hundreds to thousands) give a shell that is almost all aperture and completes only a small fraction of a turn, as in bivalves.</li>
      <li><strong>\\(D\\): Distance from the axis.</strong> The distance from the axis to the inner edge of the aperture, divided by the distance to its outer edge. With \\(D = 0\\) the inner edge touches the axis, so the whorls close it up completely (no umbilicus). As \\(D\\) increases, a hollow opens along the axis, the umbilicus, until the tube coils loosely.</li>
      <li><strong>\\(T\\): Translation rate.</strong> How far the aperture slides along the axis compared with how far it moves away from it. With \\(T = 0\\) all the whorls lie in one plane: these are planispiral shells, such as the nautilus, ammonites or <i>Planorbis</i>. Small values give low spires, as in the garden snail; intermediate values give conical spires, as in <i>Trochus</i> or <i>Peringia</i>; large values give tall, slender spires, as in <i>Turritella</i>.</li>
      <li><strong>\\(S\\): Shape of the aperture.</strong> The ratio between the axial and the radial semi-axis of the ellipse. \\(S = 1\\) is a circle; with \\(S > 1\\) the aperture is taller than it is wide, and with \\(S < 1\\) it is flattened.</li>
    </ul>
    <p>Two more settings are needed to draw a shell, although they do not change its proportions. One is the <strong>coiling direction</strong>. Most gastropod shells are dextral: seen from the apex, the spiral runs towards the aperture clockwise. Sinistral shells, such as those of <i>Physa</i>, are their mirror images. The other is the <strong>number of whorls</strong> \\(N\\), which only sets how much of the spiral is drawn.</p>

    <h3>The equation</h3>
    <p>All of this movement is described by a single equation. Each point of the shell is located by two angles: one says how far along the spiral it is, from the apex to the final aperture, and the other where it is around the outline of the aperture. After each full turn all lengths have been multiplied by \\(W\\). The equation, term by term, is on the <a href="#eq-raup" class="eq-link" data-eq-section="eq-raup">Equations</a> page.</p>

    <h3>Reading the drawing</h3>
    <p>In line mode the mesh shows the geometry. Each cell of the mesh is split into two triangles, the pieces the surface is drawn with; its rows and columns are the two families of lines of the model, and Appearance can draw some of them on their own, thicker. Lines that run along the spiral (constant \\(\\varphi\\)) follow the path of one point of the aperture as the shell grows, like the spiral cords of many snails. Lines that go around the tube (constant \\(\\theta\\)) are growth lines, like the fine lines visible on real shells, which mark where the aperture used to be.</p>
    <p>The view buttons give the standard orientations used in malacology: <em>apertural</em> (facing the aperture, apex up), <em>dorsal</em> or abapertural (from the opposite side), <em>apical</em> (from the apex, looking down the axis), <em>umbilical</em> (from below) and <em>profile</em> (from the side, with the aperture seen edge-on).</p>

    <h3>Theoretical morphospace</h3>
    <p>Every combination of \\(W, D, T\\) and \\(S\\) is a point in a space of possible shells: the <strong>theoretical morphospace</strong>. Raup drew it as a cube with axes \\(W\\), \\(D\\) and \\(T\\). For planispiral shells (\\(T = 0\\)) there is an important boundary in the \\(W\\)–\\(D\\) plane: successive whorls touch when \\(D = 1/W\\). Below that curve each whorl overlaps the one before; above it the whorls separate and the tube coils loosely, leaving empty space between the whorls. This open coiling is rare in nature, possibly because, with no whorl resting on another, the shell is more fragile. Even so, it occurs in some fossil groups, in some living snails and in the cephalopod <i>Spirula</i>.</p>
    <p>When Raup placed real shells in this space, he found that all known forms occupy only a few small regions. Most gastropods have low \\(W\\) and small \\(D\\); ammonoids have low \\(W\\) and a wider range of \\(D\\); bivalves and brachiopods have very high \\(W\\). Most of the theoretical space is empty. There are several reasons for this: many of the theoretical geometries would be fragile or of little use to the animal, others would be impossible to build given the way organisms grow, and other designs might well be viable but were simply never “explored” by evolution. The morphospace lets us see and measure not only which forms exist, existed or do not exist, but also ask what the physical and evolutionary limits of shell form are.</p>
    <p>The <em>Morphospace</em> panel in the sidebar shows where the shell on screen lies in the theoretical morphospace; it can also be shown on the 3D view from the <em>View</em> menu. Click or drag on it to move to another point.</p>
    <p>That panel is a flat <strong>section</strong> of Raup's cube: it shows \\(W\\) and \\(D\\) at the current value of \\(T\\). Moving through it changes only \\(W\\) and \\(D\\); \\(T\\), \\(S\\) and \\(N\\) stay as they are. This is important, because many groups differ above all in \\(T\\): gastropods and ammonoids overlap in the \\(W\\)–\\(D\\) plane, but ammonoids are planispiral (\\(T = 0\\)) and most gastropods are not. A snail moved into the ammonoid region keeps its spire, so it does not become an ammonite. The panel fades the regions of groups that do not exist at the current \\(T\\), and clicking a group's name loads a typical shell of that group, with all its parameters. The contact curve \\(D = 1/W\\) is exact for \\(T = 0\\) whatever the aperture shape \\(S\\); with \\(T > 0\\) the whorls also move apart along the axis, so they can be separate below the curve.</p>

    <h3>Bivalves</h3>
    <p>Counter-intuitive as it may seem, many bivalves (such as clams and cockles) can also be described by this equation. Each valve is a logarithmic spiral with a very high \\(W\\) (roughly \\(10^2\\) to \\(10^4\\) or more), a small \\(D\\) and a small \\(T\\), so it completes only part of a turn. The umbo is the apex. A higher \\(W\\) gives a flatter valve; a lower \\(W\\) gives a prominent, curled umbo.</p>
    <p>In equivalve bivalves the second valve is the mirror image of the first across the plane where the two valves meet (the commissure). This is what the <em>Mirror valve</em> button draws.</p>
    <p>This construction does not apply to shells whose two valves differ (inequivalve shells, such as oysters or scallops).</p>

    <h3>What the model leaves out</h3>
    <p>Raup's model is deliberately minimal. It assumes that the aperture keeps the same shape and orientation throughout life (so it ignores changes of proportion with age, allometry), that it lies in a plane containing the axis, and that growth is perfectly regular. The basic model does not include ornament (ribs, spines, varices, keels; the <em>Ornament</em> tab adds them, explained on their own page), the thickened lip of adult snails, internal structures such as the septa of ammonites and nautiloids, or the hinge of bivalves. And yet, with a very simple formula and very few parameters, it captures a large part of the diversity of coiled shells.</p>
    <p>Later models relax these assumptions. Contreras-Figueroa and Aragón (2023), for example, let the aperture tilt and turn along the spiral, and propose how to measure their parameters on photographs of real shells.</p>
    <p>The <em>Aperture orientation</em> panel lets the aperture lean out of the plane through the axis, where it always lies in Raup's model:</p>
    <ul>
      <li><strong>Turn</strong> \\(\\alpha\\): the aperture turns on itself, within its own plane.</li>
      <li><strong>Horizontal inclination</strong> \\(\\Gamma\\): the angle between the aperture and the radius of the shell. Below 0, the aperture faces outwards.</li>
      <li><strong>Vertical inclination</strong> \\(\\Delta\\): the angle between the aperture and the axis. Above 0, the aperture faces the base.</li>
    </ul>
    <p>The two inclinations are those of Noshita, Asami and Ubukata (2012), measured on real gastropods, and most of the app's gastropod presets use their values. With all three angles at 0, Raup's shell comes back. How they enter the equation is under <a href="#eq-aperture" class="eq-link" data-eq-section="eq-aperture">Equations</a>.</p>

    <h3>References</h3>
    ${REFS}`,
  'info.ornament': `
    <p>Shells are not only coiled, coloured tubes: many carry ribs, cords, keels or spines. This relief, like the colour pattern, is made at the margin of the aperture while the shell grows, and then stays fixed.</p>

    <h3>First, finding your way around</h3>
    <p>All relief is described relative to the <strong>margin of the aperture</strong>, where the animal makes new shell. Picture a piece of a whorl seen from outside and laid flat: growth runs to the right, and the margin of the aperture is the thick line on the right.</p>
    ${ORN_FIGURE}
    <ul>
      <li>The <strong>suture</strong> is the line where one whorl rests on the previous one; the <strong>apex</strong> is the tip of the shell.</li>
      <li>The <strong>periphery</strong> is the most prominent part of the whorl, the one farthest from the axis.</li>
      <li>The <strong>shoulder</strong> is the angle that some whorls make just below the suture.</li>
    </ul>

    <h3>Kinds of ornament</h3>
    <ul>
      <li><strong>Axial ribs.</strong> They run parallel to the margin of the aperture, so they cross each whorl from suture to suture, like the growth lines. Each rib is a moment when the animal made a thicker or more prominent margin, as in <i>Epitonium</i> or many ammonites. When there are only a few per whorl, strong and steep on the side of the aperture, they are called <strong>varices</strong>: they mark old margins of the aperture, where growth paused for a while.</li>
      <li><strong>Spiral cords.</strong> They run perpendicular to the margin, so along the whorl, parallel to the suture. Each cord is a point of the margin that always makes more shell than its neighbours, as in <i>Turritella</i>. In bivalves the cords are equivalent to the radial ribs running from the umbo to the edge, as in a cockle.</li>
      <li><strong>Reticulation and nodules.</strong> With ribs and cords together they form a grid (<i>Cancellaria</i>). Sometimes the relief only rises where they cross, leaving <strong>nodules</strong>, bumps in rows (<i>Cerithium</i>).</li>
      <li><strong>Keel.</strong> A single strong, sharp cord, often on the periphery.</li>
      <li><strong>Spines.</strong> Points that stand out at intervals along the whorl, usually on the ribs or on the shoulder.</li>
    </ul>
    <p>In technical texts, axial ribs correspond roughly to <em>commarginal</em> ornament (which follows the margin) and cords to <em>antimarginal</em> or <em>radial</em> ornament (which cuts across it).</p>

    <h3>How the app draws it</h3>
    <p>The <em>Ornament</em> tab starts from Raup's smooth shell and pushes its surface outwards wherever there is relief. The height of the relief is measured relative to the radius of the aperture, so it grows with the shell: a rib on the last whorl is much larger than one on the first whorls, as in a real shell.</p>
    <table class="keys plain">
      <tr><td>Axial ribs</td><td><em>Ribs per whorl</em>, <em>Height</em>; in advanced, <em>Width</em> (1 = a smooth wave) and <em>Asymmetry</em> (for varices).</td></tr>
      <tr><td>Spiral cords</td><td><em>Cords</em>, <em>Height</em>; in advanced, <em>Width</em>. The <em>Nodules</em> box keeps the relief only where they cross the ribs.</td></tr>
      <tr><td>Spines</td><td><em>Spines per whorl</em>, <em>Length</em>, <em>Position</em> (0 = periphery), <em>Rows</em> (centred on the position) and <em>Gap between rows</em>; in advanced, <em>Base</em> and rows mirrored about the periphery.</td></tr>
      <tr><td>Keel</td><td>In advanced: <em>Height</em>, <em>Width</em> and <em>Position</em>.</td></tr>
      <tr><td>Change with growth</td><td>In advanced. Below 0, the relief fades towards the aperture (many shells are smooth when adult); above 0, it appears late.</td></tr>
    </table>
    <p>Spines are left out where the shell is very small, because they would not be seen there: they are missing on the first whorls and on the part of the shell below a fifth of its final size. This is why a bivalve, which has a single whorl, carries them on the outer part of its valve, as in the spiny venus <i>Pitar lupanaria</i>.</p>

    <h3>How it is computed</h3>
    <p>Each point of Raup's surface is pushed outwards, perpendicular to the surface. The distance is the height of the relief at that point, which adds up the ribs, the cords, the keel and the spines, each with its own height, and is measured relative to the radius of the aperture, which is why it grows with the shell. The change with growth raises or lowers it from the apex to the aperture. The formula and each of its terms are under <a href="#eq-ornament" class="eq-link" data-eq-section="eq-ornament">Equations</a>.</p>

    <h3>Limitations</h3>
    <p>This part is <strong>descriptive</strong>, like Raup's model: it reproduces the form of the relief without explaining why it appears (Fowler, Meinhardt &amp; Prusinkiewicz, 1992; Cortie, 1993). It also inherits Raup's limits. The aperture always keeps the same shape, so shells with a long canal, such as <i>Murex</i>, cannot be drawn and are left out of the examples. Spines always stand perpendicular to the surface, while real ones sometimes curve back or are open gutters.</p>

    <h3 id="mech-theory">Why this number of cords? A mechanical explanation</h3>
    <p>Why should a shell have nine spiral cords and not twenty? Moulton, Goriely &amp; Chirat (2012) proposed a mechanical answer. The shell is made by the <strong>edge of the mantle</strong>, a soft strip of tissue that runs along the margin of the aperture and is attached to the freshly made shell. If the mantle grows a little faster than the shell, it has length to spare; since it is attached, it cannot simply stretch out, and it <strong>wrinkles into waves</strong>, like a rug pushed against a wall. Each wave leaves a cord on the shell.</p>
    <p>How many waves? Two costs compete:</p>
    <ul>
      <li><strong>Bending the mantle</strong> costs, and costs more the more waves there are (in the model, in proportion to the square of their number), because each one is tighter.</li>
      <li><strong>Pulling it away from the shell</strong> also costs, and costs more the fewer waves there are (in the model, in inverse proportion to the square of their number), because each one is longer and taller and lifts it further.</li>
    </ul>
    <p>The number of waves that appears is the one that makes the sum of both costs smallest. In the app, the <em>Attachment / bending</em> control says how firmly the mantle is held compared with how stiff it is: a firmer hold or a more flexible mantle gives <strong>more, finer cords</strong>. The <em>Push of growth</em> control says how much length the mantle has to spare: below 1 it is not enough to wrinkle and the shell stays smooth; above 1, the waves grow.</p>
    <p>In the advanced controls of the <em>Ornament</em> tab, the chart <em>Why this number of cords?</em> shows the push that each number of waves needs: the dashed line is the chosen push, the shaded band the numbers of waves that push can produce, and the dot the one that appears first. The formulas are under <a href="#eq-mech" class="eq-link" data-eq-section="eq-mech">Equations</a>.</p>

    <h3>Ribs and spines</h3>
    <p>The same ideas apply to the rest of the relief. Axial ribs can be an oscillation in time: the elastic attachment holds the mantle back while it grows, the margin overshoots and recoils, and each cycle leaves a rib (Moulton, Goriely &amp; Chirat, 2015, for ammonites). Spines appear when the excess growth is concentrated at a few points of the margin, which bend outwards; this explains why unrelated groups have such similar spines (Chirat, Moulton &amp; Goriely, 2013). In the app, ribs and spines are drawn with the descriptive model; only the cords have an interactive mechanical model, because their theory is the simplest.</p>

    <h3>What the mechanical model leaves out</h3>
    <p>It is a simplified model: the mantle is a uniform strip on a uniform attachment, and it only describes the moment the wrinkles start. Real mantles vary in thickness and stiffness along the margin, large wrinkles interact with each other, and the making of calcium carbonate has its own rules. The model explains why regular cords should appear and what sets their number, not the exact shape of a particular shell.</p>

    <h3>References</h3>
    ${ORN_REFS}`,
  'info.meinhardt': `
    <h3>A pattern that records its own history</h3>
    <p>Pigment can only be added to a shell while the shell is being made; that is, at the edge of the aperture, where the mantle secretes new material. Once laid down, the pigment does not change. As a result, the colour pattern of a shell is a <strong>record in time of a one-dimensional process</strong>: looking at the pattern of a shell from the apex to the aperture is seeing what happened at the margin during the whole life of the animal.</p>
    <p>This is what the <em>Pigment</em> tab shows, a <strong>space–time record</strong>: the horizontal axis is the margin and the vertical axis is time. This is the image that is wrapped onto the 3D mesh of the shell. Hans Meinhardt developed this idea with reaction–diffusion models like the ones simulated in this tab (Meinhardt and Klingler, 1987; Meinhardt, 2009).</p>

    <h3>Local activation and long-range inhibition</h3>
    <p>How can cells that only interact with their neighbours produce a regular pattern? Alan Turing (1952) showed that two substances that react and diffuse can produce a regular pattern from a uniform state. Gierer and Meinhardt (1972) identified the necessary components: an <strong>activator</strong> that promotes its own production (autocatalysis) and an <strong>antagonist</strong> that diffuses further.</p>
    <p>A small excess of activator at one point grows, because the activator amplifies itself. The antagonist diffuses further and suppresses activation in the surroundings. The result is a peak of activation with a zone of inhibition around it, and the margin of the shell fills with peaks at fairly regular distances. No cell “knows” the pattern: it emerges from the interactions between the two substances, starting from small random differences between cells.</p>
    <p>The antagonist can be of two kinds, an inhibitor that is produced or a substrate that is consumed, and each gives rise to a different family of patterns.</p>

    <h3>Activator–inhibitor model</h3>
    <p>The activator promotes its own production and also the production of an inhibitor, which slows it down. Each substance decays at its own rate and spreads to neighbouring cells by diffusion. The ability of each cell to carry out the reaction, the <strong>source density</strong>, varies slightly from one cell to the next, and these small differences are the seeds of the pattern. A small basal production keeps a little activator everywhere, so activation can start again after it has faded, and <strong>saturation</strong> stops production from increasing without limit, so the peaks become broader and flatter. The terms and the full equations are on the <a href="#eq-meinhardt" class="eq-link" data-eq-section="eq-meinhardt">Equations</a> page.</p>
    <p>The type of pattern depends mainly on how fast and how far the inhibitor acts compared with the activator:</p>
    <ul>
      <li>If the inhibitor spreads much further than the activator and reacts quickly, the peaks are <strong>stable</strong>. Each active spot on the margin stays active for a long time and draws a <strong>band along the direction of growth</strong>.</li>
      <li>If the inhibitor barely spreads but lasts longer than the activator, each burst of activation builds up the inhibitor that later switches it off, and the cell <strong>oscillates</strong>. Neighbouring cells pull each other into step until they switch on and off together, and each burst draws a <strong>stripe perpendicular to the direction of growth</strong>, that is, parallel to the margin.</li>
    </ul>

    <h3>Activator–substrate model</h3>
    <p>Here the antagonist is not an inhibitor but a <strong>substrate</strong> that the activator needs and <strong>consumes</strong>. The substrate is produced everywhere and spreads by diffusion. Where activation is high, the substrate is used up and the activation cannot last there. Activation then passes to the neighbouring cells, which still have substrate, while the cell left behind becomes <strong>refractory</strong>: it needs time to rebuild its substrate before it can be activated again.</p>
    <p>Activation therefore travels along the margin as a <strong>wave</strong>, and as the shell grows the wave leaves an <strong>oblique line</strong>. When two waves moving in opposite directions meet, each runs into the depleted wake of the other and both <strong>vanish</strong>, closing a V with its tip towards the aperture. Where the substrate has recovered, a new wave can arise spontaneously and split into two waves moving apart, which opens an inverted V.</p>
    <p>With strong saturation and a substrate that barely spreads, each cell can also oscillate on its own: it switches on, uses up its substrate, switches off and waits until the substrate is restored. Neighbouring cells pull each other into step through the activator, and each pulse draws a stripe perpendicular to the direction of growth (parallel to the margin). Meinhardt (2009) drew the flames of <i>Nautilus</i> in this way.</p>

    <h3>Global control: the triangles of <i>Oliva porphyria</i></h3>
    <p>Travelling waves draw oblique lines and, when they meet, both vanish. On <i>Oliva porphyria</i> the lines do not run out: they <strong>branch</strong>. A line sends out another in the opposite direction, and the two open a triangle. Branches appear on many lines at once, something no local signal could coordinate along the whole margin.</p>
    <p>Meinhardt and Klingler (1987) explained it with a substance shared by the whole animal, like a hormone, made by the active cells. Its concentration measures how many waves there are. When there are many waves, the hormone is high and the inhibitor decays slowly: each cell switches on once and off again, and the waves travel as usual. When collisions leave few waves, the hormone falls and the inhibitor is removed quickly, so it fails to switch off the cells that are active at that moment. Once their neighbours have recovered, activation spreads back to them and makes a wave travelling backwards: a branch. Because the hormone is the same everywhere, many branches appear at once. The new waves raise the hormone and the cycle starts again (<a href="#eq-hormone" class="eq-link" data-eq-section="eq-hormone">equations</a>).</p>
    <p>In the app this is the <em>Global control</em> of the activator–inhibitor model. The <i>Oliva porphyria</i> preset uses the constants of Meinhardt's own program for this shell (<code>OLIVA.BAS</code>, published with Meinhardt, 2009); without the hormone, the same constants form no pattern at all.</p>
    <p><em>Note:</em> this is a simplification. Meinhardt (2009) adds further elements that the app leaves out, such as a second, long-lasting inhibitor to explain the lines that start in the middle of a large white area. For the full explanation, see the original.</p>

    <h3>White triangles on a dark background: <i>Conus marmoreus</i></h3>
    <p>The marble cone has the opposite pattern: white triangles on a dark net. Meinhardt and Klingler (1987) explained it with the same hormone, now in the activator–substrate model, where it slows the <strong>production of substrate</strong> (<a href="#eq-hormone" class="eq-link" data-eq-section="eq-hormone">equations</a>). When few waves are left, the hormone falls and there is more substrate. The active cells then switch to a <strong>steady activation</strong>, low but above the pigment threshold, so the region between two branches becomes <strong>pigmented</strong>. The waves go on their way and the cells they leave behind wait, unpigmented, until the next branching: these are the white triangles.</p>
    <p>In the app this is the <em>Global control</em> of the activator–substrate model. Meinhardt later proposed another explanation for this shell (2009, ch. 7); the preset follows the one from 1987.</p>

    <h3>Cells that do not keep the same pace: <i>Nautilus</i></h3>
    <p>On the shell of <i>Nautilus</i>, the outer side of the whorl has about twice as many stripes as the side next to the umbilicus (Meinhardt, 2009, §4.5). The cells of the margin therefore do not all oscillate at the same pace. Meinhardt assumed a graded signal along the margin that speeds up the cells on the outer side. That side acts as a pacemaker: because neighbouring cells pull each other into step, the stripes stay continuous where they can, and the extra ones merge or end on their way to the inner side.</p>
    <p>In the app this is the <em>Gradient along the margin</em>, in the advanced controls: the reactions of each cell run faster on the outer side of the whorl, and less and less so towards the inner side (<a href="#eq-gradient" class="eq-link" data-eq-section="eq-gradient">equations</a>). It works with either model. The <i>Nautilus</i> preset uses the activator–substrate model with strong saturation, and the outer side oscillates about twice as fast, as on the real shell.</p>

    <h3>Which pattern comes from which mechanism</h3>
    <ul>
      <li><strong>Bands along the spiral</strong>, as in the banded snail <i>Cepaea nemoralis</i>: stable activator peaks (activator–inhibitor with a far-reaching inhibitor).</li>
      <li><strong>Stripes parallel to the growth lines</strong>, like the flames of <i>Nautilus</i>: oscillations synchronised between neighbouring cells (activator–inhibitor with a long-lived inhibitor, or activator–substrate with strong saturation, as in the preset). Their irregular, branching outline comes from the differences between cells, and a faster pace on the outer side of the whorl makes some of them merge towards the inside (gradient along the margin).</li>
      <li><strong>Spots in spiral rows</strong>, as in the moon snails <i>Naticarius</i>: both at once. The inhibitor keeps the peaks apart along the margin, as in the bands, and outlives the activator, so each peak switches on and off in place, as in the flames. Meinhardt (2009, §4.8) found that a single system gives such rows only within narrow limits, and proposed two: a stable one that draws bands and inhibits an oscillating one, which can then switch on only between the bands. The preset keeps the single system.</li>
      <li><strong>Oblique lines and V shapes</strong>, as in many cone and volute shells: travelling waves that annihilate when they meet (activator–substrate).</li>
      <li><strong>Lines that branch into triangles</strong>, as in <i>Oliva porphyria</i>: travelling waves plus a hormone that, when few waves are left, makes them branch on many lines at once (activator–inhibitor with global control).</li>
      <li><strong>White triangles on a dark background</strong>, as in <i>Conus marmoreus</i>: the same branching, but the cells between branches stay in a low, pigmented steady activation (activator–substrate with global control, as in 1987; Meinhardt later proposed an extinguishing reaction).</li>
    </ul>
    <p>A small change in a single constant can turn one type of pattern into another. The same mechanism, running at slightly different rates, explains very different shells.</p>
    <p>The details of all these models are on the <a href="#eq-meinhardt" class="eq-link" data-eq-section="eq-meinhardt">Equations</a> page.</p>

    <h3>Seeing the antagonist at work</h3>
    <p>The pigment only reflects the activator, but it is the antagonist that shapes the pattern. The <em>margin profile</em> plots, at one moment of growth, the activator and the inhibitor (or the substrate) along the margin, together with the pigment threshold. In a band pattern, each activator peak sits on a broad cushion of inhibitor; in a wave pattern, the substrate drops just behind each moving peak. Choose the moment with the slider under the profile, from the apex (0 %) to the aperture (100 %), or by clicking on the space–time record in the advanced controls. The same profile, with its slider, can be shown on the 3D view (<em>View</em> menu).</p>

    <h3>A margin that grows</h3>
    <p>A logarithmic spiral turning at a constant rate means that the shell grows at a constant relative rate, so each whorl takes the same time. But the margin also gets longer: with \\(W = 2\\) the perimeter of the aperture doubles in every turn (in general, it is multiplied by \\(W\\)). There are two possibilities:</p>
    <ul>
      <li>If <strong>new cells are inserted</strong> into the margin as it grows, the pattern elements keep their real size and new stripes or bands appear between the old ones, as in many real shells.</li>
      <li>If the number of cells stays fixed, the cells simply become larger and the whole pattern widens with the shell, like the bands of <i>Cepaea</i>, which are already present near the apex and only broaden.</li>
    </ul>
    <p>The <em>Growing margin</em> option, in the advanced controls, chooses between these two.</p>

    <h3>From the record to the shell</h3>
    <p>The space–time record is wrapped onto Raup's surface: the position along the margin becomes the angle \\(\\varphi\\) around the aperture, and time becomes the coiling angle \\(\\theta\\). Fowler, Meinhardt and Prusinkiewicz (1992) joined the two models in this way. The cells are spread evenly along the true length of the margin, also in elliptical apertures. Since each whorl takes the same time but is \\(W\\) times larger than the one before, the record and the shell have different proportions: the record gives every whorl the same height, while on the shell the first whorls are tiny. The <em>Unrolled shell</em> view draws the record again with the proportions of the shell, like a fan opening from the apex.</p>

    <h3>What the controls mean</h3>
    <ul>
      <li><strong>Pattern size</strong>: the number of cells along the margin. Diffusion acts between neighbouring cells, so with fewer cells each element covers a larger part of the shell.</li>
      <li><strong>Growth time</strong>: the time covered from the apex to the aperture. With more time, oscillations and waves complete more cycles and leave more stripes and lines.</li>
      <li><strong>Irregularity</strong>: how much the source density varies between cells. Low values give regular patterns; high values give irregular, branching ones.</li>
      <li><strong>Pigment amount</strong>: moves the threshold above which pigment is laid down. It makes the dark areas wider or narrower without changing the dynamics underneath.</li>
      <li><strong>Seed</strong>: chooses the random differences between cells. Each seed gives a different but equally valid individual, just as no two shells of the same species are identical.</li>
    </ul>
    <p>The advanced controls give access to every constant of the equations. Near certain values the pattern changes abruptly from one type to another: these are real thresholds of the model, not errors. If a combination forms no pattern at all, because the activator dies out or the margin stays uniform, the app says so instead of showing an empty shell.</p>

    <h3>Limits of the models</h3>
    <p>As with Raup's model, these pigmentation models are minimal. The real molecules are not known with certainty, and the margin is treated as a closed ring of equivalent cells, apart from the optional gradient of pace. Ermentrout, Campbell and Oster (1986) proposed instead that the pattern is controlled by the nerves of the mantle, an idea that leads to very similar dynamics of local excitation and lateral inhibition. The presets reproduce the type of pattern of each species, not a fit to real specimens. Even so, the models reproduce a wide range of real patterns: a few rules, running at different rates, explain everything from bands and flames to zigzags and triangles, including details seen on shells, such as lines that branch or annihilate when they meet.</p>

    <h3>References</h3>
    ${MEIN_REFS}`,
  'info.equations': `
    <p>This page gives the equations of the app's models, with the meaning of every term.</p>

    <h3 id="eq-raup">Raup's model</h3>
    <p>Each point of the shell is located by two angles, and after each full turn all lengths have been multiplied by \\(W\\):</p>
    ${GENERAL_TEX}
    ${DEFS_TEX}
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(\\mathbf{P}(\\theta,\\varphi)\\): a point on the surface of the shell, with its three coordinates \\((x, y, z)\\). The \\(z\\) axis is the coiling axis.</li>
      <li>\\(\\theta\\): angle along the spiral. \\(\\theta = 0\\) is the final aperture, and negative values go back towards the apex: one whorl back is \\(\\theta = -2\\pi\\).</li>
      <li>\\(\\varphi\\): angle around the outline of the aperture, from 0 to \\(2\\pi\\). \\(\\varphi = 0\\) is the point farthest from the axis.</li>
      <li>\\(N\\): number of whorls drawn; \\(\\theta\\) runs from \\(-2\\pi N\\) to 0.</li>
      <li>\\(W\\): whorl expansion rate. \\(W^{\\theta/2\\pi}\\) is the scale factor at angle \\(\\theta\\): it is 1 at the final aperture and is divided by \\(W\\) for every whorl towards the apex.</li>
      <li>\\(D\\): distance from the axis. It is the distance from the axis to the inner edge of the aperture divided by the distance to its outer edge.</li>
      <li>\\(r_c = (1+D)/2\\): distance from the centre of the aperture to the axis.</li>
      <li>\\(a = (1-D)/2\\): radial semi-axis of the ellipse, in the direction away from the axis.</li>
      <li>\\(S\\) and \\(b = S\\,a\\): \\(b\\) is the axial semi-axis of the ellipse, parallel to the axis, and \\(S\\) the ratio of the two semi-axes, \\(b/a\\).</li>
      <li>\\(T\\): translation rate. Because of the term \\(-T\\,r_c\\), the centre of the aperture lies below the apex by \\(T\\) times its distance from the axis.</li>
      <li>\\(\\cos\\theta\\) and \\(\\sin\\theta\\): turn the aperture around the axis.</li>
      <li>\\(\\varepsilon\\): coiling direction, \\(-1\\) for dextral shells and \\(+1\\) for sinistral ones. It changes the sign of \\(y\\), so one shell is the mirror image of the other.</li>
    </ul>
    <p>With this normalisation the final aperture has its outer edge at distance 1 from the axis and its inner edge at distance \\(D\\), exactly as Raup defined it. The apex is at the origin, which the spiral approaches without ever reaching (\\(\\theta \\to -\\infty\\)).</p>

    <h3 id="eq-mirror">Mirror valve</h3>
    ${MIRROR_TEX}
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(\\mathbf{P}'(\\theta,\\varphi)\\): the matching point of the second valve.</li>
      <li>\\(\\operatorname{diag}(1,-1,1)\\): a matrix that leaves \\(x\\) and \\(z\\) as they are and changes the sign of \\(y\\). It is a reflection across the plane \\(y = 0\\), which contains the axis and the final aperture: the plane of the commissure, where the two valves meet.</li>
    </ul>

    <h3 id="eq-aperture">Aperture orientation</h3>
    <p>With the aperture turned or inclined, the ellipse is first turned in its own plane and then taken out of the plane that contains the axis:</p>
    ${APERTURE_TEX}
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(\\alpha\\): turn of the ellipse in its own plane, about its centre, in radians. Above 0, its upper part moves towards the axis.</li>
      <li>\\(e_r\\) and \\(e_z\\): coordinates of a point of the turned ellipse, measured from its centre: \\(e_r\\) in the direction away from the axis and \\(e_z\\) parallel to the axis.</li>
      <li>\\(\\Gamma\\): horizontal inclination. It turns the plane of the aperture about the line through its centre parallel to the axis. Below 0, the outer lip lies behind the inner one and the aperture faces outwards.</li>
      <li>\\(\\Delta\\): vertical inclination. It leans the plane of the aperture about its radial diameter. Above 0, the part near the apex is ahead and the aperture faces the base.</li>
      <li>\\(\\rho\\): distance of the point from the axis, before the scale factor.</li>
      <li>\\(\\eta\\): displacement of the point along the growth, in the direction in which the spiral advances. That is why it is combined with \\(\\cos\\theta\\) and \\(\\sin\\theta\\): it turns with the spiral.</li>
      <li>\\(\\zeta\\): height of the point relative to the centre of the aperture, along the axis, towards the apex.</li>
      <li>The other terms are those of Raup's model.</li>
    </ul>
    <p>With \\(\\alpha = \\Gamma = \\Delta = 0\\) we get \\(\\rho = r_c + a\\cos\\varphi\\), \\(\\eta = 0\\) and \\(\\zeta = b\\sin\\varphi\\): Raup's equation.</p>

    <h3 id="eq-ornament">The relief</h3>
    <p>Each point of Raup's surface is moved outwards, perpendicular to the surface, by a distance proportional to the radius of the aperture:</p>
    \\[ \\mathbf{P}^{*}(\\theta,\\varphi) = \\mathbf{P}(\\theta,\\varphi) + W^{\\theta/2\\pi}\\,a\\,\\delta(\\theta,\\varphi)\\,\\mathbf{n}(\\varphi) \\]
    \\[ \\delta = f(s)\\,\\bigl[\\,h_r R(\\theta) + h_c C(u) + h_k K(u) + h_s \\Sigma(\\theta,u)\\,\\bigr] \\]
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(\\mathbf{P}^{*}\\): the point of the shell with relief; \\(\\mathbf{P}\\), that of Raup's smooth shell.</li>
      <li>\\(\\mathbf{n}(\\varphi)\\): the normal, the direction perpendicular to the outline of the aperture, pointing outwards.</li>
      <li>\\(W^{\\theta/2\\pi}\\,a\\): the radius of the aperture at that point of the spiral. Because the relief is measured in this unit, it grows with the shell.</li>
      <li>\\(\\delta\\): the height of the relief, in units of that radius. It is the sum of the four kinds of relief, each with its own height \\(h\\).</li>
      <li>\\(u\\): position around the aperture, as a fraction of the length of its outline (0 at the periphery).</li>
      <li>\\(R(\\theta)\\) and \\(h_r\\): the axial ribs and their height. There are \\(n_r\\) per whorl; each is a smooth bump shaped as \\(\\cos^2\\) covering a fraction \\(w_r\\) of the space between ribs (with \\(w_r = 1\\), a continuous wave). The asymmetry \\(k\\) makes each rib steep on the side of the aperture and gentle behind, like varices.</li>
      <li>\\(C(u)\\) and \\(h_c\\): the spiral cords and their height. There are \\(n_c\\) around the aperture, of width \\(w_c\\). With nodules, ribs and cords multiply, \\((h_r + h_c)\\,R\\,C\\), so the relief only rises where both coincide.</li>
      <li>\\(K(u)\\) and \\(h_k\\): the keel, one cord at position \\(u_k\\), and its height.</li>
      <li>\\(\\Sigma(\\theta,u)\\) and \\(h_s\\): the spines, cones of length \\(h_s\\). There are \\(n_s\\) per whorl, in \\(m_s\\) rows \\(\\Delta u_s\\) apart and centred on \\(u_s\\) (and mirrored at \\(-u_s\\) if asked). The base of each cone covers a fraction \\(w_s\\) of the space between spines.</li>
      <li>\\(f(s) = 1 + c\\,(2s-1)\\), limited between 0 and 2: the change with growth. \\(s\\) is the fraction of growth (0 at the apex, 1 at the aperture) and \\(c\\) the value of the control: below 0, the relief fades towards the aperture; above 0, it appears late.</li>
    </ul>

    <h3 id="eq-mech">Cords as wrinkles of the mantle</h3>
    <p>The edge of the mantle is treated as an elastic rod attached to an elastic foundation (a Winkler foundation). The push needed to wrinkle it into waves is</p>
    \\[ P(q) = B\\,q^2 + \\frac{k}{q^2}, \\qquad P_c = 2\\sqrt{kB}, \\qquad q^{*} = \\left(\\frac{k}{B}\\right)^{1/4}. \\]
    <p>Around a margin of length \\(L_0\\) there is room for \\(n = qL_0/2\\pi\\) waves, and in dimensionless form:</p>
    \\[ \\frac{P(n)}{P_c} = \\frac{1}{2}\\left[\\left(\\frac{n}{n^{*}}\\right)^2 + \\left(\\frac{n^{*}}{n}\\right)^2\\right], \\qquad n^{*} = \\frac{\\Lambda^{1/4}}{2\\pi}, \\qquad \\Lambda = \\frac{kL_0^4}{B}, \\qquad \\eta = \\frac{P}{P_c}. \\]
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(B\\): bending stiffness of the mantle, what it costs to bend it.</li>
      <li>\\(k\\): stiffness of the attachment between the mantle and the shell, what it costs to pull it away.</li>
      <li>\\(q\\): wavenumber, how many waves fit in a unit of length of the margin (times \\(2\\pi\\)).</li>
      <li>\\(P(q)\\): push needed to wrinkle the mantle into waves of wavenumber \\(q\\). The first term, \\(B\\,q^2\\), is the cost of bending, which grows with the number of waves; the second, \\(k/q^2\\), the cost of pulling away, which falls.</li>
      <li>\\(P_c\\) and \\(q^{*}\\): the smallest push that wrinkles the mantle and the wavenumber at which it is reached.</li>
      <li>\\(L_0\\): length of the margin of the aperture.</li>
      <li>\\(n\\) and \\(n^{*}\\): number of waves around the margin, and the one that needs the least push. Each wave leaves a cord, and the app rounds \\(n^{*}\\) to a whole number.</li>
      <li>\\(\\Lambda\\): the <em>Attachment / bending</em> control, the stiffness of the attachment compared with that of the mantle. A larger \\(\\Lambda\\) gives more, finer cords.</li>
      <li>\\(\\eta\\): the <em>Push of growth</em> control, the push relative to the minimum. With \\(\\eta < 1\\) no wave is possible and the shell is smooth; just above 1, \\(n^{*}\\) waves appear first.</li>
      <li>Height of the cords: it grows as \\(\\sqrt{\\eta - 1}\\). The theory does not give the constant, and the app uses \\(0.08\\,a\\sqrt{\\eta - 1}\\), with \\(a\\) the radius of the aperture.</li>
    </ul>
    <p>Because \\(n^{*}\\) grows with \\(L_0\\), a growing aperture has room for more and more waves, which fits the way many shells add new cords between the old ones.</p>

    <h3 id="eq-meinhardt">Meinhardt's models</h3>
    <p><strong>Note:</strong> here we keep the usual notation of the reaction–diffusion literature, so some letters mean something else than in Raup's model: \\(a\\) and \\(b\\) are concentrations (activator and substrate), not the semi-axes of the aperture; \\(D_a\\), \\(D_b\\) and \\(D_h\\) are diffusion constants, not the distance \\(D\\) from the axis; \\(t\\) is time, not the translation \\(T\\); \\(R\\) is the hormone, not the profile of the ribs; and the margin has \\(n\\) cells, not \\(N\\) whorls.</p>
    <p><strong>Activator–inhibitor.</strong></p>
    ${AI_TEX}
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(a\\) and \\(h\\): concentrations of the activator and the inhibitor in each cell of the margin.</li>
      <li>\\(t\\): time. Since the shell grows meanwhile, time is also the direction of growth.</li>
      <li>\\(x\\): position of the cell along the margin.</li>
      <li>\\(\\partial a/\\partial t\\) and \\(\\partial h/\\partial t\\): how much each concentration changes per unit of time.</li>
      <li>\\(s\\): source density, the ability of each cell to carry out the reaction. It varies slightly at random from one cell to the next, and these differences are the seeds of the pattern.</li>
      <li>\\(a^2/h\\): autocatalysis. The activator promotes its own production (\\(a^2\\)), and the inhibitor slows it down (\\(h\\) in the denominator).</li>
      <li>\\(\\kappa\\): saturation. With \\(\\kappa > 0\\), activator production cannot increase without limit, so the peaks become broader and flatter.</li>
      <li>\\(b_a\\) and \\(b_h\\): small basal productions of activator and inhibitor. \\(b_a\\) keeps a little activator everywhere, so activation can start again after it has faded.</li>
      <li>\\(s\\,a^2\\): production of inhibitor, promoted by the activator.</li>
      <li>\\(r_a\\) and \\(r_h\\): rates at which the activator and the inhibitor decay.</li>
      <li>\\(D_a\\) and \\(D_h\\): diffusion constants, how fast each substance passes to the neighbouring cells. \\(\\partial^2/\\partial x^2\\) compares each cell with its neighbours: the substance flows from where there is more to where there is less.</li>
    </ul>
    <p><strong>Activator–substrate.</strong></p>
    ${AS_TEX}
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(b\\): concentration of the substrate, which the activator needs to be produced.</li>
      <li>\\(s\\,b\\,(\\ldots)\\): production of activator. The same term is subtracted in the equation of the substrate: each molecule of activator that is made uses up substrate.</li>
      <li>\\(b_b\\): production of substrate, the same everywhere.</li>
      <li>\\(r_b\\) and \\(D_b\\): decay rate and diffusion constant of the substrate.</li>
      <li>The other terms mean the same as in the activator–inhibitor model.</li>
    </ul>

    <h3 id="eq-hormone">Global control</h3>
    <p>In the activator–inhibitor model (<i>Oliva</i>), the hormone slows the removal of the inhibitor:</p>
    ${HORMONE_TEX}
    <p>In the activator–substrate model (<i>Conus</i>), it slows the production of substrate:</p>
    ${GLOBAL_TEX}
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(R\\): concentration of the hormone, the same along the whole margin.</li>
      <li>\\(\\langle a \\rangle\\): mean activator along the whole margin, a measure of how many cells are active.</li>
      <li>\\(g\\): the <em>Global control</em>, how fast the hormone follows that mean. With \\(g = 0\\) there is no hormone and the equations are the usual ones.</li>
      <li>\\(r_h/R\\): decay of the inhibitor. With little hormone (few waves), the inhibitor is removed quickly.</li>
      <li>\\(b_b/R\\): production of substrate. With little hormone, more substrate is made.</li>
      <li>\\(a^{*2} = a^2/(1+\\kappa a^2)\\): saturated autocatalysis, which here also produces the inhibitor.</li>
      <li>\\(0.1\\): a constant that limits the production of activator when there is hardly any inhibitor.</li>
    </ul>

    <h3 id="eq-gradient">Gradient along the margin</h3>
    ${GRADIENT_TEX}
    <p><strong>What each term means</strong></p>
    <ul>
      <li>\\(c\\): any of the substances of the model (activator, inhibitor or substrate), and \\(D_c\\) its diffusion constant.</li>
      <li>\\(F(c)\\): all the reaction terms of its equation (production and decay), that is, everything except diffusion.</li>
      <li>\\(\\rho(u)\\): pace of each cell. The reactions run \\(\\rho(u)\\) times faster; diffusion does not change.</li>
      <li>\\(G\\): the <em>Gradient along the margin</em> control. The pace goes from \\(1 + G\\) on the outer side of the whorl to 1 on the inner side.</li>
      <li>\\(u = x/n\\): position of the cell along the margin, as a fraction of the \\(n\\) cells: \\(u = 0\\) on the outer side of the whorl and \\(u = 1/2\\) on the inner side.</li>
    </ul>

    <h3>Where the equations come from</h3>
    <p>The full references are at the end of the page of each model.</p>
    <ul>
      <li><strong>Raup's model:</strong> the four parameters \\(W\\), \\(D\\), \\(T\\) and \\(S\\), and the elliptical aperture growing along a logarithmic spiral, are Raup's (1961, 1962, 1966). The explicit form of the equation is the app's adaptation of his definitions: the outer edge of the final aperture at distance 1 from the axis, \\(r_c\\), \\(a\\) and \\(b\\) written in terms of \\(D\\) and \\(S\\), the apex at the origin and the sign \\(\\varepsilon\\) for the coiling direction. The validation checks that \\(W\\), \\(D\\), \\(T\\) and \\(S\\) measured on the drawn shell are Raup's.</li>
      <li><strong>Mirror valve:</strong> the app's own; it is a geometric reflection.</li>
      <li><strong>Aperture orientation:</strong> the inclinations \\(\\Gamma\\) and \\(\\Delta\\), and their signs, are those of Noshita, Asami and Ubukata (2012). The way they are written onto Raup's equation (\\(\\rho\\), \\(\\eta\\), \\(\\zeta\\)) is the app's adaptation. The turn \\(\\alpha\\) is the app's own; the validation compares it with the sections of shells measured by Contreras-Figueroa and Aragón (2023).</li>
      <li><strong>Relief:</strong> a descriptive model of the app's own, of the same kind as those of Fowler, Meinhardt and Prusinkiewicz (1992) and Cortie (1993): the relief is added to the surface along the normal. The particular shapes (the \\(\\cos^2\\) bumps, the cones of the spines and \\(f(s)\\)) are the app's choices.</li>
      <li><strong>Cords as wrinkles of the mantle:</strong> the model of an elastic rod on a Winkler foundation is that of Moulton, Goriely and Chirat (2012), simplified; the dimensionless form with \\(\\Lambda\\) and \\(\\eta\\) is the app's way of writing it. The constant 0.08 in the height of the cords is the app's own, because the theory does not give it.</li>
      <li><strong>Activator–inhibitor, without the hormone:</strong> Meinhardt (2009), equations 2.1 and 2.3. The basal production \\(b_a\\) is not slowed by the inhibitor, and the inhibitor is made in proportion to \\(a^2\\), without saturation.</li>
      <li><strong>Activator–inhibitor, with the hormone</strong> (<i>Oliva</i>): Meinhardt and Klingler (1987), equation 2 with the changes of their Fig. 8. The inhibitor decays at \\(r_h/R\\), the whole production of activator, \\(b_a\\) included, is divided by \\(0.1 + h\\), and the inhibitor is made from \\(a^{*2}\\), saturated. It is the same system as equation 9 of Fowler, Meinhardt and Prusinkiewicz (1992) with \\(h_0 = 0.1\\). There the hormone follows \\(dc/dt = \\rho'\\langle a \\rangle - \\eta c\\), with two constants; here a single one, \\(g\\), plays both roles (\\(\\rho' = \\eta = g\\), as in their <i>Oliva</i> figure). Nothing is lost: with \\(\\rho' \\neq \\eta\\) the hormone is only \\(\\rho'/\\eta\\) times larger, which is the same as dividing \\(r_h\\) by that factor.</li>
      <li><strong>Activator–substrate</strong>, with or without the hormone (<i>Conus</i>): Meinhardt and Klingler (1987), equation 1, with \\(b_b\\) replaced by \\(b_b/R\\) as in their Fig. 9. Fowler, Meinhardt and Prusinkiewicz (1992) show the marble cone but do not give its equations, and in their paper global control only appears in the activator–inhibitor model.</li>
      <li><strong>Gradient along the margin:</strong> the idea, and which terms are graded, are Meinhardt's (2009, ch. 4, Fig. 4.2), who grades the production of substrate, the decay of the activator and the source density; speeding up all the reactions of a cell in this way amounts to multiplying them by one pace. The shape of \\(\\rho(u)\\), a cosine, is the app's choice.</li>
    </ul>
    <p>The reaction–diffusion equations are solved cell by cell with explicit Euler steps, short enough for diffusion and decay to be stable. Halving the step changes where each line falls, because waves and oscillations amplify any small difference, but not the kind of pattern: the pigmented share of the shell, the number of lines and their frequency stay within a few per cent.</p>`,
  'info.controls': `
    <h3>3D view</h3>
    <table class="keys">
      <tr><td>Drag</td><td>Turn around the shell. In free rotation (the globe button, bottom right) it turns the shell itself, in any direction.</td></tr>
      <tr><td>Wheel · pinch</td><td>Zoom in and out.</td></tr>
      <tr><td>Right-drag · two fingers</td><td>Move the view.</td></tr>
      <tr><td>3/4 · Apertural · Dorsal…</td><td>The standard views of malacology. In free rotation they also set the shell upright again.</td></tr>
      <tr><td>↕ · ↔ · globe</td><td>Coiling axis vertical, horizontal (planispiral shells seen face-on) or free rotation.</td></tr>
    </table>
    <h3>Keyboard</h3>
    <table class="keys">
      <tr><td><kbd>Ctrl</kbd> <kbd>Z</kbd> · <kbd>⌘</kbd> <kbd>Z</kbd></td><td>Undo the last change (also the arrow button in the toolbar).</td></tr>
      <tr><td><kbd>F</kbd></td><td>Full screen.</td></tr>
      <tr><td><kbd>H</kbd></td><td>Hide or show the panels, to see only the shell.</td></tr>
      <tr><td><kbd>Esc</kbd></td><td>Show the panels again, or close a window.</td></tr>
    </table>
    <h3>Toolbar</h3>
    <table class="keys">
      <tr><td>Lines · Solid · Both</td><td>How the shell is drawn; the active mode is highlighted.</td></tr>
      <tr><td>Undo</td><td>Undoes the last change (Ctrl+Z / ⌘Z).</td></tr>
      <tr><td>View</td><td>The model equations, the x, y, z axes in the corner, and the morphospace and the pigment profile over the 3D view.</td></tr>
      <tr><td>Appearance</td><td>Colours, background, mesh resolution, lines and coiling axis.</td></tr>
      <tr><td>Help</td><td>The welcome guide, this window of controls and the theory.</td></tr>
      <tr><td>Three lines</td><td>Hide or show the side panel, to give the 3D view the whole width.</td></tr>
      <tr><td>Fullscreen · Hide info</td><td>The two icons on the right (F and H).</td></tr>
    </table>
    <h3>Sliders</h3>
    <p>Drag a slider or type a value in its box. The arrow keys move a focused slider step by step. Every change is stored in the page address, so copying the link shares exactly what is on screen.</p>`,
  'info.app': `
    <h3>Author</h3>
    <p><strong>Alberto González Casarrubios</strong>, Universidad Complutense de Madrid. For questions, suggestions or errors, write to <a href="mailto:albert23@ucm.es">albert23@ucm.es</a>.</p>

    <h3>How to cite</h3>
    <p>González Casarrubios, A. (2026). <i>Coiling Shells: Form and Colour</i>. <a href="https://albertogonzalezcasarrubios.github.io/coiling-shells/" target="_blank" rel="noopener">albertogonzalezcasarrubios.github.io/coiling-shells</a></p>

    <h3>Source code</h3>
    <p>The source code and its technical documentation are on <a href="https://github.com/AlbertoGonzalezCasarrubios/coiling-shells" target="_blank" rel="noopener">GitHub</a>.</p>

    <h3>License</h3>
    <p>The source code is released under the <a href="https://opensource.org/license/mit" target="_blank" rel="noopener">MIT License</a>. The texts, explanations and images are licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">Creative Commons Attribution 4.0 International (CC BY 4.0)</a>. You may use, share and adapt both freely, including for commercial purposes, as long as you give appropriate credit.</p>`,
};
