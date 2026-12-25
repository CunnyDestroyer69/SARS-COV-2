import { sci as n } from '../core/rich.js';
const R = String.raw, D = Math.PI / 180;

const c1 = {
  notes: [
    ['What makes motion simple harmonic', R`An oscillation is simple harmonic when the acceleration is **proportional to the displacement** from equilibrium and **directed toward equilibrium**: $a=-\omega^2x$. The minus sign is the restoring part.

A graph of $a$ against $x$ is a straight line through the origin with gradient $-\omega^2$.`],
    ['Describing an oscillation', R`- **Displacement** $x$: distance and direction from equilibrium.
- **Amplitude** $x_0$: maximum displacement.
- **Period** $T$: time for one full cycle. **Frequency** $f=\dfrac1T$.
- **Angular frequency** $\omega=\dfrac{2\pi}T=2\pi f$, in $\text{rad s}^{-1}$.

For SHM the period does not depend on the amplitude (isochronous).`],
    ['The two standard systems', R`**Mass on a spring:** $T=2\pi\sqrt{\dfrac mk}$. It does not depend on $g$, so it works the same on the Moon.

**Simple pendulum:** $T=2\pi\sqrt{\dfrac lg}$. It does not depend on the mass, and holds for small angles (below about $10°$).`],
    ['Energy changes', R`Energy moves back and forth between kinetic and potential. At equilibrium the speed and kinetic energy are greatest and acceleration is zero. At maximum displacement the kinetic energy is zero, and potential energy and acceleration are greatest. With no damping the total stays constant.`],
    ['Linking the graphs', R`Velocity is the gradient of the displacement–time graph, and acceleration is the gradient of the velocity–time graph. If displacement starts at a maximum, velocity starts at zero and acceleration starts at its largest negative value.`]
  ],
  traps: [R`Leaving out “directed toward equilibrium” when defining SHM. It is usually worth a mark.`, R`Measuring amplitude from one extreme to the other. That distance is $2x_0$.`, R`Timing one half-swing as a period.`],
  formulas: [[R`a=-\omega^2x`, 'Defining equation of SHM', 1], [R`T=\frac1f=\frac{2\pi}{\omega}`, 'Period, frequency, angular frequency', 1], [R`T=2\pi\sqrt{\frac mk}`, 'Mass on a spring', 1], [R`T=2\pi\sqrt{\frac lg}`, 'Simple pendulum', 1]],
  examples: [
    [R`A 0.40 kg mass on a spring makes 20 oscillations in 16 s. Find $\omega$, $k$ and the acceleration at $x=0.050\ \text{m}$.`, [R`$T=0.80\ \text{s}$, so $\omega=\dfrac{2\pi}{0.80}=7.85\ \text{rad s}^{-1}$.`, R`$k=m\omega^2=0.40\times61.7=25\ \text{N m}^{-1}$`, R`$a=-\omega^2x=-61.7\times0.050=-3.1\ \text{m s}^{-2}$`]],
    [R`What pendulum length has a period of 2.0 s on Earth, and what would its period be on the Moon ($g=1.6\ \text{m s}^{-2}$)?`, [R`$l=\dfrac{gT^2}{4\pi^2}=\dfrac{9.8\times4.0}{39.5}=0.99\ \text{m}$`, R`$T_\text{Moon}=2\pi\sqrt{\dfrac{0.99}{1.6}}=4.9\ \text{s}$`]]
  ],
  mcq: [
    ['Which graph shows simple harmonic motion?', ['a against x: straight line through the origin with negative gradient', 'a against x: straight line through the origin with positive gradient', 'a against x: horizontal line', 'a against x: parabola'], R`$a=-\omega^2x$.`],
    ['The mass on a spring is made four times larger. The period becomes', ['2 times as long', '4 times as long', 'half as long', 'unchanged'], R`$T\propto\sqrt m$.`],
    ['A pendulum clock is taken from sea level to a high mountain. It will', ['run slow', 'run fast', 'keep the same time', 'stop'], 'g is slightly smaller, so the period is longer.'],
    ['At the equilibrium position of an undamped oscillator', ['speed is maximum and acceleration is zero', 'speed is zero and acceleration is maximum', 'both are maximum', 'both are zero'], 'x = 0 gives a = 0, and all the energy is kinetic.'],
    ['The amplitude of a mass–spring oscillator is doubled. The period', ['stays the same', 'doubles', 'halves', R`increases by $\sqrt2$`], 'SHM is isochronous.'],
    ['During one full oscillation, how many times does the kinetic energy reach its maximum?', ['2', '1', '4', '0'], 'Once each time the mass passes through equilibrium.']
  ],
  gen: [
    r => { const m = r.int(1, 20) / 10, k = r.int(8, 90), T = 2 * Math.PI * Math.sqrt(m / k); return { q: R`A ${m} kg mass hangs from a spring of constant $${k}\ \text{N m}^{-1}$. Find its period of oscillation.`, a: T, u: 's', s: R`$T=2\pi\sqrt{\dfrac{${m}}{${k}}}=${n(T)}\ \text{s}$` }; },
    r => { const f = r.int(5, 60) / 10, x = r.int(1, 12), a = (2 * Math.PI * f) ** 2 * x / 100; return { q: R`An object in SHM has frequency ${f} Hz and amplitude ${x} cm. Find its maximum acceleration.`, a, u: R`$\text{m s}^{-2}$`, s: R`$a_\text{max}=\omega^2x_0=(2\pi\times${f})^2\times${x / 100}=${n(a)}\ \text{m s}^{-2}$` }; },
    r => { const T = r.int(8, 40) / 10, l = 9.8 * T * T / 4 / Math.PI ** 2; return { q: R`Find the length of a simple pendulum with period ${T} s on Earth.`, a: l, u: 'm', s: R`$l=\dfrac{gT^2}{4\pi^2}=${n(l)}\ \text{m}$` }; }
  ],
  exam: [
    { p: '2', stem: R`A 0.25 kg trolley is attached to a spring and oscillates on a smooth track. The acceleration $a$ and displacement $x$ are related by $a=-36x$ in SI units. The amplitude is 0.080 m.`, parts: [
      ['Outline how the equation shows the motion is simple harmonic.', 2, 'Acceleration is proportional to displacement ✓ and the negative sign shows it is directed toward equilibrium ✓.'],
      ['Calculate the period.', 2, R`$\omega=\sqrt{36}=6.0\ \text{rad s}^{-1}$ ✓. $T=\dfrac{2\pi}{6.0}=1.0\ \text{s}$ ✓.`],
      ['Calculate the maximum resultant force on the trolley.', 2, R`$a_\text{max}=36\times0.080=2.88\ \text{m s}^{-2}$ ✓. $F=0.25\times2.88=0.72\ \text{N}$ ✓.`],
      ['Describe the energy changes during one half-cycle starting from maximum displacement.', 2, 'Elastic potential energy transfers to kinetic energy up to equilibrium ✓ and back to elastic potential energy at the other extreme, with the total constant ✓.']] }
  ],
  cards: [['Define simple harmonic motion', 'Acceleration is proportional to displacement from equilibrium and directed toward it.'], [R`Gradient of $a$ against $x$ in SHM`, R`$-\omega^2$`], ['Where is the acceleration greatest?', 'At maximum displacement.'], ['Does a spring’s period change on the Moon?', R`No. $T=2\pi\sqrt{m/k}$ has no $g$.`], ['Does a pendulum’s period depend on mass?', R`No. $T=2\pi\sqrt{l/g}$.`], ['Define angular frequency', R`$\omega=2\pi f$, the rate of change of phase in rad s⁻¹.`]]
};

