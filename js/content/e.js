import { sci as n } from '../core/rich.js';
const R = String.raw;

const e1 = {
  notes: [
    ['The Geiger–Marsden–Rutherford experiment', R`Alpha particles were fired at thin gold foil.

- Most passed straight through → the atom is mostly empty space.
- A few were deflected through large angles → there is a concentrated positive charge.
- A very few (about 1 in 8000) came almost straight back → nearly all the mass is in a tiny, dense **nucleus**.

A nucleus is about $10^{-15}\ \text{m}$ across and an atom about $10^{-10}\ \text{m}$.`],
    ['Nuclear notation', R`$^A_Z\text{X}$, where $A$ is the nucleon number and $Z$ the proton number. Neutrons: $N=A-Z$.

**Isotopes** have the same number of protons and different numbers of neutrons. They behave the same chemically.`],
    ['Discrete energy levels', R`Electrons in an atom can have only certain energies. The lowest is the **ground state**; higher ones are **excited states**. Energies are negative because the electron is bound; zero means it is just free.`],
    ['Photons and transitions', R`When an electron drops to a lower level the atom emits one **photon** whose energy equals the difference: $E=hf=\dfrac{hc}\lambda$. Absorption is the reverse, and happens only if the photon energy matches a gap exactly.`],
    ['Emission and absorption spectra', R`- **Emission line spectrum:** bright lines on a dark background, from a hot low-pressure gas.
- **Absorption line spectrum:** dark lines on a continuous background, when white light passes through a cooler gas. The gas re-emits in all directions, so less light reaches you at those wavelengths.

The lines are in the same places for the same element, so spectra act as a fingerprint and reveal the chemical composition of stars.`]
  ],
  traps: [R`Leaving energies in eV when using $h=6.63\times10^{-34}\ \text{J s}$. Convert to joules first, or use $hc=1240\ \text{eV nm}$.`, R`Saying the electron “emits a photon while in the higher level”. It is emitted during the transition down.`, R`Thinking the longest wavelength is the biggest energy gap. It is the smallest.`],
  formulas: [[R`E=hf`, 'Photon energy', 1], [R`\lambda=\frac{hc}{E}`, 'Wavelength from an energy difference', 0], [R`N=A-Z`, 'Number of neutrons', 0]],
  examples: [
    [R`Hydrogen has levels at $-1.51\ \text{eV}$ (n = 3) and $-3.40\ \text{eV}$ (n = 2). Find the wavelength emitted in the transition from 3 to 2.`, [R`$E=-1.51-(-3.40)=1.89\ \text{eV}=3.02\times10^{-19}\ \text{J}$`, R`$\lambda=\dfrac{hc}E=\dfrac{6.63\times10^{-34}\times3.00\times10^8}{3.02\times10^{-19}}=6.58\times10^{-7}\ \text{m}$ (red)`]],
    [R`An atom has four energy levels. How many different photon energies can be emitted?`, ['Count pairs: 4→3, 4→2, 4→1, 3→2, 3→1, 2→1.', 'That is 6 lines (if no two gaps happen to be equal).']]
  ],
  mcq: [
    ['In the gold-foil experiment most alpha particles went straight through. This shows that', ['atoms are mostly empty space', 'the nucleus is positive', 'electrons have negative charge', 'alpha particles are neutral'], 'Large deflections, not the undeflected ones, show the nucleus is positive.'],
    [R`How many neutrons are in $^{197}_{79}\text{Au}$?`, ['118', '79', '197', '276'], R`$197-79=118$.`],
    ['Dark lines in the spectrum of sunlight are caused by', ['absorption by cooler gas in the outer layers', 'gaps in nuclear fusion', 'the Doppler effect alone', 'photons with zero energy'], 'Atoms absorb photons that match their energy gaps and re-emit them in all directions.'],
    ['An atom absorbs a photon only if the photon energy', ['equals the difference between two levels', 'is greater than the ground state energy', 'is less than the smallest gap', 'is any value'], 'Discrete levels mean only exact matches are absorbed.'],
    ['The transition giving the longest wavelength is the one with the', ['smallest energy difference', 'largest energy difference', 'highest starting level', 'lowest starting level'], R`$\lambda=hc/E$.`],
    ['Two isotopes of an element differ in their', ['nucleon number', 'proton number', 'chemical behavior', 'nuclear charge'], 'Same Z, different N.']
  ],
  gen: [
    r => { const E = r.int(16, 120) / 10, l = 1243.1 / E; return { q: R`An electron drops between levels ${E} eV apart. Find the wavelength of the photon in nm.`, a: l, u: 'nm', s: R`$\lambda=\dfrac{hc}E=\dfrac{6.63\times10^{-34}\times3.00\times10^8}{${E}\times1.60\times10^{-19}}=${n(l)}\ \text{nm}$` }; },
    r => { const l = r.int(200, 900), E = 1243.1 / l; return { q: R`Find the energy in eV of a photon of wavelength ${l} nm.`, a: E, u: 'eV', s: R`$E=\dfrac{hc}\lambda=${n(E * 1.6e-19)}\ \text{J}=${n(E)}\ \text{eV}$` }; },
    r => { const [s, z, a] = r.pick([['Fe', 26, 56], ['U', 92, 238], ['Pb', 82, 208], ['C', 6, 14], ['Sr', 38, 90], ['Co', 27, 60]]); return { q: R`How many neutrons are in a nucleus of $^{${a}}_{${z}}\text{${s}}$?`, a: a - z, u: '', tol: 0, s: R`$N=${a}-${z}=${a - z}$` }; }
  ],
  exam: [
    { p: '2', stem: R`Some energy levels of a gas are $-10.4\ \text{eV}$ (ground), $-5.5\ \text{eV}$, $-3.7\ \text{eV}$ and $-1.6\ \text{eV}$.`, parts: [
      ['Outline how the existence of line spectra is evidence for discrete energy levels.', 2, 'Each line corresponds to photons of one energy ✓. Photon energy equals the difference between levels, so only certain differences, and therefore certain levels, exist ✓.'],
      ['Calculate the wavelength of the photon emitted when an electron moves from −3.7 eV to −5.5 eV.', 3, R`$E=1.8\ \text{eV}$ ✓ $=2.88\times10^{-19}\ \text{J}$ ✓. $\lambda=\dfrac{hc}E=6.9\times10^{-7}\ \text{m}$ ✓.`],
      ['A photon of energy 5.5 eV passes through the cold gas. State and explain what happens.', 2, 'It is not absorbed ✓ because no level lies exactly 5.5 eV above the ground state (the gaps from ground are 4.9, 6.7 and 8.8 eV) ✓.']] }
  ],
  cards: [['Evidence for a small dense nucleus', 'A very few alpha particles were scattered through angles greater than 90°.'], ['Define isotope', 'Atoms of the same element with different numbers of neutrons.'], ['Emission spectrum', 'Bright lines on a dark background from a hot low-pressure gas.'], ['Absorption spectrum', 'Dark lines on a continuous spectrum after light passes through a cooler gas.'], ['Photon energy in terms of wavelength', R`$E=\dfrac{hc}\lambda$`], ['Why are bound energy levels negative?', 'Zero is a free electron at rest, so energy must be supplied to free a bound one.']]
};

