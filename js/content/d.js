import { sci as n } from '../core/rich.js';
const R = String.raw;

const d1 = {
  notes: [
    ['Newton’s law of gravitation', R`Any two point masses attract with a force $F=G\dfrac{m_1m_2}{r^2}$. A body can be treated as a point mass if it is spherical and uniform, or if the separation is much larger than its size. The distance $r$ is measured between **centers**.`],
    ['Gravitational field strength', R`$g=\dfrac Fm=G\dfrac M{r^2}$: the force per unit mass on a small test mass. Units $\text{N kg}^{-1}$, the same as $\text{m s}^{-2}$. Fields add as vectors, so between two bodies there is a point where the total field is zero.`],
    ['Field lines', R`Field lines point in the direction of the force on a test mass, always toward the mass. Closer lines mean a stronger field. Around a sphere the field is radial; near a planet’s surface it is almost uniform.`],
    ['Kepler’s laws', R`1. Planets move in ellipses with the Sun at one focus.
2. The line from the Sun to a planet sweeps out equal areas in equal times, so a planet moves faster when nearer.
3. $T^2\propto r^3$, where $r$ is the mean orbital radius (semi-major axis).`],
    ['Circular orbits', R`Gravity provides the centripetal force: $\dfrac{GMm}{r^2}=\dfrac{mv^2}r$, so $v=\sqrt{\dfrac{GM}r}$. With $v=\dfrac{2\pi r}T$ this gives $T^2=\dfrac{4\pi^2}{GM}r^3$, which is Kepler’s third law. The satellite’s mass cancels.

Astronauts in orbit feel weightless because they and the craft fall with the same acceleration, not because gravity is zero.`]
  ],
  traps: [R`Using height above the surface for $r$. Add the planet’s radius.`, R`Forgetting to square $r$.`, R`Saying there is no gravity in orbit. At the Space Station $g$ is still about $8.7\ \text{N kg}^{-1}$.`],
  formulas: [[R`F=G\frac{m_1m_2}{r^2}`, 'Universal law of gravitation', 1], [R`g=\frac Fm=G\frac M{r^2}`, 'Field strength', 1], [R`T^2=\frac{4\pi^2}{GM}r^3`, 'Kepler’s third law for a circular orbit (derive it)', 0], [R`v=\sqrt{\frac{GM}r}`, 'Orbital speed (derive from F = mv²/r)', 0]],
  examples: [
    [R`Find the field strength 400 km above Earth’s surface. ($M=5.97\times10^{24}\ \text{kg}$, $R=6.37\times10^6\ \text{m}$)`, [R`$r=6.37\times10^6+0.40\times10^6=6.77\times10^6\ \text{m}$`, R`$g=\dfrac{6.67\times10^{-11}\times5.97\times10^{24}}{(6.77\times10^6)^2}=8.7\ \text{N kg}^{-1}$`]],
    [R`Planet X orbits a star at 4.0 AU. Planet Y, at 1.0 AU, has a period of 1.0 year. Find X’s period.`, [R`$\dfrac{T_X^2}{T_Y^2}=\dfrac{r_X^3}{r_Y^3}=4^3=64$`, R`$T_X=8.0$ years`]]
  ],
  mcq: [
    ['The distance between two masses is tripled. The gravitational force becomes', [R`$\frac19$ of its value`, R`$\frac13$ of its value`, '9 times its value', '3 times its value'], 'Inverse square law.'],
    ['A planet has twice Earth’s mass and twice its radius. Its surface field strength is', [R`$\frac g2$`, R`$g$`, R`$2g$`, R`$4g$`], R`$g\propto\dfrac M{r^2}=\dfrac24$.`],
    ['A comet moves fastest when it is', ['closest to the Sun', 'farthest from the Sun', 'at any point, since its speed is constant', 'crossing Earth’s orbit'], 'Kepler’s second law: equal areas in equal times.'],
    ['Two satellites of different mass share the same circular orbit. They have', ['the same speed and the same period', 'different speeds and the same period', 'the same speed and different periods', 'different speeds and different periods'], R`$v=\sqrt{GM/r}$ has no satellite mass.`],
    ['Gravitational field lines around an isolated planet are', ['radial and directed inward', 'radial and directed outward', 'circular around the planet', 'parallel and equally spaced everywhere'], 'They show the direction of force on a mass.'],
    ['Astronauts float inside the Space Station because', ['they accelerate toward Earth at the same rate as the station', 'the field strength there is zero', 'the Moon’s gravity cancels Earth’s', 'air resistance balances their weight'], 'Everything is in free fall together.']
  ],
  gen: [
    r => { const M = r.int(10, 90) / 10, e = r.int(23, 26), rr = r.int(20, 95) / 10, g = 6.67e-11 * M * 10 ** e / (rr * 1e6) ** 2; return { q: R`A planet has mass $${M}\times10^{${e}}\ \text{kg}$ and radius $${rr}\times10^6\ \text{m}$. Find its surface gravitational field strength.`, a: g, u: R`$\text{N kg}^{-1}$`, s: R`$g=\dfrac{GM}{r^2}=${n(g)}\ \text{N kg}^{-1}$` }; },
    r => { const k = r.int(2, 30), T = k ** 1.5; return { q: R`Earth orbits the Sun at 1.0 AU in 1.0 year. Find the period, in years, of an asteroid orbiting at ${k}.0 AU.`, a: T, u: 'yr', s: R`$T=${k}^{3/2}=${n(T)}\ \text{years}$` }; },
    r => { const h = r.int(3, 200) * 1e5, rr = 6.37e6 + h, v = Math.sqrt(6.67e-11 * 5.97e24 / rr); return { q: R`A satellite orbits $${n(h)}\ \text{m}$ above Earth’s surface. Find its speed. ($M_E=5.97\times10^{24}\ \text{kg}$, $R_E=6.37\times10^6\ \text{m}$)`, a: v, u: R`$\text{m s}^{-1}$`, s: R`$r=${n(rr)}\ \text{m}$ and $v=\sqrt{\dfrac{GM}r}=${n(v)}\ \text{m s}^{-1}$` }; }
  ],
  exam: [
    { p: '2', stem: R`Titan orbits Saturn in a nearly circular orbit of radius $1.22\times10^9\ \text{m}$ with a period of 15.9 days.`, parts: [
      ['Show, using Newton’s law of gravitation, that T² is proportional to r³ for a circular orbit.', 3, R`$\dfrac{GMm}{r^2}=m\dfrac{4\pi^2r}{T^2}$ ✓✓. Rearranged: $T^2=\dfrac{4\pi^2}{GM}r^3$, and $\dfrac{4\pi^2}{GM}$ is constant for one central body ✓.`],
      ['Calculate the mass of Saturn.', 3, R`$T=1.374\times10^6\ \text{s}$ ✓. $M=\dfrac{4\pi^2r^3}{GT^2}$ ✓ $=5.7\times10^{26}\ \text{kg}$ ✓.`],
      ['Another moon, Rhea, orbits at 0.527 × 10⁹ m. Calculate its period in days.', 2, R`$T=15.9\times\left(\dfrac{0.527}{1.22}\right)^{3/2}$ ✓ $=4.5\ \text{days}$ ✓.`],
      ['State Kepler’s second law.', 1, 'The line joining the planet and the Sun sweeps out equal areas in equal times ✓.']] }
  ],
  cards: [['State Newton’s law of gravitation', 'The force between two point masses is proportional to the product of the masses and inversely proportional to the square of their separation.'], ['Define gravitational field strength', 'Force per unit mass on a small test mass at a point.'], ['Kepler’s first law', 'Planets move in ellipses with the Sun at one focus.'], ['Kepler’s third law', R`$T^2\propto r^3$`], ['When can an extended body be treated as a point mass?', 'If it is a uniform sphere, or very small compared with the separation.'], ['What provides the centripetal force in orbit?', 'The gravitational force.']]
};

