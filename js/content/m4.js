import { sci as n } from '../core/rich.js';
const R = String.raw;
const C = (a, b) => { let v = 1; for (let i = 0; i < b; i++) v = v * (a - i) / (i + 1); return Math.round(v); };
const cdf = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z >= 0 ? 1 - p : p; };
const inv = p => { let a = -6, b = 6; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; cdf(m) < p ? a = m : b = m; } return (a + b) / 2; };

const t1 = {
  notes: [
    ['Data and sampling (SL 4.1)', R`**Population**: everyone or everything of interest. **Sample**: the part you measure. **Discrete** data are counted; **continuous** data are measured.

- **Simple random:** every member has an equal chance.
- **Convenience:** whoever is easy to reach.
- **Systematic:** every $k$th member from a list.
- **Quota:** set numbers from each group, not chosen at random.
- **Stratified:** random samples from each group in proportion to its size.

Watch for bias, missing data and recording errors.`],
    ['Outliers', R`A value is an outlier if it is more than $1.5\times\text{IQR}$ below $Q_1$ or above $Q_3$. Decide from the context whether it is an error (remove it) or a real extreme (keep it).`],
    ['Displaying data (SL 4.2)', R`- **Histogram** with equal class widths for continuous data: frequency on the vertical axis, no gaps.
- **Cumulative frequency graph:** plot at the **upper** class boundary. Read the median at 50%, quartiles at 25% and 75%, and percentiles.
- **Box-and-whisker diagram:** minimum, $Q_1$, median, $Q_3$, maximum, with outliers marked by a cross. Compare two sets by median and IQR. A roughly symmetrical box suggests the data may be normal.`],
    ['Center and spread (SL 4.3)', R`- Mean $\bar x=\dfrac{\sum f_ix_i}n$. For grouped data use mid-interval values, which gives an **estimate**.
- Median: the middle value. Mode: the most common. **Modal class** for grouped data.
- Range, $\text{IQR}=Q_3-Q_1$, standard deviation $\sigma$, variance $\sigma^2$.

Use the calculator for standard deviation. On IB papers take the population value $\sigma_x$, not $s_x$.`],
    ['Changing every value', R`Add $c$ to all the data: mean increases by $c$ and standard deviation is unchanged. Multiply all the data by $k$: mean and standard deviation are multiplied by $k$ (use $|k|$ for spread), and variance by $k^2$.`]
  ],
  traps: [R`Plotting cumulative frequency at the class midpoint. Use the upper boundary.`, R`Using $s_x$ in place of $\sigma_x$.`, R`Calling a grouped mean exact. It is an estimate.`, R`Mixing up quota and stratified sampling. Stratified picks at random within each group.`],
  formulas: [[R`\text{IQR}=Q_3-Q_1`, 'Interquartile range', 1], [R`\bar x=\frac{\sum_{i=1}^kf_ix_i}n`, 'Mean of a set of data', 1], [R`x<Q_1-1.5\,\text{IQR}\ \text{or}\ x>Q_3+1.5\,\text{IQR}`, 'Outlier test', 0]],
  examples: [
    [R`For a data set $Q_1=14$, median $=19$, $Q_3=22$. Is 36 an outlier?`, [R`$\text{IQR}=8$ and $22+1.5\times8=34$`, R`$36>34$, so yes.`]],
    [R`Test scores have mean 62 and standard deviation 8. Every score is multiplied by 1.1 and then increased by 5. Find the new mean and variance.`, [R`Mean: $1.1\times62+5=73.2$`, R`Standard deviation: $1.1\times8=8.8$, so variance $=77.4$.`]]
  ],
  mcq: [
    ['A school lists students alphabetically and surveys every 20th name. This is', ['systematic sampling', 'stratified sampling', 'convenience sampling', 'quota sampling'], 'A fixed interval through a list.'],
    ['Every value in a data set is increased by 4. Which measure does not change?', ['Standard deviation', 'Mean', 'Median', 'Mode'], 'Spread is unaffected by a shift.'],
    ['On a box plot the box covers', ['the middle 50% of the data', 'the middle 25% of the data', 'all the data', 'one standard deviation each side of the mean'], R`From $Q_1$ to $Q_3$.`],
    [R`All values are multiplied by 3. The variance is multiplied by`, ['9', '3', '6', R`$\sqrt3$`], R`Standard deviation × 3, variance × $3^2$.`],
    ['A strong outlier has the greatest effect on the', ['mean', 'median', 'interquartile range', 'mode'], 'The mean uses every value.'],
    ['A town is 60% adults and 40% children. For a stratified sample of 50 you choose', ['30 adults and 20 children at random', '25 adults and 25 children at random', 'the first 50 people you meet', 'any 30 adults and 20 children who volunteer'], 'Proportional and random within each group.']
  ],
  gen: [
    r => { const v = Array.from({ length: 5 }, () => r.int(2, 30)), f = Array.from({ length: 5 }, () => r.int(1, 9)), xs = [...new Set(v)].sort((a, b) => a - b), N = xs.reduce((s, x, i) => s + f[i], 0), S = xs.reduce((s, x, i) => s + x * f[i], 0); return { q: R`Values ${xs.join(', ')} occur with frequencies ${xs.map((_, i) => f[i]).join(', ')} (in the same order). Find the mean.`, a: S / N, u: '', tol: 0.01, s: R`$\bar x=\dfrac{\sum fx}n=\dfrac{${S}}{${N}}=${n(S / N)}$` }; },
    r => { const q1 = r.int(10, 40), i = r.int(4, 20), q3 = q1 + i; return { q: R`A data set has $Q_1=${q1}$ and $Q_3=${q3}$. What is the largest value that is not an outlier?`, a: q3 + 1.5 * i, u: '', tol: 0, s: R`$${q3}+1.5\times${i}=${q3 + 1.5 * i}$` }; },
    r => { const m = r.int(20, 80), s = r.int(2, 12), k = r.pick([2, 3, 0.5, 1.5]); return { q: R`A data set has mean ${m} and standard deviation ${s}. Every value is multiplied by ${k} and then reduced by 7. Find the new variance.`, a: (k * s) ** 2, u: '', tol: 0.005, s: R`New standard deviation $${k}\times${s}=${k * s}$ (the shift has no effect), so variance $=${(k * s) ** 2}$.` }; }
  ],
  exam: [
    { p: '2', stem: R`The times, in minutes, that 80 students take to travel to school are grouped.

- $0<t\le10$: 12 students
- $10<t\le20$: 27 students
- $20<t\le30$: 24 students
- $30<t\le40$: 11 students
- $40<t\le50$: 6 students`, parts: [
      ['Write down the modal class.', 1, R`$10<t\le20$ (A1).`],
      ['Estimate the mean and the standard deviation.', 3, R`Mid-interval values 5, 15, 25, 35, 45 (M1). Mean $=21.5$ minutes (A1), standard deviation $=11.2$ minutes (A1).`],
      ['Explain why these are estimates.', 1, 'The exact times are unknown; mid-interval values are used (R1).'],
      ['Find the cumulative frequency at t = 30 and hence the percentage of students who take more than 30 minutes.', 2, R`63 (A1). $\dfrac{17}{80}=21.3\%$ (A1).`]] }
  ],
  cards: [['Outlier rule', R`More than $1.5\times\text{IQR}$ beyond the nearer quartile.`], ['Where do you plot cumulative frequency?', 'At the upper class boundary.'], ['Effect of adding a constant', 'Mean shifts; standard deviation is unchanged.'], [R`Effect of multiplying by $k$ on variance`, R`Multiplied by $k^2$.`], ['Stratified sampling', 'Random samples from each group in proportion to group size.'], ['Five numbers on a box plot', 'Minimum, lower quartile, median, upper quartile, maximum.']]
};

