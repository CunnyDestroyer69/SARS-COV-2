import { sci as n } from '../core/rich.js';
const R = String.raw, sin = d => Math.sin(d * Math.PI / 180), cos = d => Math.cos(d * Math.PI / 180), tan = d => Math.tan(d * Math.PI / 180);

const a1 = {
  notes: [
    ['Position, displacement, distance', R`**Displacement** $s$ is a vector: how far and in which direction you are from the start. **Distance** is a scalar: how much ground you covered. Walk 3 m east then 3 m west and your distance is 6 m but your displacement is zero.

Velocity is the rate of change of displacement. Speed is the rate of change of distance. Acceleration is the rate of change of velocity, so a car turning a corner at constant speed is still accelerating.`],
    ['Average and instantaneous values', R`An average value uses a whole interval: $v_\text{av}=\dfrac{\Delta s}{\Delta t}$. An instantaneous value is the gradient of the tangent at one moment.`],
    ['Reading motion graphs', R`- Gradient of a displacement–time graph = velocity.
- Gradient of a velocity–time graph = acceleration.
- Area under a velocity–time graph = displacement. Area below the axis counts as negative.
- Area under an acceleration–time graph = change in velocity.`],
    ['Uniform acceleration', R`The four equations of motion only work when acceleration is constant and motion is along a line. Write down $s,u,v,a,t$, cross out the one you neither have nor need, and pick the equation without it. Choose a positive direction first and keep it. If up is positive, then $a=-9.8\ \text{m s}^{-2}$ on the way up **and** on the way down.`],
    ['Projectile motion', R`With no fluid resistance the horizontal and vertical motions are independent and share only the time.

- Horizontal: acceleration is zero, so $x=u\cos\theta\,t$.
- Vertical: acceleration is $-g$, so use the equations of motion with $u_y=u\sin\theta$.
- At the top the vertical velocity is zero but the horizontal velocity is not.
- The path is a parabola. On level ground the greatest range is at $45°$, and angles that add to $90°$ share the same range.`],
    ['Fluid resistance and terminal speed', R`Drag acts opposite to the motion and grows with speed. A falling object speeds up, drag grows, the net force shrinks and acceleration falls. When drag equals weight (less any buoyancy) the acceleration is zero: this is **terminal speed**.

For a projectile, drag lowers the maximum height, shortens the range and makes the path asymmetric, with a steeper descent.`]
  ],
  traps: [R`Putting horizontal and vertical values into the same equation of motion. Only $t$ can cross between them.`, R`Using the equations of motion when acceleration changes, for example with drag. Use the graph instead.`, R`Saying acceleration is zero at the top of the flight. Velocity can be zero there, but $a$ is still $9.8\ \text{m s}^{-2}$ down.`],
  formulas: [[R`s=\frac{u+v}{2}\,t`, 'Average velocity times time (constant acceleration)', 1], [R`v=u+at`, 'Velocity after time t', 1], [R`s=ut+\tfrac12at^2`, 'Displacement after time t', 1], [R`v^2=u^2+2as`, 'Use when time is not given', 1], [R`u_x=u\cos\theta,\quad u_y=u\sin\theta`, 'Components of launch velocity', 0]],
  examples: [
    [R`A ball is thrown at $20\ \text{m s}^{-1}$ at $30°$ above level ground. Find the time of flight and the range.`, [R`Split the velocity: $u_y=20\sin30°=10\ \text{m s}^{-1}$ and $u_x=20\cos30°=17.3\ \text{m s}^{-1}$.`, R`It lands at the same height, so $s_y=0$: $0=10t-4.9t^2$, giving $t=\dfrac{10}{4.9}=2.04\ \text{s}$.`, R`Range $=u_xt=17.3\times2.04=35\ \text{m}$.`]],
    [R`A car brakes from $24\ \text{m s}^{-1}$ to rest in 48 m. Find its acceleration.`, [R`Known: $u=24$, $v=0$, $s=48$. Unknown: $a$. Not needed: $t$.`, R`$v^2=u^2+2as\Rightarrow0=576+96a$`, R`$a=-6.0\ \text{m s}^{-2}$. The minus sign shows it acts against the motion.`]]
  ],
  mcq: [
    [R`A stone is thrown straight up. Ignoring drag, what is its acceleration at the highest point?`, [R`$9.8\ \text{m s}^{-2}$ downward`, 'Zero', R`$9.8\ \text{m s}^{-2}$ upward`, 'It changes from up to down'], 'Gravity is the only force the whole time, so acceleration is constant.'],
    ['The area under a velocity–time graph gives', ['displacement', 'acceleration', 'speed', 'distance from the origin'], 'Velocity times time is displacement. Distance would need the areas added without signs.'],
    ['Two balls leave a table at the same moment. One is dropped and one is fired horizontally. Which lands first?', ['They land together', 'The dropped ball', 'The fired ball', 'It depends on their masses'], 'Vertical motion is identical for both: same height, zero initial vertical velocity, same g.'],
    [R`An object starts from rest with constant acceleration and moves 5 m in the first 2 s. How far does it move in the first 4 s?`, ['20 m', '10 m', '15 m', '40 m'], R`From rest $s\propto t^2$. Doubling the time gives four times the distance.`],
    ['With air resistance included, a projectile’s path compared to the ideal parabola has', ['a shorter range and a steeper descent', 'a shorter range and a shallower descent', 'the same range but lower height', 'a longer flight and larger range'], 'Drag removes horizontal speed all the way, so it falls more steeply at the end.'],
    ['A skydiver at terminal speed opens a parachute. Immediately afterwards the acceleration is', ['upward', 'downward', 'zero', 'horizontal'], 'Drag suddenly exceeds weight, so the net force and acceleration point up while the skydiver still moves down.']
  ],
  gen: [
    r => { const u = r.int(2, 12), a = r.int(1, 6), t = r.int(3, 9); return { q: R`A cyclist moving at $${u}\ \text{m s}^{-1}$ accelerates at $${a}.0\ \text{m s}^{-2}$ for ${t}.0 s. How far does the cyclist travel in that time?`, a: u * t + a * t * t / 2, u: 'm', s: R`$s=ut+\frac12at^2=${u}\times${t}+\frac12\times${a}\times${t}^2=${n(u * t + a * t * t / 2)}\ \text{m}$` }; },
    r => { const u = r.int(12, 30), th = r.pick([25, 30, 35, 40, 50, 55, 60]), R0 = u * u * sin(2 * th) / 9.8; return { q: R`A ball is launched from level ground at $${u}\ \text{m s}^{-1}$, $${th}°$ above the horizontal. Find its range. Ignore air resistance.`, a: R0, u: 'm', s: R`Time of flight $t=\dfrac{2u\sin\theta}{g}=${n(2 * u * sin(th) / 9.8)}\ \text{s}$. Range $=u\cos\theta\times t=${n(R0)}\ \text{m}$.` }; },
    r => { const h = r.int(5, 60), v = Math.sqrt(2 * 9.8 * h); return { q: R`A rock is dropped from a cliff ${h} m high. At what speed does it hit the water?`, a: v, u: R`$\text{m s}^{-1}$`, s: R`$v^2=0+2\times9.8\times${h}$, so $v=${n(v)}\ \text{m s}^{-1}$.` }; }
  ],
  exam: [
    { p: '2', stem: R`A soccer ball is kicked from level ground with speed $22\ \text{m s}^{-1}$ at $38°$ to the horizontal. Air resistance is negligible.`, parts: [
      ['Show that the maximum height of the ball is about 9 m.', 2, R`$u_y=22\sin38°=13.5\ \text{m s}^{-1}$ ✓. $h=\dfrac{u_y^2}{2g}=\dfrac{13.5^2}{19.6}=9.4\ \text{m}$ ✓ (show at least one more figure than the given value).`],
      ['A 2.4 m crossbar is 40 m away. Determine whether the ball passes over it.', 3, R`$t=\dfrac{40}{22\cos38°}=2.31\ \text{s}$ ✓. $y=13.54\times2.307-4.9\times2.307^2=5.2\ \text{m}$ ✓. $5.2>2.4$, so it passes over ✓.`],
      ['Air resistance is not negligible in practice. Outline two effects on the path.', 2, 'Any two: lower maximum height ✓, shorter range ✓, asymmetric path with steeper descent ✓.']] },
    { p: '2', stem: 'A steel ball is released from rest in a tall column of oil.', parts: [
      ['Sketch and describe how its speed changes with time.', 2, 'Curve starting at the origin with decreasing gradient ✓ that becomes horizontal at terminal speed ✓.'],
      ['Explain, in terms of forces, why the ball reaches a constant speed.', 3, 'Drag increases with speed ✓. The net force (weight − buoyancy − drag) therefore decreases ✓. When drag plus buoyancy equals weight the resultant force is zero, so acceleration is zero ✓.']] }
  ],
  cards: [['Gradient of a velocity–time graph', 'Acceleration'], ['Area under an acceleration–time graph', 'Change in velocity'], ['When can you use the equations of motion?', 'Only when acceleration is constant (and motion is resolved along one line).'], ['Horizontal acceleration of an ideal projectile', 'Zero'], ['Define terminal speed', 'The constant speed reached when the resistive forces balance the weight, so acceleration is zero.'], ['Two launch angles with equal range on level ground', 'Any pair that adds to 90°, for example 30° and 60°.']]
};