const e3 = {
  notes: [
    ['Mass defect and binding energy', R`A nucleus has less mass than its separate nucleons. The difference is the **mass defect** $\Delta m$. The **binding energy** $E=\Delta mc^2$ is the energy needed to separate the nucleus completely into nucleons.

Handy: $1\ \text{u}=1.66\times10^{-27}\ \text{kg}=931.5\ \text{MeV}\,c^{-2}$.`],
    ['Binding energy per nucleon', R`This measures stability. The curve rises steeply for light nuclei, peaks near **iron-56 and nickel-62** at about $8.8\ \text{MeV}$, then falls slowly. Moving up the curve releases energy: fusion for light nuclei, fission for heavy ones.`],
    ['The strong nuclear force', R`Protons in a nucleus repel electrically, so another force must hold it together. The **strong force** acts between nucleons, is attractive, very short range (about $10^{-15}\ \text{m}$) and independent of charge. Heavy nuclei need extra neutrons to be stable, because electric repulsion acts over the whole nucleus.`],
    ['Radioactive decay', R`Decay is **random** (you cannot predict which nucleus or when) and **spontaneous** (unaffected by temperature, pressure or chemistry).

- **Alpha:** $^A_Z\text{X}\to{}^{A-4}_{Z-2}\text{Y}+{}^4_2\alpha$
- **Beta minus:** $^A_Z\text{X}\to{}^{\ \ A}_{Z+1}\text{Y}+{}^{\ \ 0}_{-1}\beta^-+\bar\nu_e$
- **Beta plus:** $^A_Z\text{X}\to{}^{\ \ A}_{Z-1}\text{Y}+{}^{0}_{1}\beta^++\nu_e$
- **Gamma:** an excited nucleus loses energy as a photon. $A$ and $Z$ stay the same.

In beta decay the neutrino or antineutrino shares the energy, which is why beta particles have a continuous range of energies.`],
    ['Penetration and ionization', R`| | Alpha | Beta | Gamma |
|---|---|---|---|
| What it is | helium nucleus | fast electron or positron | photon |
| Ionizing ability | strong | medium | weak |
| Stopped by | paper, few cm of air | few mm of aluminum | reduced by several cm of lead |`],
    ['Activity and half-life', R`**Activity** $A$ is the number of decays per second, in becquerels (Bq). **Half-life** $T_{1/2}$ is the time for half the nuclei (or the activity) to decay. After $n$ half-lives the fraction left is $\left(\frac12\right)^n$. At SL, questions use whole numbers of half-lives.

Always subtract **background** count rate before finding a half-life.`]
  ],
  traps: [R`Forgetting to subtract the background count before halving.`, R`Leaving out the antineutrino in β⁻ decay (or the neutrino in β⁺).`, R`Mixing up binding energy and binding energy per nucleon. Stability is about “per nucleon”.`, R`Defining half-life as “half the time to decay”.`],
  formulas: [[R`E=mc^2`, 'Mass–energy equivalence', 1], [R`\Delta m=Zm_p+Nm_n-m_\text{nucleus}`, 'Mass defect', 0], [R`N=N_0\left(\tfrac12\right)^{n}`, 'After n half-lives', 0], [R`1\ \text{u}=931.5\ \text{MeV}\,c^{-2}`, 'Unified atomic mass unit', 1]],
  examples: [
    [R`Find the binding energy per nucleon of $^4_2\text{He}$. (nuclear mass 4.00151 u, $m_p=1.00728$ u, $m_n=1.00867$ u)`, [R`$\Delta m=2(1.00728)+2(1.00867)-4.00151=0.03039\ \text{u}$`, R`$E=0.03039\times931.5=28.3\ \text{MeV}$`, R`Per nucleon: $\dfrac{28.3}4=7.08\ \text{MeV}$`]],
    [R`A detector reads 660 counts per minute, including a background of 20. Eighteen hours later it reads 100. Find the half-life.`, [R`Corrected: $640\to80$.`, R`$\dfrac{80}{640}=\dfrac18=\left(\dfrac12\right)^3$, so 3 half-lives have passed.`, R`$T_{1/2}=\dfrac{18}3=6.0\ \text{h}$`]]
  ],
  mcq: [
    [R`$^{226}_{88}\text{Ra}$ emits an alpha particle. The daughter nucleus is`, [R`$^{222}_{86}\text{Rn}$`, R`$^{222}_{88}\text{Ra}$`, R`$^{226}_{89}\text{Ac}$`, R`$^{224}_{86}\text{Rn}$`], 'A falls by 4 and Z by 2.'],
    ['In beta-minus decay', ['a neutron becomes a proton, and an electron and an antineutrino are emitted', 'a proton becomes a neutron, and a positron is emitted', 'an orbital electron escapes', 'only a photon is emitted'], 'Z increases by one and A is unchanged.'],
    ['After 4 half-lives, the fraction of a sample that has decayed is', [R`$\frac{15}{16}$`, R`$\frac1{16}$`, R`$\frac14$`, R`$\frac34$`], R`$\frac1{16}$ remains.`],
    ['Which nucleus is the most stable?', ['The one with the highest binding energy per nucleon', 'The one with the highest total binding energy', 'The one with the most neutrons', 'The one with the largest mass defect'], 'Uranium has a large total binding energy, but less per nucleon than iron.'],
    ['Beta particles from one source have a range of kinetic energies because', ['the energy is shared with an antineutrino', 'they are emitted from different shells', 'they collide with alpha particles', 'half-life is random'], 'The total energy released is fixed but is shared in different ratios.'],
    ['Which statement about the strong nuclear force is correct?', ['It is short range and acts between any two nucleons', 'It acts only between protons', 'It has infinite range', 'It is weaker than gravity'], 'It is independent of charge.']
  ],
  gen: [
    r => { const k = r.int(2, 6), A0 = r.pick([800, 1600, 3200, 6400]), T = r.int(2, 15); return { q: R`A source has an initial activity of ${A0} Bq and a half-life of ${T} days. Find its activity after ${k * T} days.`, a: A0 / 2 ** k, u: 'Bq', s: R`${k * T} days is ${k} half-lives: $${A0}\times\left(\frac12\right)^{${k}}=${A0 / 2 ** k}\ \text{Bq}$` }; },
    r => { const dm = r.int(20, 1900) / 1000, E = dm * 931.5; return { q: R`A nucleus has a mass defect of ${dm} u. Find its binding energy in MeV.`, a: E, u: 'MeV', s: R`$E=${dm}\times931.5=${n(E)}\ \text{MeV}$` }; },
    r => { const k = r.int(2, 5), bg = r.int(10, 40), c = r.int(1, 6) * 10, T = r.int(3, 20), c0 = c * 2 ** k; return { q: R`A count rate falls from ${c0 + bg} to ${c + bg} counts per minute in ${k * T} hours. Background is ${bg} counts per minute. Find the half-life in hours.`, a: T, u: 'h', s: R`Corrected rates: ${c0} and ${c}, a factor of $2^{${k}}$. $T_{1/2}=\dfrac{${k * T}}{${k}}=${T}\ \text{h}$` }; }
  ],
  exam: [
    { p: '2', stem: R`Carbon-14 decays by beta-minus emission to nitrogen, with a half-life of 5730 years.`, parts: [
      ['Write the nuclear equation for the decay.', 2, R`$^{14}_{\ 6}\text{C}\to{}^{14}_{\ 7}\text{N}+{}^{\ \ 0}_{-1}\beta^-+\bar\nu_e$: correct nitrogen ✓, correct beta and antineutrino ✓.`],
      ['State what is meant by the random nature of radioactive decay.', 1, 'It cannot be predicted which nucleus will decay next or when ✓.'],
      ['A wooden tool has one quarter of the carbon-14 activity of a living sample of the same mass. Estimate its age.', 2, R`$\frac14=\left(\frac12\right)^2$: 2 half-lives ✓. $1.1\times10^4$ years ✓.`],
      ['Explain why background radiation matters more for older samples.', 2, 'Older samples have lower activity ✓, so background is a larger fraction of the measured count and the percentage uncertainty is greater ✓.']] },
    { p: '2', stem: R`The mass of a $^{56}_{26}\text{Fe}$ nucleus is 55.9207 u. ($m_p=1.00728$ u, $m_n=1.00867$ u)`, parts: [
      ['Define binding energy.', 1, 'The minimum energy needed to separate a nucleus completely into its individual nucleons ✓ (or the energy released when it forms from them).'],
      ['Determine the binding energy per nucleon of iron-56 in MeV.', 3, R`$\Delta m=26(1.00728)+30(1.00867)-55.9207=0.5287\ \text{u}$ ✓. $E=492\ \text{MeV}$ ✓. $\dfrac{492}{56}=8.79\ \text{MeV}$ ✓.`],
      ['Explain, using the strong force, why very large nuclei tend to be unstable.', 2, 'The strong force acts only between near neighbors ✓, while electric repulsion acts between all the protons, so in large nuclei repulsion becomes more important ✓.']] }
  ],
  cards: [['Define half-life', 'The time taken for half the radioactive nuclei in a sample to decay (or for the activity to halve).'], ['Define activity', 'The number of nuclei that decay per unit time, in Bq.'], ['Define mass defect', 'The difference between the total mass of the separate nucleons and the mass of the nucleus.'], ['Random and spontaneous', 'Random: cannot predict which nucleus or when. Spontaneous: not affected by outside conditions.'], ['β⁺ decay emits a positron and a…', 'neutrino.'], ['Peak of the binding-energy curve', 'Near iron-56 and nickel-62, about 8.8 MeV per nucleon.'], ['What stops alpha, beta and gamma?', 'Paper; a few mm of aluminum; several cm of lead (gamma is only reduced).']]
};

