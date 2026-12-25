import { sci as n } from '../core/rich.js';
const R = String.raw, sg = a => a < 0 ? `-${Math.abs(a)}` : `+${a}`, par = a => a < 0 ? `(${a})` : `${a}`, co = a => a === 1 ? '' : a === -1 ? '-' : a;

const k1 = {
  notes: [
    ['Limits and the idea of a derivative (SL 5.1)', R`A **limit** is the value a function gets closer and closer to. You can estimate it from a table or graph.

The gradient of a chord between two points on a curve approaches the gradient of the **tangent** as the points move together. That limit is the derivative: the **instantaneous rate of change**.

Notation: $f'(x)$, $\dfrac{dy}{dx}$, $\dfrac{ds}{dt}$.`],
    ['The power rule (SL 5.3)', R`$f(x)=ax^n\Rightarrow f'(x)=anx^{n-1}$ for integer $n$ (and rational $n$ in SL 5.6). Constants vanish, and you differentiate term by term.

Rewrite first: $\dfrac3{x^2}=3x^{-2}$, $\sqrt x=x^{\frac12}$, $\dfrac{x^3+2}x=x^2+2x^{-1}$.`],
    ['Tangents and normals (SL 5.4)', R`At $x=a$:

1. Find the point $(a,f(a))$.
2. Find the gradient $m=f'(a)$.
3. Tangent: $y-f(a)=m(x-a)$.
4. Normal: same point with gradient $-\dfrac1m$.

If $m=0$ the tangent is horizontal and the normal is the vertical line $x=a$.`],
    ['Going backward from a gradient', R`“Find the point where the tangent is parallel to $y=5x-1$” means solve $f'(x)=5$. Then find $y$ from the original function $f$, not from $f'$.`]
  ],
  traps: [R`Putting $x$ into $f'$ to get the $y$-coordinate. Use $f$.`, R`Differentiating $\dfrac1{x^2}$ as $\dfrac1{2x}$. Rewrite it as $x^{-2}$ first.`, R`Leaving $x$ in the gradient of a tangent. Substitute the number.`],
  formulas: [[R`f(x)=x^n\Rightarrow f'(x)=nx^{n-1}`, 'Derivative of a power', 1], [R`y-f(a)=f'(a)(x-a)`, 'Equation of the tangent', 0], [R`m_\text{normal}=-\frac1{f'(a)}`, 'Gradient of the normal', 0]],
  examples: [
    [R`Find the tangent to $y=x^3-4x$ at $x=2$.`, [R`Point: $y=8-8=0$, so $(2,0)$.`, R`$\dfrac{dy}{dx}=3x^2-4=8$`, R`$y=8(x-2)=8x-16$`]],
    [R`Find the normal to $y=\dfrac6x$ at $x=3$.`, [R`Point $(3,2)$. $\dfrac{dy}{dx}=-\dfrac6{x^2}=-\dfrac23$`, R`Normal gradient $\dfrac32$: $y-2=\frac32(x-3)$, so $y=\frac32x-\frac52$.`]]
  ],
  mcq: [
    [R`The derivative of $4x^3-\dfrac2x$ is`, [R`$12x^2+\dfrac2{x^2}$`, R`$12x^2-\dfrac2{x^2}$`, R`$12x^2-2$`, R`$12x^2+2x$`], R`$-2x^{-1}\to2x^{-2}$.`],
    [R`The gradient of $y=x^2-6x$ at $x=1$ is`, ['−4', '−5', '2', '−6'], R`$2x-6$.`],
    [R`The curve $y=x^2+3x$ has gradient 7 at`, [R`$(2,10)$`, R`$(2,7)$`, R`$(5,40)$`, R`$(7,70)$`], R`$2x+3=7\Rightarrow x=2$, $y=10$.`],
    [R`The tangent at $P$ has gradient $\dfrac25$. The normal at $P$ has gradient`, [R`$-\frac52$`, R`$\frac52$`, R`$-\frac25$`, R`$\frac25$`], 'Negative reciprocal.'],
    [R`$\displaystyle\lim_{x\to2}\dfrac{x^2-4}{x-2}$ equals`, ['4', '0', '2', 'It does not exist'], R`$\dfrac{(x-2)(x+2)}{x-2}=x+2\to4$.`],
    [R`If $f'(3)=0$, the tangent at $x=3$ is`, ['horizontal', 'vertical', R`the line $y=3$ always`, R`the line $x=3$`], R`It is $y=f(3)$.`]
  ],
  gen: [
    r => { const a = r.int(1, 5), b = r.int(-7, 7) || 2, c = r.int(-9, 9) || 5, x = r.int(-3, 4), v = 3 * a * x * x + 2 * b * x + c; return { q: R`$f(x)=${co(a)}x^3${b === 1 ? '+' : b === -1 ? '-' : sg(b)}x^2${c === 1 ? '+' : c === -1 ? '-' : sg(c)}x$. Find $f'(${x})$.`, a: v, u: '', tol: 0, s: R`$f'(x)=${3 * a}x^2${sg(2 * b)}x${sg(c)}$, so $f'(${x})=${v}$` }; },
    r => { const k = r.int(1, 9) * 2, x = r.pick([1, 2, 4, 5]), v = -k / x / x; return { q: R`Find the gradient of $y=\dfrac{${k}}x$ at $x=${x}$.`, a: v, u: '', s: R`$\dfrac{dy}{dx}=-\dfrac{${k}}{x^2}=${n(v)}$` }; },
    r => { const a = r.int(1, 4), b = r.int(-8, 8) || 3, x = r.int(1, 5), m = 2 * a * x + b, y = a * x * x + b * x; return { q: R`Find the $y$-intercept of the tangent to $y=${co(a)}x^2${b === 1 ? '+' : b === -1 ? '-' : sg(b)}x$ at $x=${x}$.`, a: y - m * x, u: '', tol: 0, s: R`Gradient $${m}$, point $(${x},${y})$: $y=${m}x${sg(y - m * x)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`Let $f(x)=x^2-\dfrac{16}x$, $x\ne0$.`, parts: [
      [R`Find $f'(x)$.`, 2, R`$2x+\dfrac{16}{x^2}$ (A1)(A1).`],
      [R`Find the equation of the normal to the curve at $x=2$.`, 4, R`$f(2)=-4$ (A1). $f'(2)=8$ (A1). Normal gradient $-\frac18$ (M1). $y+4=-\frac18(x-2)$ (A1).`],
      ['Find the coordinates of the point where the tangent is horizontal.', 3, R`$2x^3=-16$ (M1). $x=-2$ (A1). $(-2,12)$ (A1).`]] }
  ],
  cards: [['What does a derivative measure?', 'The instantaneous rate of change: the gradient of the tangent.'], [R`$\dfrac d{dx}(x^n)$`, R`$nx^{n-1}$`], ['Gradient of a normal', R`$-\dfrac1{f'(a)}$`], [R`Rewrite $\dfrac5{x^3}$ to differentiate`, R`$5x^{-3}$`], ['Tangent equation', R`$y-f(a)=f'(a)(x-a)$`], ['Tangent parallel to y = mx + c means', R`$f'(x)=m$`]]
};