const a2 = {
  notes: [
    ['Newton’s three laws', R`- **First:** with zero resultant force, velocity stays constant. This is **translational equilibrium**.
- **Second:** resultant force equals rate of change of momentum, $F=\dfrac{\Delta p}{\Delta t}$. For constant mass this becomes $F=ma$.
- **Third:** if A pushes B, then B pushes A with an equal and opposite force **of the same type**. The pair acts on different bodies, so it never cancels.`],
    ['The forces you must know', R`**Contact forces**

- Normal force $F_N$: perpendicular to the surface.
- Surface friction $F_f$: along the surface. Static friction adjusts itself up to $\mu_sF_N$; dynamic friction is $\mu_dF_N$.
- Tension, and the elastic restoring force $F_H=-kx$.
- Viscous drag on a small sphere: $F_d=6\pi\eta rv$.
- Buoyancy: $F_b=\rho Vg$, the weight of fluid displaced.

**Field forces**

- Gravitational (weight $F_g=mg$), electric and magnetic.`],
    ['Free-body diagrams', R`Draw the object as a dot. Draw every force **on** it as an arrow starting at the dot, label it, and make lengths match sizes. Then resolve along two perpendicular directions. On a slope, resolve along and perpendicular to the slope: $mg\sin\theta$ down the slope and $mg\cos\theta$ into it.`],
    ['Momentum and impulse', R`Momentum $p=mv$ is a vector. Impulse $J=F\Delta t=\Delta p$ is the area under a force–time graph. Airbags and crumple zones work by making $\Delta t$ longer so that $F$ is smaller for the same $\Delta p$.`],
    ['Conservation of momentum', R`Total momentum stays constant when no resultant external force acts on the system.

- **Elastic** collision: kinetic energy is conserved too.
- **Inelastic**: some kinetic energy becomes thermal energy, sound or deformation.
- **Explosion**: total momentum stays the same (often zero) while kinetic energy increases.`],
    ['Circular motion', R`Moving in a circle at constant speed still needs an acceleration toward the center, $a=\dfrac{v^2}{r}=\omega^2r$. A real force supplies it: tension, friction, gravity or the normal force. It is perpendicular to the velocity, so it does no work and the speed stays the same.

Angular speed is $\omega=\dfrac{2\pi}{T}$, and $v=\omega r$.`]
  ],
  traps: [R`Calling weight and normal force a third-law pair. They act on the same body and are different types of force.`, R`Drawing “centripetal force” as an extra arrow. It is the name for the resultant of the real forces.`, R`Forgetting signs in momentum. A ball that hits a wall at $+5$ and returns at $-5\ \text{m s}^{-1}$ changes velocity by $-10$, not 0.`, R`Using $\mu_sF_N$ as the friction on a block that is not about to slip. Below the limit, static friction only matches the applied force.`],
  formulas: [[R`F=ma=\frac{\Delta p}{\Delta t}`, 'Newton’s second law', 1], [R`p=mv`, 'Momentum', 1], [R`J=F\Delta t=\Delta p`, 'Impulse', 1], [R`F_f\le\mu_sF_N,\quad F_f=\mu_dF_N`, 'Static and dynamic friction', 1], [R`F_H=-kx`, 'Hooke’s law restoring force', 1], [R`F_d=6\pi\eta rv`, 'Viscous drag on a sphere of radius r', 1], [R`F_b=\rho Vg`, 'Buoyancy: fluid density × volume displaced × g', 1], [R`a=\frac{v^2}{r}=\omega^2r=\frac{4\pi^2r}{T^2}`, 'Centripetal acceleration', 1], [R`v=\frac{2\pi r}{T}=\omega r`, 'Speed in circular motion', 1], [R`mg\sin\theta,\ mg\cos\theta`, 'Weight components along and into a slope', 0]],
  examples: [
    [R`A 4.0 kg block sits on a slope at $25°$ with $\mu_d=0.20$ and slides down. Find its acceleration.`, [R`Into the slope: $F_N=mg\cos25°=35.5\ \text{N}$.`, R`Friction up the slope: $0.20\times35.5=7.1\ \text{N}$.`, R`Down the slope: $mg\sin25°=16.6\ \text{N}$.`, R`$a=\dfrac{16.6-7.1}{4.0}=2.4\ \text{m s}^{-2}$`]],
    [R`A 1200 kg car at $15\ \text{m s}^{-1}$ hits a stationary 800 kg car and they lock together. Find their speed and the kinetic energy lost.`, [R`$1200\times15=(1200+800)v\Rightarrow v=9.0\ \text{m s}^{-1}$`, R`Before: $\frac12(1200)(15^2)=1.35\times10^5\ \text{J}$. After: $\frac12(2000)(9.0^2)=8.1\times10^4\ \text{J}$.`, R`Lost: $5.4\times10^4\ \text{J}$, so the collision is inelastic.`]]
  ],
  mcq: [
    ['A book rests on a table. What is the third-law partner of the book’s weight?', ['The book’s gravitational pull on Earth', 'The normal force on the book', 'The book’s push on the table', 'The table’s push on the floor'], 'Pairs are the same type of force and act on two different bodies: Earth pulls book, book pulls Earth.'],
    ['A car goes round a flat bend at constant speed. Which force provides the centripetal force?', ['Friction between tires and road', 'The normal force', 'The engine’s forward force', 'The car’s weight'], 'Only friction acts sideways on a flat road.'],
    [R`A ball of mass $m$ hits a wall at speed $v$ and bounces straight back at $v$. The size of its momentum change is`, [R`$2mv$`, R`$mv$`, 'zero', R`$\frac12mv^2$`], R`$\Delta p=m(-v)-mv=-2mv$.`],
    ['Two trolleys at rest are pushed apart by a spring. Which statement about the system is correct?', ['Total momentum stays zero and kinetic energy increases', 'Both momentum and kinetic energy increase', 'Momentum increases and kinetic energy stays zero', 'Both stay zero'], 'Momentum is a vector and the two parts cancel. Kinetic energy is a scalar that came from the spring.'],
    [R`The speed of an object in a circle is doubled while the radius stays the same. The centripetal force becomes`, ['four times as large', 'twice as large', 'half as large', 'unchanged'], R`$F=\dfrac{mv^2}{r}$, so $F\propto v^2$.`],
    ['A block slides at constant velocity across a rough floor. The resultant force on it is', ['zero', 'equal to friction', 'in the direction of motion', 'equal to its weight'], 'Constant velocity means equilibrium. The push exactly balances friction.']
  ],
  gen: [
    r => { const m = r.int(2, 9), F = r.int(20, 80), mu = r.pick([0.1, 0.15, 0.2, 0.25]), a = (F - mu * m * 9.8) / m; return { q: R`A ${m}.0 kg crate on a level floor is pulled horizontally by ${F} N. The dynamic friction coefficient is ${mu}. Find its acceleration.`, a, u: R`$\text{m s}^{-2}$`, s: R`Friction $=\mu_dmg=${n(mu * m * 9.8)}\ \text{N}$. $a=\dfrac{${F}-${n(mu * m * 9.8)}}{${m}}=${n(a)}\ \text{m s}^{-2}$.` }; },
    r => { const a = r.int(1, 5), b = r.int(1, 5), u = r.int(3, 9), v = a * u / (a + b); return { q: R`A ${a}.0 kg trolley moving at $${u}.0\ \text{m s}^{-1}$ hits a stationary ${b}.0 kg trolley and they stick together. Find their common speed.`, a: v, u: R`$\text{m s}^{-1}$`, s: R`$${a}\times${u}=(${a}+${b})v$, so $v=${n(v)}\ \text{m s}^{-1}$.` }; },
    r => { const m = r.int(1, 9) / 10, v = r.int(2, 12), rr = r.int(4, 20) / 10, F = m * v * v / rr; return { q: R`A ${m} kg ball moves in a horizontal circle of radius ${rr} m at $${v}\ \text{m s}^{-1}$. Find the centripetal force.`, a: F, u: 'N', s: R`$F=\dfrac{mv^2}{r}=\dfrac{${m}\times${v}^2}{${rr}}=${n(F)}\ \text{N}$` }; }
  ],
  exam: [
    { p: '2', stem: R`A 0.058 kg tennis ball traveling at $32\ \text{m s}^{-1}$ is hit straight back at $41\ \text{m s}^{-1}$. The contact lasts 5.0 ms.`, parts: [
      ['Calculate the magnitude of the average force on the ball.', 3, R`$\Delta v=32+41=73\ \text{m s}^{-1}$ ✓. $\Delta p=0.058\times73=4.23\ \text{N s}$ ✓. $F=\dfrac{4.23}{5.0\times10^{-3}}=8.5\times10^2\ \text{N}$ ✓.`],
      ['State the magnitude and direction of the force on the racket.', 1, R`$8.5\times10^2\ \text{N}$ in the opposite direction, by Newton’s third law ✓.`],
      ['Explain why a looser string that increases the contact time reduces the average force for the same change in velocity.', 2, R`The momentum change is unchanged ✓ and $F=\Delta p/\Delta t$, so a larger $\Delta t$ gives a smaller $F$ ✓.`]] },
    { p: '2', stem: R`A small mass on a string of length 0.80 m moves in a horizontal circle as a conical pendulum. The string makes $30°$ with the vertical.`, parts: [
      ['Draw and label the forces on the mass.', 2, 'Tension along the string ✓ and weight vertically down ✓. No separate “centripetal force”.'],
      ['Show that the acceleration of the mass is about 6 m s⁻².', 2, R`$T\cos30°=mg$ and $T\sin30°=ma$ ✓, so $a=g\tan30°=5.7\ \text{m s}^{-2}$ ✓.`],
      ['Determine the period of the motion.', 3, R`$r=0.80\sin30°=0.40\ \text{m}$ ✓. $a=\dfrac{4\pi^2r}{T^2}$ ✓. $T=2\pi\sqrt{\dfrac{0.40}{5.66}}=1.7\ \text{s}$ ✓.`]] }
  ],
  cards: [['State Newton’s second law in terms of momentum', 'Resultant force equals the rate of change of momentum.'], ['Condition for conservation of momentum', 'No resultant external force acts on the system.'], ['What makes a collision elastic?', 'Total kinetic energy is conserved (as well as momentum).'], ['Area under a force–time graph', 'Impulse, which equals the change in momentum.'], ['Direction of centripetal acceleration', 'Toward the center of the circle, perpendicular to velocity.'], ['Origin of buoyancy', 'Upward force equal to the weight of fluid displaced.'], ['At what slope angle does a block start to slip?', R`When $\tan\theta=\mu_s$.`]]
};

