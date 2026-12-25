import { sci as n } from '../core/rich.js';
const R = String.raw;

const b1 = {
  notes: [
    ['A particle picture', R`In a solid, molecules vibrate about fixed positions. In a liquid they stay close but slide past each other. In a gas they are far apart and move freely. Density is $\rho=\dfrac{m}{V}$.

**Internal energy** is the total random kinetic energy of the molecules plus the total potential energy from the forces between them.`],
    ['Temperature', R`Absolute temperature in kelvin measures the average random kinetic energy of the molecules: $\bar E_k=\frac32k_BT$. Convert with $T(\text{K})=\theta(°\text{C})+273$. A **change** of 1 K equals a change of 1 °C.

Thermal energy flows from the hotter body to the cooler one until they are in **thermal equilibrium**, when temperatures match and there is no net transfer.`],
    ['Specific heat capacity', R`$Q=mc\Delta T$ gives the energy to change temperature with no change of state. A big $c$ (water: $4200\ \text{J kg}^{-1}\,\text{K}^{-1}$) means a slow temperature rise.`],
    ['Changing state', R`During melting or boiling the temperature stays constant. The energy increases the **potential** energy of the molecules by pulling them apart, while the average kinetic energy stays the same. Use $Q=mL$, with $L_f$ for fusion and $L_v$ for vaporization. $L_v$ is much larger because molecules must separate completely.`],
    ['Conduction and convection', R`**Conduction:** faster molecules pass energy to neighbors by collisions; in metals, free electrons carry most of it. The rate is $\dfrac{\Delta Q}{\Delta t}=kA\dfrac{\Delta T}{\Delta x}$.

**Convection:** heated fluid expands, becomes less dense and rises while cooler fluid sinks. It needs a fluid.`],
    ['Radiation and black bodies', R`Every object emits electromagnetic radiation. A **black body** absorbs all radiation that falls on it and emits the maximum possible for its temperature.

- Luminosity: $L=\sigma AT^4$ (Stefan–Boltzmann).
- Peak wavelength: $\lambda_\text{max}T=2.9\times10^{-3}\ \text{m K}$ (Wien). Hotter means bluer.
- Apparent brightness at distance $d$: $b=\dfrac{L}{4\pi d^2}$.`]
  ],
  traps: [R`Using °C in $L=\sigma AT^4$ or in Wien’s law. Those need kelvin.`, R`Saying molecules move faster while ice melts. Their average speed is constant because the temperature is constant.`, R`Forgetting the latent heat step when a problem crosses 0 °C or 100 °C.`, R`Using radius where area is needed: for a star $A=4\pi R^2$.`],
  formulas: [[R`\rho=\frac mV`, 'Density', 1], [R`\bar E_k=\tfrac32k_BT`, 'Mean kinetic energy per molecule', 1], [R`Q=mc\Delta T`, 'Heating with no change of state', 1], [R`Q=mL`, 'Change of state', 1], [R`\frac{\Delta Q}{\Delta t}=kA\frac{\Delta T}{\Delta x}`, 'Rate of conduction', 1], [R`L=\sigma AT^4`, 'Black-body luminosity', 1], [R`b=\frac{L}{4\pi d^2}`, 'Apparent brightness', 1], [R`\lambda_\text{max}T=2.9\times10^{-3}\ \text{m K}`, 'Wien’s displacement law', 1]],
  examples: [
    [R`How much energy turns 0.20 kg of ice at $-10$ °C into water at 20 °C? ($c_\text{ice}=2100$, $c_\text{water}=4200\ \text{J kg}^{-1}\text{K}^{-1}$, $L_f=3.34\times10^5\ \text{J kg}^{-1}$)`, [R`Warm the ice: $0.20\times2100\times10=4200\ \text{J}$.`, R`Melt it: $0.20\times3.34\times10^5=66\,800\ \text{J}$.`, R`Warm the water: $0.20\times4200\times20=16\,800\ \text{J}$.`, R`Total: $8.8\times10^4\ \text{J}$. Most of it goes into melting.`]],
    [R`A star has peak wavelength 580 nm and radius $7.0\times10^8\ \text{m}$. Find its surface temperature and luminosity.`, [R`$T=\dfrac{2.9\times10^{-3}}{580\times10^{-9}}=5000\ \text{K}$`, R`$A=4\pi(7.0\times10^8)^2=6.16\times10^{18}\ \text{m}^2$`, R`$L=5.67\times10^{-8}\times6.16\times10^{18}\times5000^4=2.2\times10^{26}\ \text{W}$`]]
  ],
  mcq: [
    ['While a pure solid melts, the energy supplied increases the', ['potential energy of the molecules', 'average kinetic energy of the molecules', 'temperature of the solid', 'speed of the molecules'], 'Temperature, and so average kinetic energy, stays constant. The energy separates the molecules.'],
    ['The absolute temperature of a black body doubles. The power it radiates becomes', ['16 times as large', 'twice as large', '4 times as large', '8 times as large'], R`$L\propto T^4$ and $2^4=16$.`],
    ['A metal bench feels colder than a wooden one at the same temperature because metal', ['conducts energy away from your hand faster', 'is at a lower temperature', 'has a larger specific heat capacity', 'emits less radiation'], 'Your skin senses the rate of energy loss, not the temperature of the bench.'],
    ['An ideal black body', ['absorbs all incident radiation and emits a continuous spectrum', 'always looks black', 'reflects all incident radiation', 'emits only infrared'], 'A star is close to a black body and it certainly glows.'],
    [R`The same energy is given to equal masses of X and Y. X warms by 10 K and Y by 5 K. Then`, [R`$c_Y=2c_X$`, R`$c_X=2c_Y$`, R`$c_X=c_Y$`, R`$c_Y=4c_X$`], R`$c=\dfrac{Q}{m\Delta T}$, so half the temperature rise means twice the specific heat capacity.`],
    ['A star is moved to three times the distance. Its apparent brightness', ['falls to one ninth', 'falls to one third', 'stays the same', 'falls to one twenty-seventh'], R`$b\propto\dfrac1{d^2}$. Its luminosity does not change.`]
  ],
  gen: [
    r => { const m = r.int(2, 20) / 10, dT = r.int(10, 60), Q = m * 4200 * dT; return { q: R`Find the energy needed to warm ${m} kg of water by ${dT} K. ($c=4200\ \text{J kg}^{-1}\text{K}^{-1}$)`, a: Q, u: 'J', s: R`$Q=mc\Delta T=${m}\times4200\times${dT}=${n(Q)}\ \text{J}$` }; },
    r => { const T = r.int(30, 120) * 100, l = 2.9e6 / T; return { q: R`A star’s surface is at ${T} K. Find the peak wavelength of its spectrum in nm.`, a: l, u: 'nm', s: R`$\lambda_\text{max}=\dfrac{2.9\times10^{-3}}{${T}}=${n(l * 1e-9)}\ \text{m}=${n(l)}\ \text{nm}$` }; },
    r => { const k = r.pick([0.04, 0.8, 1.1, 50]), A = r.int(1, 12), d = r.int(4, 200) / 1000, dT = r.int(5, 40), P = k * A * dT / d; return { q: R`A wall of area ${A} m² and thickness ${d} m has conductivity $${k}\ \text{W m}^{-1}\text{K}^{-1}$. The temperature difference across it is ${dT} K. Find the rate of energy transfer.`, a: P, u: 'W', s: R`$\dfrac{\Delta Q}{\Delta t}=\dfrac{${k}\times${A}\times${dT}}{${d}}=${n(P)}\ \text{W}$` }; }
  ],
  exam: [
    { p: '1B', stem: R`A 0.50 kg metal block is heated by a 48 W electric heater. Its temperature is recorded every minute. After the first minute the graph of temperature against time is straight and passes through (60 s, 24.0 °C) and (360 s, 58.0 °C).`, parts: [
      ['Determine the gradient of the straight section, including its unit.', 2, R`$\dfrac{58.0-24.0}{360-60}=0.113$ ✓ $\text{°C s}^{-1}$ (or $\text{K s}^{-1}$) ✓.`],
      ['Show that the specific heat capacity is given by P divided by (mass × gradient), and calculate its value.', 3, R`$Pt=mc\Delta T\Rightarrow c=\dfrac{P}{m\,(\Delta T/t)}$ ✓. $c=\dfrac{48}{0.50\times0.113}$ ✓ $=8.5\times10^2\ \text{J kg}^{-1}\,\text{K}^{-1}$ ✓.`],
      ['Suggest why the graph is curved during the first minute.', 1, 'The heater itself must warm up, or thermal energy takes time to reach the thermometer ✓.'],
      ['The accepted value is lower than the measured value. Explain this difference and suggest one improvement.', 3, 'Some energy is transferred to the surroundings ✓, so more energy is supplied than the block stores and c is overestimated ✓. Insulate the block ✓.']] },
    { p: '2', stem: 'A 50 W heater is placed in a 0.80 kg insulated block of solid wax at 20 °C. The wax melts at 60 °C. The temperature reaches 60 °C after 28 minutes and then stays constant for 54 minutes.', parts: [
      ['Calculate the specific heat capacity of the solid wax.', 2, R`$Q=50\times28\times60=8.4\times10^4\ \text{J}$ ✓. $c=\dfrac{8.4\times10^4}{0.80\times40}=2.6\times10^3\ \text{J kg}^{-1}\text{K}^{-1}$ ✓.`],
      ['Calculate the specific latent heat of fusion.', 2, R`$Q=50\times54\times60=1.62\times10^5\ \text{J}$ ✓. $L=\dfrac{1.62\times10^5}{0.80}=2.0\times10^5\ \text{J kg}^{-1}$ ✓.`],
      ['Explain, in terms of molecules, why the temperature stays constant during melting.', 2, 'Energy supplied increases the intermolecular potential energy as bonds are overcome ✓. Average random kinetic energy is unchanged, so temperature is constant ✓.'],
      ['The block is not perfectly insulated. State and explain the effect on the calculated value of c.', 2, 'The calculated value is too large ✓ because some of the energy counted as heating the wax was lost to the surroundings ✓.']] },
    { p: '2', stem: R`Star X has surface temperature 9600 K, radius $1.2\times10^9\ \text{m}$ and is $2.4\times10^{17}\ \text{m}$ from Earth.`, parts: [
      ['Calculate its luminosity.', 2, R`$L=\sigma4\pi R^2T^4$ ✓ $=5.67\times10^{-8}\times1.81\times10^{19}\times9600^4=8.7\times10^{27}\ \text{W}$ ✓.`],
      ['Calculate its apparent brightness at Earth.', 2, R`$b=\dfrac{8.7\times10^{27}}{4\pi(2.4\times10^{17})^2}$ ✓ $=1.2\times10^{-8}\ \text{W m}^{-2}$ ✓.`],
      ['Suggest why the star appears blue-white.', 2, R`$\lambda_\text{max}=\dfrac{2.9\times10^{-3}}{9600}=3.0\times10^{-7}\ \text{m}$, in the ultraviolet ✓, so more blue than red light is emitted in the visible range ✓.`]] }
  ],
  cards: [['Define internal energy', 'Total random kinetic energy plus total intermolecular potential energy of the molecules.'], ['Define specific heat capacity', 'Energy to raise the temperature of 1 kg of a substance by 1 K.'], ['Define specific latent heat', 'Energy to change the state of 1 kg of a substance at constant temperature.'], ['Three mechanisms of thermal energy transfer', 'Conduction, convection and thermal radiation.'], ['Luminosity and apparent brightness: the difference', 'Luminosity is total power emitted. Apparent brightness is power received per square meter.'], ['As a black body heats up, its spectrum…', 'peaks at a shorter wavelength and is more intense at every wavelength.']]
};