const k2 = {
  notes: [
    ['Standard derivatives (SL 5.6)', R`- $\dfrac d{dx}\sin x=\cos x$
- $\dfrac d{dx}\cos x=-\sin x$
- $\dfrac d{dx}e^x=e^x$
- $\dfrac d{dx}\ln x=\dfrac1x$
- $\dfrac d{dx}x^n=nx^{n-1}$ for rational $n$

The trig results need $x$ in **radians**.`],
    ['Chain rule', R`For a function inside a function: $\dfrac{dy}{dx}=\dfrac{dy}{du}\times\dfrac{du}{dx}$. In words: differentiate the outside, keep the inside, then multiply by the derivative of the inside.

Example: $(3x^2+1)^5\to5(3x^2+1)^4\times6x=30x(3x^2+1)^4$.`],
    ['Product rule', R`$y=uv\Rightarrow\dfrac{dy}{dx}=u\dfrac{dv}{dx}+v\dfrac{du}{dx}$.

Example: $x^2e^x\to x^2e^x+2xe^x=xe^x(x+2)$.`],
    ['Quotient rule', R`$y=\dfrac uv\Rightarrow\dfrac{dy}{dx}=\dfrac{v\dfrac{du}{dx}-u\dfrac{dv}{dx}}{v^2}$. The order on top matters.`],
    ['Which rule first?', R`Look at the **last** operation you would do when evaluating. Multiply → product. Divide → quotient. A function applied to an expression → chain. Many questions need two rules: in $x\sin3x$ use the product rule, with the chain rule inside.`]
  ],
  traps: [R`Forgetting the inner derivative in $\sin3x$, which gives $3\cos3x$.`, R`Thinking $(uv)'=u'v'$.`, R`Getting the sign wrong for $\cos x$.`, R`Bringing down the exponent for $e^{2x}$. It is $2e^{2x}$, not $2xe^{2x-1}$.`],
  formulas: [[R`y=g(u),\ u=f(x)\Rightarrow\frac{dy}{dx}=\frac{dy}{du}\times\frac{du}{dx}`, 'Chain rule', 1], [R`y=uv\Rightarrow\frac{dy}{dx}=u\frac{dv}{dx}+v\frac{du}{dx}`, 'Product rule', 1], [R`y=\frac uv\Rightarrow\frac{dy}{dx}=\frac{v\frac{du}{dx}-u\frac{dv}{dx}}{v^2}`, 'Quotient rule', 1], [R`(\sin x)'=\cos x,\quad(\cos x)'=-\sin x`, 'Trig derivatives', 1], [R`(e^x)'=e^x,\quad(\ln x)'=\frac1x`, 'Exponential and log derivatives', 1]],
  examples: [
    [R`Differentiate $y=x^2\ln(3x)$.`, [R`Product rule with $u=x^2$, $v=\ln3x$.`, R`$v'=\dfrac3{3x}=\dfrac1x$`, R`$y'=x^2\times\dfrac1x+2x\ln3x=x+2x\ln(3x)$`]],
    [R`Find the gradient of $y=\dfrac{e^{2x}}{x+1}$ at $x=0$.`, [R`$y'=\dfrac{(x+1)2e^{2x}-e^{2x}}{(x+1)^2}$`, R`At $x=0$: $\dfrac{2-1}1=1$`]]
  ],
  mcq: [
    [R`$\dfrac d{dx}\cos(5x)$ is`, [R`$-5\sin(5x)$`, R`$5\sin(5x)$`, R`$-\sin(5x)$`, R`$-5\cos(5x)$`], 'Chain rule with inner derivative 5.'],
    [R`$\dfrac d{dx}\ln(x^2+1)$ is`, [R`$\dfrac{2x}{x^2+1}$`, R`$\dfrac1{x^2+1}$`, R`$\dfrac1{2x}$`, R`$2x\ln(x^2+1)$`], R`$\dfrac{f'}f$.`],
    [R`$\dfrac d{dx}(xe^x)$ is`, [R`$e^x(x+1)$`, R`$e^x$`, R`$xe^x$`, R`$xe^{x-1}$`], 'Product rule.'],
    [R`$\dfrac d{dx}\sqrt{4x+1}$ is`, [R`$\dfrac2{\sqrt{4x+1}}$`, R`$\dfrac1{2\sqrt{4x+1}}$`, R`$\dfrac4{\sqrt{4x+1}}$`, R`$2\sqrt{4x+1}$`], R`$\frac12(4x+1)^{-\frac12}\times4$.`],
    [R`$h(x)=f(g(x))$ with $g(1)=2$, $g'(1)=3$ and $f'(2)=5$. $h'(1)$ is`, ['15', '10', '6', '8'], R`$f'(g(1))\times g'(1)$.`],
    [R`$\dfrac d{dx}\left(\dfrac{\sin x}x\right)$ is`, [R`$\dfrac{x\cos x-\sin x}{x^2}$`, R`$\dfrac{\sin x-x\cos x}{x^2}$`, R`$\cos x$`, R`$\dfrac{x\cos x+\sin x}{x^2}$`], 'Quotient rule: bottom × derivative of top first.']
  ],
  gen: [
    r => { const a = r.int(2, 5), b = r.int(-4, 5) || 1, k = r.int(3, 5), v = k * (a + b) ** (k - 1) * a; return { q: R`$y=(${a}x${sg(b)})^{${k}}$. Find $\dfrac{dy}{dx}$ at $x=1$.`, a: v, u: '', tol: 0, s: R`$${k}(${a}x${sg(b)})^{${k - 1}}\times${a}$; at $x=1$: $${k}\times${par(a + b)}^{${k - 1}}\times${a}=${v}$` }; },
    r => { const a = r.int(2, 6), x = r.int(1, 9) / 10, v = Math.exp(a * x) * (1 + a * x); return { q: R`$f(x)=xe^{${a}x}$. Find $f'(${x})$.`, a: v, u: '', s: R`$f'(x)=e^{${a}x}(1+${a}x)$, so $f'(${x})=${n(v)}$` }; },
    r => { const a = r.int(2, 6), x = r.int(1, 12) / 10, v = a * Math.cos(a * x); return { q: R`$f(x)=\sin(${a}x)$. Find $f'(${x})$ (radians).`, a: v, u: '', s: R`$f'(x)=${a}\cos(${a}x)$, so $f'(${x})=${n(v)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`Let $f(x)=\dfrac{\ln x}{x^2}$, $x>0$.`, parts: [
      [R`Show that $f'(x)=\dfrac{1-2\ln x}{x^3}$.`, 3, R`$\dfrac{x^2\times\frac1x-2x\ln x}{x^4}$ (M1)(A1). Cancel $x$ to reach the given result (A1).`],
      [R`Find the exact value of $x$ for which $f'(x)=0$.`, 2, R`$\ln x=\frac12$ (M1). $x=\sqrt e$ (A1).`],
      [R`Find the gradient of the curve at $x=1$ and hence the equation of the tangent there.`, 2, R`$f'(1)=1$ (A1). $y=x-1$ (A1).`]] },
    { p: '1', stem: R`Given that $g(x)=e^{-x}\sin2x$:`, parts: [
      [R`Find $g'(x)$.`, 3, R`Product rule (M1). $-e^{-x}\sin2x+2e^{-x}\cos2x$ (A1)(A1).`],
      [R`Show that $\tan2x=2$ at the stationary points.`, 2, R`$e^{-x}(2\cos2x-\sin2x)=0$ and $e^{-x}\ne0$ (R1). $\sin2x=2\cos2x\Rightarrow\tan2x=2$ (A1).`]] }
  ],
  cards: [[R`$\dfrac d{dx}\sin ax$`, R`$a\cos ax$`], [R`$\dfrac d{dx}\cos ax$`, R`$-a\sin ax$`], [R`$\dfrac d{dx}e^{ax}$`, R`$ae^{ax}$`], [R`$\dfrac d{dx}\ln f(x)$`, R`$\dfrac{f'(x)}{f(x)}$`], ['Product rule', R`$uv'+vu'$`], ['Quotient rule', R`$\dfrac{vu'-uv'}{v^2}$`], ['Chain rule in words', 'Derivative of the outside (inside unchanged) times derivative of the inside.']]
};