const a3 = {
  notes: [
    ['Work', R`Work is energy transferred by a force: $W=Fs\cos\theta$, where $\theta$ is the angle between the force and the displacement. A force at $90°$ to the motion does no work. Work done by the resultant force equals the change in kinetic energy. The area under a force–displacement graph is the work done.`],
    ['Energy stores', R`- Translational kinetic energy: $E_k=\frac12mv^2=\dfrac{p^2}{2m}$
- Gravitational potential energy near a surface: $\Delta E_p=mg\Delta h$
- Elastic potential energy: $E_H=\frac12k\Delta x^2$

**Mechanical energy** is the sum of these. It stays constant if there is no friction or drag.`],
    ['Conservation of energy', R`Energy is never created or destroyed, only transferred. With resistance, some mechanical energy becomes thermal energy: $E_\text{start}=E_\text{end}+F_f\,d$. Energy methods beat the equations of motion whenever the path is curved, because only the start and end matter.`],
    ['Power and efficiency', R`Power is the rate of energy transfer, $P=\dfrac{\Delta W}{\Delta t}$. For a constant force moving at speed $v$, $P=Fv$. Efficiency is useful output divided by total input, for energy or for power. It is never above 1.`],
    ['Sankey diagrams and energy density', R`A Sankey diagram shows energy transfers with arrow widths to scale. Useful output goes straight on and wasted energy branches off.

**Energy density** compares fuels: the energy stored per unit volume ($\text{J m}^{-3}$). Specific energy is per kilogram. Fossil fuels are far denser than batteries, and nuclear fuel is denser still.`]
  ],
  traps: [R`Leaving out $\cos\theta$. Pulling a sled with a rope at $40°$ transfers less energy than pulling along the ground.`, R`Doubling the speed does not double kinetic energy. It makes it four times as large, so the braking distance also grows by four.`, R`Using $P=Fv$ with the resultant force. For a car at steady speed, use the driving force, which equals the drag.`],
  formulas: [[R`W=Fs\cos\theta`, 'Work done by a constant force', 1], [R`E_k=\tfrac12mv^2=\frac{p^2}{2m}`, 'Kinetic energy', 1], [R`\Delta E_p=mg\Delta h`, 'Change in gravitational potential energy near a surface', 1], [R`E_H=\tfrac12k\Delta x^2`, 'Elastic potential energy', 1], [R`P=\frac{\Delta W}{\Delta t}=Fv`, 'Power', 1], [R`\eta=\frac{E_\text{output}}{E_\text{input}}=\frac{P_\text{output}}{P_\text{input}}`, 'Efficiency', 1]],
  examples: [
    [R`A 60 kg skier starts from rest 45 m above the valley and arrives at $26\ \text{m s}^{-1}$ after sliding 180 m. Find the average resistive force.`, [R`Potential energy lost: $60\times9.8\times45=26\,460\ \text{J}$.`, R`Kinetic energy gained: $\frac12\times60\times26^2=20\,280\ \text{J}$.`, R`Work against resistance: $6180\ \text{J}=F\times180$, so $F=34\ \text{N}$.`]],
    [R`An electric motor of efficiency 0.75 lifts a 250 kg load at a steady $0.60\ \text{m s}^{-1}$. Find the electrical power input.`, [R`Force equals weight: $250\times9.8=2450\ \text{N}$.`, R`Useful power: $P=Fv=2450\times0.60=1470\ \text{W}$.`, R`Input: $\dfrac{1470}{0.75}=1960\ \text{W}\approx2.0\ \text{kW}$.`]]
  ],
  mcq: [
    ['A satellite moves in a circular orbit. The work done on it by gravity in one full orbit is', ['zero', R`$2\pi rF$`, R`$Fr$`, R`$\frac12mv^2$`], 'Gravity is always perpendicular to the velocity in a circular orbit.'],
    ['A car’s speed increases by a factor of 3. Its kinetic energy increases by a factor of', ['9', '3', '6', '27'], R`$E_k\propto v^2$.`],
    ['Two objects have equal momentum. Object X has twice the mass of Y. The ratio kinetic energy of X to kinetic energy of Y is', [R`$\frac12$`, '2', '4', '1'], R`$E_k=\dfrac{p^2}{2m}$, so at equal momentum the heavier one has less.`],
    ['A spring stores 2 J when stretched 10 cm. How much does it store when stretched 20 cm?', ['8 J', '4 J', '2 J', '16 J'], R`$E_H\propto(\Delta x)^2$.`],
    [R`A machine has input power 500 W and wastes 350 W. Its efficiency is`, ['0.30', '0.70', '0.43', '1.4'], 'Useful power is 150 W, and 150/500 = 0.30.'],
    ['A ball is dropped and bounces to 80% of its original height. What fraction of its mechanical energy was transferred to other forms?', ['20%', '80%', '36%', '64%'], R`$E_p\propto h$, so 20% of the energy is gone.`]
  ],
  gen: [
    r => { const h = r.int(3, 40), v = Math.sqrt(19.6 * h); return { q: R`A cart starts from rest and rolls down a frictionless track that drops ${h} m. Find its speed at the bottom.`, a: v, u: R`$\text{m s}^{-1}$`, s: R`$mgh=\frac12mv^2$, so $v=\sqrt{2gh}=${n(v)}\ \text{m s}^{-1}$. The mass cancels.` }; },
    r => { const F = r.int(20, 200), d = r.int(5, 40), th = r.pick([20, 30, 35, 45, 60]), W = F * d * cos(th); return { q: R`A ${F} N force at $${th}°$ to the ground pulls a sled ${d} m along level snow. Find the work done by the force.`, a: W, u: 'J', s: R`$W=Fs\cos\theta=${F}\times${d}\times\cos${th}°=${n(W)}\ \text{J}$` }; },
    r => { const m = r.int(20, 400), h = r.int(4, 30), t = r.int(5, 40), e = r.pick([0.5, 0.6, 0.75, 0.8]), P = m * 9.8 * h / t / e; return { q: R`A winch of efficiency ${e} raises a ${m} kg load through ${h} m in ${t} s. Find the input power.`, a: P, u: 'W', s: R`Useful power $=\dfrac{mgh}{t}=${n(m * 9.8 * h / t)}\ \text{W}$. Input $=\dfrac{${n(m * 9.8 * h / t)}}{${e}}=${n(P)}\ \text{W}$.` }; }
  ],
  exam: [
    { p: '2', stem: R`A roller-coaster car of mass 480 kg starts from rest at point A, 32 m above the ground, and passes point B, 12 m above the ground. The track from A to B is 75 m long.`, parts: [
      ['Calculate the speed at B if resistive forces are ignored.', 2, R`$v=\sqrt{2g\Delta h}=\sqrt{2\times9.8\times20}$ ✓ $=19.8\approx20\ \text{m s}^{-1}$ ✓.`],
      [R`The measured speed at B is $17\ \text{m s}^{-1}$. Determine the average resistive force.`, 3, R`$\Delta E_p=480\times9.8\times20=9.41\times10^4\ \text{J}$ ✓. $E_k=\frac12(480)(17^2)=6.94\times10^4\ \text{J}$ ✓. $F=\dfrac{2.47\times10^4}{75}=3.3\times10^2\ \text{N}$ ✓.`],
      ['The car is refilled with passengers so its mass doubles. State and explain the effect on the ideal speed at B.', 2, R`No change ✓. $mg\Delta h=\frac12mv^2$, so mass cancels ✓.`]] },
    { p: '2', stem: R`A car travels at a constant $30\ \text{m s}^{-1}$ on a level road. The total resistive force is 620 N. The engine is 28% efficient and the fuel has an energy density of $3.4\times10^{10}\ \text{J m}^{-3}$.`, parts: [
      ['Calculate the useful power output.', 1, R`$P=Fv=620\times30=1.9\times10^4\ \text{W}$ ✓.`],
      ['Determine the volume of fuel used in 1.0 hour.', 3, R`Input power $=\dfrac{1.86\times10^4}{0.28}=6.64\times10^4\ \text{W}$ ✓. Energy in 1 h $=2.39\times10^8\ \text{J}$ ✓. Volume $=7.0\times10^{-3}\ \text{m}^3$ (7.0 L) ✓.`],
      ['Suggest why the fuel use rises sharply at higher speeds.', 2, R`Drag increases with speed ✓, and $P=Fv$, so the power needed rises faster than the speed ✓.`]] }
  ],
  cards: [['When does a force do zero work?', 'When it is perpendicular to the displacement, or when there is no displacement.'], ['Work–energy principle', 'Work done by the resultant force equals the change in kinetic energy.'], ['Area under a force–extension graph', 'Work done, which is the elastic potential energy stored.'], ['Kinetic energy in terms of momentum', R`$E_k=\dfrac{p^2}{2m}$`], ['What does arrow width show in a Sankey diagram?', 'The amount of energy or power transferred, to scale.'], ['Define energy density', 'Energy released per unit volume of fuel.']]
};
export default { a1, a2, a3 };