const b2 = {
  notes: [
    ['Energy balance of a planet', R`A planet’s temperature is steady when the power it absorbs from the Sun equals the power it radiates to space. If absorption is greater it warms, and as it warms it radiates more until balance returns.`],
    ['Solar constant and the factor of 4', R`The **solar constant** $S\approx1.36\times10^3\ \text{W m}^{-2}$ is the intensity at the top of the atmosphere on a surface facing the Sun. Earth catches light over a disc of area $\pi r^2$ but has surface $4\pi r^2$, so the mean incoming intensity is $\dfrac S4\approx340\ \text{W m}^{-2}$.`],
    ['Albedo and emissivity', R`**Albedo** is the fraction of incident power scattered back. Snow and thick cloud are high; oceans and forests are low. Earth’s average is about 0.30 and changes daily with cloud cover, season and latitude.

**Emissivity** compares the power a surface radiates with that of a black body at the same temperature. It runs from 0 to 1.`],
    ['How greenhouse gases work', R`Methane $\text{CH}_4$, water vapor $\text{H}_2\text{O}$, carbon dioxide $\text{CO}_2$ and nitrous oxide $\text{N}_2\text{O}$ come from both nature and human activity.

1. Short-wave sunlight passes mostly unaffected through the atmosphere and warms the ground.
2. The ground emits long-wave infrared.
3. Greenhouse gas molecules absorb it, because photon energies match differences between their molecular energy levels (vibrations).
4. They re-emit in all directions, including back down, so the surface settles at a higher temperature.`],
    ['Enhanced greenhouse effect', R`Human activity, mainly burning fossil fuels, raises greenhouse gas concentrations. More outgoing infrared is absorbed and re-radiated downward, so the average temperature rises. Melting ice lowers albedo, which adds more warming: a positive feedback.`]
  ],
  traps: [R`Saying greenhouse gases “reflect” or “trap” radiation. They **absorb and re-emit in all directions**.`, R`Forgetting to divide $S$ by 4 when finding the average for the whole planet.`, R`Mixing up albedo (fraction reflected) with the fraction absorbed, which is $1-\alpha$.`],
  formulas: [[R`\text{emissivity}=\frac{\text{power radiated per unit area}}{\sigma T^4}`, 'Compares a surface with a black body', 1], [R`\text{albedo}=\frac{\text{total scattered power}}{\text{total incident power}}`, 'Fraction reflected', 1], [R`\frac S4(1-\alpha)=e\sigma T^4`, 'Energy balance for a whole planet', 0]],
  examples: [
    [R`Estimate the mean temperature Earth would have with no greenhouse effect. Take $S=1360\ \text{W m}^{-2}$, albedo 0.30 and emissivity 1.`, [R`Absorbed: $\dfrac{1360}{4}(1-0.30)=238\ \text{W m}^{-2}$.`, R`Emitted: $\sigma T^4=238$.`, R`$T=\left(\dfrac{238}{5.67\times10^{-8}}\right)^{1/4}=255\ \text{K}$, about $-18$ °C. The real mean is near 288 K, so the greenhouse effect adds about 33 K.`]],
    [R`A desert receives $900\ \text{W m}^{-2}$ and scatters $340\ \text{W m}^{-2}$. Find its albedo and absorbed intensity.`, [R`Albedo $=\dfrac{340}{900}=0.38$`, R`Absorbed $=900-340=560\ \text{W m}^{-2}$`]]
  ],
  mcq: [
    ['Which list contains only greenhouse gases?', ['Methane, water vapor, nitrous oxide', 'Oxygen, nitrogen, carbon dioxide', 'Argon, methane, ozone and oxygen', 'Nitrogen, water vapor, helium'], 'Oxygen, nitrogen and argon do not absorb infrared significantly.'],
    ['Average intensity over Earth’s whole surface is S/4 because', ['a disc of area πr² intercepts light spread over a sphere of area 4πr²', 'three quarters is absorbed by the atmosphere', 'the Sun shines for only six hours a day', 'the albedo is 0.75'], R`The ratio is $\dfrac{\pi r^2}{4\pi r^2}=\dfrac14$.`],
    ['Greenhouse gases absorb infrared because the photon energy', ['matches gaps between molecular energy levels', 'is large enough to ionize the molecules', 'is the same as that of visible light', 'breaks the molecules apart'], 'Infrared photons excite molecular vibrations.'],
    ['Large areas of sea ice melt. The first effect on the planet is', ['lower albedo and more energy absorbed', 'higher albedo and more energy absorbed', 'lower albedo and less energy absorbed', 'higher emissivity and cooling'], 'Dark water replaces bright ice, so more sunlight is absorbed.'],
    ['A surface of emissivity 0.5 at temperature T emits the same power per area as a black body at', [R`$0.84T$`, R`$0.5T$`, R`$0.25T$`, R`$0.71T$`], R`$0.5T^4=T'^4$, so $T'=0.5^{1/4}T=0.84T$.`]
  ],
  gen: [
    r => { const S = r.int(60, 200) * 10, a = r.int(10, 60) / 100, T = (S * (1 - a) / 4 / 5.67e-8) ** 0.25; return { q: R`A planet with no atmosphere has solar constant $${S}\ \text{W m}^{-2}$ and albedo ${a}. Treating it as a black body, estimate its mean surface temperature.`, a: T, u: 'K', s: R`$\sigma T^4=\dfrac{${S}}4(1-${a})=${n(S * (1 - a) / 4)}$, so $T=${n(T)}\ \text{K}$.` }; },
    r => { const I = r.int(200, 1000), a = r.int(10, 80) / 100; return { q: R`Snow with albedo ${a} receives $${I}\ \text{W m}^{-2}$. What intensity does it absorb?`, a: I * (1 - a), u: R`$\text{W m}^{-2}$`, s: R`$${I}\times(1-${a})=${n(I * (1 - a))}\ \text{W m}^{-2}$` }; },
    r => { const e = r.int(50, 95) / 100, T = r.int(250, 320), P = e * 5.67e-8 * T ** 4; return { q: R`Find the power radiated per square meter by a surface of emissivity ${e} at ${T} K.`, a: P, u: R`$\text{W m}^{-2}$`, s: R`$e\sigma T^4=${e}\times5.67\times10^{-8}\times${T}^4=${n(P)}\ \text{W m}^{-2}$` }; }
  ],
  exam: [
    { p: '2', stem: R`The solar constant at Mars is $590\ \text{W m}^{-2}$ and its albedo is 0.25. Its mean surface temperature is 210 K.`, parts: [
      ['Show that the mean intensity absorbed at the surface is about 110 W m⁻².', 2, R`$\dfrac{590}{4}=147.5$ ✓. $\times0.75=111\ \text{W m}^{-2}$ ✓.`],
      ['Estimate the temperature Mars would have if it radiated as a black body with no atmosphere.', 2, R`$T=\left(\dfrac{111}{5.67\times10^{-8}}\right)^{1/4}$ ✓ $=210\ \text{K}$ ✓.`],
      ['Comment on what this suggests about the greenhouse effect on Mars.', 1, 'The value matches the measured temperature, so the greenhouse effect there is very small (thin atmosphere) ✓.'],
      ['Explain how greenhouse gases raise the surface temperature of a planet.', 3, 'The surface emits infrared radiation ✓. Greenhouse gas molecules absorb it because photon energies match molecular energy level differences ✓ and re-emit in all directions, so some returns to the surface ✓.']] }
  ],
  cards: [['Define albedo', 'Total scattered power divided by total incident power.'], ['Define emissivity', 'Power radiated per unit area divided by that of a black body at the same temperature.'], ['Four main greenhouse gases', 'Methane, water vapor, carbon dioxide and nitrous oxide.'], ['Solar constant', R`About $1.36\times10^3\ \text{W m}^{-2}$ at the top of Earth’s atmosphere.`], ['Why divide S by 4?', 'Light hits a disc of area πr² but is averaged over a sphere of area 4πr².'], ['What is the enhanced greenhouse effect?', 'Extra warming caused by human activity raising greenhouse gas concentrations.']]
};