const c2 = {
  notes: [
    ['What a traveling wave carries', R`A traveling wave transfers **energy** without transferring matter. Each particle oscillates about a fixed point and passes the disturbance on.`],
    ['Transverse and longitudinal', R`**Transverse:** particles oscillate at right angles to the direction of energy transfer. Examples: waves on a string, all electromagnetic waves.

**Longitudinal:** particles oscillate parallel to the energy transfer, making **compressions** (high density) and **rarefactions** (low density). Example: sound.`],
    ['Wave quantities', R`- Wavelength $\lambda$: shortest distance between two points in phase.
- Frequency $f$: oscillations per second, set by the **source**.
- Period $T=\dfrac1f$.
- Speed $v=f\lambda=\dfrac\lambda T$, set by the **medium**.`],
    ['Reading wave graphs', R`Displacement against **distance** is a snapshot: read off $\lambda$. Displacement against **time** follows one particle: read off $T$. They look alike, so check the axis first. For a longitudinal wave the graph is still a sine curve, but “positive” means displaced forward.`],
    ['Sound and light', R`**Sound** is mechanical and longitudinal and needs a medium: about $340\ \text{m s}^{-1}$ in air, faster in liquids and solids.

**Electromagnetic waves** are oscillating electric and magnetic fields at right angles to each other and to the travel direction. They need no medium and all move at $c=3.00\times10^8\ \text{m s}^{-1}$ in a vacuum. From long to short wavelength: radio, microwave, infrared, visible (about 700 to 400 nm), ultraviolet, X-ray, gamma.`]
  ],
  traps: [R`Reading the wavelength from a displacement–time graph. That gives the period.`, R`Thinking particles travel with the wave.`, R`Changing the frequency when a wave enters a new medium. Frequency stays the same; speed and wavelength change.`],
  formulas: [[R`v=f\lambda=\frac{\lambda}{T}`, 'Wave speed', 1], [R`f=\frac1T`, 'Frequency and period', 1]],
  examples: [
    [R`A sound wave of frequency 680 Hz travels at $340\ \text{m s}^{-1}$. Find its wavelength and the distance between a compression and the nearest rarefaction.`, [R`$\lambda=\dfrac{340}{680}=0.50\ \text{m}$`, R`A compression and the next rarefaction are half a wavelength apart: 0.25 m.`]],
    [R`A sonar pulse returns 0.60 s after it is sent. Sound travels at $1500\ \text{m s}^{-1}$ in seawater. How deep is the water?`, [R`The pulse travels down and back: $2d=1500\times0.60=900\ \text{m}$.`, R`$d=450\ \text{m}$`]]
  ],
  mcq: [
    ['A wave passes from deep to shallow water and slows down. Which quantity stays the same?', ['Frequency', 'Wavelength', 'Speed', 'Direction in every case'], 'The source fixes the frequency.'],
    ['Which wave is longitudinal?', ['Sound in water', 'Microwaves', 'A wave on a guitar string', 'Ultraviolet light'], 'Sound is a pressure wave with oscillations along the direction of travel.'],
    ['Two points on a wave are 0.75λ apart. A crest is at the first point. At the second there is', ['zero displacement', 'a crest', 'a trough', 'half the amplitude'], 'Three quarters of a cycle from a crest is an equilibrium crossing.'],
    ['Which list is in order of increasing frequency?', ['Radio, infrared, ultraviolet, gamma', 'Gamma, X-ray, visible, radio', 'Infrared, microwave, visible, X-ray', 'Ultraviolet, visible, infrared, radio'], 'Shorter wavelength means higher frequency.'],
    ['An astronaut cannot hear an explosion in space because', ['sound needs a medium', 'sound travels too slowly in a vacuum', 'light is faster than sound', 'the frequency is too high'], 'Mechanical waves need particles.']
  ],
  gen: [
    r => { const f = r.int(50, 2000), v = r.pick([340, 1500, 5000]), l = v / f; return { q: R`A wave of frequency ${f} Hz travels at $${v}\ \text{m s}^{-1}$. Find its wavelength.`, a: l, u: 'm', s: R`$\lambda=\dfrac vf=\dfrac{${v}}{${f}}=${n(l)}\ \text{m}$` }; },
    r => { const l = r.int(380, 740), f = 3e17 / l; return { q: R`Find the frequency of light with wavelength ${l} nm in a vacuum.`, a: f, u: 'Hz', s: R`$f=\dfrac c\lambda=\dfrac{3.00\times10^8}{${l}\times10^{-9}}=${n(f)}\ \text{Hz}$` }; },
    r => { const T = r.int(2, 40) / 10, l = r.int(2, 30) / 10; return { q: R`Water waves have wavelength ${l} m and period ${T} s. Find the wave speed.`, a: l / T, u: R`$\text{m s}^{-1}$`, s: R`$v=\dfrac\lambda T=\dfrac{${l}}{${T}}=${n(l / T)}\ \text{m s}^{-1}$` }; }
  ],
  exam: [
    { p: '2', stem: R`A longitudinal wave travels through a slinky from left to right. The distance between adjacent compressions is 0.36 m and a point on the slinky completes 5 oscillations in 2.0 s.`, parts: [
      ['Distinguish between a transverse and a longitudinal wave.', 2, 'Transverse: oscillation perpendicular to energy transfer ✓. Longitudinal: oscillation parallel to energy transfer ✓.'],
      ['Calculate the speed of the wave.', 2, R`$f=2.5\ \text{Hz}$ ✓. $v=2.5\times0.36=0.90\ \text{m s}^{-1}$ ✓.`],
      ['The frequency is doubled. State and explain what happens to the wavelength.', 2, 'It halves ✓, because the speed is fixed by the slinky (the medium) ✓.'],
      ['State two differences between sound waves and electromagnetic waves.', 2, 'Any two: sound needs a medium and EM does not ✓; sound (in gases) is longitudinal and EM is transverse ✓; very different speeds ✓.']] }
  ],
  cards: [['What does a wave transfer?', 'Energy, not matter.'], ['Define wavelength', 'The shortest distance between two points that are in phase.'], ['Who sets frequency? Who sets speed?', 'The source sets frequency. The medium sets speed.'], ['Compression and rarefaction', 'Regions of high and low particle density in a longitudinal wave.'], ['Visible wavelength range', 'About 400 nm (violet) to 700 nm (red).'], ['EM waves in a vacuum all share the same…', R`speed, $3.00\times10^8\ \text{m s}^{-1}$.`]]
};

