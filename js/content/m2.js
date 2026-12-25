import { sci as n } from '../core/rich.js';
const R = String.raw, sg = (a, first) => a < 0 ? `-${Math.abs(a)}` : first ? `${a}` : `+${a}`, par = a => a < 0 ? `(${a})` : `${a}`;

const f1 = {
  notes: [
    ['Straight lines (SL 2.1)', R`Gradient: $m=\dfrac{y_2-y_1}{x_2-x_1}$. Three forms of the same line:

- $y=mx+c$ (gradient–intercept)
- $y-y_1=m(x-x_1)$ (point–gradient)
- $ax+by+d=0$ (general)

Parallel lines have equal gradients. Perpendicular lines have $m_1\times m_2=-1$.`],
    ['Functions, domain and range (SL 2.2)', R`A function gives exactly **one** output for each input (the vertical line test). **Domain**: allowed inputs. **Range**: outputs that occur.

Natural-domain checks: no dividing by zero, no even root of a negative, no log of zero or a negative.`],
    ['Sketching and key features (SL 2.3, 2.4)', R`“Draw” means accurate, to scale. “Sketch” means the general shape with key features labeled: axis intercepts, maxima and minima, asymptotes, and end behavior.

- $y$-intercept: put $x=0$.
- Zeros (roots): solve $f(x)=0$.
- Intersections of $f$ and $g$: solve $f(x)=g(x)$, or use the calculator’s intersect tool on Paper 2.`],
    ['Composite functions (SL 2.5)', R`$(f\circ g)(x)=f(g(x))$: do $g$ **first**, then $f$. In general $f\circ g\ne g\circ f$. The range of $g$ must fit inside the domain of $f$.`],
    ['Inverse functions', R`$f^{-1}$ undoes $f$: $(f\circ f^{-1})(x)=x$, the identity. To find it, write $y=f(x)$, swap $x$ and $y$, solve for $y$.

The graph of $f^{-1}$ is the reflection of $f$ in the line $y=x$. Domain and range swap. Only one-to-one functions have an inverse, so $x^2$ needs a restricted domain such as $x\ge0$.`]
  ],
  traps: [R`Reading $f^{-1}(x)$ as $\dfrac1{f(x)}$. They are different.`, R`Doing $f\circ g$ in the wrong order.`, R`Forgetting the negative reciprocal for a perpendicular gradient.`, R`Leaving asymptotes or intercepts off a sketch.`],
  formulas: [[R`m=\frac{y_2-y_1}{x_2-x_1}`, 'Gradient', 1], [R`y=mx+c;\quad ax+by+d=0;\quad y-y_1=m(x-x_1)`, 'Equations of a line', 1], [R`m_1m_2=-1`, 'Perpendicular lines', 0], [R`(f\circ g)(x)=f(g(x))`, 'Composite function', 0], [R`(f\circ f^{-1})(x)=x`, 'Inverse property', 0]],
  examples: [
    [R`Find the line through $(4,1)$ perpendicular to $2x-3y=6$, in the form $ax+by+d=0$ with integers.`, [R`$y=\frac23x-2$, so the gradient is $\frac23$ and the perpendicular gradient is $-\frac32$.`, R`$y-1=-\frac32(x-4)$`, R`$2y-2=-3x+12\Rightarrow3x+2y-14=0$`]],
    [R`$f(x)=\dfrac{x-1}2$ and $g(x)=x^2+3$. Find $(f\circ g)(x)$ and $f^{-1}(x)$.`, [R`$f(g(x))=\dfrac{x^2+3-1}2=\dfrac{x^2+2}2$`, R`$x=\dfrac{y-1}2\Rightarrow y=2x+1$, so $f^{-1}(x)=2x+1$.`]]
  ],
  mcq: [
    [R`$f(x)=2x+1$ and $g(x)=x^2$. $(g\circ f)(3)$ equals`, ['49', '19', '36', '37'], R`$f(3)=7$, then $7^2=49$.`],
    [R`The domain of $f(x)=\sqrt{x-4}$ is`, [R`$x\ge4$`, R`$x>4$`, R`$x\ge0$`, R`$x\le4$`], 'The inside of the root must not be negative; zero is allowed.'],
    [R`The point $(2,7)$ is on the graph of $f$. Which point is on the graph of $f^{-1}$?`, [R`$(7,2)$`, R`$(-2,-7)$`, R`$\left(2,\frac17\right)$`, R`$(-7,2)$`], R`Reflection in $y=x$ swaps coordinates.`],
    [R`A line perpendicular to $y=4x-1$ has gradient`, [R`$-\frac14$`, R`$\frac14$`, R`$-4$`, R`$4$`], R`$4\times\left(-\frac14\right)=-1$.`],
    [R`The range of $f(x)=(x-1)^2-5$ for $x\in\mathbb R$ is`, [R`$y\ge-5$`, R`$y\ge1$`, R`$y\le-5$`, R`$y\in\mathbb R$`], 'The square is at least zero.'],
    [R`Which function has an inverse on its whole natural domain?`, [R`$f(x)=x^3$`, R`$f(x)=x^2$`, R`$f(x)=\cos x$`, R`$f(x)=|x|$`], 'It is one-to-one.']
  ],
  gen: [
    r => { const a = r.pick([-3, -2, 2, 3, 4]), b = r.int(-6, 6) || 1, c = r.int(-5, 5) || 2, x = r.int(-3, 4), v = a * (x * x + c) + b; return { q: R`$f(x)=${a}x${sg(b)}$ and $g(x)=x^2${sg(c)}$. Find $(f\circ g)(${x})$.`, a: v, u: '', tol: 0, s: R`$g(${x})=${x * x + c}$, then $f(${x * x + c})=${v}$` }; },
    r => { const a = r.pick([-4, -3, -2, 2, 3, 4, 5]), b = r.int(-9, 9) || 3, y = r.int(-4, 6), k = a * y + b; return { q: R`$f(x)=${a}x${sg(b)}$. Find $f^{-1}(${k})$.`, a: y, u: '', tol: 0, s: R`Solve $${a}x${sg(b)}=${k}$: $x=${y}$.` }; },
    r => { const x1 = r.int(-5, 2), x2 = x1 + r.int(1, 6), y1 = r.int(-6, 6), y2 = y1 + (r.int(-9, 9) || 4), m = (y2 - y1) / (x2 - x1); return { q: R`Find the gradient of a line perpendicular to the line through $(${x1},${y1})$ and $(${x2},${y2})$.`, a: -1 / m, u: '', s: R`Gradient $\dfrac{${y2 - y1}}{${x2 - x1}}$, so the perpendicular gradient is $${n(-1 / m)}$.` }; }
  ],
  exam: [
    { p: '1', stem: R`Let $f(x)=3x-5$ and $g(x)=\sqrt{x+1}$, for $x\ge-1$.`, parts: [
      [R`Find $f^{-1}(x)$.`, 2, R`$x=3y-5$ (M1). $f^{-1}(x)=\dfrac{x+5}3$ (A1).`],
      [R`Find $(g\circ f)(x)$ and state its largest possible domain.`, 3, R`$\sqrt{3x-4}$ (M1)(A1). $x\ge\frac43$ (A1).`],
      [R`Solve $(f\circ g)(x)=4$.`, 3, R`$3\sqrt{x+1}-5=4$ (M1). $\sqrt{x+1}=3$ (A1). $x=8$ (A1).`]] },
    { p: '2', stem: R`Consider $f(x)=x^3-4x+1$ and $g(x)=2-x$ for $-3\le x\le3$.`, parts: [
      [R`Write down the zeros of $f$.`, 3, R`$x=-2.11,\ 0.254,\ 1.86$ (A1)(A1)(A1).`],
      [R`Find the coordinates of the local maximum of $f$.`, 2, R`$(-1.15,\ 4.08)$ (A1)(A1).`],
      [R`Solve $f(x)=g(x)$.`, 3, R`$x^3-3x-1=0$ or intersect tool (M1). $x=-1.53,\ -0.347,\ 1.88$ (A1)(A1).`]] }
  ],
  cards: [[R`$(f\circ g)(x)$ means`, R`$f(g(x))$: do $g$ first.`], ['Graph of an inverse function', R`Reflection in the line $y=x$.`], ['Perpendicular gradients', R`$m_1m_2=-1$`], ['Sketch and draw', 'Sketch: shape and labeled key features. Draw: accurate and to scale.'], ['Domain and range', 'Domain: allowed inputs. Range: outputs produced.'], ['Which functions have inverses?', 'One-to-one functions.']]
};