const e4 = {
  notes: [
    ['Fission', R`A heavy nucleus splits into two lighter ones plus a few neutrons, releasing energy because the products have a **greater binding energy per nucleon**. Example:

$$^{235}_{\ 92}\text{U}+{}^1_0\text{n}\to{}^{141}_{\ 56}\text{Ba}+{}^{92}_{36}\text{Kr}+3\,{}^1_0\text{n}$$

**Induced** fission starts when a nucleus absorbs a neutron. **Spontaneous** fission happens without one and is rare. About 200 MeV is released per fission, mostly as kinetic energy of the fragments.`],
    ['Chain reaction and critical mass', R`Each fission releases 2 or 3 neutrons that can cause more fissions. If on average exactly one goes on to cause another, the reaction is steady. Too many escape from a small lump, so a minimum **critical mass** is needed.`],
    ['Inside a reactor', R`- **Fuel rods:** uranium enriched in U-235.
- **Moderator** (water, graphite): slows neutrons by collisions, because slow (thermal) neutrons are more likely to cause fission in U-235.
- **Control rods** (boron, cadmium): absorb neutrons to control the rate.
- **Heat exchanger:** carries energy from the coolant to make steam, keeping radioactive coolant away from the turbine.
- **Shielding:** thick concrete and steel absorb neutrons and gamma.`],
    ['Waste and safety', R`Fission products are highly radioactive and hot. Spent fuel is stored under water for years, then in dry casks, with deep geological storage planned for the longest-lived waste. Low running emissions of carbon dioxide are weighed against waste, accident risk and the cost of closing plants down.`]
  ],
  traps: [R`Swapping the moderator and the control rods. The moderator **slows** neutrons; control rods **absorb** them.`, R`Saying a moderator “slows the reaction”. It makes fission more likely.`, R`Saying energy comes from “lost nucleons”. The number of nucleons is conserved; mass becomes energy through greater binding.`],
  formulas: [[R`E=\Delta mc^2`, 'Energy released from the mass difference', 1], [R`E=E_{B,\text{products}}-E_{B,\text{reactants}}`, 'Energy released from binding energies', 0]],
  examples: [
    [R`Find the energy released when U-235 (7.59 MeV per nucleon) fissions into Ba-141 (8.33) and Kr-92 (8.51).`, [R`Products: $141\times8.33+92\times8.51=1957\ \text{MeV}$`, R`Reactant: $235\times7.59=1784\ \text{MeV}$`, R`Released: about $170\ \text{MeV}$ (free neutrons have no binding energy).`]],
    [R`A plant has electrical output 900 MW and efficiency 34%. Each fission gives $3.2\times10^{-11}\ \text{J}$. Find the mass of U-235 used per day.`, [R`Thermal power $=\dfrac{900}{0.34}=2650\ \text{MW}$`, R`Fissions per second $=\dfrac{2.65\times10^9}{3.2\times10^{-11}}=8.3\times10^{19}$`, R`Mass per day $=\dfrac{8.3\times10^{19}\times86400}{6.02\times10^{23}}\times0.235=2.8\ \text{kg}$`]]
  ],
  mcq: [
    ['The purpose of the moderator is to', ['slow down neutrons', 'absorb excess neutrons', 'transfer energy to the turbine', 'stop gamma radiation'], 'Slow neutrons are captured more readily by U-235.'],
    [R`$^{235}_{\ 92}\text{U}+{}^1_0\text{n}\to{}^{144}_{\ 56}\text{Ba}+{}^{A}_{36}\text{Kr}+3\,{}^1_0\text{n}$. The value of $A$ is`, ['89', '92', '90', '91'], R`$236=144+A+3$.`],
    ['Control rods are pushed farther into the core. The', ['number of neutrons causing fission falls', 'neutrons speed up', 'critical mass is removed', 'fuel becomes enriched'], 'They absorb neutrons, so the power falls.'],
    ['Energy is released in fission because the products have', ['greater binding energy per nucleon', 'smaller binding energy per nucleon', 'more nucleons', 'more mass'], 'Tighter binding means less total mass.'],
    ['A heat exchanger is used mainly to', ['keep radioactive coolant separate from the turbine', 'slow neutrons', 'store waste', 'increase enrichment'], 'It passes energy but not material.']
  ],
  gen: [
    r => { const P = r.int(5, 30) * 100, N = P * 1e6 / 3.2e-11; return { q: R`A reactor has a thermal power of ${P} MW. Each fission releases $3.2\times10^{-11}\ \text{J}$. Find the number of fissions per second.`, a: N, u: R`$\text{s}^{-1}$`, s: R`$\dfrac{${P}\times10^6}{3.2\times10^{-11}}=${n(N)}\ \text{s}^{-1}$` }; },
    r => { const dm = r.int(150, 230) / 1000, E = dm * 931.5; return { q: R`In one fission the total mass falls by ${dm} u. Find the energy released in MeV.`, a: E, u: 'MeV', s: R`$${dm}\times931.5=${n(E)}\ \text{MeV}$` }; }
  ],
  exam: [
    { p: '2', stem: 'A nuclear power station uses uranium-235 as its fuel.', parts: [
      ['Explain what is meant by a chain reaction and by critical mass.', 3, 'Neutrons released in one fission cause further fissions ✓, which release more neutrons, and so on ✓. Critical mass is the minimum mass of fuel for this to be self-sustaining ✓.'],
      ['Describe the roles of the moderator and the control rods.', 2, 'Moderator slows neutrons so they are more likely to cause fission ✓. Control rods absorb neutrons to control the rate ✓.'],
      ['The specific energy of U-235 is 8.2 × 10¹³ J kg⁻¹. The station has an electrical output of 1.1 GW and an efficiency of 33%. Calculate the mass of U-235 used in one day.', 3, R`Thermal power $3.33\times10^9\ \text{W}$ ✓. Energy per day $2.88\times10^{14}\ \text{J}$ ✓. Mass $=3.5\ \text{kg}$ ✓.`],
      ['Suggest one reason spent fuel rods are kept under water for several years.', 1, 'They are still hot from decay and need cooling, or water shields the radiation ✓.']] }
  ],
  cards: [['Define nuclear fission', 'The splitting of a heavy nucleus into two lighter nuclei, with the release of neutrons and energy.'], ['Role of the moderator', 'Slows neutrons so they are more likely to cause fission.'], ['Role of control rods', 'Absorb neutrons to control the rate of reaction.'], ['Define critical mass', 'The minimum mass of fuel needed for a self-sustaining chain reaction.'], ['Role of the heat exchanger', 'Transfers thermal energy to make steam while keeping the coolant separate.'], ['Approximate energy per U-235 fission', '200 MeV']]
};