const c3 = {
  notes: [
    ['Wavefronts and rays', R`A **wavefront** joins points in phase. A **ray** shows the direction of energy transfer and is always perpendicular to the wavefronts. Wavefronts are one wavelength apart.`],
    ['Reflection and refraction', R`At a boundary part of a wave is reflected (equal angles) and part is transmitted. Refraction is the change of direction caused by a change of **speed**. All angles are measured from the **normal**.

Snell’s law: $\dfrac{n_1}{n_2}=\dfrac{\sin\theta_2}{\sin\theta_1}=\dfrac{v_2}{v_1}$, where the refractive index is $n=\dfrac cv$. Slower medium: bends toward the normal.`],
    ['Total internal reflection', R`Going from a slower to a faster medium the ray bends away from the normal. At the **critical angle** the refracted ray runs along the boundary: $\sin\theta_c=\dfrac{n_2}{n_1}$. Beyond it, everything is reflected. Optical fibers use this.`],
    ['Diffraction', R`Waves spread when they pass through a gap or around an obstacle. The effect is strongest when the gap is about the same size as the wavelength. That is why you hear around corners but cannot see around them.`],
    ['Superposition', R`When waves meet, the resultant displacement is the vector sum of the individual displacements.

- **Constructive** interference: path difference $=n\lambda$.
- **Destructive** interference: path difference $=(n+\frac12)\lambda$.

A stable pattern needs **coherent** sources: a constant phase difference (and so the same frequency).`],
    ['Young’s double slit', R`Coherent light through two narrow slits gives equally spaced bright and dark fringes: $s=\dfrac{\lambda D}{d}$. Wider spacing comes from longer wavelength, a farther screen or closer slits. The pattern is evidence that light behaves as a wave.`]
  ],
  traps: [R`Measuring angles from the surface instead of the normal.`, R`Trying to get total internal reflection when going into a denser (slower) medium. It cannot happen.`, R`Mixing units in $s=\lambda D/d$. Put nm, mm and m all into meters.`, R`Saying “coherent means in phase”. It means a **constant** phase difference.`],
  formulas: [[R`\frac{n_1}{n_2}=\frac{\sin\theta_2}{\sin\theta_1}=\frac{v_2}{v_1}`, 'Snell’s law', 1], [R`\text{path difference}=n\lambda`, 'Constructive interference', 1], [R`\text{path difference}=\left(n+\tfrac12\right)\lambda`, 'Destructive interference', 1], [R`s=\frac{\lambda D}{d}`, 'Double-slit fringe spacing', 1], [R`\sin\theta_c=\frac{n_2}{n_1}`, 'Critical angle (from Snell with θ₂ = 90°)', 0], [R`n=\frac cv`, 'Refractive index', 0]],
  examples: [
    [R`Light in glass ($n=1.52$) meets a boundary with water ($n=1.33$) at $40°$. Find the angle of refraction and the critical angle.`, [R`$\sin\theta_2=\dfrac{1.52}{1.33}\sin40°=0.735$, so $\theta_2=47°$.`, R`$\sin\theta_c=\dfrac{1.33}{1.52}=0.875$, so $\theta_c=61°$.`]],
    [R`Light of wavelength 589 nm passes through slits 0.25 mm apart onto a screen 1.8 m away. Find the fringe spacing.`, [R`$s=\dfrac{589\times10^{-9}\times1.8}{0.25\times10^{-3}}$`, R`$s=4.2\times10^{-3}\ \text{m}=4.2\ \text{mm}$`]]
  ],
  mcq: [
    ['Light passes from air into glass. Which row is correct?', ['Speed decreases, wavelength decreases, frequency constant', 'Speed decreases, wavelength constant, frequency decreases', 'Speed increases, wavelength increases, frequency constant', 'Speed constant, wavelength decreases, frequency increases'], R`$f$ is fixed by the source, so $\lambda$ follows $v$.`],
    ['Total internal reflection can occur when light travels from', ['glass to air at a large angle', 'air to glass at a large angle', 'glass to air along the normal', 'water to glass at any angle'], 'It must go from higher to lower refractive index, beyond the critical angle.'],
    ['Two coherent sources in phase have a path difference of 2.5λ at a point. The point shows', ['destructive interference', 'constructive interference', 'no interference', 'maximum intensity'], 'A half-integer number of wavelengths puts the waves in antiphase.'],
    ['In a double-slit experiment the slit separation is halved and the screen distance doubled. The fringe spacing becomes', ['4 times as large', 'twice as large', 'unchanged', 'one quarter as large'], R`$s=\lambda D/d$: a factor of 2 from each.`],
    ['Diffraction through a doorway is noticeable for sound but not light because', ['sound has a wavelength similar to the doorway width', 'sound travels more slowly', 'sound is longitudinal', 'light has a lower frequency'], 'Diffraction is strongest when gap and wavelength are comparable.'],
    ['Coherent sources have', ['a constant phase difference', 'equal amplitudes', 'opposite phases', 'different frequencies'], 'Equal amplitude helps contrast but is not required.']
  ],
  gen: [
    r => { const a = r.int(10, 80), g = r.int(131, 180) / 100, b = Math.asin(Math.sin(a * D) / g) / D; return { q: R`Light in air strikes a block of refractive index ${g} at $${a}°$ to the normal. Find the angle of refraction in degrees.`, a: b, u: '°', s: R`$\sin\theta_2=\dfrac{\sin${a}°}{${g}}$, so $\theta_2=${n(b)}°$.` }; },
    r => { const l = r.int(420, 690), d = r.int(10, 60) / 100, S = r.int(10, 40) / 10, s = l * 1e-9 * S / (d * 1e-3) * 1000; return { q: R`Light of wavelength ${l} nm passes through slits ${d} mm apart. The screen is ${S} m away. Find the fringe spacing in mm.`, a: s, u: 'mm', s: R`$s=\dfrac{\lambda D}{d}=\dfrac{${l}\times10^{-9}\times${S}}{${d}\times10^{-3}}=${n(s / 1000)}\ \text{m}=${n(s)}\ \text{mm}$` }; },
    r => { const g = r.int(130, 250) / 100, c = Math.asin(1 / g) / D; return { q: R`Find the critical angle in degrees for light leaving a material of refractive index ${g} into air.`, a: c, u: '°', s: R`$\sin\theta_c=\dfrac1{${g}}$, so $\theta_c=${n(c)}°$.` }; }
  ],
  exam: [
    { p: '2', stem: R`Laser light of wavelength 532 nm is incident on two slits separated by 0.18 mm. An interference pattern forms on a screen 2.4 m away.`, parts: [
      ['Explain how the bright fringes are formed.', 3, 'Light diffracts at each slit and overlaps ✓. Waves from the two slits are coherent ✓. Where the path difference is a whole number of wavelengths they arrive in phase and interfere constructively ✓.'],
      ['Calculate the separation of adjacent bright fringes.', 2, R`$s=\dfrac{532\times10^{-9}\times2.4}{0.18\times10^{-3}}$ ✓ $=7.1\times10^{-3}\ \text{m}$ ✓.`],
      ['State the path difference at the second dark fringe from the center.', 1, R`$1.5\lambda=8.0\times10^{-7}\ \text{m}$ ✓.`],
      ['One slit is covered. Describe one change to the pattern.', 1, 'The equally spaced fringes disappear, leaving a single broad diffraction pattern ✓.']] },
    { p: '2', stem: 'An optical fiber has a core of refractive index 1.48 and a cladding of refractive index 1.44.', parts: [
      ['Calculate the speed of light in the core.', 1, R`$v=\dfrac{3.00\times10^8}{1.48}=2.03\times10^8\ \text{m s}^{-1}$ ✓.`],
      ['Determine the critical angle at the core–cladding boundary.', 2, R`$\sin\theta_c=\dfrac{1.44}{1.48}$ ✓, $\theta_c=77°$ ✓.`],
      ['Explain why light striking the boundary at 80° stays in the core.', 2, 'The angle is greater than the critical angle ✓ and light is traveling toward a lower refractive index, so total internal reflection occurs ✓.']] }
  ],
  cards: [['Angle between a ray and a wavefront', '90°'], ['Two conditions for total internal reflection', 'Light must go from higher to lower refractive index, and the angle must exceed the critical angle.'], ['When is diffraction most noticeable?', 'When the gap or obstacle is about the size of the wavelength.'], ['State the principle of superposition', 'The resultant displacement is the vector sum of the individual displacements.'], ['Define coherent', 'Having a constant phase difference.'], ['Path difference for a dark fringe', R`$(n+\frac12)\lambda$`]]
};