const f2 = {
  notes: [
    ['Three forms of a quadratic (SL 2.6)', R`- **General:** $f(x)=ax^2+bx+c$ shows the $y$-intercept $(0,c)$.
- **Intercept (factored):** $f(x)=a(x-p)(x-q)$ shows the $x$-intercepts $p$ and $q$.
- **Vertex:** $f(x)=a(x-h)^2+k$ shows the vertex $(h,k)$.

$a>0$ opens up and $a<0$ opens down.`],
    ['Axis of symmetry and vertex', R`The axis of symmetry is $x=-\dfrac b{2a}$, halfway between the roots. Substitute to get the vertex height.

**Completing the square:** $x^2+bx=\left(x+\dfrac b2\right)^2-\dfrac{b^2}4$. If $a\ne1$ factor it out first.`],
    ['Solving quadratics (SL 2.7)', R`Factor, complete the square, or use

$$x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$$

On Paper 1 leave answers in exact, simplified surd form.`],
    ['The discriminant', R`$\Delta=b^2-4ac$ tells you how many real roots there are.

- $\Delta>0$: two distinct real roots.
- $\Delta=0$: two equal roots (the graph touches the axis).
- $\Delta<0$: no real roots.

The same test tells you how often a line meets a parabola: set them equal and use the discriminant of the result.`],
    ['Quadratic inequalities', R`Move everything to one side, find the roots, and **sketch**. For $a>0$, $f(x)<0$ is between the roots and $f(x)>0$ is outside them. Write “outside” as two separate inequalities.`]
  ],
  traps: [R`Reading the vertex of $(x+3)^2+2$ as $(3,2)$. It is $(-3,2)$.`, R`Dividing both sides by $x$ and losing the root $x=0$.`, R`Writing $\Delta\ge0$ when the question says “two **distinct** roots”. That is $\Delta>0$.`, R`Writing $3<x<-1$ for an “outside” solution.`],
  formulas: [[R`x=-\frac b{2a}`, 'Axis of symmetry', 1], [R`x=\frac{-b\pm\sqrt{b^2-4ac}}{2a},\ a\ne0`, 'Quadratic formula', 1], [R`\Delta=b^2-4ac`, 'Discriminant', 1], [R`f(x)=a(x-h)^2+k`, 'Vertex form', 0], [R`f(x)=a(x-p)(x-q)`, 'Intercept form', 0]],
  examples: [
    [R`Write $f(x)=2x^2-12x+13$ in vertex form.`, [R`$2(x^2-6x)+13=2\left((x-3)^2-9\right)+13$`, R`$f(x)=2(x-3)^2-5$, with vertex $(3,-5)$.`]],
    [R`Find the values of $k$ for which $x^2+kx+(k+3)=0$ has no real roots.`, [R`$\Delta=k^2-4(k+3)<0$`, R`$k^2-4k-12<0\Rightarrow(k-6)(k+2)<0$`, R`Between the roots: $-2<k<6$.`]]
  ],
  mcq: [
    [R`The vertex of $y=-2(x+1)^2+7$ is`, [R`$(-1,7)$`, R`$(1,7)$`, R`$(-1,-7)$`, R`$(2,7)$`], R`$x+1=x-(-1)$.`],
    [R`$x^2-6x+9=0$ has`, ['two equal real roots', 'two distinct real roots', 'no real roots', 'three real roots'], R`$\Delta=36-36=0$.`],
    [R`The solution of $x^2-x-6>0$ is`, [R`$x<-2$ or $x>3$`, R`$-2<x<3$`, R`$x<-3$ or $x>2$`, R`$x>3$`], 'Upward parabola is positive outside the roots.'],
    [R`A parabola has $x$-intercepts $-1$ and $5$. Its axis of symmetry is`, [R`$x=2$`, R`$x=3$`, R`$x=-2$`, R`$x=4$`], 'The average of the roots.'],
    [R`$f(x)=a(x-1)(x-4)$ passes through $(0,8)$. The value of $a$ is`, ['2', '8', '−2', '4'], R`$8=a\times4$.`],
    [R`The line $y=2x+c$ is tangent to $y=x^2$ when $c$ is`, [R`$-1$`, R`$1$`, R`$0$`, R`$2$`], R`$x^2-2x-c=0$ needs $4+4c=0$.`]
  ],
  gen: [
    r => { const h = r.int(-6, 6), k = r.int(-9, 9), a = r.pick([1, 2, 3, -1, -2]), b = -2 * a * h, c = a * h * h + k; const A = a === 1 ? '' : a === -1 ? '-' : a; return { q: R`Find the $y$-coordinate of the vertex of $f(x)=${A}x^2${b ? sg(b) + 'x' : ''}${c ? sg(c) : ''}$.`, a: k, u: '', tol: 0, s: R`$x=-\dfrac b{2a}=${h}$ and $f(${h})=${k}$` }; },
    r => { const a = r.int(1, 4), b = r.int(-9, 9), c = r.int(-6, 6), D = b * b - 4 * a * c; return { q: R`Find the discriminant of $${a === 1 ? '' : a}x^2${b ? (Math.abs(b) === 1 ? (b < 0 ? '-' : '+') : sg(b)) + 'x' : ''}${c ? sg(c) : ''}=0$.`, a: D, u: '', tol: 0, s: R`$\Delta=(${b})^2-4\times${a}\times${par(c)}=${D}$` }; },
    r => { const p = r.int(1, 8), q = r.int(1, 8), b = q - p, c = -p * q; return { q: R`Find the positive solution of $x^2${b ? (Math.abs(b) === 1 ? (b < 0 ? '-' : '+') : sg(b)) + 'x' : ''}${sg(c)}=0$.`, a: p, u: '', tol: 0, s: R`$(x-${p})(x+${q})=0$, so $x=${p}$ is the positive solution.` }; }
  ],
  exam: [
    { p: '1', stem: R`Let $f(x)=x^2-8x+11$.`, parts: [
      [R`Write $f(x)$ in the form $(x-h)^2+k$.`, 2, R`$(x-4)^2-5$ (A1)(A1).`],
      [R`Solve $f(x)=0$, giving exact answers.`, 2, R`$(x-4)^2=5$ (M1). $x=4\pm\sqrt5$ (A1).`],
      [R`The line $y=mx-5$ is tangent to the graph of $f$. Find the possible values of $m$.`, 5, R`$x^2-(8+m)x+16=0$ (M1)(A1). $\Delta=(8+m)^2-64=0$ (M1). $8+m=\pm8$ (A1). $m=0$ or $m=-16$ (A1).`]] },
    { p: '2', stem: R`The height of a basketball, $h$ meters, is modeled by $h(t)=2.1+7.8t-4.9t^2$, where $t$ is the time in seconds after it is thrown.`, parts: [
      ['Find the maximum height.', 2, R`$t=\dfrac{7.8}{9.8}=0.796$ (M1). $h=5.20\ \text{m}$ (A1).`],
      ['Find how long the ball is higher than 3.05 m.', 3, R`$h=3.05$ at $t=0.133$ and $t=1.459$ (M1)(A1). $1.33\ \text{s}$ (A1).`],
      ['Find when the ball hits the floor.', 2, R`$h(t)=0$ (M1). $t=1.83\ \text{s}$ (A1).`]] }
  ],
  cards: [['Axis of symmetry', R`$x=-\dfrac b{2a}$`], ['Discriminant for two distinct real roots', R`$\Delta>0$`], ['Discriminant for equal roots', R`$\Delta=0$`], ['Discriminant for no real roots', R`$\Delta<0$`], [R`Vertex of $a(x-h)^2+k$`, R`$(h,k)$`], [R`Complete the square: $x^2+6x$`, R`$(x+3)^2-9$`], ['A line is tangent to a parabola when…', 'the combined equation has zero discriminant.']]
};

