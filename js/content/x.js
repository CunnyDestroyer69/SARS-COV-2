import { sci as n } from '../core/rich.js';
const R = String.raw;
export default { x1: {
  notes: [
    ['Uncertainties: the basics', R`Every measurement is written as value ± absolute uncertainty, such as $(4.52\pm0.05)\ \text{cm}$. Give the uncertainty to **one significant figure** and round the value to the same decimal place.

- Analog scale: half the smallest division (some teachers use a full division for rulers, because both ends are read).
- Digital display: ± the last digit.
- Repeated readings: $\dfrac{\text{max}-\text{min}}2$ around the mean.

Fractional uncertainty $=\dfrac{\Delta y}y$. Percentage uncertainty $=\dfrac{\Delta y}y\times100\%$.`],
    ['Combining uncertainties', R`- Add or subtract: add **absolute** uncertainties.
- Multiply or divide: add **fractional** (or percentage) uncertainties.
- Raise to a power $n$: multiply the fractional uncertainty by $|n|$.`],
    ['Random and systematic errors', R`**Random errors** scatter readings above and below the true value. Repeats and averaging reduce them. They affect **precision**.

**Systematic errors** shift every reading the same way, for example a zero error. Repeats do not help; you must find the cause. They affect **accuracy** and often show up as an unexpected intercept on a graph.`],
    ['Graphs that earn marks', R`- Label axes with quantity and unit, choose scales that fill the grid, and plot points clearly.
- Draw error bars when you know the uncertainty.
- The **best-fit line** may be straight or curved. Do not force it through the origin.
- Use a large triangle for the gradient, with points on the line rather than data points.
- **Maximum and minimum gradient** lines pass through all the error bars: $\Delta m=\dfrac{m_\text{max}-m_\text{min}}2$. Do the same for the intercept.

“Proportional” needs a straight line **through the origin** within the error bars. A straight line with an intercept is only “linear”.`],
    ['Linearizing', R`Rearrange a model into $y=mx+c$ form, then plot the right things.

- $T=2\pi\sqrt{\dfrac lg}$: plot $T^2$ against $l$, gradient $\dfrac{4\pi^2}g$.
- $s=\frac12at^2$: plot $s$ against $t^2$, gradient $\frac a2$.
- $V=\varepsilon-Ir$: plot $V$ against $I$, gradient $-r$, intercept $\varepsilon$.
- $F=\dfrac{k}{r^2}$: plot $F$ against $\dfrac1{r^2}$, gradient $k$.`],
    ['Paper 1B: data-based questions', R`Paper 1B gives 20 marks for working with experimental data on topics you know. Expect to read a graph, draw a best-fit line, find a gradient with its unit, propagate an uncertainty, judge whether data support a claim, and suggest an improvement.

To test a claimed relationship from a table, calculate the quantity that should be constant for **at least two (ideally all) rows**, compare using uncertainties, and then conclude.`],
    ['Physics scientific investigation (IA, 20%)', R`One individual or lightly shared investigation, up to **3000 words**, marked out of 24:

- **Research design (6):** a focused question with its context, controlled variables, and a method someone else could repeat.
- **Data analysis (6):** clear recording and processing, with uncertainties handled properly.
- **Conclusion (6):** answers the question, justified by the analysis and compared with accepted physics.
- **Evaluation (6):** specific weaknesses with their impact, and realistic improvements.

Best early move: pick one independent variable you can change at least five times with repeats.`],
    ['Math exploration (IA, 20%)', R`A 12 to 20 page paper on a topic you choose, marked out of 20:

- **Presentation (4):** well organized, with a clear aim.
- **Mathematical communication (4):** correct notation, defined terms, labeled graphs.
- **Personal engagement (3):** your own ideas, data or approach.
- **Reflection (3):** what results mean, their limits, what you would do next.
- **Use of mathematics (6):** relevant, correct, at the level of the course, and understood.

Depth beats difficulty. Math from the course done fully and explained well scores higher than advanced math copied from a source.`]
  ],
  traps: [R`Adding percentage uncertainties when subtracting. Use absolute uncertainties for + and −.`, R`Saying “human error” in an evaluation. Name the exact cause and its effect.`, R`Quoting a result to more figures than its uncertainty allows, like $9.8137\pm0.2$.`, R`Dropping the unit of a gradient.`],
  formulas: [[R`y=a\pm b:\ \ \Delta y=\Delta a+\Delta b`, 'Adding or subtracting', 1], [R`y=\frac{ab}c:\ \ \frac{\Delta y}y=\frac{\Delta a}a+\frac{\Delta b}b+\frac{\Delta c}c`, 'Multiplying or dividing', 1], [R`y=a^n:\ \ \frac{\Delta y}y=\left|n\frac{\Delta a}a\right|`, 'Powers', 1], [R`\Delta m=\frac{m_\text{max}-m_\text{min}}2`, 'Uncertainty in a gradient', 0]],
  examples: [
    [R`A pendulum gives $l=(0.800\pm0.004)\ \text{m}$ and $T=(1.79\pm0.02)\ \text{s}$. Find $g$ with its uncertainty.`, [R`$g=\dfrac{4\pi^2l}{T^2}=\dfrac{39.48\times0.800}{3.204}=9.86\ \text{m s}^{-2}$`, R`$\dfrac{\Delta g}g=\dfrac{0.004}{0.800}+2\times\dfrac{0.02}{1.79}=0.005+0.0223=0.027$`, R`$\Delta g=0.27$, so $g=(9.9\pm0.3)\ \text{m s}^{-2}$, which agrees with 9.8.`]],
    [R`Lines of maximum and minimum gradient are $2.42$ and $2.18\ \text{N m}^{-1}$. State the gradient with its uncertainty.`, [R`$\Delta m=\dfrac{2.42-2.18}2=0.12$`, R`$m=(2.3\pm0.1)\ \text{N m}^{-1}$`]]
  ],
  mcq: [
    [R`$a=5.0\pm0.1$ and $b=3.0\pm0.1$. The absolute uncertainty in $a-b$ is`, ['0.2', '0.0', '0.1', '5%'], 'Absolute uncertainties add, even for subtraction.'],
    ['The side of a cube is known to 2%. The percentage uncertainty in its volume is', ['6%', '2%', '8%', '4%'], R`$V=s^3$ gives $3\times2\%$.`],
    ['A balance reads 0.3 g when empty. This causes', ['a systematic error', 'a random error', 'a reading with better precision', 'no error if readings are averaged'], 'Every reading is shifted the same way.'],
    [R`To get a straight line for $E=\frac12mv^2$ with varying $v$, plot`, [R`$E$ against $v^2$`, R`$E$ against $v$`, R`$E^2$ against $v$`, R`$E$ against $\frac1v$`], R`Then $E=(\frac m2)v^2$ has gradient $\frac m2$.`],
    ['Data lie on a straight line with a clear positive intercept. The variables are', ['linearly related but not proportional', 'proportional', 'inversely proportional', 'unrelated'], 'Proportional needs a line through the origin.'],
    ['Repeating a measurement many times and averaging reduces', ['random error', 'systematic error', 'zero error', 'resolution'], 'Systematic errors survive averaging.'],
    ['Which result is written correctly?', [R`$(12.3\pm0.4)\ \text{cm}$`, R`$(12.34\pm0.4)\ \text{cm}$`, R`$(12\pm0.4)\ \text{cm}$`, R`$(12.3\pm0.38)\ \text{cm}$`], 'One significant figure in the uncertainty and matching decimal places.']
  ],
  gen: [
    r => { const a = r.int(20, 90) / 10, b = r.int(20, 90) / 10, da = r.int(1, 3) / 10, db = r.int(1, 3) / 10, p = (da / a + db / b) * 100; return { q: R`$x=${a}\pm${da}$ and $y=${b}\pm${db}$. Find the percentage uncertainty in $xy$.`, a: p, u: '%', tol: 0.03, s: R`$\left(\dfrac{${da}}{${a}}+\dfrac{${db}}{${b}}\right)\times100=${n(p)}\%$` }; },
    r => { const p = r.int(1, 6), k = r.pick([2, 3, 4]); return { q: R`A quantity $r$ has a percentage uncertainty of ${p}%. Find the percentage uncertainty in $r^{${k}}$.`, a: p * k, u: '%', s: R`$${k}\times${p}\%=${p * k}\%$` }; },
    r => { const m = r.int(20, 90) / 10, d = r.int(2, 12) / 10; return { q: R`The maximum gradient is ${(m + d).toFixed(1)} and the minimum gradient is ${(m - d).toFixed(1)}. Find the absolute uncertainty in the gradient.`, a: d, u: '', s: R`$\dfrac{${(m + d).toFixed(1)}-${(m - d).toFixed(1)}}2=${d}$` }; }
  ],
  exam: [
    { p: '1B', stem: R`A student measures the period $T$ of a mass on a spring for different masses $m$ and plots $T^2$ against $m$. The best-fit line passes through (0.10 kg, 0.18 s²) and (0.50 kg, 0.82 s²). Gradients of the maximum and minimum lines are 1.70 and 1.50 s² kg⁻¹.`, parts: [
      ['Explain why T² is plotted instead of T.', 2, R`$T^2=\dfrac{4\pi^2}km$ ✓ so a straight line is expected, with gradient $\dfrac{4\pi^2}k$ ✓.`],
      ['Determine the gradient and its absolute uncertainty.', 2, R`$\dfrac{0.82-0.18}{0.50-0.10}=1.60\ \text{s}^2\,\text{kg}^{-1}$ ✓. $\pm\dfrac{1.70-1.50}2=\pm0.10\ \text{s}^2\,\text{kg}^{-1}$ ✓.`],
      ['Calculate the spring constant with its absolute uncertainty.', 3, R`$k=\dfrac{4\pi^2}{1.60}=24.7\ \text{N m}^{-1}$ ✓. Fractional uncertainty $\dfrac{0.10}{1.60}=6.3\%$ ✓. $k=(25\pm2)\ \text{N m}^{-1}$ ✓.`],
      ['The line has a small positive intercept. Suggest a physical reason.', 1, 'The spring itself has mass that also oscillates ✓.'],
      ['Timing 20 oscillations instead of 1 improves the result. Explain why.', 2, 'The absolute uncertainty from reaction time is about the same ✓ but is divided by 20 (it is a smaller fraction of the measured time) ✓.']] },
    { p: '1B', stem: R`The intensity $I$ of light is measured at distance $d$ from a small lamp.

- $d=0.20\ \text{m}$: $I=8.1\ \text{W m}^{-2}$
- $d=0.30\ \text{m}$: $I=3.5\ \text{W m}^{-2}$
- $d=0.40\ \text{m}$: $I=2.1\ \text{W m}^{-2}$

The uncertainty in each intensity is 5%.`, parts: [
      ['Deduce whether the data support an inverse square relationship.', 3, R`$Id^2=0.324,\ 0.315,\ 0.336$ ✓✓. The values agree within 5%, so the data support $I\propto\dfrac1{d^2}$ ✓.`],
      ['Suggest which graph the student should plot to test the relationship and what it should show.', 2, R`$I$ against $\dfrac1{d^2}$ ✓: a straight line through the origin ✓.`],
      ['State one systematic error that could affect the results and how to detect it from the graph.', 2, 'Background light (or a wrong zero for distance) ✓; it would give a non-zero intercept (or curvature) ✓.']] }
  ],
  cards: [['Precision and accuracy', 'Precision: repeated readings are close together. Accuracy: readings are close to the true value.'], ['Rule for uncertainties in a product', 'Add the fractional uncertainties.'], ['Rule for uncertainties in a sum or difference', 'Add the absolute uncertainties.'], ['Uncertainty of a mean from repeats', R`$\dfrac{\text{max}-\text{min}}2$`], ['When may you say “proportional”?', 'When the best-fit line is straight and passes through the origin within uncertainties.'], ['Uncertainty in a gradient', R`$\dfrac{m_\text{max}-m_\text{min}}2$`], ['Four criteria of the physics IA', 'Research design, data analysis, conclusion, evaluation (6 marks each).'], ['Five criteria of the math exploration', 'Presentation, communication, personal engagement, reflection, use of mathematics.']]
} };