const c4 = {
  notes: [
    ['How standing waves form', R`Two waves of the same frequency and amplitude traveling in **opposite directions** superpose to make a standing wave. Usually one is the reflection of the other.

- **Node:** always zero displacement.
- **Antinode:** maximum amplitude.
- Neighboring nodes are $\dfrac\lambda2$ apart.

No energy is transferred along a standing wave.`],
    ['Phase and amplitude', R`All points between two adjacent nodes move in phase but with different amplitudes. Points on opposite sides of a node are in antiphase. In a traveling wave it is the other way round: equal amplitude, changing phase.`],
    ['Strings and pipes', R`Fixed end or closed end → node. Free end or open end → antinode.

- String fixed at both ends, or pipe open at both ends: $L=\dfrac{n\lambda}2$, with all harmonics $n=1,2,3\dots$
- Pipe closed at one end: $L=\dfrac{n\lambda}4$, with only **odd** harmonics $n=1,3,5\dots$

These come from drawing the pattern and counting quarter wavelengths. The first harmonic has the longest wavelength.`],
    ['Resonance', R`Every system has a **natural frequency**. A periodic driving force at that frequency transfers energy most efficiently and the amplitude becomes large: **resonance**. Helpful in instruments, microwave ovens and radio tuning. Harmful in bridges and buildings.`],
    ['Damping', R`A dissipative force removes energy.

- **Light damping:** oscillates with a slowly shrinking amplitude.
- **Critical damping:** returns to equilibrium in the shortest time without oscillating (car suspension).
- **Heavy damping:** returns slowly without oscillating.

More damping lowers and broadens the resonance peak and shifts it to a slightly lower frequency.`]
  ],
  traps: [R`Taking the node-to-node distance as $\lambda$. It is $\frac\lambda2$.`, R`Counting “second harmonic” for a closed pipe. It does not exist; the next one is the third.`, R`Saying resonance happens at “high frequency”. It happens when the driving frequency matches the natural frequency.`],
  formulas: [[R`\lambda=\frac{2L}{n},\ n=1,2,3\dots`, 'String fixed at both ends, or pipe open at both ends', 0], [R`\lambda=\frac{4L}{n},\ n=1,3,5\dots`, 'Pipe closed at one end', 0], [R`f_n=nf_1`, 'Harmonics are multiples of the first', 0]],
  examples: [
    [R`A 0.65 m guitar string has a first harmonic of 196 Hz. Find the wave speed on the string and the third harmonic frequency.`, [R`First harmonic: $\lambda=2L=1.30\ \text{m}$.`, R`$v=f\lambda=196\times1.30=255\ \text{m s}^{-1}$`, R`Third harmonic: $3\times196=588\ \text{Hz}$.`]],
    [R`A pipe closed at one end resonates first at 170 Hz. Take the speed of sound as $340\ \text{m s}^{-1}$. Find its length and the next resonant frequency.`, [R`$\lambda=\dfrac{340}{170}=2.0\ \text{m}$ and $L=\dfrac\lambda4=0.50\ \text{m}$.`, R`Next is the third harmonic: $3\times170=510\ \text{Hz}$.`]]
  ],
  mcq: [
    ['Two particles on a standing wave lie between the same pair of adjacent nodes. They have', ['the same phase and different amplitudes', 'different phases and the same amplitude', 'the same phase and always the same amplitude', 'opposite phases'], 'Everything in one loop moves together.'],
    ['A string vibrates in its fourth harmonic. The number of nodes, including the ends, is', ['5', '4', '3', '8'], 'Four loops need five nodes.'],
    ['Which harmonics can exist in a pipe closed at one end?', ['Odd only', 'Even only', 'All', 'Only the first'], 'A node at one end and an antinode at the other needs an odd number of quarter wavelengths.'],
    ['Damping of a driven oscillator is increased. The resonance curve', ['becomes lower and broader', 'becomes higher and sharper', 'shifts to a much higher frequency', 'does not change'], 'More energy is lost per cycle.'],
    ['The door-closer on a heavy door should ideally be', ['critically damped', 'lightly damped', 'undamped', 'driven at resonance'], 'The door closes in the shortest time without swinging.'],
    ['An open pipe has first harmonic f. One end is now closed. The new first harmonic is', [R`$\frac f2$`, R`$2f$`, R`$f$`, R`$\frac f4$`], R`$\lambda$ changes from $2L$ to $4L$.`]
  ],
  gen: [
    r => { const L = r.int(30, 200) / 100, v = r.int(80, 500), h = r.int(1, 5), f = h * v / 2 / L; return { q: R`Waves travel at $${v}\ \text{m s}^{-1}$ on a ${L} m string fixed at both ends. Find the frequency of harmonic number ${h}.`, a: f, u: 'Hz', s: R`$\lambda=\dfrac{2L}{${h}}=${n(2 * L / h)}\ \text{m}$, so $f=\dfrac v\lambda=${n(f)}\ \text{Hz}$.` }; },
    r => { const L = r.int(15, 150) / 100, h = r.pick([1, 3, 5]), f = h * 340 / 4 / L; return { q: R`A pipe of length ${L} m is closed at one end. Sound travels at $340\ \text{m s}^{-1}$. Find the frequency of harmonic number ${h}.`, a: f, u: 'Hz', s: R`$\lambda=\dfrac{4L}{${h}}=${n(4 * L / h)}\ \text{m}$, so $f=${n(f)}\ \text{Hz}$.` }; },
    r => { const d = r.int(4, 60), f = r.int(100, 900), v = 2 * d / 100 * f; return { q: R`In a standing wave at ${f} Hz, adjacent nodes are ${d} cm apart. Find the wave speed.`, a: v, u: R`$\text{m s}^{-1}$`, s: R`$\lambda=2\times${d}\ \text{cm}=${n(2 * d / 100)}\ \text{m}$ and $v=f\lambda=${n(v)}\ \text{m s}^{-1}$.` }; }
  ],
  exam: [
    { p: '2', stem: 'A loudspeaker is held above a tube partly filled with water. As the water level is lowered, the first loud sound is heard when the air column is 0.17 m long, and the next when it is 0.51 m long. The frequency is 500 Hz.', parts: [
      ['Explain how a standing wave forms in the air column.', 2, 'The sound wave reflects at the water surface ✓ and superposes with the incident wave of the same frequency traveling in the opposite direction ✓.'],
      ['State whether there is a node or an antinode of displacement at the water surface.', 1, 'Node ✓.'],
      ['Determine the speed of sound in the tube.', 3, R`The two lengths differ by $\frac\lambda2$ ✓: $\lambda=2(0.51-0.17)=0.68\ \text{m}$ ✓. $v=500\times0.68=340\ \text{m s}^{-1}$ ✓.`]] },
    { p: '2', stem: 'A footbridge has a natural frequency of 1.1 Hz.', parts: [
      ['Explain why the bridge may oscillate with large amplitude when many people walk across in step.', 3, 'Footsteps provide a periodic driving force ✓. If its frequency equals the natural frequency, resonance occurs ✓ and energy is transferred efficiently, so amplitude builds up ✓.'],
      ['Dampers are added. Describe two effects on a graph of amplitude against driving frequency.', 2, 'Lower peak ✓. Broader peak or peak at slightly lower frequency ✓.']] }
  ],
  cards: [['Distance between adjacent nodes', R`$\frac\lambda2$`], ['Boundary condition at an open pipe end', 'Displacement antinode.'], ['Define resonance', 'Large-amplitude oscillation when the driving frequency equals the natural frequency.'], ['Define critical damping', 'The system returns to equilibrium in the shortest time without oscillating.'], ['Standing wave and traveling wave: energy', 'A standing wave does not transfer energy; a traveling wave does.'], ['First harmonic wavelength in a closed pipe of length L', R`$4L$`]]
};