const d2 = {
  notes: [
    ['Charge', R`Charge is positive or negative, is **conserved**, and comes in multiples of $e=1.60\times10^{-19}\ \text{C}$. Like charges repel and unlike charges attract.

Objects gain charge by **friction** (electrons rub off), **contact** (charge spreads onto a neutral conductor) or **induction** (a nearby charge separates the charge in a conductor, which can then be grounded). Only electrons move.`],
    ['Coulomb’s law', R`$F=k\dfrac{q_1q_2}{r^2}$ with $k=\dfrac1{4\pi\varepsilon_0}=8.99\times10^9\ \text{N m}^2\,\text{C}^{-2}$. It has the same inverse-square form as gravity but can attract or repel, and it is enormously stronger.`],
    ['Electric field strength', R`$E=\dfrac Fq$, the force per unit positive charge, in $\text{N C}^{-1}$ or $\text{V m}^{-1}$. For a point charge $E=\dfrac{kQ}{r^2}$. Field lines leave positive charge, end on negative charge and never cross. Inside a charged conductor at rest the field is zero.`],
    ['Uniform field', R`Between parallel plates the field is uniform (except at the edges): $E=\dfrac Vd$. Lines are parallel and equally spaced from the positive to the negative plate.`],
    ['Millikan’s experiment', R`Tiny charged oil drops were held still between charged plates, where the electric force balances the weight: $qE=mg$, so $q=\dfrac{mgd}V$. Every measured charge was a whole multiple of $e$, showing charge is **quantized**.`],
    ['Magnetic field lines', R`Magnetic field lines are closed loops, going from N to S outside a magnet.

- Straight wire: circles around it. Right-hand grip: thumb along the current, fingers show the field.
- Solenoid: like a bar magnet outside, uniform inside.
- Closer lines mean a stronger field.`]
  ],
  traps: [R`Forgetting to convert μC ($10^{-6}$) and nC ($10^{-9}$).`, R`Drawing an electron’s force along the field. It is opposite to the field direction.`, R`Saying positive charges move when you rub a balloon. Only electrons transfer.`],
  formulas: [[R`F=k\frac{q_1q_2}{r^2},\quad k=\frac1{4\pi\varepsilon_0}`, 'Coulomb’s law', 1], [R`E=\frac Fq`, 'Electric field strength', 1], [R`E=\frac Vd`, 'Uniform field between plates', 1], [R`E=\frac{kQ}{r^2}`, 'Field of a point charge (from the two above)', 0], [R`qE=mg`, 'Balanced oil drop', 0]],
  examples: [
    [R`Charges of $+3.0\ \mu\text{C}$ and $-5.0\ \mu\text{C}$ are 0.30 m apart. Find the force and the field strength at the midpoint.`, [R`$F=\dfrac{8.99\times10^9\times3.0\times10^{-6}\times5.0\times10^{-6}}{0.30^2}=1.5\ \text{N}$, attractive.`, R`At the midpoint both fields point from + to −, so add them: $E=\dfrac{8.99\times10^9(3.0+5.0)\times10^{-6}}{0.15^2}=3.2\times10^6\ \text{N C}^{-1}$.`]],
    [R`An oil drop of mass $4.9\times10^{-15}\ \text{kg}$ is stationary between plates 5.0 mm apart with a p.d. of 500 V. How many excess electrons does it carry?`, [R`$E=\dfrac{500}{5.0\times10^{-3}}=1.0\times10^5\ \text{V m}^{-1}$`, R`$q=\dfrac{mg}E=\dfrac{4.8\times10^{-14}}{1.0\times10^5}=4.8\times10^{-19}\ \text{C}$`, R`$\dfrac{4.8\times10^{-19}}{1.6\times10^{-19}}=3$ electrons`]]
  ],
  mcq: [
    ['The distance between two charges is halved and one charge is doubled. The force becomes', ['8 times as large', '4 times as large', 'twice as large', '16 times as large'], R`$2\times2^2=8$.`],
    ['A negatively charged rod is held near a neutral metal sphere without touching. The sphere is', ['attracted, because nearer charge is opposite', 'repelled, because electrons are pushed away', 'unaffected because it is neutral', 'attracted, because it gains positive charge'], 'Electrons shift to the far side, leaving positive charge nearer to the rod.'],
    ['An electron is placed in a uniform field pointing to the right. It accelerates', ['to the left', 'to the right', 'upward', 'not at all'], 'Force on a negative charge is opposite to the field.'],
    ['Millikan’s results are evidence that', ['charge is quantized', 'electrons orbit the nucleus', 'atoms are mostly empty', 'mass is conserved'], 'All charges were multiples of e.'],
    ['The p.d. between two parallel plates is kept constant while their separation is doubled. The field strength', ['halves', 'doubles', 'stays the same', 'falls to one quarter'], R`$E=V/d$.`],
    ['A wire carries current vertically upward. Viewed from above, its magnetic field lines are', ['counterclockwise circles', 'clockwise circles', 'straight lines away from the wire', 'straight lines toward the wire'], 'Right-hand grip rule with the thumb pointing up toward you.']
  ],
  gen: [
    r => { const a = r.int(1, 9), b = r.int(1, 9), d = r.int(5, 60), F = 8.99e9 * a * b * 1e-12 / (d / 100) ** 2; return { q: R`Two point charges of ${a} μC and ${b} μC are ${d} cm apart. Find the force between them.`, a: F, u: 'N', s: R`$F=\dfrac{8.99\times10^9\times${a}\times10^{-6}\times${b}\times10^{-6}}{${d / 100}^2}=${n(F)}\ \text{N}$` }; },
    r => { const V = r.int(5, 90) * 10, d = r.int(2, 40), E = V / d * 1000; return { q: R`Parallel plates ${d} mm apart have a p.d. of ${V} V. Find the electric field strength between them.`, a: E, u: R`$\text{V m}^{-1}$`, s: R`$E=\dfrac Vd=\dfrac{${V}}{${d}\times10^{-3}}=${n(E)}\ \text{V m}^{-1}$` }; },
    r => { const k = r.int(1, 8), E = r.int(5, 40) * 1e4, m = k * 1.6e-19 * E / 9.8; return { q: R`A drop with ${k} excess electrons hangs still in a vertical field of $${n(E)}\ \text{V m}^{-1}$. Find its mass.`, a: m, u: 'kg', s: R`$m=\dfrac{qE}g=\dfrac{${k}\times1.60\times10^{-19}\times${n(E)}}{9.8}=${n(m)}\ \text{kg}$` }; }
  ],
  exam: [
    { p: '2', stem: R`Two small identical spheres each of mass 0.20 g hang from the same point on insulating threads 0.50 m long. They carry equal charge $q$ and rest 0.060 m apart.`, parts: [
      ['Explain how the spheres could be given equal charge.', 2, 'Touch a charged rod to one sphere ✓, then let the identical spheres touch so the charge is shared equally ✓.'],
      ['Show that the electric force on each sphere is about 1.2 × 10⁻⁴ N.', 2, R`$\tan\theta\approx\dfrac{0.030}{0.50}=0.060$ ✓. $F=mg\tan\theta=2.0\times10^{-4}\times9.8\times0.060=1.2\times10^{-4}\ \text{N}$ ✓.`],
      ['Determine q.', 2, R`$q=\sqrt{\dfrac{Fr^2}k}=\sqrt{\dfrac{1.18\times10^{-4}\times0.060^2}{8.99\times10^9}}$ ✓ $=6.9\times10^{-9}\ \text{C}$ ✓.`],
      ['Draw the electric field pattern between the two spheres and mark any point of zero field.', 2, 'Lines leaving (or entering) both spheres and curving away from each other, never crossing ✓. Zero field at the midpoint ✓.']] }
  ],
  cards: [['State Coulomb’s law', 'The force between two point charges is proportional to the product of the charges and inversely proportional to the square of their separation.'], ['Define electric field strength', 'Force per unit charge on a small positive test charge.'], ['What does “charge is quantized” mean?', R`It only comes in whole multiples of $e$.`], ['Three ways to charge an object', 'Friction, contact (conduction) and induction.'], ['Field pattern inside a long solenoid', 'Uniform: parallel, evenly spaced lines along the axis.'], ['Units of electric field strength (two forms)', R`$\text{N C}^{-1}$ and $\text{V m}^{-1}$`]]
};

