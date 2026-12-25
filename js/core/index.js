// Floor plan of the facility: 10 sectors, 41 topic stations and the skills bench.
export const SECTORS = [
  { k: 'A', subj: 'p', name: 'Space, time and motion', short: 'Motion' },
  { k: 'B', subj: 'p', name: 'The particulate nature of matter', short: 'Matter' },
  { k: 'C', subj: 'p', name: 'Wave behavior', short: 'Waves' },
  { k: 'D', subj: 'p', name: 'Fields', short: 'Fields' },
  { k: 'E', subj: 'p', name: 'Nuclear and quantum physics', short: 'Nuclear' },
  { k: '5', subj: 'm', name: 'Calculus', short: 'Calculus' },
  { k: '4', subj: 'm', name: 'Statistics and probability', short: 'Statistics' },
  { k: '3', subj: 'm', name: 'Geometry and trigonometry', short: 'Geometry' },
  { k: '2', subj: 'm', name: 'Functions', short: 'Functions' },
  { k: '1', subj: 'm', name: 'Number and algebra', short: 'Algebra' }
];
const S = (id, sec, code, title, refs, line) => ({ id, sec, code, title, refs, line, subj: /[A-EX]/.test(sec) ? 'p' : 'm' });
export const STATIONS = [
  S('a1', 'A', 'A.1', 'Kinematics', ['A.1'], 'Fire a projectile cannon and split its flight into two independent motions.'),
  S('a2', 'A', 'A.2', 'Forces and momentum', ['A.2'], 'Tilt a friction ramp, crash trolleys and swing a mass in a circle.'),
  S('a3', 'A', 'A.3', 'Work, energy and power', ['A.3'], 'Send a cart over a track while energy tanks fill and drain.'),
  S('b1', 'B', 'B.1', 'Thermal energy transfers', ['B.1'], 'Heat a sample through melting and boiling, then make a sphere glow.'),
  S('b2', 'B', 'B.2', 'Greenhouse effect', ['B.2'], 'Balance a planet’s energy budget photon by photon.'),
  S('b3', 'B', 'B.3', 'Gas laws', ['B.3'], 'Squeeze and heat a chamber of real moving molecules.'),
  S('b5', 'B', 'B.5', 'Current and circuits', ['B.5'], 'Wire resistors to a real cell and watch the charge flow.'),
  S('c1', 'C', 'C.1', 'Simple harmonic motion', ['C.1'], 'Time a mass on a spring and a pendulum side by side.'),
  S('c2', 'C', 'C.2', 'Wave model', ['C.2'], 'Drive a lattice of particles with transverse, longitudinal and EM waves.'),
  S('c3', 'C', 'C.3', 'Wave phenomena', ['C.3'], 'Bend a laser through glass, then split it with a double slit.'),
  S('c4', 'C', 'C.4', 'Standing waves and resonance', ['C.4'], 'Tune a string and a pipe until they resonate.'),
  S('c5', 'C', 'C.5', 'Doppler effect', ['C.5'], 'Chase wavefronts from a moving source and read a redshift.'),
  S('d1', 'D', 'D.1', 'Gravitational fields', ['D.1'], 'Launch a planet and test all three of Kepler’s laws.'),
  S('d2', 'D', 'D.2', 'Electric and magnetic fields', ['D.2'], 'Map a field in 3D, then balance Millikan’s oil drop.'),
  S('d3', 'D', 'D.3', 'Motion in electromagnetic fields', ['D.3'], 'Steer a charged particle with magnets and plates.'),
  S('e1', 'E', 'E.1', 'Structure of the atom', ['E.1'], 'Fire alpha particles at gold and make an atom emit light.'),
  S('e3', 'E', 'E.3', 'Radioactive decay', ['E.3'], 'Count a decaying sample and stop radiation with shields.'),
  S('e4', 'E', 'E.4', 'Fission', ['E.4'], 'Run a reactor core: control rods, moderator, chain reaction.'),
  S('e5', 'E', 'E.5', 'Fusion and stars', ['E.5'], 'Grow a star and track it across the HR diagram.'),
  S('n1', '1', '1.2', 'Sequences and series', ['SL 1.2', 'SL 1.3', 'SL 1.8'], 'A stacking robot builds arithmetic and geometric towers.'),
  S('n2', '1', '1.4', 'Financial applications', ['SL 1.4'], 'Watch compound interest and depreciation fill a vault.'),
  S('n3', '1', '1.5', 'Exponents and logarithms', ['SL 1.1', 'SL 1.5', 'SL 1.7'], 'Reflect an exponential in a mirror to make a log.'),
  S('n4', '1', '1.9', 'Proof and the binomial theorem', ['SL 1.6', 'SL 1.9'], 'Pull a cube of side a + b apart and count its pieces.'),
  S('f1', '2', '2.1', 'Lines, inverses and composites', ['SL 2.1', 'SL 2.2', 'SL 2.3', 'SL 2.4', 'SL 2.5'], 'Feed numbers through a two-stage function machine.'),
  S('f2', '2', '2.6', 'Quadratics', ['SL 2.6', 'SL 2.7'], 'Shape a parabola and watch the discriminant decide its roots.'),
  S('f3', '2', '2.8', 'Rational, exponential and log functions', ['SL 2.8', 'SL 2.9'], 'Push curves up against their asymptotes.'),
  S('f4', '2', '2.11', 'Solving and transforming graphs', ['SL 2.10', 'SL 2.11'], 'Stretch, flip and slide a graph onto a target.'),
  S('g1', '3', '3.1', '3D space and solids', ['SL 3.1'], 'Survey solids with a laser and find angles in space.'),
  S('g2', '3', '3.2', 'Triangle trigonometry', ['SL 3.2', 'SL 3.3'], 'Survey a triangle with the sine and cosine rules.'),
  S('g3', '3', '3.5', 'Radians and the unit circle', ['SL 3.4', 'SL 3.5'], 'Sweep a robotic arm around the unit circle.'),
  S('g4', '3', '3.7', 'Trig graphs, identities and equations', ['SL 3.6', 'SL 3.7', 'SL 3.8'], 'Tune a wave and slice it to solve equations.'),
  S('t1', '4', '4.1', 'Sampling and describing data', ['SL 4.1', 'SL 4.2', 'SL 4.3'], 'Draw samples from a crowd and build their box plot.'),
  S('t2', '4', '4.4', 'Correlation and regression', ['SL 4.4', 'SL 4.10'], 'Lay a steel beam through a cloud of data.'),
  S('t3', '4', '4.6', 'Probability', ['SL 4.5', 'SL 4.6', 'SL 4.11'], 'Sort a population with glass Venn cylinders.'),
  S('t4', '4', '4.8', 'Random variables and the binomial', ['SL 4.7', 'SL 4.8'], 'Drop hundreds of balls through a Galton board.'),
  S('t5', '4', '4.9', 'Normal distribution', ['SL 4.9', 'SL 4.12'], 'Slice a bell curve and weigh the area.'),
  S('k1', '5', '5.1', 'Limits and the derivative', ['SL 5.1', 'SL 5.3', 'SL 5.4'], 'Slide a secant together until it becomes a tangent.'),
  S('k2', '5', '5.6', 'Differentiation rules', ['SL 5.6'], 'See the chain rule as a train of gears.'),
  S('k3', '5', '5.8', 'Curve behavior and optimization', ['SL 5.2', 'SL 5.7', 'SL 5.8'], 'Fold a box and find its greatest volume.'),
  S('k4', '5', '5.5', 'Integration and area', ['SL 5.5', 'SL 5.10', 'SL 5.11'], 'Print slabs under a curve until the area is exact.'),
  S('k5', '5', '5.9', 'Kinematics with calculus', ['SL 5.9'], 'Drive a rail cart with s, v and a linked by calculus.'),
  S('x1', 'X', 'Tools', 'Measurement and data', ['Tool 1', 'Tool 3', 'Paper 1B', 'IA'], 'Time a pendulum, handle uncertainties and fit lines.')
];
export const byId = Object.fromEntries(STATIONS.map(s => [s.id, s]));
export const inSector = k => STATIONS.filter(s => s.sec === k);
const file = sec => (/[1-5]/.test(sec) ? 'm' + sec : sec.toLowerCase());
const cMemo = {}, lMemo = {};
export const loadContent = sec => (cMemo[sec] ??= import(`../content/${file(sec)}.js`).then(m => m.default));
export const loadLabs = sec => (lMemo[sec] ??= import(`../labs/${file(sec)}.js`).then(m => m.default));
export async function allContent(subj) {
  const secs = [...SECTORS.filter(s => !subj || s.subj === subj).map(s => s.k), ...(subj === 'm' ? [] : ['X'])];
  return Object.assign({}, ...await Promise.all(secs.map(loadContent)));
}