const c5 = {
  notes: [
    ['What the Doppler effect is', R`The observed frequency changes when the source and observer move relative to each other. Moving closer: higher frequency. Moving apart: lower frequency.`],
    ['Wavefront picture', R`A moving source emits each wavefront from a new position. The circles crowd together in front (shorter wavelength) and spread out behind (longer wavelength). The wave speed in the medium does not change. For a moving **observer** the wavelength is unchanged, but wavefronts are met more or less often.`],
    ['Light', R`For light, when the relative speed is much less than $c$:

$$\frac{\Delta f}{f}=\frac{\Delta\lambda}{\lambda}\approx\frac vc$$

$\lambda$ is the wavelength measured at rest and $\Delta\lambda$ is the shift.`],
    ['Astronomy and other uses', R`Spectral lines from a receding galaxy are shifted to longer wavelengths (**redshift**), and from an approaching one to shorter wavelengths (**blueshift**). The same dark-line pattern is recognized, just moved. Galaxies farther away have greater redshift, which is evidence that the universe is expanding.

Other uses: radar speed guns, blood-flow measurement with ultrasound, weather radar.`]
  ],
  traps: [R`Saying the wave speed changes. Only the observed frequency and wavelength change.`, R`Dividing by the shifted wavelength in $\Delta\lambda/\lambda$. Use the rest wavelength.`, R`Thinking the pitch keeps rising as an ambulance approaches at steady speed. It is steady and high, then drops as it passes.`],
  formulas: [[R`\frac{\Delta f}{f}=\frac{\Delta\lambda}{\lambda}\approx\frac vc`, 'Doppler shift for light when v ≪ c', 1]],
  examples: [
    [R`A hydrogen line of rest wavelength 656.3 nm is seen at 662.9 nm in a galaxy’s spectrum. Find the galaxy’s velocity.`, [R`$\Delta\lambda=6.6\ \text{nm}$ and $\dfrac{\Delta\lambda}{\lambda}=0.0101$.`, R`$v=0.0101c=3.0\times10^6\ \text{m s}^{-1}$`, 'The shift is to longer wavelength, so the galaxy is receding.']]
  ],
  mcq: [
    ['A train sounds its whistle while moving away from you at constant speed. Compared with the whistle at rest you hear', ['a constant lower frequency', 'a steadily falling frequency', 'a constant higher frequency', 'the same frequency but quieter'], 'The shift depends on relative speed, which is constant.'],
    ['In front of a moving sound source', ['the wavelength is shorter and wave speed is unchanged', 'the wavelength is shorter and wave speed is greater', 'the wavelength is longer', 'only the amplitude changes'], 'The medium fixes the wave speed.'],
    ['The absorption lines of galaxy P are shifted more to the red than those of galaxy Q. P is most likely', ['receding faster than Q', 'approaching faster than Q', 'hotter than Q', 'smaller than Q'], 'A larger redshift means a greater recession speed.'],
    ['A star’s spectral lines shift alternately to red and blue. The best explanation is that the star', ['orbits another object', 'is expanding steadily', 'is cooling', 'is moving straight away from us'], 'Alternating approach and recession is orbital motion.'],
    ['Light from a source moving toward us at 0.02c has rest wavelength 500 nm. We observe about', ['490 nm', '510 nm', '500 nm', '480 nm'], R`$\Delta\lambda=0.02\times500=10\ \text{nm}$, a blueshift.`]
  ],
  gen: [
    r => { const l = r.pick([434, 486, 589, 656]), z = r.int(2, 60) / 1000, v = z * 3e8, l2 = Math.round(l * (1 + z) * 10) / 10, a = (l2 - l) / l * 3e8; return { q: R`A spectral line with rest wavelength ${l} nm is observed at ${l2} nm. Find the speed of recession of the source.`, a, u: R`$\text{m s}^{-1}$`, tol: 0.03, s: R`$v=c\dfrac{\Delta\lambda}{\lambda}=3.00\times10^8\times\dfrac{${n(l2 - l)}}{${l}}=${n(a)}\ \text{m s}^{-1}$` }; },
    r => { const v = r.int(1, 40) * 1e5, f = r.int(40, 75) / 10, d = f * 1e14 * v / 3e8; return { q: R`A source emitting light of frequency $${f}\times10^{14}\ \text{Hz}$ recedes at $${n(v)}\ \text{m s}^{-1}$. Find the size of the frequency shift.`, a: d, u: 'Hz', s: R`$\Delta f=f\dfrac vc=${n(d)}\ \text{Hz}$ (a decrease).` }; }
  ],
  exam: [
    { p: '2', stem: R`Light from the galaxy M is analyzed. An absorption line of rest wavelength 393 nm is observed at 401 nm.`, parts: [
      ['Explain, with reference to wavefronts, why the wavelength is increased.', 2, 'The source moves away while emitting ✓, so each successive wavefront is emitted farther back and the distance between wavefronts reaching Earth is greater ✓.'],
      ['Determine the speed of the galaxy relative to Earth.', 2, R`$\dfrac{8}{393}=0.0204$ ✓. $v=6.1\times10^6\ \text{m s}^{-1}$ ✓.`],
      ['State the assumption that makes the equation you used valid.', 1, R`$v\ll c$ ✓.`],
      ['Outline what measurements of many galaxies suggest about the universe.', 2, 'Nearly all distant galaxies are redshifted, with greater redshift at greater distance ✓, which suggests the universe is expanding ✓.']] }
  ],
  cards: [['Define the Doppler effect', 'The change in observed frequency due to relative motion between source and observer.'], ['Redshift means the source is…', 'moving away (observed wavelength is longer).'], ['Condition for Δλ/λ ≈ v/c', 'Relative speed much less than the speed of light.'], ['What stays constant in front of a moving source?', 'The wave speed in the medium.'], ['Two uses of the Doppler effect', 'Radar speed guns, ultrasound blood-flow measurement, weather radar, galaxy speeds.']]
};
export default { c1, c2, c3, c4, c5 };