const b3 = {
  notes: [
    ['Pressure and amount', R`Pressure is force per unit area acting at right angles, $P=\dfrac FA$, in pascals. The amount of substance is $n=\dfrac{N}{N_A}$, where $N_A=6.02\times10^{23}\ \text{mol}^{-1}$.`],
    ['The gas laws', R`For a fixed amount of ideal gas:

- constant $T$: $P\propto\dfrac1V$ (a curve on a $P$–$V$ graph, a line through the origin on $P$ against $\frac1V$)
- constant $V$: $P\propto T$
- constant $P$: $V\propto T$

Together: $\dfrac{PV}{T}=$ constant. In full: $PV=nRT=Nk_BT$. Temperature is in kelvin, volume in $\text{m}^3$.`],
    ['Kinetic model assumptions', R`- Many identical molecules in random motion.
- Molecules have negligible volume compared with the container.
- No forces between molecules except during collisions.
- Collisions are elastic and take negligible time.

So an ideal gas has **no intermolecular potential energy**.`],
    ['Where pressure comes from', R`A molecule that hits a wall has its momentum changed. By Newton’s second law the wall exerts a force on it, and by the third law it pushes on the wall. Countless collisions make a steady pressure $P=\frac13\rho v^2$, where $v^2$ is the mean square speed.

Heat the gas at constant volume and the molecules hit harder and more often. Shrink it at constant temperature and they hit more often.`],
    ['Internal energy and real gases', R`For an ideal monatomic gas the internal energy is all kinetic: $U=\frac32nRT=\frac32Nk_BT$. It depends only on temperature and amount.

Real gases behave like ideal gases at **low pressure, low density and moderate or high temperature**. Near condensation, molecular volume and attractions matter.`]
  ],
  traps: [R`Using °C or liters in $PV=nRT$. $1\ \text{L}=10^{-3}\ \text{m}^3$.`, R`Saying molecules “hit each other more” to explain pressure. Pressure comes from collisions with the **walls**.`, R`Assuming that doubling the Celsius temperature doubles pressure. Only kelvin works.`],
  formulas: [[R`P=\frac FA`, 'Pressure', 1], [R`n=\frac{N}{N_A}`, 'Amount of substance', 1], [R`\frac{PV}{T}=\text{constant}`, 'Fixed amount of ideal gas', 1], [R`PV=nRT=Nk_BT`, 'Ideal gas equation', 1], [R`P=\tfrac13\rho v^2`, 'Pressure from molecular motion', 1], [R`U=\tfrac32nRT=\tfrac32Nk_BT`, 'Internal energy of an ideal monatomic gas', 1]],
  examples: [
    [R`A 12 L tank holds gas at 27 °C and $5.0\times10^5\ \text{Pa}$. How many moles are inside?`, [R`Convert: $V=0.012\ \text{m}^3$, $T=300\ \text{K}$.`, R`$n=\dfrac{PV}{RT}=\dfrac{5.0\times10^5\times0.012}{8.31\times300}=2.4\ \text{mol}$`]],
    [R`The tank is heated to 87 °C at constant volume. Find the new pressure.`, [R`$\dfrac{P_1}{T_1}=\dfrac{P_2}{T_2}$ with $T_2=360\ \text{K}$.`, R`$P_2=5.0\times10^5\times\dfrac{360}{300}=6.0\times10^5\ \text{Pa}$`]]
  ],
  mcq: [
    ['The absolute temperature of an ideal gas doubles. The average speed of its molecules increases by a factor of about', ['1.4', '2', '4', 'it does not change'], R`$\frac12mv^2\propto T$, so $v\propto\sqrt T$.`],
    ['Which is **not** an assumption of the ideal gas model?', ['Molecules attract each other at all distances', 'Collisions are elastic', 'Molecules have negligible volume', 'Molecules move randomly'], 'Ideal gas molecules exert no forces on each other between collisions.'],
    ['A gas is compressed at constant temperature. Pressure rises because molecules', ['hit the walls more often', 'move faster', 'hit the walls harder', 'gain potential energy'], 'Speed is unchanged. The smaller volume means more frequent wall collisions.'],
    ['Which graph is a straight line through the origin for a fixed mass of gas at constant temperature?', [R`$P$ against $\frac1V$`, R`$P$ against $V$`, R`$P$ against $T$`, R`$PV$ against $V$`], R`$P=\dfrac{nRT}{V}$, so the gradient is $nRT$.`],
    ['Two containers hold equal numbers of helium and argon atoms at the same temperature. The internal energies are', ['equal', 'greater for argon because its atoms are heavier', 'greater for helium because its atoms are faster', 'impossible to compare'], R`$U=\frac32Nk_BT$ depends only on $N$ and $T$.`],
    ['A real gas behaves most like an ideal gas at', ['low pressure and high temperature', 'high pressure and low temperature', 'high pressure and high temperature', 'low pressure and low temperature'], 'Molecules are then far apart, so their size and attractions matter least.']
  ],
  gen: [
    r => { const V = r.int(2, 40), T = r.int(280, 450), m = r.int(1, 30) / 10, P = m * 8.31 * T / (V / 1000); return { q: R`${m} mol of ideal gas fills ${V} L at ${T} K. Find the pressure.`, a: P, u: 'Pa', s: R`$P=\dfrac{nRT}{V}=\dfrac{${m}\times8.31\times${T}}{${V}\times10^{-3}}=${n(P)}\ \text{Pa}$` }; },
    r => { const t1 = r.int(10, 40), t2 = t1 + r.int(30, 120), P = r.int(100, 300), a = P * (t2 + 273) / (t1 + 273); return { q: R`A sealed rigid can at ${t1} °C has pressure ${P} kPa. Find the pressure at ${t2} °C.`, a, u: 'kPa', s: R`$P_2=${P}\times\dfrac{${t2 + 273}}{${t1 + 273}}=${n(a)}\ \text{kPa}$. Use kelvin.` }; },
    r => { const T = r.int(200, 900), E = 1.5 * 1.38e-23 * T; return { q: R`Find the average random kinetic energy of a gas molecule at ${T} K.`, a: E, u: 'J', s: R`$\bar E_k=\frac32k_BT=\frac32\times1.38\times10^{-23}\times${T}=${n(E)}\ \text{J}$` }; }
  ],
  exam: [
    { p: '2', stem: R`A cylinder with a movable piston contains 0.15 mol of an ideal monatomic gas at 290 K and $1.0\times10^5\ \text{Pa}$.`, parts: [
      ['Calculate the volume of the gas.', 2, R`$V=\dfrac{nRT}{P}=\dfrac{0.15\times8.31\times290}{1.0\times10^5}$ ✓ $=3.6\times10^{-3}\ \text{m}^3$ ✓.`],
      ['Calculate the internal energy of the gas.', 1, R`$U=\frac32nRT=5.4\times10^2\ \text{J}$ ✓.`],
      ['The gas is heated to 400 K at constant volume. Explain, using the motion of the molecules, why the pressure increases.', 3, 'Higher temperature means greater average molecular speed ✓. Molecules hit the walls more often ✓ and with a larger momentum change per collision, so the force per unit area is greater ✓.'],
      ['State two conditions under which a real gas is well modeled as ideal.', 2, 'Low pressure (or density) ✓ and high temperature, well above condensation ✓.']] },
    { p: '1B', stem: R`A student measures the pressure $P$ of a fixed mass of air at different volumes $V$ at constant temperature. The data are: $V=20,25,30,40,50\ \text{cm}^3$ and $P=152,121,102,76,61\ \text{kPa}$. The uncertainty in each volume is $\pm1\ \text{cm}^3$.`, parts: [
      ['Without drawing a graph, show that the data support the law P ∝ 1/V.', 2, R`$PV$ values: 3040, 3025, 3060, 3040, 3050 ✓. They agree to within about 1%, so $PV$ is constant ✓.`],
      ['State the variables to plot for a straight-line graph and what the gradient represents.', 2, R`$P$ against $1/V$ ✓. Gradient $=nRT$ ✓.`],
      [R`Calculate the percentage uncertainty in $V=20\ \text{cm}^3$ and explain which reading is least reliable.`, 2, R`$\frac1{20}=5\%$ ✓. The smallest volume has the largest percentage uncertainty, so it is least reliable ✓.`],
      ['The student compresses the gas quickly. Explain the effect on the measured pressure.', 2, 'Fast compression warms the gas ✓, so the pressure reads higher than the constant-temperature value ✓. (Wait between readings.)']] }
  ],
  cards: [['Ideal gas: what is the internal energy made of?', 'Only random kinetic energy. There is no intermolecular potential energy.'], ['Avogadro constant', R`$6.02\times10^{23}\ \text{mol}^{-1}$: particles in one mole.`], ['Why does heating at constant volume raise pressure?', 'Molecules move faster, hitting walls harder and more often.'], [R`Gradient of $PV$ against $T$`, R`$nR$`], ['When does a real gas stop behaving ideally?', 'At high pressure and low temperature, near condensation.'], ['Convert 25 °C and 3.0 L to SI', R`298 K and $3.0\times10^{-3}\ \text{m}^3$`]]
};