const k3 = {
  notes: [
    ['Increasing and decreasing (SL 5.2)', R`- $f'(x)>0$: increasing
- $f'(x)<0$: decreasing
- $f'(x)=0$: stationary point

To sketch $f'$ from $f$: where $f$ has a maximum or minimum, $f'$ crosses zero. Where $f$ is steepest, $f'$ has a maximum or minimum.`],
    ['Second derivative (SL 5.7)', R`$f''(x)$ or $\dfrac{d^2y}{dx^2}$ is the rate of change of the gradient.

- $f''(x)>0$: concave **up** (like a cup)
- $f''(x)<0$: concave **down**`],
    ['Testing stationary points (SL 5.8)', R`At $f'(a)=0$:

- $f''(a)>0$: local **minimum**
- $f''(a)<0$: local **maximum**
- $f''(a)=0$: no decision; check the sign of $f'$ on each side.

For the greatest or least value on a closed interval, also check the **endpoints**.`],
    ['Points of inflection', R`A point where concavity **changes**. Need $f''(x)=0$ **and** a change of sign of $f''$. For $y=x^4$, $f''(0)=0$ but there is no inflection.`],
    ['Optimization', R`1. Draw it and name the variables.
2. Write the quantity to optimize.
3. Use the condition to leave only **one** variable.
4. Differentiate, set equal to zero, solve.
5. Justify the maximum or minimum and answer the question asked, with units.`]
  ],
  traps: [R`Claiming an inflection from $f''=0$ alone.`, R`Finding $x$ and forgetting to calculate the maximum value itself.`, R`Mixing the test: positive second derivative means **minimum**.`, R`Not rejecting values that make no sense, such as a negative length.`],
  formulas: [[R`f'(a)=0,\ f''(a)>0`, 'Local minimum', 0], [R`f'(a)=0,\ f''(a)<0`, 'Local maximum', 0], [R`f''(x)=0\ \text{and changes sign}`, 'Point of inflection', 0]],
  examples: [
    [R`Find and classify the stationary points of $f(x)=x^3-6x^2+9x+1$.`, [R`$f'(x)=3x^2-12x+9=3(x-1)(x-3)$`, R`$f''(x)=6x-12$: $f''(1)=-6<0$ and $f''(3)=6>0$.`, R`Maximum $(1,5)$, minimum $(3,1)$, inflection $(2,3)$.`]],
    [R`An open box with a square base has volume $32\ \text{m}^3$. Find the least surface area.`, [R`$x^2h=32\Rightarrow h=\dfrac{32}{x^2}$`, R`$A=x^2+4xh=x^2+\dfrac{128}x$`, R`$A'=2x-\dfrac{128}{x^2}=0\Rightarrow x=4$`, R`$A''=2+\dfrac{256}{x^3}>0$, so it is a minimum: $A=48\ \text{m}^2$.`]]
  ],
  mcq: [
    [R`$f'(2)=0$ and $f''(2)=-3$. At $x=2$ the graph has`, ['a local maximum', 'a local minimum', 'a point of inflection', 'a zero'], 'Concave down at a stationary point.'],
    [R`$f(x)=x^2-8x$ is decreasing for`, [R`$x<4$`, R`$x>4$`, R`$0<x<8$`, R`$x<8$`], R`$2x-8<0$.`],
    [R`The graph of $f'$ crosses the $x$-axis from positive to negative at $x=5$. Then $f$ has`, [R`a local maximum at $x=5$`, R`a local minimum at $x=5$`, R`a root at $x=5$`, R`an inflection at $x=5$`], 'Increasing then decreasing.'],
    [R`$y=x^3-3x^2+4$ has a point of inflection at`, [R`$x=1$`, R`$x=0$`, R`$x=2$`, R`$x=-1$`], R`$6x-6=0$ and the sign changes.`],
    [R`The graph of $f$ is concave up on an interval. On that interval`, [R`$f'$ is increasing`, R`$f$ is increasing`, R`$f'$ is positive`, R`$f''$ is negative`], R`$f''>0$ means $f'$ increases.`],
    [R`The maximum of $x(10-x)$ is`, ['25', '5', '10', '50'], R`At $x=5$. The question asks for the value, not $x$.`]
  ],
  gen: [
    r => { const p = r.int(-3, 2), q = p + r.int(1, 3) * 2, m = (p + q) / 2; const b = -3 * (p + q) / 2, c = 3 * p * q; return { q: R`$f(x)=x^3${b ? sg(b) + 'x^2' : ''}${c ? sg(c) + 'x' : ''}$ has a local minimum. Find its $x$-coordinate.`, a: q, u: '', tol: 0, s: R`$f'(x)=3(x${sg(-p)})(x${sg(-q)})$. $f''(${q})>0$, so the minimum is at $x=${q}$ (inflection at $x=${m}$).`.replace(/\(x-0\)|\(x\+0\)/g, 'x').replace('x+0', 'x') }; },
    r => { const P = r.int(5, 40) * 4; return { q: R`A rectangle has perimeter ${P} cm. Find its greatest possible area.`, a: (P / 4) ** 2, u: 'cm²', tol: 0, s: R`$A=x(${P / 2}-x)$, $A'=${P / 2}-2x=0$, so $x=${P / 4}$ and $A=${(P / 4) ** 2}\ \text{cm}^2$.` }; },
    r => { const a = r.int(1, 9), k = r.pick([1, 4, 9, 16, 25]), x = Math.sqrt(k); return { q: R`Find the minimum value of $f(x)=${co(a)}x+\dfrac{${a * k}}x$ for $x>0$.`, a: 2 * a * x, u: '', tol: 0, s: R`$f'(x)=${a}-\dfrac{${a * k}}{x^2}=0$, so $x=${x}$ and $f(${x})=${2 * a * x}$.` }; }
  ],
  exam: [
    { p: '1', stem: R`Let $f(x)=x^4-4x^3$.`, parts: [
      ['Find the coordinates of the stationary points.', 4, R`$f'(x)=4x^3-12x^2$ (A1) $=4x^2(x-3)$ (M1). $(0,0)$ (A1) and $(3,-27)$ (A1).`],
      [R`Find the $x$-coordinates of the points of inflection, justifying your answer.`, 4, R`$f''(x)=12x^2-24x$ (A1) $=0$: $x=0,\ 2$ (A1). $f''$ changes from positive to negative at 0 and from negative to positive at 2 (R1)(R1).`],
      [R`Write down the interval on which $f$ is concave down.`, 1, R`$0<x<2$ (A1).`]] },
    { p: '2', stem: R`A closed cylindrical can must hold $500\ \text{cm}^3$. Its radius is $r$ cm.`, parts: [
      [R`Show that its surface area is $A=2\pi r^2+\dfrac{1000}r$.`, 3, R`$h=\dfrac{500}{\pi r^2}$ (A1). $A=2\pi r^2+2\pi rh$ (M1). Substitute (A1).`],
      [R`Find $\dfrac{dA}{dr}$.`, 2, R`$4\pi r-\dfrac{1000}{r^2}$ (A1)(A1).`],
      ['Hence find the radius that minimizes the surface area, and the minimum area.', 3, R`$4\pi r^3=1000$ (M1). $r=4.30\ \text{cm}$ (A1). $A=349\ \text{cm}^2$ (A1).`]] }
  ],
  cards: [[R`$f'(x)>0$ means`, R`$f$ is increasing.`], ['Second derivative test: minimum', R`$f'(a)=0$ and $f''(a)>0$`], ['Second derivative test: maximum', R`$f'(a)=0$ and $f''(a)<0$`], ['Point of inflection needs…', R`$f''=0$ and a change of sign of $f''$.`], ['Concave up', R`$f''(x)>0$`], ['Where else can a greatest value occur on [a, b]?', 'At an endpoint.']]
};