const t2 = {
  notes: [
    ['Scatter diagrams and correlation (SL 4.4)', R`Describe correlation by direction (positive, negative, none), strength (weak, moderate, strong) and form (linear or not). **Pearson’s $r$** runs from $-1$ to $1$ and measures **linear** correlation only. Find it with the calculator.`],
    ['Correlation is not causation', R`Two variables can move together because of a third one, or by chance. Ice cream sales and sunburn rise together because of sunny weather.`],
    ['Regression line of y on x', R`$y=ax+b$, found with the calculator, passes through the **mean point** $(\bar x,\bar y)$. Use it to predict $y$ from $x$.

- $a$: the average change in $y$ for each increase of 1 in $x$.
- $b$: the predicted $y$ when $x=0$, which may not make sense in context.

A line of best fit by eye should also go through the mean point.`],
    ['Regression line of x on y (SL 4.10)', R`To predict $x$ from a given $y$, use the line $x=cy+d$: enter the data with the lists swapped. Do **not** rearrange the $y$ on $x$ line. Both lines pass through $(\bar x,\bar y)$, so their intersection gives the means.`],
    ['When is a prediction reliable?', R`- **Interpolation** (inside the data range) with strong correlation: reliable.
- **Extrapolation** (outside the range): unreliable, because the pattern may not continue.
- Weak correlation, or the wrong line: unreliable.`]
  ],
  traps: [R`Rearranging the $y$ on $x$ line to predict $x$.`, R`Saying “$r=0$ means no relationship”. It means no **linear** one.`, R`Interpreting the gradient without units or context.`],
  formulas: [[R`y=ax+b\ \text{through}\ (\bar x,\bar y)`, 'Regression line of y on x (calculator)', 0], [R`x=cy+d\ \text{through}\ (\bar x,\bar y)`, 'Regression line of x on y (calculator)', 0], [R`-1\le r\le1`, 'Pearson’s correlation coefficient (calculator)', 0]],
  examples: [
    [R`Lines for a data set are $y=0.8x+6$ and $x=1.1y-4$. Find the mean point.`, [R`Substitute: $x=1.1(0.8x+6)-4=0.88x+2.6$`, R`$0.12x=2.6\Rightarrow\bar x=21.7$ and $\bar y=23.3$`]],
    [R`For 12 used cars, price $y$ (thousands of dollars) and age $x$ (1 to 9 years) give $y=-1.9x+24$ with $r=-0.94$. Interpret the gradient and comment on using the line for a 20-year-old car.`, ['Each extra year of age lowers the price by about 1900 dollars on average.', 'Twenty years is outside the data range, so it is extrapolation and unreliable (it even predicts a negative price).']]
  ],
  mcq: [
    [R`Which value of $r$ shows the strongest linear correlation?`, [R`$-0.93$`, R`$0.85$`, R`$0.10$`, R`$-0.20$`], 'Strength depends on the size, not the sign.'],
    ['Both regression lines always pass through', [R`$(\bar x,\bar y)$`, R`$(0,0)$`, R`the first data point`, R`$(\bar y,\bar x)$`], 'The mean point.'],
    [R`You want to estimate $x$ when $y=50$. You should use`, ['the regression line of x on y', 'the regression line of y on x, rearranged', 'Pearson’s r', 'the scatter diagram only'], 'SL 4.10: choose the line for the variable you predict.'],
    ['Data for ages 5 to 12 are used to predict height at age 25. This is', ['extrapolation and unreliable', 'interpolation and reliable', 'reliable if r is close to 1', 'causation'], 'The age lies outside the data range.'],
    [R`In $y=2.4x+15$, $x$ is hours studied and $y$ is the score. The 2.4 means`, ['the score rises by 2.4 on average per extra hour', 'the score is 2.4 with no study', 'the correlation is 2.4', '15 hours gives a score of 2.4'], 'Gradient interpretation in context.']
  ],
  gen: [
    r => { const a = r.int(-30, 40) / 10 || 1.2, b = r.int(5, 60), x = r.int(3, 30); return { q: R`The regression line of $y$ on $x$ is $y=${a}x+${b}$. The mean of $x$ is ${x}. Find the mean of $y$.`, a: a * x + b, u: '', tol: 0.005, s: R`The line passes through $(\bar x,\bar y)$: $\bar y=${a}\times${x}+${b}=${+(a * x + b).toFixed(2)}$` }; },
    r => { const xs = [1, 2, 3, 4, 5], ys = xs.map(x => r.int(1, 4) + x * r.int(1, 2)), mx = 3, my = ys.reduce((s, y) => s + y, 0) / 5, sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0), a = sxy / 10; return { q: R`Use a calculator to find the gradient of the regression line of $y$ on $x$ for: $x$ = ${xs.join(', ')} and $y$ = ${ys.join(', ')}.`, a, u: '', tol: 0.01, s: R`Linear regression gives $y=${+a.toFixed(3)}x${my - a * mx < 0 ? '-' : '+'}${Math.abs(+(my - a * mx).toFixed(3))}$.` }; }
  ],
  exam: [
    { p: '2', stem: R`Olivia records the outdoor temperature $x$ (°C) and the number of cups of hot chocolate $y$ sold at a stand on eight days.

- $x$: 2, 4, 5, 8, 10, 13, 15, 18
- $y$: 95, 88, 86, 70, 64, 49, 45, 30`, parts: [
      [R`Find Pearson’s correlation coefficient $r$ and describe the correlation.`, 3, R`$r=-0.998$ (A2). Strong negative linear correlation (A1).`],
      [R`Write down the equation of the regression line of $y$ on $x$.`, 2, R`$y=-4.09x+104$ (A1)(A1).`],
      ['Estimate the number of cups sold when it is 12 °C.', 2, R`$-4.09\times12+104.3$ (M1) $\approx55$ (A1).`],
      ['Explain why the line should not be used to estimate sales at 30 °C.', 1, 'It is outside the range of the data (extrapolation) (R1).'],
      ['On another day 60 cups were sold. State which regression line should be used to estimate the temperature.', 1, R`The regression line of $x$ on $y$ (A1).`]] }
  ],
  cards: [[R`What does Pearson’s $r$ measure?`, 'The strength and direction of linear correlation.'], ['Point on every regression line', R`$(\bar x,\bar y)$`], [R`Predict $x$ from $y$ with…`, R`the regression line of $x$ on $y$`], ['Extrapolation', 'Predicting outside the range of the data; unreliable.'], ['Does strong correlation prove cause?', 'No. A third variable or chance may explain it.'], ['How do you interpret the gradient?', 'Average change in y for each increase of 1 unit in x, in context.']]
};