const b5 = {
  notes: [
    ['Cells, current and potential difference', R`A cell transfers energy to charge. Chemical cells run down and must be recharged or replaced; solar cells depend on light intensity but give renewable power.

- **Current** $I=\dfrac{\Delta q}{\Delta t}$: rate of flow of charge. Direct current flows one way.
- **Potential difference** $V=\dfrac Wq$: work done per unit charge between two points. $1\ \text{V}=1\ \text{J C}^{-1}$.
- Conventional current flows from + to −; electrons drift the other way.`],
    ['Resistance and resistivity', R`Resistance $R=\dfrac VI$ comes from moving electrons colliding with vibrating lattice ions. Resistivity $\rho=\dfrac{RA}{L}$ depends only on the material and temperature. So a long thin wire has more resistance than a short fat one.

**Ohm’s law:** for a conductor at constant temperature, $I\propto V$.`],
    ['Ohmic and non-ohmic components', R`- Metal wire at constant temperature: straight line through the origin (ohmic).
- Filament lamp: the curve flattens, because the filament heats up and its resistance rises.
- **Thermistor** (NTC): resistance falls as temperature rises.
- **LDR**: resistance falls as light intensity rises.

Resistance at a point is the ratio $V/I$ there, **not** the gradient.`],
    ['Combining resistors', R`**Series:** same current, voltages add, $R_s=R_1+R_2+\dots$

**Parallel:** same voltage, currents add, $\dfrac1{R_p}=\dfrac1{R_1}+\dfrac1{R_2}+\dots$ The total is always less than the smallest branch.

An ideal ammeter (zero resistance) goes in series. An ideal voltmeter (infinite resistance) goes in parallel.`],
    ['Power', R`$P=IV=I^2R=\dfrac{V^2}{R}$. In series the larger resistor dissipates more power ($I$ is shared). In parallel the smaller one does ($V$ is shared).`],
    ['Emf and internal resistance', R`**Emf** $\varepsilon$ is the energy per unit charge supplied by the cell. Some is lost inside the cell’s own **internal resistance** $r$: $\varepsilon=I(R+r)$. The terminal p.d. is $V=\varepsilon-Ir$, so a graph of $V$ against $I$ has intercept $\varepsilon$ and gradient $-r$.`],
    ['Potential dividers', R`Two series resistors share the supply voltage in the ratio of their resistances: $V_1=\dfrac{R_1}{R_1+R_2}V$. Replace one with a thermistor or LDR and the output voltage becomes a sensor signal. A **potentiometer** is a variable divider with a sliding contact.`]
  ],
  traps: [R`Saying current is “used up” by a lamp. Charge is conserved; energy is transferred.`, R`Taking the gradient of an $I$–$V$ curve as $\frac1R$ for a lamp. Use the ratio at the point.`, R`Forgetting to flip $\dfrac1{R_p}$ at the end of a parallel calculation.`, R`Ignoring internal resistance when the terminal p.d. drops under load.`],
  formulas: [[R`I=\frac{\Delta q}{\Delta t}`, 'Current', 1], [R`V=\frac Wq`, 'Potential difference', 1], [R`R=\frac VI`, 'Resistance', 1], [R`\rho=\frac{RA}{L}`, 'Resistivity', 1], [R`P=IV=I^2R=\frac{V^2}{R}`, 'Electrical power', 1], [R`R_s=R_1+R_2+\dots`, 'Series', 1], [R`\frac1{R_p}=\frac1{R_1}+\frac1{R_2}+\dots`, 'Parallel', 1], [R`\varepsilon=I(R+r)`, 'Emf and internal resistance', 1], [R`V_1=\frac{R_1}{R_1+R_2}V`, 'Potential divider', 0]],
  examples: [
    [R`A cell of emf 6.0 V and internal resistance 0.50 Ω drives a 4.0 Ω and a 12 Ω resistor in parallel. Find the current from the cell and the terminal p.d.`, [R`$\dfrac1{R_p}=\dfrac14+\dfrac1{12}=\dfrac13$, so $R_p=3.0\ \Omega$.`, R`$I=\dfrac{6.0}{3.0+0.50}=1.7\ \text{A}$`, R`$V=\varepsilon-Ir=6.0-0.86=5.1\ \text{V}$`]],
    [R`A nichrome wire ($\rho=1.1\times10^{-6}\ \Omega\,\text{m}$) has diameter 0.40 mm. What length gives 10 Ω?`, [R`$A=\pi(0.20\times10^{-3})^2=1.26\times10^{-7}\ \text{m}^2$`, R`$L=\dfrac{RA}{\rho}=\dfrac{10\times1.26\times10^{-7}}{1.1\times10^{-6}}=1.1\ \text{m}$`]]
  ],
  mcq: [
    ['A wire is stretched to twice its length at constant volume. Its resistance becomes', ['4 times as large', 'twice as large', 'half as large', 'unchanged'], R`Length doubles and area halves, so $R=\rho L/A$ grows by 4.`],
    ['Two identical lamps in series are rewired in parallel across the same ideal battery. The total power', ['becomes 4 times as large', 'becomes twice as large', 'stays the same', 'becomes one quarter'], R`Total resistance falls from $2R$ to $R/2$, and $P=V^2/R$.`],
    ['A voltmeter across a cell reads 1.5 V on open circuit and 1.2 V when 0.60 A flows. The internal resistance is', ['0.50 Ω', '2.0 Ω', '2.5 Ω', '0.30 Ω'], R`Lost volts are 0.3 V, so $r=\dfrac{0.3}{0.60}=0.50\ \Omega$.`],
    ['An LDR and a fixed resistor are in series across a constant supply. In brighter light, the p.d. across the fixed resistor', ['increases', 'decreases', 'stays the same', 'drops to zero'], 'The LDR’s resistance falls, so the fixed resistor takes a larger share.'],
    ['The resistance of a filament lamp increases with current because', ['the filament gets hotter and lattice ions vibrate more', 'electrons are used up', 'the wire becomes longer', 'electrons slow down as they run out of energy'], 'Larger vibrations mean more frequent electron collisions.'],
    ['Three 6 Ω resistors are in parallel. Their total resistance is', ['2 Ω', '18 Ω', '6 Ω', '0.5 Ω'], R`$\dfrac1R=\dfrac36$, so $R=2\ \Omega$.`]
  ],
  gen: [
    r => { const a = r.int(2, 20), b = r.int(2, 20), p = a * b / (a + b); return { q: R`A ${a} Ω and a ${b} Ω resistor are connected in parallel. Find the combined resistance.`, a: p, u: 'Ω', s: R`$\dfrac1R=\dfrac1{${a}}+\dfrac1{${b}}$, so $R=${n(p)}\ \Omega$.` }; },
    r => { const e = r.pick([1.5, 3, 4.5, 6, 9, 12]), rr = r.int(2, 20) / 10, RL = r.int(2, 20), I = e / (RL + rr); return { q: R`A cell of emf ${e} V and internal resistance ${rr} Ω is connected to a ${RL} Ω resistor. Find the terminal potential difference.`, a: I * RL, u: 'V', s: R`$I=\dfrac{${e}}{${RL}+${rr}}=${n(I)}\ \text{A}$, so $V=IR=${n(I * RL)}\ \text{V}$.` }; },
    r => { const V = r.pick([5, 9, 12, 24]), a = r.int(1, 12), b = r.int(1, 12), o = V * a / (a + b); return { q: R`A ${a} kΩ and a ${b} kΩ resistor are in series across ${V} V. Find the p.d. across the ${a} kΩ resistor.`, a: o, u: 'V', s: R`$V_1=\dfrac{${a}}{${a}+${b}}\times${V}=${n(o)}\ \text{V}$` }; }
  ],
  exam: [
    { p: '1B', stem: R`A student varies the current $I$ drawn from a cell and measures the terminal potential difference $V$. The best-fit line of $V$ against $I$ passes through (0.20 A, 1.38 V) and (1.20 A, 0.78 V). Each voltage has an uncertainty of ±0.02 V.`, parts: [
      ['State why a voltmeter connected across the cell should have a very high resistance.', 1, 'So that it draws negligible current from the cell ✓.'],
      ['Determine the gradient of the line, including its unit.', 2, R`$\dfrac{0.78-1.38}{1.20-0.20}=-0.60$ ✓ $\text{V A}^{-1}$ (or $\Omega$) ✓.`],
      ['Determine the emf and the internal resistance of the cell.', 3, R`$V=\varepsilon-Ir$ ✓. $r=0.60\ \Omega$ ✓. $\varepsilon=1.38+0.20\times0.60=1.50\ \text{V}$ ✓.`],
      ['The maximum and minimum gradients that fit the error bars have magnitudes 0.64 and 0.56 V A⁻¹. State r with its absolute uncertainty.', 2, R`$\Delta r=\dfrac{0.64-0.56}2=0.04$ ✓. $r=(0.60\pm0.04)\ \Omega$ ✓.`],
      ['The switch is closed only while readings are taken. Explain why.', 2, 'A continuous current warms the cell and circuit or runs the cell down ✓, which would change the internal resistance or emf during the experiment ✓.']] },
    { p: '2', stem: 'A battery of emf 9.0 V and internal resistance r is connected to a variable resistor. When the current is 0.50 A the terminal potential difference is 8.2 V.', parts: [
      ['Define emf.', 1, 'Energy transferred to electrical form per unit charge by the source ✓ (work done per unit charge in moving charge round the whole circuit).'],
      ['Calculate r.', 2, R`$r=\dfrac{\varepsilon-V}{I}=\dfrac{0.8}{0.50}$ ✓ $=1.6\ \Omega$ ✓.`],
      ['The variable resistor is set to 2.0 Ω. Calculate the power dissipated in it.', 3, R`$I=\dfrac{9.0}{3.6}=2.5\ \text{A}$ ✓. $P=I^2R$ ✓ $=12.5\approx13\ \text{W}$ ✓.`],
      ['Explain why the terminal potential difference falls as the external resistance is reduced.', 2, R`Current increases ✓, so the p.d. across the internal resistance $Ir$ increases, leaving less for the external circuit ✓.`]] },
    { p: '1B', stem: 'A student investigates how the resistance R of a constantan wire depends on its length L. For L = 0.20, 0.40, 0.60, 0.80 and 1.00 m the values of R are 1.1, 2.0, 3.1, 4.0 and 5.0 Ω, each ±0.1 Ω. The wire’s diameter is 0.36 ± 0.01 mm.', parts: [
      ['Estimate the gradient of the best-fit line of R against L.', 2, R`Uses widely spaced points on the line ✓, e.g. $\dfrac{5.0-1.1}{0.80}=4.9\ \Omega\,\text{m}^{-1}$ ✓ (accept 4.8 to 5.1).`],
      ['Determine the resistivity of constantan.', 2, R`$\rho=\text{gradient}\times A$ ✓ $=4.9\times\pi(0.18\times10^{-3})^2=5.0\times10^{-7}\ \Omega\,\text{m}$ ✓.`],
      ['The percentage uncertainty in the gradient is 5%. Calculate the absolute uncertainty in the resistivity.', 3, R`Diameter: $\frac{0.01}{0.36}=2.8\%$ ✓, doubled for area: $5.6\%$ ✓. Total $\approx10.6\%$, so $\pm0.5\times10^{-7}\ \Omega\,\text{m}$ ✓.`],
      ['The student keeps the current small. Suggest why.', 1, 'To avoid heating the wire, which would change its resistance ✓.']] }
  ],
  cards: [['Define potential difference', 'Work done per unit charge in moving charge between two points.'], ['Ideal ammeter and voltmeter resistance', 'Ammeter: zero. Voltmeter: infinite.'], ['State Ohm’s law', 'Current is proportional to p.d. for a conductor at constant temperature.'], [R`Graph of terminal $V$ against $I$ for a cell`, R`Straight line: intercept $\varepsilon$, gradient $-r$.`], ['NTC thermistor when heated', 'Its resistance decreases.'], ['Advantage and disadvantage of solar cells', 'Renewable with no emissions in use; output depends on light and each cell gives a small emf.'], ['In series, which resistor dissipates more power?', R`The larger one, since $P=I^2R$ with the same current.`]]
};
export default { b1, b2, b3, b5 };