const k4 = {
  notes: [
    ['Integration reverses differentiation (SL 5.5)', R`$\displaystyle\int x^n\,dx=\dfrac{x^{n+1}}{n+1}+C$ for $n\ne-1$. Always include $+C$ in an indefinite integral.

If you know one point on the curve (a **boundary condition**), substitute it to find $C$.`],
    ['Standard integrals (SL 5.10)', R`- $\displaystyle\int\frac1x\,dx=\ln|x|+C$
- $\displaystyle\int\sin x\,dx=-\cos x+C$
- $\displaystyle\int\cos x\,dx=\sin x+C$
- $\displaystyle\int e^x\,dx=e^x+C$

If $x$ is replaced by $ax+b$, integrate as usual and **divide by $a$**: $\displaystyle\int\cos(3x)\,dx=\tfrac13\sin3x+C$.`],
    ['Reverse chain rule and substitution', R`Look for a function next to its own derivative: $\displaystyle\int kg'(x)f(g(x))\,dx$.

For $\displaystyle\int2x(x^2+1)^4\,dx$ let $u=x^2+1$, $du=2x\,dx$: $\displaystyle\int u^4\,du=\dfrac{(x^2+1)^5}5+C$.

With limits, either change them to $u$-values or change back to $x$ before substituting.`],
    ['Definite integrals (SL 5.11)', R`$\displaystyle\int_a^bf'(x)\,dx=f(b)-f(a)$. No $+C$ is needed. Constants come outside, and $\displaystyle\int_a^b+\int_b^c=\int_a^c$.`],
    ['Areas', R`- Above the $x$-axis: $\displaystyle\int_a^by\,dx$.
- Below the axis the integral is **negative**. For total area use $\displaystyle\int_a^b|y|\,dx$ or split at the roots.
- Between two curves: $\displaystyle\int_a^b(\text{top}-\text{bottom})\,dx$, with limits at the intersections.`]
  ],
  traps: [R`Forgetting $+C$.`, R`Multiplying by $a$ instead of dividing for $\int e^{ax}dx$.`, R`Giving a negative area, or letting parts above and below cancel.`, R`Keeping the old limits after changing to $u$.`],
  formulas: [[R`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C,\ n\ne-1`, 'Integral of a power', 1], [R`\int\frac1x\,dx=\ln|x|+C`, 'Integral of 1/x', 1], [R`\int\sin x\,dx=-\cos x+C,\quad\int\cos x\,dx=\sin x+C`, 'Trig integrals', 1], [R`\int e^x\,dx=e^x+C`, 'Integral of e^x', 1], [R`A=\int_a^b|y|\,dx`, 'Area between a curve and the x-axis', 1], [R`A=\int_a^b(f(x)-g(x))\,dx`, 'Area between two curves, f above g', 0]],
  examples: [
    [R`$f'(x)=6x^2-4$ and $f(1)=3$. Find $f(x)$.`, [R`$f(x)=2x^3-4x+C$`, R`$3=2-4+C\Rightarrow C=5$`, R`$f(x)=2x^3-4x+5$`]],
    [R`Find the area enclosed by $y=x^2$ and $y=2x+3$.`, [R`$x^2-2x-3=0\Rightarrow x=-1,\ 3$`, R`$\displaystyle\int_{-1}^3(2x+3-x^2)\,dx=\left[x^2+3x-\tfrac{x^3}3\right]_{-1}^3$`, R`$=9-\left(1-3+\tfrac13\right)=\dfrac{32}3$`]]
  ],
  mcq: [
    [R`$\displaystyle\int e^{4x}\,dx$ is`, [R`$\frac14e^{4x}+C$`, R`$4e^{4x}+C$`, R`$e^{4x}+C$`, R`$\dfrac{e^{4x+1}}{4x+1}+C$`], 'Divide by the inner coefficient.'],
    [R`$\displaystyle\int_1^e\frac3x\,dx$ equals`, ['3', R`$3e$`, R`$e$`, '0'], R`$3(\ln e-\ln1)$.`],
    [R`$\displaystyle\int_0^4f(x)\,dx=10$ and $\displaystyle\int_0^1f(x)\,dx=3$. $\displaystyle\int_1^4f(x)\,dx$ is`, ['7', '13', '30', R`$\frac{10}3$`], 'Split the interval.'],
    [R`$\displaystyle\int_0^{2\pi}\sin x\,dx$ is`, ['0', '4', '2', '−2'], 'Equal parts above and below cancel. The area would be 4.'],
    [R`$\displaystyle\int x\cos(x^2)\,dx$ is`, [R`$\frac12\sin(x^2)+C$`, R`$2\sin(x^2)+C$`, R`$-\frac12\sin(x^2)+C$`, R`$\frac{x^2}2\sin(x^2)+C$`], R`$u=x^2$, $du=2x\,dx$.`],
    [R`$\displaystyle\int(2x-1)^3\,dx$ is`, [R`$\dfrac{(2x-1)^4}8+C$`, R`$\dfrac{(2x-1)^4}4+C$`, R`$6(2x-1)^2+C$`, R`$\dfrac{(2x-1)^4}2+C$`], R`Divide by $4\times2$.`]
  ],
  gen: [
    r => { const a = r.int(1, 6), b = r.int(-5, 6), lo = r.int(0, 2), hi = lo + r.int(1, 3), F = x => a * x ** 3 / 3 + b * x, v = F(hi) - F(lo); return { q: R`Evaluate $\displaystyle\int_{${lo}}^{${hi}}(${co(a)}x^2${b ? sg(b) : ''})\,dx$.`, a: v, u: '', tol: 0.005, s: R`$\left[\dfrac{${co(a)}x^3}3${b ? (b === 1 ? '+' : b === -1 ? '-' : sg(b)) + 'x' : ''}\right]_{${lo}}^{${hi}}=${+v.toFixed(3)}$` }; },
    r => { const p = r.int(1, 4), q = p + r.int(1, 5), A = (q - p) ** 3 / 6; return { q: R`Find the area enclosed by $y=x^2-${p + q}x+${p * q}$ and the $x$-axis.`, a: A, u: '', tol: 0.005, s: R`Roots $${p}$ and $${q}$: $\left|\displaystyle\int_{${p}}^{${q}}(x-${p})(x-${q})\,dx\right|=${n(A)}$` }; },
    r => { const a = r.int(2, 5), b = r.int(1, 9) / 10, v = (Math.exp(a * b) - 1) / a; return { q: R`Evaluate $\displaystyle\int_0^{${b}}e^{${a}x}\,dx$.`, a: v, u: '', s: R`$\frac1${a}\left(e^{${n(a * b)}}-1\right)=${n(v)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`Consider $\displaystyle\int_0^2\dfrac{6x}{x^2+4}\,dx$.`, parts: [
      [R`Use the substitution $u=x^2+4$ to write the integral in terms of $u$.`, 3, R`$du=2x\,dx$ (M1). Limits 4 and 8 (A1). $\displaystyle\int_4^8\dfrac3u\,du$ (A1).`],
      ['Hence find its exact value.', 2, R`$3(\ln8-\ln4)$ (M1) $=3\ln2$ (A1).`]] },
    { p: '2', stem: R`Let $f(x)=x^3-5x^2+4x$ for $0\le x\le4$.`, parts: [
      [R`Find the $x$-intercepts of the graph.`, 2, R`$x(x-1)(x-4)=0$ (M1). $x=0,1,4$ (A1).`],
      [R`Find $\displaystyle\int_0^4f(x)\,dx$.`, 1, R`$-10.7$ (A1).`],
      ['Find the total area enclosed by the graph and the x-axis.', 3, R`$\displaystyle\int_0^4|f(x)|\,dx$ (M1)(A1) $=11.8$ (A1).`],
      ['Explain why the answers to the last two parts differ.', 1, 'Part of the graph is below the axis, where the integral counts as negative (R1).']] }
  ],
  cards: [[R`$\displaystyle\int x^n\,dx$`, R`$\dfrac{x^{n+1}}{n+1}+C$, $n\ne-1$`], [R`$\displaystyle\int\dfrac1x\,dx$`, R`$\ln|x|+C$`], [R`$\displaystyle\int\sin ax\,dx$`, R`$-\frac1a\cos ax+C$`], [R`$\displaystyle\int e^{ax+b}\,dx$`, R`$\frac1ae^{ax+b}+C$`], ['Area between two curves', R`$\int(\text{top}-\text{bottom})\,dx$ between the intersections`], ['Why can a definite integral be negative?', 'More of the region is below the x-axis than above.'], ['How do you find C?', 'Substitute a known point (boundary condition).']]
};

const k5 = {
  notes: [
    ['The chain of motion (SL 5.9)', R`Displacement $s$, velocity $v$, acceleration $a$:

$$v=\frac{ds}{dt},\qquad a=\frac{dv}{dt}=\frac{d^2s}{dt^2}$$

Differentiate to go from $s$ to $v$ to $a$. Integrate to go back, using the starting values to find each constant.`],
    ['Displacement and distance', R`- Change in displacement from $t_1$ to $t_2$: $\displaystyle\int_{t_1}^{t_2}v\,dt$
- Total **distance**: $\displaystyle\int_{t_1}^{t_2}|v|\,dt$

They differ only if the particle changes direction. On Paper 1, split the integral where $v=0$. On Paper 2, integrate $|v|$ with the calculator.`],
    ['Reading the signs', R`- At rest: $v=0$.
- Changes direction: $v=0$ **and** $v$ changes sign.
- Moving right (or up): $v>0$.
- **Speeding up** when $v$ and $a$ have the same sign; slowing down when they have opposite signs.
- Speed is $|v|$.`],
    ['Typical questions', R`“Initially” means $t=0$. “Maximum velocity” means $a=0$ (or an endpoint). “Farthest from the origin” means compare $|s|$ where $v=0$ and at the endpoints. “Returns to the start” means $s(t)=s(0)$.`]
  ],
  traps: [R`Using $\int v\,dt$ for distance when the particle turns around.`, R`Forgetting the constant of integration, especially when $s(0)\ne0$.`, R`Thinking negative acceleration always means slowing down.`],
  formulas: [[R`a=\frac{dv}{dt}=\frac{d^2s}{dt^2}`, 'Acceleration', 1], [R`\text{distance}=\int_{t_1}^{t_2}|v(t)|\,dt`, 'Distance traveled', 1], [R`\text{displacement}=\int_{t_1}^{t_2}v(t)\,dt`, 'Displacement', 1], [R`v=\frac{ds}{dt}`, 'Velocity', 0]],
  examples: [
    [R`A particle has $v(t)=3t^2-12t+9$ for $0\le t\le4$ and starts at $s=2$. Find when it is at rest, its displacement function, and the total distance.`, [R`$3(t-1)(t-3)=0$: at rest at $t=1$ and $t=3$.`, R`$s=t^3-6t^2+9t+2$`, R`$s(0)=2,\ s(1)=6,\ s(3)=2,\ s(4)=6$`, R`Distance: $4+4+4=12\ \text{m}$ (the displacement is only 4 m).`]],
    [R`$a(t)=6\cos2t$ and $v(0)=1$. Find $v(t)$.`, [R`$v=3\sin2t+C$ and $C=1$`, R`$v=3\sin2t+1$`]]
  ],
  mcq: [
    [R`$s=t^3-6t^2$. The acceleration at $t=2$ is`, ['0', '−12', '−16', '12'], R`$a=6t-12$.`],
    [R`$v=-4$ and $a=-2$ at some moment. The particle is`, ['speeding up', 'slowing down', 'at rest', 'moving in the positive direction'], 'Velocity and acceleration have the same sign.'],
    ['Distance traveled is greater than the size of the displacement when the particle', ['changes direction', 'accelerates', 'has negative velocity throughout', 'starts from rest'], 'Turning back adds distance but reduces displacement.'],
    [R`$v(t)=6-2t$ for $0\le t\le5$. The displacement is`, ['5', '13', '9', '−4'], R`$[6t-t^2]_0^5=30-25$.`],
    [R`For the same motion the total distance is`, ['13', '5', '9', '25'], R`9 up to $t=3$, then 4 back.`]
  ],
  gen: [
    r => { const p = r.int(1, 4), T = p + r.int(1, 4), d = p * p + (T - p) ** 2; return { q: R`A particle has $v(t)=${2 * p}-2t$ in $\text{m s}^{-1}$. Find the total distance traveled from $t=0$ to $t=${T}$.`, a: d, u: 'm', tol: 0, s: R`It turns at $t=${p}$. Distance $=${p * p}+${(T - p) ** 2}=${d}\ \text{m}$` }; },
    r => { const a = r.int(1, 4), b = r.int(-9, 9) || 3, t = r.int(1, 5), v = 3 * a * t * t + 2 * b * t; return { q: R`$s(t)=${co(a)}t^3${b === 1 ? '+' : b === -1 ? '-' : sg(b)}t^2$ meters. Find the velocity at $t=${t}$ s.`, a: v, u: R`$\text{m s}^{-1}$`, tol: 0, s: R`$v=${3 * a}t^2${sg(2 * b)}t$, so $v(${t})=${v}\ \text{m s}^{-1}$` }; },
    r => { const a = r.int(1, 6) * 2, u = r.int(-6, 8), s0 = r.int(0, 9), t = r.int(2, 5), v = a * t * t / 2 + u * t + s0; return { q: R`A particle has constant acceleration $${a}\ \text{m s}^{-2}$, $v(0)=${u}$ and $s(0)=${s0}$. Find $s(${t})$.`, a: v, u: 'm', tol: 0, s: R`$v=${a}t${u ? sg(u) : ''}$, $s=${co(a / 2)}t^2${u ? (u === 1 ? '+' : u === -1 ? '-' : sg(u)) + 't' : ''}${s0 ? sg(s0) : ''}$, so $s(${t})=${v}\ \text{m}$` }; }
  ],
  exam: [
    { p: '2', stem: R`A particle moves in a straight line with velocity $v(t)=e^{0.4t}-4\sin t$ in $\text{m s}^{-1}$ for $0\le t\le5$. It starts at the origin.`, parts: [
      ['Find the initial velocity.', 1, R`$1\ \text{m s}^{-1}$ (A1).`],
      ['Find the times at which the particle changes direction.', 2, R`$v=0$ with a sign change: $t=0.284$ (A1) and $t=2.42$ (A1).`],
      ['Find the acceleration when t = 1.', 2, R`$v'(1)$ (M1) $=-1.56\ \text{m s}^{-2}$ (A1).`],
      ['Find the total distance traveled.', 3, R`$\displaystyle\int_0^5|v|\,dt$ (M1)(A1) $=19.2\ \text{m}$ (A1).`],
      ['Find the displacement of the particle from the origin at t = 5.', 2, R`$\displaystyle\int_0^5v\,dt$ (M1) $=13.1\ \text{m}$ (A1).`]] }
  ],
  cards: [['Velocity from displacement', R`$v=\dfrac{ds}{dt}$`], ['Total distance', R`$\displaystyle\int|v|\,dt$`], ['Change in displacement', R`$\displaystyle\int v\,dt$`], ['When does a particle change direction?', R`When $v=0$ and $v$ changes sign.`], ['When is a particle speeding up?', R`When $v$ and $a$ have the same sign.`], ['How do you find the maximum velocity?', R`Solve $a=0$ and check the endpoints.`]]
};
export default { k1, k2, k3, k4, k5 };