const f3 = {
  notes: [
    ['The reciprocal function (SL 2.8)', R`$f(x)=\dfrac1x$, $x\ne0$, has asymptotes $x=0$ and $y=0$. It is **self-inverse**: $f^{-1}(x)=\dfrac1x$.`],
    ['Rational functions', R`For $f(x)=\dfrac{ax+b}{cx+d}$:

- **Vertical asymptote:** denominator zero, $x=-\dfrac dc$.
- **Horizontal asymptote:** $y=\dfrac ac$, the value approached for large $|x|$.
- $x$-intercept: numerator zero, $x=-\dfrac ba$. $y$-intercept: $\dfrac bd$.

Sketch the asymptotes as dashed lines first, then the intercepts, then the two branches.`],
    ['Exponential functions (SL 2.9)', R`$f(x)=a^x$ with $a>0$: domain $\mathbb R$, range $y>0$, passes through $(0,1)$, horizontal asymptote $y=0$. Growth if $a>1$ and decay if $0<a<1$. The base $e$ is natural because its gradient at any point equals its height.

$y=ka^x+c$ has asymptote $y=c$ and $y$-intercept $k+c$.`],
    ['Logarithmic functions', R`$f(x)=\log_ax$ is the **inverse** of $a^x$: domain $x>0$, range $\mathbb R$, passes through $(1,0)$, vertical asymptote $x=0$.

$a^{\log_ax}=x$ and $\log_aa^x=x$. Any exponential can be written with base $e$: $a^x=e^{x\ln a}$.`],
    ['Growth and decay models', R`$A(t)=A_0e^{kt}$: $k>0$ grows and $k<0$ decays. Find $k$ from a data point using logs. Doubling time (or half-life) is $\dfrac{\ln2}{|k|}$. If the model is $A_0e^{kt}+c$, it levels off at $c$ in decay, for example cooling toward room temperature.`]
  ],
  traps: [R`Writing an asymptote as a number. It is a line: $x=3$, not $3$.`, R`Drawing a curve that crosses its vertical asymptote.`, R`Forgetting that a vertical shift moves the horizontal asymptote.`, R`Using $k>0$ for decay.`],
  formulas: [[R`x=-\frac dc,\quad y=\frac ac`, R`Asymptotes of $\frac{ax+b}{cx+d}$`, 0], [R`a^x=e^{x\ln a}`, 'Change to base e', 1], [R`\log_aa^x=x=a^{\log_ax}`, 'Inverse pair', 1], [R`t=\frac{\ln2}{|k|}`, 'Doubling time or half-life', 0]],
  examples: [
    [R`Find the asymptotes, intercepts and inverse of $f(x)=\dfrac{2x-6}{x+1}$.`, [R`Vertical asymptote $x=-1$, horizontal asymptote $y=2$.`, R`Intercepts $(3,0)$ and $(0,-6)$.`, R`$x=\dfrac{2y-6}{y+1}\Rightarrow xy+x=2y-6\Rightarrow f^{-1}(x)=\dfrac{x+6}{2-x}$`]],
    [R`Coffee at $85°\text{C}$ cools in a room at $20°\text{C}$ by $T=20+65e^{-kt}$. After 10 minutes it is $55°\text{C}$. Find $k$.`, [R`$35=65e^{-10k}$`, R`$k=\dfrac{\ln\left(\frac{65}{35}\right)}{10}=0.0619\ \text{min}^{-1}$`]]
  ],
  mcq: [
    [R`The horizontal asymptote of $y=\dfrac{3x+1}{2x-5}$ is`, [R`$y=\frac32$`, R`$y=\frac52$`, R`$y=-\frac15$`, R`$y=0$`], 'Ratio of the leading coefficients.'],
    [R`The horizontal asymptote of $y=4\times2^{-x}+3$ is`, [R`$y=3$`, R`$y=0$`, R`$y=4$`, R`$y=7$`], R`$2^{-x}\to0$ as $x\to\infty$.`],
    [R`$f(x)=\ln(x-2)$ has domain`, [R`$x>2$`, R`$x\ge2$`, R`$x>0$`, R`$x\in\mathbb R$`], 'The argument must be positive.'],
    [R`The inverse of $f(x)=e^{2x}$ is`, [R`$\frac12\ln x$`, R`$\ln2x$`, R`$2\ln x$`, R`$e^{-2x}$`], R`$x=e^{2y}\Rightarrow y=\frac12\ln x$.`],
    [R`A population is $P=500e^{0.04t}$ with $t$ in years. Its doubling time is about`, ['17 years', '25 years', '12.5 years', '50 years'], R`$\dfrac{\ln2}{0.04}=17.3$.`],
    [R`Which function is its own inverse?`, [R`$f(x)=\dfrac5x$`, R`$f(x)=5x$`, R`$f(x)=e^x$`, R`$f(x)=x+5$`], R`$\dfrac5{5/x}=x$.`]
  ],
  gen: [
    r => { const a = r.int(2, 9), c = r.int(2, 6), d = r.int(-9, 9) || 4, b = r.int(1, 9); return { q: R`$f(x)=\dfrac{${a}x+${b}}{${c}x${sg(d)}}$. Find the value of $x$ at the vertical asymptote.`, a: -d / c, u: '', tol: 0.01, s: R`$${c}x${sg(d)}=0$, so $x=${n(-d / c)}$.` }; },
    r => { const k = r.int(2, 30) / 100, t = Math.log(2) / k; return { q: R`A quantity follows $A=A_0e^{-${k}t}$, with $t$ in hours. Find the time for it to halve.`, a: t, u: 'h', s: R`$t=\dfrac{\ln2}{${k}}=${n(t)}$` }; },
    r => { const P = r.int(2, 9) * 100, m = r.pick([2, 3, 4]), t = r.int(3, 12), k = Math.log(m) / t; return { q: R`$P=${P}e^{kt}$ and $P=${P * m}$ when $t=${t}$. Find $k$.`, a: k, u: '', s: R`$e^{${t}k}=${m}$, so $k=\dfrac{\ln${m}}{${t}}=${n(k)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`Let $f(x)=\dfrac{4x-1}{x-2}$, $x\ne2$.`, parts: [
      ['Write down the equations of the asymptotes.', 2, R`$x=2$ (A1), $y=4$ (A1).`],
      ['Find the axis intercepts.', 2, R`$\left(\frac14,0\right)$ (A1), $\left(0,\frac12\right)$ (A1).`],
      [R`Find $f^{-1}(x)$.`, 3, R`$x(y-2)=4y-1$ (M1). $y(x-4)=2x-1$ (A1). $f^{-1}(x)=\dfrac{2x-1}{x-4}$ (A1).`]] },
    { p: '2', stem: R`The number of bacteria in a culture is $N(t)=1200e^{kt}$, where $t$ is in hours. After 3 hours there are 2000 bacteria.`, parts: [
      [R`Find $k$.`, 2, R`$e^{3k}=\dfrac{2000}{1200}$ (M1). $k=0.170$ (A1).`],
      ['Find the time taken for the population to reach 10 000.', 2, R`$1200e^{0.17028t}=10000$ (M1). $t=12.5$ hours (A1).`],
      [R`Write $N(t)$ in the form $1200b^t$ and interpret $b$.`, 2, R`$b=e^{0.170}=1.19$ (A1): the population grows by about 19% each hour (A1).`]] }
  ],
  cards: [[R`Vertical asymptote of $\dfrac{ax+b}{cx+d}$`, R`$x=-\dfrac dc$`], [R`Horizontal asymptote of $\dfrac{ax+b}{cx+d}$`, R`$y=\dfrac ac$`], [R`Range of $e^x$`, R`$y>0$`], [R`Domain of $\ln x$`, R`$x>0$`], [R`Point shared by every $a^x$`, R`$(0,1)$`], [R`Write $a^x$ with base $e$`, R`$e^{x\ln a}$`], [R`Half-life of $A_0e^{-kt}$`, R`$\dfrac{\ln2}k$`]]
};

const f4 = {
  notes: [
    ['Solving equations (SL 2.10)', R`Some equations can be solved exactly, others need the calculator. Decide by the paper and by the form.

- **Analytically:** factor, substitute (a hidden quadratic), use logs or identities.
- **Graphically:** plot both sides and find intersections, or plot the difference and find zeros. For $e^x=x+2$ there is no algebraic method at SL.

Always set a sensible window and check for more than one solution.`],
    ['Outside changes move the output (SL 2.11)', R`- $y=f(x)+b$: up by $b$.
- $y=p\,f(x)$: vertical stretch, scale factor $p$.
- $y=-f(x)$: reflection in the $x$-axis.`],
    ['Inside changes move the input, in reverse', R`- $y=f(x-a)$: **right** by $a$.
- $y=f(qx)$: horizontal stretch, scale factor $\dfrac1q$.
- $y=f(-x)$: reflection in the $y$-axis.`],
    ['Combining transformations', R`For $y=p\,f(x-a)+b$: stretch first, then translate. A translation can be written as the vector $\dbinom ab$.

For $f(qx+c)$ factor first: $f\left(q\left(x+\frac cq\right)\right)$ is a horizontal stretch of factor $\frac1q$, then a shift left by $\frac cq$.

Order matters when a stretch and a shift act in the **same** direction.`],
    ['Tracking points and asymptotes', R`Under $y=p\,f(q(x-a))+b$ the point $(x,y)$ moves to $\left(\dfrac xq+a,\ py+b\right)$. Horizontal asymptotes follow the vertical changes and vertical asymptotes follow the horizontal ones.`]
  ],
  traps: [R`Moving $f(x+3)$ to the right. It goes left.`, R`Saying $f(2x)$ is a stretch of factor 2. The factor is $\frac12$.`, R`Writing “squash” or “shift” without details. Use “stretch, scale factor, direction” and “translation by a vector”.`],
  formulas: [[R`y=f(x)+b,\quad y=f(x-a)`, 'Translations up b and right a', 0], [R`y=p\,f(x),\quad y=f(qx)`, 'Vertical stretch p, horizontal stretch 1/q', 0], [R`y=-f(x),\quad y=f(-x)`, 'Reflections in the x-axis and y-axis', 0]],
  examples: [
    [R`Describe the transformations that take $y=x^2$ to $y=3(x+2)^2-5$.`, ['Vertical stretch with scale factor 3.', R`Translation by the vector $\dbinom{-2}{-5}$.`]],
    [R`The point $(6,-4)$ is on $y=f(x)$. Find its image on $y=\frac12f(3x)+1$.`, [R`$x$: divide by 3 to get 2.`, R`$y$: $\frac12\times(-4)+1=-1$`, R`Image: $(2,-1)$`]]
  ],
  mcq: [
    [R`$y=f(x)$ is translated 4 left and 1 up. The new equation is`, [R`$y=f(x+4)+1$`, R`$y=f(x-4)+1$`, R`$y=f(x+1)+4$`, R`$y=f(x+4)-1$`], 'Inside changes act in reverse.'],
    [R`The graph of $y=f(2x)$ is obtained from $y=f(x)$ by a horizontal stretch of scale factor`, [R`$\frac12$`, R`$2$`, R`$-2$`, R`$4$`], R`$x$-coordinates are divided by 2.`],
    [R`$f$ has a maximum at $(3,5)$. Then $y=-f(x)$ has`, [R`a minimum at $(3,-5)$`, R`a maximum at $(-3,5)$`, R`a minimum at $(-3,5)$`, R`a maximum at $(3,-5)$`], R`Reflection in the $x$-axis.`],
    [R`$f$ has horizontal asymptote $y=2$. The horizontal asymptote of $y=3f(x)-1$ is`, [R`$y=5$`, R`$y=6$`, R`$y=1$`, R`$y=2$`], R`$3\times2-1$.`],
    [R`How many solutions does $e^{-x}=\ln x$ have?`, ['1', '0', '2', 'Infinitely many'], 'One curve falls and the other rises, so they cross once.']
  ],
  gen: [
    r => { const x = r.int(-6, 6), y = r.int(-6, 6), a = r.int(-5, 5) || 2, b = r.int(-5, 5) || 3, p = r.pick([2, 3, -1, -2]); return { q: R`$(${x},${y})$ lies on $y=f(x)$. Find the $y$-coordinate of its image on $y=${p === -1 ? '-' : p}f(x${sg(-a)})${sg(b)}$.`, a: p * y + b, u: '', tol: 0, s: R`$${p}\times${par(y)}${sg(b)}=${p * y + b}$` }; },
    r => { const x = r.int(-6, 6) * 2, y = r.int(-6, 6), q = 2, a = r.int(-4, 4) || 1; return { q: R`$(${x},${y})$ lies on $y=f(x)$. Find the $x$-coordinate of its image on $y=f(${q}(x${sg(-a)}))$.`, a: x / q + a, u: '', tol: 0, s: R`$\dfrac{${x}}${q}${sg(a)}=${x / q + a}$` }; },
    r => { const c = r.int(2, 9); let x = Math.log(c + 2); for (let i = 0; i < 60; i++) x = Math.log(x + c); return { q: R`Use a graphing calculator to find the positive solution of $e^x=x+${c}$.`, a: x, u: '', tol: 0.006, s: R`Intersection of $y=e^x$ and $y=x+${c}$: $x=${n(x)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`The graph of $y=f(x)$ has a minimum at $(2,-3)$ and a horizontal asymptote $y=1$.`, parts: [
      [R`Write down the coordinates of the minimum of $y=f(x+5)+4$.`, 2, R`$(-3,1)$ (A1)(A1).`],
      [R`Find the coordinates of the corresponding point on $y=-2f(x)$ and state whether it is a maximum or a minimum.`, 3, R`$(2,6)$ (A1)(A1), maximum (A1).`],
      [R`Write down the equation of the horizontal asymptote of $y=-2f(x)$.`, 1, R`$y=-2$ (A1).`]] },
    { p: '2', stem: R`Consider $f(x)=\ln(x+3)$ and $g(x)=x^2-2$.`, parts: [
      [R`Solve $f(x)=g(x)$.`, 3, R`Intersection of graphs (M1). $x=-1.54$ (A1), $x=1.89$ (A1).`],
      [R`Hence solve $f(x)>g(x)$.`, 1, R`$-1.54<x<1.89$ (A1).`],
      [R`The graph of $f$ is obtained by translating $y=\ln x$. Write down the translation vector.`, 1, R`$\dbinom{-3}0$ (A1).`]] }
  ],
  cards: [[R`$y=f(x-a)$`, R`Translation right by $a$`], [R`$y=f(qx)$`, R`Horizontal stretch, scale factor $\frac1q$`], [R`$y=p\,f(x)$`, R`Vertical stretch, scale factor $p$`], [R`$y=f(-x)$`, R`Reflection in the $y$-axis`], [R`$y=-f(x)$`, R`Reflection in the $x$-axis`], ['Two ways to solve f(x) = g(x) on a calculator', 'Find the intersections of both graphs, or the zeros of f(x) − g(x).']]
};
export default { f1, f2, f3, f4 };