const e5 = {
  notes: [
    ['Fusion in stars', R`Fusion joins light nuclei into heavier ones, releasing energy because the binding energy per nucleon increases. Main sequence stars turn hydrogen into helium. Overall, four protons make one helium-4 nucleus, releasing about 26 MeV.

Fusion needs **very high temperature** (so positive nuclei overcome repulsion and get close enough for the strong force) and **high density** (so collisions are frequent).`],
    ['Stellar equilibrium', R`A stable star is in balance: inward **gravity** is matched by outward **radiation and gas pressure**. If fusion slows, the core contracts and heats up until balance returns.`],
    ['The Hertzsprung–Russell diagram', R`Luminosity (upward, log scale) against surface temperature (**decreasing** to the right).

- **Main sequence:** diagonal band from hot, bright and massive to cool, dim and light.
- **Red giants and supergiants:** upper right; cool but bright, so very large.
- **White dwarfs:** lower left; hot but dim, so very small.

Lines of constant radius run from upper left to lower right.`],
    ['How mass decides a star’s life', R`More massive stars burn hydrogen much faster and have **shorter** lives.

- Stars up to about 8 solar masses: main sequence → red giant → planetary nebula → **white dwarf**.
- More massive stars: main sequence → red supergiant → supernova → **neutron star** or **black hole**.`],
    ['Stellar parallax', R`Nearby stars seem to shift against distant ones as Earth orbits the Sun. With the parallax angle $p$ in arc-seconds (half the total shift over six months), $d(\text{parsec})=\dfrac1{p(\text{arc-second})}$. One parsec is 3.26 light-years. Angles get too small to measure for very distant stars.`],
    ['Finding a star’s radius', R`1. Temperature from the peak wavelength: $\lambda_\text{max}T=2.9\times10^{-3}\ \text{m K}$.
2. Luminosity from apparent brightness and distance: $b=\dfrac L{4\pi d^2}$.
3. Radius from $L=\sigma AT^4=4\pi\sigma R^2T^4$.`]
  ],
  traps: [R`Drawing temperature increasing to the right on an HR diagram.`, R`Thinking a more massive star lives longer because it has more fuel. It burns it far faster.`, R`Using the full six-month shift as $p$. The parallax angle is half of it.`, R`Saying iron fuses to release energy. Fusion beyond iron takes in energy.`],
  formulas: [[R`d(\text{parsec})=\frac{1}{p(\text{arc-second})}`, 'Distance by parallax', 1], [R`L=\sigma AT^4`, 'Stefan–Boltzmann law', 1], [R`\lambda_\text{max}T=2.9\times10^{-3}\ \text{m K}`, 'Wien’s displacement law', 1], [R`b=\frac{L}{4\pi d^2}`, 'Apparent brightness', 1]],
  examples: [
    [R`A star has parallax 0.050 arc-seconds and apparent brightness $3.2\times10^{-9}\ \text{W m}^{-2}$. Find its luminosity. (1 pc $=3.09\times10^{16}\ \text{m}$)`, [R`$d=\dfrac1{0.050}=20\ \text{pc}=6.18\times10^{17}\ \text{m}$`, R`$L=4\pi d^2b=4\pi(6.18\times10^{17})^2\times3.2\times10^{-9}=1.5\times10^{28}\ \text{W}$`]],
    [R`Its spectrum peaks at 290 nm. Find its radius.`, [R`$T=\dfrac{2.9\times10^{-3}}{290\times10^{-9}}=1.0\times10^4\ \text{K}$`, R`$R=\sqrt{\dfrac{L}{4\pi\sigma T^4}}=\sqrt{\dfrac{1.5\times10^{28}}{4\pi\times5.67\times10^{-8}\times10^{16}}}=1.5\times10^9\ \text{m}$`]]
  ],
  mcq: [
    ['A star at the lower left of the HR diagram is', ['hot and small', 'hot and large', 'cool and small', 'cool and large'], 'White dwarfs: high temperature, low luminosity, so small area.'],
    ['Star X has parallax 0.10 arc-seconds and star Y 0.02. The distance to Y divided by the distance to X is', ['5', '0.2', '25', '2'], '50 pc compared with 10 pc.'],
    ['Compared with the Sun, a main sequence star of 10 solar masses has', ['greater luminosity and a shorter lifetime', 'greater luminosity and a longer lifetime', 'smaller luminosity and a shorter lifetime', 'the same lifetime'], 'Luminosity rises much faster than mass.'],
    ['High temperature is needed for fusion so that nuclei can', ['overcome electric repulsion', 'capture electrons', 'emit alpha particles', 'overcome gravity'], 'They must get within range of the strong force.'],
    ['Two stars have the same temperature but P has 100 times the luminosity of Q. The radius of P is', ['10 times that of Q', '100 times that of Q', 'equal to that of Q', '10⁴ times that of Q'], R`$L\propto R^2$ at the same $T$.`],
    ['The final stage of a star like the Sun is a', ['white dwarf', 'neutron star', 'black hole', 'supernova'], 'Its core is not massive enough to collapse further.']
  ],
  gen: [
    r => { const p = r.int(5, 400) / 1000; return { q: R`A star has a parallax angle of ${p} arc-seconds. Find its distance in parsecs.`, a: 1 / p, u: 'pc', s: R`$d=\dfrac1{${p}}=${n(1 / p)}\ \text{pc}$` }; },
    r => { const a = r.int(2, 12), t = r.pick([0.5, 1, 1.5, 2]), L = a * a * t ** 4; return { q: R`A star has ${a} times the Sun’s radius and ${t} times its surface temperature. Find its luminosity in units of the Sun’s luminosity.`, a: L, u: R`$L_\odot$`, s: R`$\dfrac L{L_\odot}=${a}^2\times${t}^4=${n(L)}$` }; },
    r => { const l = r.int(200, 950), T = 2.9e6 / l; return { q: R`A star’s spectrum peaks at ${l} nm. Find its surface temperature.`, a: T, u: 'K', s: R`$T=\dfrac{2.9\times10^{-3}}{${l}\times10^{-9}}=${n(T)}\ \text{K}$` }; }
  ],
  exam: [
    { p: '2', stem: R`Star S has parallax 0.0125 arc-seconds, a surface temperature of 3600 K and a luminosity 1.6 × 10⁴ times that of the Sun. The Sun’s surface temperature is 5800 K.`, parts: [
      ['Calculate the distance to S in parsecs.', 1, R`$d=\dfrac1{0.0125}=80\ \text{pc}$ ✓.`],
      ['Determine the ratio of the radius of S to the radius of the Sun.', 3, R`$\dfrac{L_S}{L_\odot}=\left(\dfrac{R_S}{R_\odot}\right)^2\left(\dfrac{T_S}{T_\odot}\right)^4$ ✓. $\left(\dfrac{R_S}{R_\odot}\right)^2=1.6\times10^4\times\left(\dfrac{5800}{3600}\right)^4$ ✓. Ratio $\approx330$ ✓.`],
      ['State the region of the HR diagram in which S lies, and explain your answer.', 2, 'Red giant or supergiant region (upper right) ✓: low temperature but high luminosity, so very large radius ✓.'],
      ['Explain how a main sequence star stays in equilibrium.', 2, 'Inward gravitational force ✓ is balanced by outward radiation (and thermal gas) pressure from fusion ✓.']] }
  ],
  cards: [['Two conditions for fusion in stars', 'High temperature and high density.'], ['What balances gravity in a stable star?', 'Radiation pressure and gas pressure.'], ['Axes of an HR diagram', 'Luminosity upward (log), temperature decreasing to the right.'], ['Fate of a star over about 8 solar masses', 'Red supergiant → supernova → neutron star or black hole.'], ['Define the parsec', 'The distance at which 1 AU subtends an angle of 1 arc-second.'], ['Why do massive stars live shorter lives?', 'Their hotter cores fuse hydrogen at a far greater rate.']]
};
export default { e1, e3, e4, e5 };