const t3 = {
  notes: [
    ['Basics (SL 4.5)', R`For equally likely outcomes $P(A)=\dfrac{n(A)}{n(U)}$. The complement: $P(A')=1-P(A)$. **Expected number** of occurrences in $n$ trials is $n\times P(A)$.

“At least one” is usually easiest as $1-P(\text{none})$.`],
    ['Combined events (SL 4.6)', R`$P(A\cup B)=P(A)+P(B)-P(A\cap B)$.

**Mutually exclusive** events cannot both happen: $P(A\cap B)=0$, so the probabilities simply add.

Tools: Venn diagrams (fill the middle first), tree diagrams (multiply along branches, add between them), sample space grids and tables of outcomes.`],
    ['Conditional probability', R`$P(A\mid B)=\dfrac{P(A\cap B)}{P(B)}$: the probability of $A$ **given** that $B$ has happened. Think of it as shrinking the sample space to $B$. In a table, use the row or column total as the denominator.`],
    ['Independent events (SL 4.11)', R`$A$ and $B$ are independent if one does not affect the other. Test with either:

- $P(A\cap B)=P(A)\,P(B)$
- $P(A\mid B)=P(A)=P(A\mid B')$

Show the numbers and then conclude. Mutually exclusive events with non-zero probabilities are never independent.`],
    ['Without replacement', R`On the second pick both the total and the count change. From 5 red and 3 blue: $P(\text{two red})=\dfrac58\times\dfrac47=\dfrac5{14}$.`]
  ],
  traps: [R`Mixing up “mutually exclusive” and “independent”.`, R`Swapping $P(A\mid B)$ and $P(B\mid A)$.`, R`Forgetting to subtract the overlap in $P(A\cup B)$.`, R`Counting one order only: “one red and one blue” has two orders.`],
  formulas: [[R`P(A)=\frac{n(A)}{n(U)}`, 'Probability of an event', 1], [R`P(A)+P(A')=1`, 'Complementary events', 1], [R`P(A\cup B)=P(A)+P(B)-P(A\cap B)`, 'Combined events', 1], [R`P(A\cup B)=P(A)+P(B)`, 'Mutually exclusive events', 1], [R`P(A\mid B)=\frac{P(A\cap B)}{P(B)}`, 'Conditional probability', 1], [R`P(A\cap B)=P(A)P(B)`, 'Independent events', 1]],
  examples: [
    [R`$P(A)=0.5$, $P(B)=0.4$ and $P(A\cup B)=0.7$. Are $A$ and $B$ independent?`, [R`$P(A\cap B)=0.5+0.4-0.7=0.2$`, R`$P(A)P(B)=0.5\times0.4=0.2$`, 'They are equal, so A and B are independent.']],
    [R`A test for a condition is positive for 95% of those who have it and 4% of those who do not. The condition affects 2% of people. Find the probability that a person with a positive result has it.`, [R`$P(+)=0.02\times0.95+0.98\times0.04=0.019+0.0392=0.0582$`, R`$P(\text{has}\mid+)=\dfrac{0.019}{0.0582}=0.326$`]]
  ],
  mcq: [
    [R`$P(A)=0.3$, $P(B)=0.6$ and the events are mutually exclusive. $P(A\cup B)$ is`, ['0.9', '0.72', '0.18', '0.3'], 'There is no overlap.'],
    [R`$P(A)=0.3$, $P(B)=0.6$ and the events are independent. $P(A\cup B)$ is`, ['0.72', '0.9', '0.18', '0.78'], R`$0.9-0.18$.`],
    ['Two fair dice are rolled. The probability of a total of 7 is', [R`$\frac16$`, R`$\frac17$`, R`$\frac1{12}$`, R`$\frac5{36}$`], 'Six of the 36 outcomes.'],
    [R`$P(A\cap B)=0.12$ and $P(B)=0.4$. $P(A\mid B)$ is`, ['0.3', '0.048', '0.28', '0.52'], R`$0.12\div0.4$.`],
    ['A bag has 4 green and 6 white marbles. Two are drawn without replacement. The probability of one of each color is', [R`$\frac8{15}$`, R`$\frac4{15}$`, R`$\frac{12}{25}$`, R`$\frac{6}{25}$`], R`$2\times\dfrac4{10}\times\dfrac69$.`],
    ['The probability of rain is 0.2 on each of 3 independent days. The probability of rain on at least one day is', ['0.488', '0.6', '0.008', '0.512'], R`$1-0.8^3$.`]
  ],
  gen: [
    r => { const a = r.int(3, 8), b = r.int(3, 8), N = a + b, p = a * (a - 1) / N / (N - 1); return { q: R`A box has ${a} red pens and ${b} black pens. Two are taken without replacement. Find the probability that both are red.`, a: p, u: '', tol: 0.01, s: R`$\dfrac{${a}}{${N}}\times\dfrac{${a - 1}}{${N - 1}}=${n(p)}$` }; },
    r => { const A = r.int(30, 70) / 100, B = r.int(30, 60) / 100, I = r.int(10, 25) / 100; return { q: R`$P(A)=${A}$, $P(B)=${B}$ and $P(A\cap B)=${I}$. Find $P(A\mid B')$.`, a: (A - I) / (1 - B), u: '', tol: 0.01, s: R`$\dfrac{P(A\cap B')}{P(B')}=\dfrac{${A}-${I}}{1-${B}}=${n((A - I) / (1 - B))}$` }; },
    r => { const p = r.int(5, 40) / 100, k = r.int(3, 10), v = 1 - (1 - p) ** k; return { q: R`An event has probability ${p} on each of ${k} independent trials. Find the probability that it happens at least once.`, a: v, u: '', tol: 0.01, s: R`$1-${(1 - p).toFixed(2)}^{${k}}=${n(v)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`Events $A$ and $B$ are independent with $P(A)=\dfrac25$ and $P(A\cup B)=\dfrac7{10}$. Let $P(B)=x$.`, parts: [
      [R`Show that $\dfrac25+x-\dfrac25x=\dfrac7{10}$.`, 2, R`$P(A\cap B)=\dfrac25x$ because they are independent (R1). Substitute into the formula for $P(A\cup B)$ (A1).`],
      [R`Find $x$.`, 2, R`$\dfrac35x=\dfrac3{10}$ (M1). $x=\dfrac12$ (A1).`],
      [R`Find $P(A'\cap B)$.`, 2, R`$\dfrac35\times\dfrac12$ (M1) $=\dfrac3{10}$ (A1).`]] },
    { p: '2', stem: 'In a survey of 120 students, 70 play a sport, 48 play an instrument and 25 do neither.', parts: [
      ['Find the number who do both.', 2, R`$70+48+25-120$ (M1) $=23$ (A1).`],
      ['Find the probability that a student plays a sport, given that the student plays an instrument.', 2, R`$\dfrac{23}{48}$ (M1)(A1) $=0.479$.`],
      ['Determine whether playing a sport and playing an instrument are independent.', 3, R`$P(S)=\dfrac{70}{120}=0.583$ (A1). Compare with $P(S\mid I)=0.479$ (M1). Not equal, so not independent (R1).`]] }
  ],
  cards: [[R`$P(A\mid B)$`, R`$\dfrac{P(A\cap B)}{P(B)}$`], ['Test for independence', R`$P(A\cap B)=P(A)P(B)$`], ['Mutually exclusive', R`$P(A\cap B)=0$`], [R`$P(A\cup B)$`, R`$P(A)+P(B)-P(A\cap B)$`], ['P(at least one)', R`$1-P(\text{none})$`], ['Tree diagram rules', 'Multiply along branches; add between separate paths.']]
};

const t4 = {
  notes: [
    ['Discrete random variables (SL 4.7)', R`A random variable $X$ takes numerical values with given probabilities. All probabilities are between 0 and 1 and $\sum P(X=x)=1$. Use this total to find an unknown $k$.`],
    ['Expected value', R`$E(X)=\sum x\,P(X=x)$: the long-run average. It does not have to be a possible value of $X$.

A game is **fair** if the expected gain is zero: expected winnings equal the cost to play.`],
    ['Binomial distribution (SL 4.8)', R`$X\sim B(n,p)$ counts successes when:

1. there is a **fixed number** $n$ of trials
2. each trial has two outcomes
3. $p$ is **constant**
4. trials are **independent**

$P(X=x)=\dbinom nxp^x(1-p)^{n-x}$. On Paper 2 use binomial pdf for “exactly” and cdf for “at most”.`],
    ['Mean and variance', R`$E(X)=np$ and $\text{Var}(X)=np(1-p)$. Standard deviation is the square root of the variance.`],
    ['Translating words', R`- At least 4: $P(X\ge4)=1-P(X\le3)$
- More than 4: $1-P(X\le4)$
- Fewer than 4: $P(X\le3)$
- Between 3 and 6 inclusive: $P(X\le6)-P(X\le2)$`]
  ],
  traps: [R`Using $1-P(X\le4)$ for “at least 4”.`, R`Using a binomial for draws without replacement from a small group.`, R`Forgetting to subtract the cost in a game question.`, R`Giving the variance when asked for the standard deviation.`],
  formulas: [[R`E(X)=\sum x\,P(X=x)`, 'Expected value of a discrete random variable', 1], [R`E(X)=np`, 'Binomial mean', 1], [R`\text{Var}(X)=np(1-p)`, 'Binomial variance', 1], [R`P(X=x)=\binom nxp^x(1-p)^{n-x}`, 'Binomial probability', 0]],
  examples: [
    [R`$P(X=x)=kx$ for $x=1,2,3,4$. Find $k$ and $E(X)$.`, [R`$k(1+2+3+4)=1\Rightarrow k=\dfrac1{10}$`, R`$E(X)=\dfrac{1+4+9+16}{10}=3$`]],
    [R`A basketball player scores each free throw with probability 0.75. In 10 throws, find the probability of exactly 8 and of at least 8 successes.`, [R`$X\sim B(10,0.75)$`, R`$P(X=8)=\binom{10}8(0.75)^8(0.25)^2=0.282$`, R`$P(X\ge8)=1-P(X\le7)=0.526$`]]
  ],
  mcq: [
    [R`$X\sim B(20,0.3)$. $E(X)$ and $\text{Var}(X)$ are`, ['6 and 4.2', '6 and 2.05', '14 and 4.2', '6 and 14'], R`$np=6$ and $np(1-p)=4.2$.`],
    ['A game costs 2 dollars. You win 10 dollars with probability 0.15, otherwise nothing. The expected gain is', ['−0.50 dollars', '1.50 dollars', '0.50 dollars', '−2 dollars'], R`$10\times0.15-2$.`],
    [R`For $X\sim B(12,p)$, “more than 5” is`, [R`$1-P(X\le5)$`, R`$1-P(X\le4)$`, R`$P(X\le5)$`, R`$1-P(X=5)$`], '6 or more.'],
    ['Which situation is binomial?', ['Number of sixes in 10 rolls of a die', 'Number of rolls until the first six', 'Number of aces in 5 cards dealt without replacement', 'Height of 10 people'], 'Fixed n, two outcomes, constant p, independent.'],
    [R`$P(X=0)=0.2$, $P(X=1)=0.5$ and $P(X=2)=a$. $E(X)$ is`, ['1.1', '1', '0.8', '1.3'], R`$a=0.3$, so $0.5+0.6$.`]
  ],
  gen: [
    r => { const k = r.int(5, 14), p = r.int(2, 8) / 10, x = r.int(1, Math.min(6, k - 1)), v = C(k, x) * p ** x * (1 - p) ** (k - x); return { q: R`$X\sim B(${k},${p})$. Find $P(X=${x})$.`, a: v, u: '', tol: 0.015, s: R`$\binom{${k}}{${x}}(${p})^{${x}}(${+(1 - p).toFixed(1)})^{${k - x}}=${n(v)}$` }; },
    r => { const k = r.int(6, 14), p = r.int(2, 7) / 10, x = r.int(2, 5); let v = 0; for (let i = 0; i < x; i++) v += C(k, i) * p ** i * (1 - p) ** (k - i); return { q: R`$X\sim B(${k},${p})$. Find $P(X\ge${x})$.`, a: 1 - v, u: '', tol: 0.01, s: R`$1-P(X\le${x - 1})=1-${n(v)}=${n(1 - v)}$` }; },
    r => { const a = r.int(1, 4) / 10, b = r.int(1, 4) / 10, c = +(1 - a - b).toFixed(1), x = r.int(3, 9), E = 1 * a + 2 * b + x * c; return { q: R`$X$ takes the values 1, 2 and ${x} with probabilities ${a}, ${b} and $k$. Find $E(X)$.`, a: E, u: '', tol: 0.005, s: R`$k=${c}$, so $E(X)=${a}+2\times${b}+${x}\times${c}=${n(E)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`A discrete random variable $X$ has $P(X=1)=\dfrac16$, $P(X=2)=p$, $P(X=3)=q$ and $P(X=6)=\dfrac16$. $E(X)=3$.`, parts: [
      [R`Show that $p+q=\dfrac23$.`, 1, R`The probabilities add to 1: $p+q=1-\dfrac26$ (A1).`],
      [R`Find $p$ and $q$.`, 4, R`$\dfrac16+2p+3q+1=3$ (M1)(A1). $2p+3q=\dfrac{11}6$. Solve with $p+q=\dfrac23$ (M1): $q=\dfrac12$, $p=\dfrac16$ (A1).`]] },
    { p: '2', stem: 'A factory finds that 4% of its light bulbs are faulty. Bulbs are packed at random in boxes of 25.', parts: [
      ['Find the expected number of faulty bulbs in a box.', 1, R`$25\times0.04=1$ (A1).`],
      ['Find the probability that a box has exactly 2 faulty bulbs.', 2, R`$X\sim B(25,0.04)$ (M1). $0.188$ (A1).`],
      ['Find the probability that a box has more than 2 faulty bulbs.', 2, R`$1-P(X\le2)$ (M1) $=0.0765$ (A1).`],
      ['A store buys 10 boxes. Find the probability that at least one of them has more than 2 faulty bulbs.', 3, R`$Y\sim B(10,0.0765)$ (M1). $1-(1-0.0765)^{10}$ (M1) $=0.549$ (A1).`]] }
  ],
  cards: [[R`$E(X)$ for a discrete variable`, R`$\sum x\,P(X=x)$`], ['Mean and variance of a binomial', R`$np$ and $np(1-p)$`], ['Four conditions for a binomial', 'Fixed number of trials, two outcomes, constant probability, independent trials.'], ['When is a game fair?', 'When the expected gain is zero.'], [R`$P(X\ge k)$ using cdf`, R`$1-P(X\le k-1)$`], ['Sum of all probabilities', '1']]
};

const t5 = {
  notes: [
    ['The normal curve (SL 4.9)', R`$X\sim N(\mu,\sigma^2)$ is continuous, bell-shaped and symmetric about $\mu$. The total area is 1 and area means probability. The second number is the **variance**, so $N(50,16)$ has $\sigma=4$.

About 68% of values lie within $1\sigma$ of the mean, 95% within $2\sigma$ and 99.7% within $3\sigma$.`],
    ['Finding probabilities', R`Use normal cdf with a lower bound, upper bound, $\mu$ and $\sigma$. Sketch the curve and shade the area first. $P(X=a)=0$ for a continuous variable, so $P(X<a)=P(X\le a)$.`],
    ['Inverse normal', R`Given an area, find the value. The calculator uses the area to the **left**. For “the top 10%” enter 0.90. By symmetry $P(X<\mu)=0.5$.`],
    ['Standardizing (SL 4.12)', R`$z=\dfrac{x-\mu}\sigma$ counts how many standard deviations $x$ is from the mean, and $Z\sim N(0,1)$. Use it to compare results from different distributions.`],
    ['Unknown mean or standard deviation', R`1. Turn each probability into a left-tail area.
2. Use inverse normal with $\mu=0$, $\sigma=1$ to get $z$.
3. Write $z=\dfrac{x-\mu}\sigma$ and solve. Two unknowns need two equations.

Values below the mean must give a **negative** $z$.`]
  ],
  traps: [R`Entering the variance where the calculator wants $\sigma$.`, R`Using a right-tail area in inverse normal.`, R`Losing the negative sign on $z$ for values below the mean.`, R`Writing calculator syntax such as normcdf(…) as your working. Write $P(X>5)$ and $X\sim N(\dots)$ instead.`],
  formulas: [[R`z=\frac{x-\mu}\sigma`, 'Standardized normal variable', 1], [R`P(\mu-\sigma<X<\mu+\sigma)\approx0.68`, 'One standard deviation', 0], [R`P(\mu-2\sigma<X<\mu+2\sigma)\approx0.95`, 'Two standard deviations', 0]],
  examples: [
    [R`Heights are $N(170,49)$ in cm. Find $P(X>180)$ and the height exceeded by 5% of people.`, [R`$\sigma=7$. $P(X>180)=0.0766$`, R`Left area 0.95: $h=181.5\ \text{cm}$`]],
    [R`$X\sim N(\mu,\sigma^2)$ with $P(X<20)=0.1$ and $P(X<32)=0.8$. Find $\mu$ and $\sigma$.`, [R`$z_1=-1.2816$ and $z_2=0.8416$`, R`$20=\mu-1.2816\sigma$ and $32=\mu+0.8416\sigma$`, R`Subtract: $12=2.1232\sigma\Rightarrow\sigma=5.65$ and $\mu=27.2$`]]
  ],
  mcq: [
    [R`$X\sim N(100,225)$. The standard deviation is`, ['15', '225', '22.5', '10'], R`$\sqrt{225}$.`],
    [R`About what percentage of a normal population lies more than 2 standard deviations above the mean?`, ['2.5%', '5%', '16%', '0.3%'], 'Half of the 5% that lies outside.'],
    [R`$P(X<30)=0.35$ for a normal variable. Then $\mu$ is`, ['greater than 30', 'less than 30', 'equal to 30', 'impossible to compare with 30'], 'Less than half of the area lies below 30.'],
    [R`$P(X>a)=0.12$. The left-tail area to enter for inverse normal is`, ['0.88', '0.12', '0.38', '0.62'], R`$1-0.12$.`],
    ['Emma scores 78 on a test with mean 70 and σ = 5. Jack scores 84 on one with mean 72 and σ = 10. Who did better relative to the group?', ['Emma', 'Jack', 'They did equally well', 'It cannot be decided'], 'z = 1.6 compared with z = 1.2.']
  ],
  gen: [
    r => { const m = r.int(30, 150), s = r.int(3, 15), z = r.int(-18, 18) / 10, x = Math.round(m + z * s), p = cdf((x - m) / s); return { q: R`$X\sim N(${m},${s * s})$. Find $P(X<${x})$.`, a: p, u: '', tol: 0.015, s: R`$\sigma=${s}$, $z=${n((x - m) / s)}$, so $P(X<${x})=${n(p)}$` }; },
    r => { const m = r.int(30, 150), s = r.int(3, 15), t = r.pick([2, 5, 10, 15, 20, 25]), x = m + s * inv(1 - t / 100); return { q: R`$X\sim N(${m},${s * s})$. Find the value exceeded by the top ${t}%.`, a: x, u: '', tol: 0.004, s: R`Left area ${1 - t / 100}: $x=${n(x, 4)}$` }; },
    r => { const m = r.int(40, 90), p = r.pick([5, 10, 20, 25]), d = r.int(4, 20), s = -d / inv(p / 100); return { q: R`$X\sim N(${m},\sigma^2)$ and $P(X<${m - d})=${p / 100}$. Find $\sigma$.`, a: s, u: '', tol: 0.012, s: R`$z=${n(inv(p / 100), 4)}=\dfrac{${m - d}-${m}}\sigma$, so $\sigma=${n(s)}$` }; }
  ],
  exam: [
    { p: '2', stem: R`The mass $M$ of apples from an orchard is normally distributed with mean 152 g and standard deviation 11 g.`, parts: [
      ['Find the probability that an apple has a mass greater than 165 g.', 2, R`$P(M>165)$ (M1) $=0.119$ (A1).`],
      ['The lightest 8% are used for juice. Find the greatest mass of an apple used for juice.', 2, R`$P(M<a)=0.08$ (M1). $a=137\ \text{g}$ (A1).`],
      ['Six apples are chosen at random. Find the probability that exactly two have a mass greater than 165 g.', 3, R`$X\sim B(6,0.1186)$ (M1)(A1). $0.127$ (A1).`],
      ['Another orchard has the same standard deviation, and 30% of its apples are heavier than 165 g. Find its mean.', 3, R`$z=0.5244$ (A1). $\dfrac{165-\mu}{11}=0.5244$ (M1). $\mu=159\ \text{g}$ (A1).`]] }
  ],
  cards: [[R`In $N(\mu,\sigma^2)$ the second number is…`, 'the variance.'], ['68–95–99.7 rule', 'Percentages within 1, 2 and 3 standard deviations of the mean.'], ['Standardizing formula', R`$z=\dfrac{x-\mu}\sigma$`], ['Inverse normal needs which area?', 'The area to the left.'], [R`$P(X=5)$ for a continuous variable`, '0'], ['Two unknowns μ and σ need…', 'two probability statements, giving two equations.']]
};
export default { t1, t2, t3, t4, t5 };