const d3 = {
  notes: [
    ['Charge in a uniform electric field', R`The force $F=qE$ is constant, so the acceleration $a=\dfrac{qE}m$ is constant. A charge entering at right angles follows a **parabola**, exactly like a projectile. The field does work, so the speed changes. Energy gained crossing a p.d. $V$ is $qV$.`],
    ['Charge in a uniform magnetic field', R`$F=qvB\sin\theta$, where $\theta$ is the angle between velocity and field. The force is perpendicular to both. It does **no work**, so the speed and kinetic energy stay constant.

Moving at right angles to the field, the charge follows a **circle**: $qvB=\dfrac{mv^2}r$, so $r=\dfrac{mv}{qB}$. A charge at rest, or moving along the field, feels no magnetic force.`],
    ['Finding the direction', R`Right-hand rule: fingers along $v$, curl toward $B$, thumb gives the force on a **positive** charge. Reverse it for an electron. On paper, × means into the page and • means out.`],
    ['Crossed fields', R`With $E$ and $B$ at right angles, the two forces can cancel: $qE=qvB$, so only charges with $v=\dfrac EB$ go straight. This velocity selector works for any mass or charge. Combined with the circular path it lets you find the charge-to-mass ratio.`],
    ['Force on a current-carrying wire', R`$F=BIL\sin\theta$. Largest when the wire is at right angles to the field, zero when parallel.`],
    ['Force between parallel wires', R`Each wire sits in the other’s magnetic field: $\dfrac FL=\mu_0\dfrac{I_1I_2}{2\pi r}$. Currents in the **same** direction attract. Opposite directions repel. The forces are equal and opposite even if the currents differ.`]
  ],
  traps: [R`Saying a magnetic field speeds up a charge. It only changes direction.`, R`Forgetting to reverse the hand rule for electrons.`, R`Mixing up path shapes: parabola in an electric field, circle in a magnetic field.`],
  formulas: [[R`F=qE`, 'Electric force', 0], [R`F=qvB\sin\theta`, 'Magnetic force on a moving charge', 1], [R`F=BIL\sin\theta`, 'Magnetic force on a wire', 1], [R`\frac FL=\mu_0\frac{I_1I_2}{2\pi r}`, 'Force per length between parallel wires', 1], [R`r=\frac{mv}{qB}`, 'Radius of circular path (derive it)', 0], [R`v=\frac EB`, 'Velocity selector (derive it)', 0]],
  examples: [
    [R`A proton moves at $2.0\times10^6\ \text{m s}^{-1}$ at right angles to a 0.30 T field. Find the radius of its path.`, [R`$qvB=\dfrac{mv^2}r\Rightarrow r=\dfrac{mv}{qB}$`, R`$r=\dfrac{1.67\times10^{-27}\times2.0\times10^6}{1.60\times10^{-19}\times0.30}=0.070\ \text{m}$`]],
    [R`Two long wires 4.0 cm apart carry 8.0 A and 5.0 A in the same direction. Find the force per unit length.`, [R`$\dfrac FL=\dfrac{4\pi\times10^{-7}\times8.0\times5.0}{2\pi\times0.040}=2.0\times10^{-4}\ \text{N m}^{-1}$`, 'Same direction, so they attract.']]
  ],
  mcq: [
    ['A charged particle moves in a circle in a uniform magnetic field. Its kinetic energy', ['stays constant', 'increases', 'decreases', 'oscillates'], 'The magnetic force is perpendicular to velocity, so it does no work.'],
    ['An electron moves parallel to a magnetic field. It', ['continues in a straight line at constant speed', 'moves in a circle', 'speeds up', 'follows a parabola'], R`$\sin0°=0$, so there is no force.`],
    ['A proton and an alpha particle enter the same magnetic field with the same speed. The ratio of radii, alpha to proton, is about', ['2', '4', '1', R`$\frac12$`], R`$r=\dfrac{mv}{qB}$: mass is 4 times and charge is 2 times.`],
    ['Two parallel wires carry currents in opposite directions. They', ['repel', 'attract', 'exert no force', 'rotate to become perpendicular'], 'Opposite currents repel.'],
    ['In a velocity selector, a particle moving faster than E/B is', ['deflected in the direction of the magnetic force', 'deflected in the direction of the electric force', 'not deflected', 'stopped'], R`$qvB$ is now larger than $qE$.`],
    ['An electron enters the region between charged plates, moving parallel to them. Its path between the plates is', ['a parabola toward the positive plate', 'a circular arc toward the positive plate', 'a straight line', 'a parabola toward the negative plate'], 'Constant force in one direction, like a projectile.']
  ],
  gen: [
    r => { const v = r.int(5, 60) / 10, B = r.int(5, 80) / 100, a = 1.67e-27 * v * 1e6 / (1.6e-19 * B); return { q: R`A proton moves at $${v}\times10^6\ \text{m s}^{-1}$ perpendicular to a ${B} T magnetic field. Find the radius of its path.`, a, u: 'm', s: R`$r=\dfrac{mv}{qB}=\dfrac{1.67\times10^{-27}\times${v}\times10^6}{1.60\times10^{-19}\times${B}}=${n(a)}\ \text{m}$` }; },
    r => { const B = r.int(5, 90) / 100, I = r.int(1, 15), L = r.int(10, 90), th = r.pick([30, 45, 60, 90]), F = B * I * L / 100 * Math.sin(th * Math.PI / 180); return { q: R`A ${L} cm wire carrying ${I} A lies at $${th}°$ to a ${B} T field. Find the magnetic force on it.`, a: F, u: 'N', s: R`$F=BIL\sin\theta=${B}\times${I}\times${L / 100}\times\sin${th}°=${n(F)}\ \text{N}$` }; },
    r => { const E = r.int(10, 90) * 1000, B = r.int(2, 40) / 100; return { q: R`Crossed fields of $${n(E)}\ \text{V m}^{-1}$ and ${B} T act on a beam. What speed passes undeflected?`, a: E / B, u: R`$\text{m s}^{-1}$`, s: R`$v=\dfrac EB=${n(E / B)}\ \text{m s}^{-1}$` }; }
  ],
  exam: [
    { p: '2', stem: R`Electrons are accelerated from rest through a p.d. of 1.2 kV and then enter a uniform magnetic field of 2.5 mT at right angles.`, parts: [
      ['Show that the speed of the electrons is about 2 × 10⁷ m s⁻¹.', 2, R`$eV=\frac12mv^2$ ✓. $v=\sqrt{\dfrac{2\times1.60\times10^{-19}\times1200}{9.11\times10^{-31}}}=2.05\times10^7\ \text{m s}^{-1}$ ✓.`],
      ['Explain why the electrons move in a circular path in the field.', 3, 'The magnetic force is always perpendicular to the velocity ✓ and has constant magnitude ✓, so it acts as a centripetal force without changing the speed ✓.'],
      ['Calculate the radius of the path.', 2, R`$r=\dfrac{mv}{eB}$ ✓ $=\dfrac{9.11\times10^{-31}\times2.05\times10^7}{1.60\times10^{-19}\times2.5\times10^{-3}}=4.7\times10^{-2}\ \text{m}$ ✓.`],
      ['An electric field is added so the electrons travel in a straight line. Determine its strength.', 2, R`$E=vB$ ✓ $=2.05\times10^7\times2.5\times10^{-3}=5.1\times10^4\ \text{V m}^{-1}$ ✓.`]] }
  ],
  cards: [['Path of a charge entering a uniform magnetic field at 90°', 'Circle'], ['Path of a charge entering a uniform electric field at 90°', 'Parabola'], ['Why does a magnetic force do no work?', 'It is always perpendicular to the velocity.'], ['Parallel wires with currents in the same direction', 'Attract each other.'], ['Condition for no deflection in crossed fields', R`$v=\dfrac EB$`], ['When is the force on a wire zero in a field?', 'When the current is parallel to the field.']]
};
export default { d1, d2, d3 };
