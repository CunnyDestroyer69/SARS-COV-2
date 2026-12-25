import { sci as n } from '../core/rich.js';
const R = String.raw, C = (a, b) => { let v = 1; for (let i = 0; i < b; i++) v = v * (a - i) / (i + 1); return Math.round(v); };

const n1 = {
  notes: [
    ['Arithmetic sequences and series (SL 1.2)', R`Add the same **common difference** $d$ each time.

- $n$th term: $u_n=u_1+(n-1)d$
- Sum of $n$ terms: $S_n=\dfrac n2\left(2u_1+(n-1)d\right)=\dfrac n2(u_1+u_n)$

Use it for simple interest and anything that grows by equal steps. Real data may be only approximately arithmetic; then use the average difference as a model.`],
    ['Geometric sequences and series (SL 1.3)', R`Multiply by the same **common ratio** $r$ each time.

- $u_n=u_1r^{n-1}$
- $S_n=\dfrac{u_1(r^n-1)}{r-1}=\dfrac{u_1(1-r^n)}{1-r}$, with $r\ne1$

To test a sequence, check whether $\dfrac{u_2}{u_1}=\dfrac{u_3}{u_2}$. Three consecutive terms $a,b,c$ are geometric when $b^2=ac$ and arithmetic when $2b=a+c$.`],
    ['Sigma notation', R`$\displaystyle\sum_{k=1}^{n}u_k$ means add the terms from $k=1$ to $k=n$. The number of terms is top minus bottom plus one. Write out the first two or three terms to see what kind of series it is.`],
    ['Sum to infinity (SL 1.8)', R`If $|r|<1$ the terms shrink toward zero and the series **converges**:

$$S_\infty=\frac{u_1}{1-r}$$

If $|r|\ge1$ it diverges and there is no sum to infinity. Always state the condition $|r|<1$ when you use it.`],
    ['Useful links', R`- $u_n=S_n-S_{n-1}$ for $n\ge2$, and $u_1=S_1$.
- “First term greater than 1000” questions: solve the inequality, then round **up** to a whole $n$ (check the neighbors).
- On Paper 2 use the calculator’s table of values for these.`]
  ],
  traps: [R`Using $r^n$ instead of $r^{n-1}$ for the $n$th term.`, R`Forgetting that dividing an inequality by $\ln r$ with $0<r<1$ flips the sign.`, R`Miscounting terms: $\sum_{k=4}^{20}$ has 17 terms, not 16.`, R`Using $S_\infty$ without checking $|r|<1$.`],
  formulas: [[R`u_n=u_1+(n-1)d`, 'Arithmetic: nth term', 1], [R`S_n=\frac n2\left(2u_1+(n-1)d\right)=\frac n2(u_1+u_n)`, 'Arithmetic: sum', 1], [R`u_n=u_1r^{n-1}`, 'Geometric: nth term', 1], [R`S_n=\frac{u_1(r^n-1)}{r-1}`, 'Geometric: sum', 1], [R`S_\infty=\frac{u_1}{1-r},\ |r|<1`, 'Geometric: sum to infinity', 1], [R`u_n=S_n-S_{n-1}`, 'Term from sums', 0]],
  examples: [
    [R`In an arithmetic sequence $u_4=17$ and $u_{10}=47$. Find $S_{20}$.`, [R`$6d=47-17=30$, so $d=5$.`, R`$u_1=17-3\times5=2$`, R`$S_{20}=\dfrac{20}2(2\times2+19\times5)=10\times99=990$`]],
    [R`A geometric series has $u_1=12$ and $S_\infty=18$. Find $r$ and $S_4$.`, [R`$18=\dfrac{12}{1-r}\Rightarrow1-r=\dfrac23\Rightarrow r=\dfrac13$`, R`$S_4=\dfrac{12\left(1-\frac1{81}\right)}{\frac23}=18\times\dfrac{80}{81}=\dfrac{160}9$`]]
  ],
  mcq: [
    [R`The sum $\displaystyle\sum_{k=1}^{30}(2k+1)$ equals`, ['960', '930', '900', '991'], R`Arithmetic with $u_1=3$, $u_{30}=61$: $15\times64=960$.`],
    [R`Which value of $r$ gives a series with a sum to infinity?`, [R`$-0.8$`, R`$1$`, R`$-1.2$`, R`$1.01$`], R`$|r|<1$ is needed; negative values are fine.`],
    [R`$x,\ 6,\ 9$ are consecutive terms of a geometric sequence. Then $x$ is`, ['4', '3', '2', '4.5'], R`$36=9x$.`],
    [R`$S_n=3n^2+n$. The fifth term is`, ['28', '80', '52', '16'], R`$S_5-S_4=80-52=28$.`],
    [R`A sequence has $u_1=100$ and $u_2=90$ and is geometric. The first term below 50 is`, [R`$u_8$`, R`$u_7$`, R`$u_6$`, R`$u_9$`], R`$100\times0.9^6=53.1$ and $100\times0.9^7=47.8$.`],
    [R`How many terms are in $\displaystyle\sum_{k=5}^{24}3^k$?`, ['20', '19', '24', '21'], R`$24-5+1$.`]
  ],
  gen: [
    r => { const a = r.int(-9, 20), d = r.pick([-7, -5, -4, 3, 4, 6, 7, 9]), k = r.int(12, 40), S = k / 2 * (2 * a + (k - 1) * d); return { q: R`An arithmetic sequence has $u_1=${a}$ and $d=${d}$. Find $S_{${k}}$.`, a: S, u: '', tol: 0, s: R`$S_{${k}}=\dfrac{${k}}2\left(2\times${a < 0 ? `(${a})` : a}+${k - 1}\times${d < 0 ? `(${d})` : d}\right)=${S}$` }; },
    r => { const a = r.int(2, 30), q = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), S = a * q[1] / (q[1] - q[0]); return { q: R`Find the sum to infinity of the geometric series with $u_1=${a}$ and $r=\dfrac{${q[0]}}{${q[1]}}$.`, a: S, u: '', tol: 0.005, s: R`$S_\infty=\dfrac{${a}}{1-\frac{${q[0]}}{${q[1]}}}=${n(S, 4)}$` }; },
    r => { const a = r.int(2, 12), q = r.pick([2, 3, 1.5]), k = r.int(5, 9), S = a * (q ** k - 1) / (q - 1); return { q: R`Find the sum of the first ${k} terms of the geometric sequence with $u_1=${a}$ and $r=${q}$.`, a: S, u: '', tol: 0.005, s: R`$S_{${k}}=\dfrac{${a}(${q}^{${k}}-1)}{${q}-1}=${+S.toFixed(3)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`The first three terms of an arithmetic sequence are $k-2$, $2k+1$ and $4k-1$.`, parts: [
      [R`Show that $k=5$.`, 2, R`$(2k+1)-(k-2)=(4k-1)-(2k+1)$ (M1). $k+3=2k-2$, so $k=5$ (A1).`],
      ['Find the 20th term.', 3, R`Terms are 3, 11, 19, so $d=8$ (A1). $u_{20}=3+19\times8$ (M1) $=155$ (A1).`],
      [R`Find the sum of the first 20 terms.`, 2, R`$\dfrac{20}2(3+155)$ (M1) $=1580$ (A1).`]] },
    { p: '2', stem: 'A ball is dropped from a height of 2.40 m. After each bounce it rises to 75% of its previous height.', parts: [
      ['Find the height reached after the 4th bounce.', 2, R`$2.40\times0.75^4$ (M1) $=0.759\ \text{m}$ (A1).`],
      ['Find the number of bounces after which the ball first rises less than 0.10 m.', 3, R`$2.40\times0.75^n<0.10$ (M1). $n>11.05$ (A1). So 12 bounces (A1).`],
      ['Find the total vertical distance traveled before the ball comes to rest.', 3, R`Drop 2.40, then up and down each time: $2.40+2\times\dfrac{2.40\times0.75}{1-0.75}$ (M1)(A1) $=16.8\ \text{m}$ (A1).`]] }
  ],
  cards: [[R`Arithmetic $u_n$`, R`$u_1+(n-1)d$`], [R`Geometric $u_n$`, R`$u_1r^{n-1}$`], ['Condition for a sum to infinity', R`$|r|<1$`], [R`$S_\infty$`, R`$\dfrac{u_1}{1-r}$`], ['Get a term from sums', R`$u_n=S_n-S_{n-1}$`], [R`$a,b,c$ geometric means…`, R`$b^2=ac$`], [R`Number of terms from $k=a$ to $k=b$`, R`$b-a+1$`]]
};

const n2 = {
  notes: [
    ['Compound interest', R`Interest is added to the balance, so next time you earn interest on the interest:

$$FV=PV\left(1+\frac r{100k}\right)^{kn}$$

$PV$ present value, $FV$ future value, $n$ years, $k$ compounding periods per year, $r\%$ **nominal annual** rate. Yearly $k=1$, half-yearly $k=2$, quarterly $k=4$, monthly $k=12$.`],
    ['Depreciation', R`An asset loses a fixed percentage each year: $FV=PV\left(1-\dfrac r{100}\right)^n$. It is a geometric sequence with ratio less than 1.`],
    ['Inflation and real value', R`If money grows at $r\%$ and prices rise at $i\%$, the real growth is close to $(r-i)\%$ a year. The IB accepts using this difference in the compound interest formula, or dividing the future value by $\left(1+\frac i{100}\right)^n$. Follow what the question asks.`],
    ['Using the finance solver', R`On Paper 2 the calculator’s finance (TVM) app solves for any unknown: $N$ = number of periods, $I\%$ = annual rate, $PV$ (negative when you pay it in), $PMT=0$, $FV$, $P/Y$ and $C/Y$ = periods per year. Write down the values you entered; that earns method marks.`],
    ['Finding the time', R`By algebra: isolate the power, then take logs. For doubling at $r\%$ yearly: $n=\dfrac{\ln2}{\ln\left(1+\frac r{100}\right)}$. If interest is added only at the end of each period, round **up** to a whole period.`]
  ],
  traps: [R`Using $r=0.05$ instead of $5$ in the booklet formula (it already divides by 100).`, R`Forgetting to multiply the exponent by $k$.`, R`Giving money to the wrong accuracy. Use two decimal places if the question says so.`, R`Confusing the interest earned with the final value. Interest $=FV-PV$.`],
  formulas: [[R`FV=PV\left(1+\frac r{100k}\right)^{kn}`, 'Compound interest', 1], [R`FV=PV\left(1-\frac r{100}\right)^n`, 'Yearly depreciation', 0], [R`I=FV-PV`, 'Interest earned', 0]],
  examples: [
    [R`Emma invests 4000 dollars at a nominal annual rate of 3.6%, compounded monthly. Find the value after 5 years.`, [R`$FV=4000\left(1+\dfrac{3.6}{1200}\right)^{60}$`, R`$=4000\times1.003^{60}=4787.58$ dollars`]],
    [R`How many full years does it take for an investment at 4% compounded yearly to double?`, [R`$1.04^n=2\Rightarrow n=\dfrac{\ln2}{\ln1.04}=17.67$`, '18 full years, because interest is added at the end of each year.']]
  ],
  mcq: [
    ['An account pays a nominal 6% a year, compounded quarterly. The rate for each quarter is', ['1.5%', '6%', '24%', '0.5%'], '6 divided by 4 periods.'],
    ['For the same nominal rate, which compounding gives the largest final value?', ['Monthly', 'Quarterly', 'Half-yearly', 'Yearly'], 'More frequent compounding earns interest on interest sooner.'],
    ['A car worth 20 000 dollars loses 15% of its value each year. After 2 years it is worth', ['14 450 dollars', '14 000 dollars', '17 000 dollars', '12 283 dollars'], R`$20000\times0.85^2$.`],
    ['Savings grow at 5% a year while inflation is 3% a year. The buying power of the savings', ['rises by about 2% a year', 'falls by about 2% a year', 'rises by about 8% a year', 'does not change'], 'Real growth is roughly the difference.'],
    ['In a finance solver, 6 years of monthly compounding means N is', ['72', '6', '12', '0.5'], R`$6\times12$ periods.`]
  ],
  gen: [
    r => { const P = r.int(10, 90) * 100, q = r.int(20, 75) / 10, k = r.pick([1, 2, 4, 12]), y = r.int(3, 15), F = P * (1 + q / 100 / k) ** (k * y), w = { 1: 'yearly', 2: 'half-yearly', 4: 'quarterly', 12: 'monthly' }[k]; return { q: R`${P} dollars is invested at a nominal annual rate of ${q}% compounded ${w}. Find its value after ${y} years.`, a: F, u: 'dollars', tol: 0.001, s: R`$FV=${P}\left(1+\dfrac{${q}}{${100 * k}}\right)^{${k * y}}=${F.toFixed(2)}$ dollars` }; },
    r => { const P = r.int(8, 60) * 1000, q = r.int(8, 25), y = r.int(2, 8), F = P * (1 - q / 100) ** y; return { q: R`Equipment bought for ${P} dollars depreciates by ${q}% a year. Find its value after ${y} years.`, a: F, u: 'dollars', tol: 0.001, s: R`$${P}\times${(1 - q / 100).toFixed(2)}^{${y}}=${F.toFixed(2)}$ dollars` }; },
    r => { const q = r.int(2, 9), m = r.pick([1.5, 2, 3]), t = Math.log(m) / Math.log(1 + q / 100), y = Math.ceil(t); return { q: R`Money is invested at ${q}% compounded yearly. How many complete years are needed for it to reach at least ${m} times its starting value?`, a: y, u: 'years', tol: 0, s: R`$n=\dfrac{\ln${m}}{\ln${(1 + q / 100).toFixed(2)}}=${n(t, 4)}$, so ${y} years.` }; }
  ],
  exam: [
    { p: '2', stem: 'Jack invests 7500 dollars in an account paying a nominal annual interest rate of 4.2%, compounded quarterly.', parts: [
      ['Find the value of the investment after 6 years, to two decimal places.', 3, R`$7500\left(1+\dfrac{4.2}{400}\right)^{24}$ (M1)(A1) $=9636.80$ dollars (A1).`],
      ['Find the number of complete quarters needed for the investment to first exceed 12 000 dollars.', 3, R`$7500\times1.0105^m>12000$ (M1). $m>44.997$ (A1). 45 quarters (A1).`],
      ['Inflation averages 2.5% a year. Find the real value of the investment after 6 years.', 2, R`$\dfrac{9636.80}{1.025^6}$ (M1) $=8309.78$ dollars, about 8310 dollars (A1). Using a net rate of 1.7% is also accepted if applied correctly.`]] }
  ],
  cards: [[R`What is $k$ in the compound interest formula?`, 'Compounding periods per year.'], ['Exponent for 8 years compounded quarterly', '32'], ['Multiplier for 12% yearly depreciation', '0.88'], ['Approximate real rate', 'Interest rate minus inflation rate.'], ['Why is PV negative in a finance solver?', 'It is money paid out by you.'], ['Interest earned', R`$FV-PV$`]]
};

const n3 = {
  notes: [
    ['Scientific notation (SL 1.1)', R`Write numbers as $a\times10^k$ with $1\le a<10$ and $k$ an integer. Multiply: multiply the $a$ parts and add the powers. Add: first make the powers match. Never write calculator notation such as 4.2E7 in an answer.`],
    ['Laws of exponents (SL 1.5, 1.7)', R`- $a^m\times a^n=a^{m+n}$ and $\dfrac{a^m}{a^n}=a^{m-n}$
- $(a^m)^n=a^{mn}$ and $(ab)^n=a^nb^n$
- $a^0=1$ and $a^{-n}=\dfrac1{a^n}$
- $a^{\frac1n}=\sqrt[n]a$ and $a^{\frac mn}=\left(\sqrt[n]a\right)^m$

For $8^{\frac23}$ take the root first: $2^2=4$.`],
    ['What a logarithm is', R`$\log_ab=x$ means $a^x=b$: the logarithm **is the exponent**. Here $a>0$, $a\ne1$ and $b>0$. $\log x$ means base 10 and $\ln x$ means base $e\approx2.718$. Straight from the definition: $\log_a1=0$, $\log_aa=1$, $\log_aa^x=x$.`],
    ['Laws of logarithms (SL 1.7)', R`- $\log_axy=\log_ax+\log_ay$
- $\log_a\dfrac xy=\log_ax-\log_ay$
- $\log_ax^m=m\log_ax$
- Change of base: $\log_ax=\dfrac{\log_bx}{\log_ba}$

There is **no** rule for $\log(x+y)$.`],
    ['Solving exponential equations', R`1. Same base if you can: $4^{x}=8\Rightarrow2^{2x}=2^3\Rightarrow x=\frac32$.
2. Otherwise take logs of both sides and bring the exponent down.
3. Look for hidden quadratics: in $e^{2x}-5e^x+6=0$ let $u=e^x$.

When solving **log** equations, check each solution. You cannot take the log of zero or a negative number.`]
  ],
  traps: [R`Writing $\log(x+y)=\log x+\log y$. It is false.`, R`Writing $(\log x)^2=2\log x$. The power must be inside the log.`, R`Keeping a solution that makes a log undefined.`, R`Thinking $-2^{4}$ is $16$. It is $-16$.`],
  formulas: [[R`a^x=b\iff x=\log_ab`, 'Exponents and logarithms', 1], [R`\log_axy=\log_ax+\log_ay`, 'Log of a product', 1], [R`\log_a\frac xy=\log_ax-\log_ay`, 'Log of a quotient', 1], [R`\log_ax^m=m\log_ax`, 'Log of a power', 1], [R`\log_ax=\frac{\log_bx}{\log_ba}`, 'Change of base', 1], [R`a^{\frac mn}=\sqrt[n]{a^m}`, 'Rational exponent', 0]],
  examples: [
    [R`Solve $\log_2x+\log_2(x-2)=3$.`, [R`$\log_2\left(x(x-2)\right)=3\Rightarrow x^2-2x=8$`, R`$(x-4)(x+2)=0\Rightarrow x=4$ or $x=-2$`, R`$x=-2$ makes $\log_2x$ undefined, so $x=4$.`]],
    [R`Solve $5^{2x-1}=30$ exactly and to 3 significant figures.`, [R`$(2x-1)\ln5=\ln30$`, R`$x=\dfrac12\left(1+\dfrac{\ln30}{\ln5}\right)=1.56$`]]
  ],
  mcq: [
    [R`$\log_39+\log_3\frac1{27}$ equals`, [R`$-1$`, R`$1$`, R`$-6$`, R`$5$`], R`$2+(-3)$.`],
    [R`$27^{-\frac23}$ equals`, [R`$\frac19$`, R`$-18$`, R`$9$`, R`$-\frac19$`], R`Cube root 3, squared 9, reciprocal.`],
    [R`If $\ln a=p$ and $\ln b=q$, then $\ln\dfrac{a^2}{b}$ is`, [R`$2p-q$`, R`$\dfrac{p^2}q$`, R`$\dfrac{2p}q$`, R`$p^2-q$`], 'Power rule then quotient rule.'],
    [R`$(3\times10^5)\times(4\times10^{-2})$ in scientific notation is`, [R`$1.2\times10^4$`, R`$12\times10^3$`, R`$1.2\times10^3$`, R`$1.2\times10^{-10}$`], R`$12\times10^3=1.2\times10^4$.`],
    [R`$\log_48$ equals`, [R`$\frac32$`, R`$2$`, R`$\frac23$`, R`$4$`], R`$\dfrac{\log_28}{\log_24}=\dfrac32$.`],
    [R`The solution of $e^{2x}=9$ is`, [R`$\ln3$`, R`$\ln\frac92$`, R`$\frac92$`, R`$3$`], R`$x=\frac12\ln9=\ln3$.`]
  ],
  gen: [
    r => { const a = r.int(2, 9), b = r.int(11, 400), x = Math.log(b) / Math.log(a); return { q: R`Solve $${a}^x=${b}$. Give your answer to 3 significant figures.`, a: x, u: '', tol: 0.006, s: R`$x=\dfrac{\ln${b}}{\ln${a}}=${n(x)}$` }; },
    r => { const b = r.pick([2, 3, 5]), m = r.int(1, 4), k = r.int(1, 4); return { q: R`Without a calculator, find $\log_${b}${b ** (m + k)}-\log_${b}${b ** k}$.`, a: m, u: '', tol: 0, s: R`$\log_${b}\dfrac{${b ** (m + k)}}{${b ** k}}=\log_${b}${b ** m}=${m}$` }; },
    r => { const [b, q] = r.pick([[8, 3], [27, 3], [16, 4], [81, 4], [4, 2], [9, 2], [25, 2], [64, 3], [125, 3]]), p = r.int(1, 3), v = Math.round(b ** (1 / q)) ** p; return { q: R`Without a calculator, evaluate $${b}^{\frac{${p}}{${q}}}$.`, a: v, u: '', tol: 0, s: R`$\left(\sqrt[${q}]{${b}}\right)^{${p}}=${Math.round(b ** (1 / q))}^{${p}}=${v}$` }; }
  ],
  exam: [
    { p: '1', stem: R`Let $\log_ax=3$ and $\log_ay=5$, where $a>1$.`, parts: [
      [R`Find $\log_a(x^2y)$.`, 2, R`$2\log_ax+\log_ay$ (M1) $=11$ (A1).`],
      [R`Find $\log_a\sqrt{\dfrac xy}$.`, 2, R`$\frac12(3-5)$ (M1) $=-1$ (A1).`],
      [R`Find $\log_xy$.`, 2, R`$\dfrac{\log_ay}{\log_ax}$ (M1) $=\dfrac53$ (A1).`]] },
    { p: '1', stem: R`Consider the equation $4^x-6\times2^x+8=0$.`, parts: [
      [R`Write the equation as a quadratic in $u$, where $u=2^x$.`, 1, R`$u^2-6u+8=0$ (A1).`],
      ['Hence solve the equation.', 4, R`$(u-2)(u-4)=0$ (M1), $u=2$ or $u=4$ (A1). $x=1$ (A1) or $x=2$ (A1).`]] }
  ],
  cards: [[R`$\log_ab=x$ means…`, R`$a^x=b$`], [R`$\log_a1$ and $\log_aa$`, '0 and 1'], [R`$\log_ax-\log_ay$`, R`$\log_a\dfrac xy$`], [R`$a^{-\frac12}$`, R`$\dfrac1{\sqrt a}$`], ['Change of base', R`$\log_ax=\dfrac{\log_bx}{\log_ba}$`], [R`Is $\log(x+y)=\log x+\log y$?`, 'No. There is no rule for the log of a sum.'], ['After solving a log equation, always…', 'check that every log has a positive argument.']]
};

const n4 = {
  notes: [
    ['Deductive proof (SL 1.6)', R`Show that the left-hand side (LHS) equals the right-hand side (RHS) by working on **one side** in clear steps until it becomes the other. Do not start by assuming the statement is true and moving terms across.

- $=$ means equal for some value(s) (an equation).
- $\equiv$ means equal for **all** values (an identity).

End with “LHS = RHS” or “as required”.`],
    ['Useful starting forms', R`- Even: $2n$. Odd: $2n+1$.
- Consecutive integers: $n,\ n+1,\ n+2$.
- Multiple of $k$: $kn$, with $n\in\mathbb Z$.

Example: $(2n+1)^2=4n^2+4n+1=2(2n^2+2n)+1$, so the square of an odd number is odd.`],
    ['Binomial theorem (SL 1.9)', R`For $n\in\mathbb N$:

$$(a+b)^n=a^n+\binom n1a^{n-1}b+\dots+\binom nra^{n-r}b^r+\dots+b^n$$

There are $n+1$ terms and the powers in every term add to $n$.`],
    ['Binomial coefficients', R`$\dbinom nr=\dfrac{n!}{r!(n-r)!}$ counts the ways to choose $r$ from $n$. The values form **Pascal’s triangle**, where each number is the sum of the two above. Symmetry: $\binom nr=\binom n{n-r}$. On a calculator use nCr.`],
    ['Finding one term', R`1. Write the general term $\binom nra^{n-r}b^r$, keeping brackets around $a$ and $b$.
2. Collect the power of $x$ and set it equal to the one you want.
3. Solve for $r$, then evaluate, including signs and coefficients.

The constant term is the one with $x^0$.`]
  ],
  traps: [R`Forgetting to raise the coefficient: the $x^2$ term of $(1+3x)^5$ uses $(3x)^2=9x^2$.`, R`Losing the sign when $b$ is negative.`, R`Giving the term when the question asks for the **coefficient** (or the reverse).`, R`Proving a statement by testing a few numbers. That is not a proof.`],
  formulas: [[R`(a+b)^n=a^n+\binom n1a^{n-1}b+\dots+\binom nra^{n-r}b^r+\dots+b^n`, 'Binomial theorem', 1], [R`\binom nr=\frac{n!}{r!(n-r)!}`, 'Binomial coefficient', 1]],
  examples: [
    [R`Find the coefficient of $x^3$ in $(2-3x)^5$.`, [R`Term: $\binom53(2)^2(-3x)^3$`, R`$=10\times4\times(-27)x^3$`, R`Coefficient: $-1080$`]],
    [R`Find the constant term in $\left(x^2+\dfrac2x\right)^6$.`, [R`General term: $\binom6r(x^2)^{6-r}\left(\dfrac2x\right)^r=\binom6r2^rx^{12-3r}$`, R`$12-3r=0\Rightarrow r=4$`, R`$\binom64\times2^4=15\times16=240$`]]
  ],
  mcq: [
    [R`The number of terms in the expansion of $(x+2)^9$ is`, ['10', '9', '18', '8'], R`$n+1$.`],
    [R`$\binom{10}3$ is equal to`, [R`$\binom{10}7$`, R`$\binom{10}4$`, R`$\binom93$`, R`$\binom{13}{3}$`], 'Symmetry of Pascal’s triangle.'],
    [R`Which is an identity?`, [R`$(x+1)^2-(x-1)^2\equiv4x$`, R`$x^2=9$`, R`$2x+1=7$`, R`$(x+1)^2=x^2+1$`], 'It is true for every value of x.'],
    [R`The coefficient of $x^2$ in $(1-2x)^6$ is`, ['60', '−60', '15', '−30'], R`$\binom62(-2)^2=60$.`],
    [R`$n$ is an integer. Which expression is always odd?`, [R`$2n^2+1$`, R`$n^2+1$`, R`$3n$`, R`$n+1$`], R`$2n^2$ is always even.`]
  ],
  gen: [
    r => { const k = r.int(5, 9), i = r.int(2, 4), a = r.pick([-3, -2, 2, 3]), v = C(k, i) * a ** i; return { q: R`Find the coefficient of $x^{${i}}$ in $(1${a < 0 ? '-' : '+'}${Math.abs(a)}x)^{${k}}$.`, a: v, u: '', tol: 0, s: R`$\binom{${k}}{${i}}\times(${a})^{${i}}=${C(k, i)}\times${a < 0 && i % 2 ? `(${a ** i})` : a ** i}=${v}$` }; },
    r => { const m = r.pick([[6, 3], [4, 2], [8, 4]]), a = r.int(2, 4), v = C(m[0], m[1]) * a ** m[1]; return { q: R`Find the constant term in $\left(x+\dfrac{${a}}x\right)^{${m[0]}}$.`, a: v, u: '', tol: 0, s: R`Power of $x$: $${m[0]}-2r=0$, so $r=${m[1]}$. $\binom{${m[0]}}{${m[1]}}\times${a}^{${m[1]}}=${v}$` }; }
  ],
  exam: [
    { p: '1', stem: R`In the expansion of $(x+k)^7$, where $k>0$, the coefficient of $x^5$ is 189.`, parts: [
      [R`Find the value of $k$.`, 4, R`$\binom72x^5k^2$ (M1)(A1). $21k^2=189$ (A1). $k=3$ (A1).`],
      [R`Hence find the coefficient of $x^6$.`, 2, R`$\binom71k$ (M1) $=21$ (A1).`]] },
    { p: '1', stem: R`Let $n$ be an integer.`, parts: [
      [R`Show that $(2n+3)^2-(2n-1)^2\equiv8(2n+1)$.`, 3, R`LHS $=(4n^2+12n+9)-(4n^2-4n+1)$ (M1)(A1) $=16n+8=8(2n+1)=$ RHS (A1).`],
      ['Hence explain why the difference between the squares of two odd integers that differ by 4 is a multiple of 8.', 2, R`$2n+3$ and $2n-1$ are odd integers that differ by 4 (R1), and $2n+1$ is an integer, so the difference is 8 times an integer (R1).`]] }
  ],
  cards: [[R`Difference between $=$ and $\equiv$`, R`$=$ holds for particular values; $\equiv$ holds for all values.`], ['General form of an odd integer', R`$2n+1$, $n\in\mathbb Z$`], [R`General term of $(a+b)^n$`, R`$\binom nra^{n-r}b^r$`], [R`$\binom n0$ and $\binom n1$`, R`$1$ and $n$`], ['Row 5 of Pascal’s triangle', '1, 5, 10, 10, 5, 1'], ['How do you find the constant term?', R`Set the power of $x$ in the general term to zero.`]]
};
export default { n1, n2, n3, n4 };
