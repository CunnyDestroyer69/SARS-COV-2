import { sci as n } from '../core/rich.js';
const R = String.raw, D = Math.PI / 180;

const g1 = {
  notes: [
    ['Distance and midpoint in 3D (SL 3.1)', R`For $(x_1,y_1,z_1)$ and $(x_2,y_2,z_2)$:

- Distance: $d=\sqrt{(x_1-x_2)^2+(y_1-y_2)^2+(z_1-z_2)^2}$
- Midpoint: $\left(\dfrac{x_1+x_2}2,\dfrac{y_1+y_2}2,\dfrac{z_1+z_2}2\right)$`],
    ['Volume and surface area', R`- Prism or cylinder: base area × height.
- Pyramid or cone: $\frac13$ × base area × height.
- Sphere: $V=\frac43\pi r^3$ and $A=4\pi r^2$.
- Cone curved surface: $\pi rl$, where $l$ is the **slant** height, $l=\sqrt{r^2+h^2}$.

For combined solids, count only the outside faces: the joined face is not part of the surface.`],
    ['Finding right triangles inside solids', R`Most 3D angle questions become two steps of Pythagoras and SOH-CAH-TOA. Draw the 2D triangle separately and label it.`],
    ['Angle between a line and a plane', R`Drop a perpendicular from a point on the line to the plane. The angle is between the line and its **projection** (shadow) on the plane.

In a box $a\times b\times h$, the space diagonal makes angle $\theta$ with the base where $\tan\theta=\dfrac h{\sqrt{a^2+b^2}}$.`],
    ['Angle between two lines', R`Find a triangle that contains both lines and use the cosine rule, or a right triangle if there is one. In a symmetrical solid, half the triangle is often right-angled.`]
  ],
  traps: [R`Using the vertical height instead of the slant height in $\pi rl$ (or the reverse in the volume).`, R`Adding the full surface of both shapes in a combined solid.`, R`Rounding halfway through. Keep the unrounded value in the calculator.`],
  formulas: [[R`d=\sqrt{(x_1-x_2)^2+(y_1-y_2)^2+(z_1-z_2)^2}`, 'Distance in 3D', 1], [R`V=\tfrac13Ah`, 'Right pyramid', 1], [R`V=\tfrac13\pi r^2h,\quad A=\pi rl`, 'Right cone: volume and curved surface', 1], [R`V=\tfrac43\pi r^3,\quad A=4\pi r^2`, 'Sphere', 1], [R`l=\sqrt{r^2+h^2}`, 'Slant height of a cone', 0]],
  examples: [
    [R`A square pyramid has base side 10 cm and height 12 cm. Find the angle between a sloping edge and the base.`, [R`Half the base diagonal: $\dfrac{10\sqrt2}2=7.071\ \text{cm}$`, R`$\tan\theta=\dfrac{12}{7.071}\Rightarrow\theta=59.5°$`]],
    [R`A solid is a cone of radius 3 cm and height 4 cm on top of a hemisphere of the same radius. Find its volume and surface area.`, [R`$V=\frac13\pi(9)(4)+\frac23\pi(27)=12\pi+18\pi=30\pi=94.2\ \text{cm}^3$`, R`$l=5$, so $A=\pi(3)(5)+2\pi(9)=33\pi=104\ \text{cm}^2$ (no flat circle).`]]
  ],
  mcq: [
    [R`The distance between $(1,2,3)$ and $(3,-1,9)$ is`, ['7', '11', '49', '5'], R`$\sqrt{4+9+36}$.`],
    ['A cone and a cylinder have the same radius and height. Cylinder volume divided by cone volume is', ['3', R`$\frac13$`, '2', R`$\pi$`], 'The cone is one third.'],
    ['The radius of a sphere is doubled. Its volume is multiplied by', ['8', '4', '2', '6'], R`$V\propto r^3$.`],
    ['The midpoint of A(2, −1, 4) and B is (3, 1, 1). B is', ['(4, 3, −2)', '(2.5, 0, 2.5)', '(1, 2, −3)', '(5, 0, 5)'], 'Go the same step again from the midpoint.'],
    ['The angle between a line and a plane is measured between the line and', ['its projection on the plane', 'the normal to the plane', 'any line in the plane', 'the longest edge of the plane'], 'The projection gives the smallest angle.']
  ],
  gen: [
    r => { const a = r.int(-5, 5), b = r.int(-5, 5), c = r.int(-5, 5), p = r.int(1, 6), q = r.int(1, 6), s = r.int(1, 6), d = Math.hypot(p, q, s); return { q: R`Find the distance between $(${a},${b},${c})$ and $(${a + p},${b - q},${c + s})$.`, a: d, u: '', s: R`$\sqrt{${p}^2+${q}^2+${s}^2}=\sqrt{${p * p + q * q + s * s}}=${n(d)}$` }; },
    r => { const a = r.int(3, 12), b = r.int(3, 12), h = r.int(3, 12), t = Math.atan(h / Math.hypot(a, b)) / D; return { q: R`A box has base ${a} cm by ${b} cm and height ${h} cm. Find the angle between its space diagonal and the base, in degrees.`, a: t, u: '°', s: R`$\tan\theta=\dfrac{${h}}{\sqrt{${a}^2+${b}^2}}$, so $\theta=${n(t)}°$` }; },
    r => { const q = r.int(2, 9), h = r.int(3, 15), A = Math.PI * q * Math.hypot(q, h) + Math.PI * q * q; return { q: R`Find the total surface area of a solid cone with radius ${q} cm and vertical height ${h} cm.`, a: A, u: 'cm²', s: R`$l=\sqrt{${q}^2+${h}^2}=${n(Math.hypot(q, h))}$, $A=\pi rl+\pi r^2=${n(A)}\ \text{cm}^2$` }; }
  ],
  exam: [
    { p: '2', stem: R`A right pyramid ABCDV has a rectangular base with AB = 8 cm and BC = 6 cm. The vertex V is 11 cm directly above the center O of the base.`, parts: [
      ['Find the volume of the pyramid.', 2, R`$\frac13\times48\times11$ (M1) $=176\ \text{cm}^3$ (A1).`],
      ['Find the length of VA.', 2, R`AO = 5 (A1). $\text{VA}=\sqrt{25+121}=12.1\ \text{cm}$ (A1).`],
      ['Find the angle between VA and the base.', 2, R`$\tan^{-1}\dfrac{11}5$ (M1) $=65.6°$ (A1).`],
      ['Find the angle AVB.', 3, R`$\cos\text{AVB}=\dfrac{146+146-64}{2\times146}$ (M1)(A1). $38.7°$ (A1).`]] }
  ],
  cards: [['Volume of a cone', R`$\frac13\pi r^2h$`], ['Curved surface of a cone', R`$\pi rl$, with $l$ the slant height`], ['Volume and surface of a sphere', R`$\frac43\pi r^3$ and $4\pi r^2$`], ['Angle between a line and a plane', 'The angle between the line and its projection on the plane.'], [R`Space diagonal of an $a\times b\times c$ box`, R`$\sqrt{a^2+b^2+c^2}$`], ['Prism volume', 'Area of cross-section × length']]
};

const g2 = {
  notes: [
    ['Right triangles (SL 3.2)', R`$\sin\theta=\dfrac{\text{opp}}{\text{hyp}},\ \cos\theta=\dfrac{\text{adj}}{\text{hyp}},\ \tan\theta=\dfrac{\text{opp}}{\text{adj}}$. If there is no right angle, use the rules below.`],
    ['Sine rule', R`$\dfrac a{\sin A}=\dfrac b{\sin B}=\dfrac c{\sin C}$. Use it when you know a side **and its opposite angle**, plus one more side or angle. Side $a$ is opposite angle $A$.`],
    ['Cosine rule', R`- Two sides and the angle between them: $c^2=a^2+b^2-2ab\cos C$
- Three sides: $\cos C=\dfrac{a^2+b^2-c^2}{2ab}$

If the angle is obtuse its cosine is negative, so the opposite side is longer than Pythagoras would give.`],
    ['Area of a triangle', R`$\text{Area}=\frac12ab\sin C$, where $C$ is the angle **between** sides $a$ and $b$.`],
    ['Elevation, depression and bearings (SL 3.3)', R`- Angle of **elevation**: up from the horizontal. Angle of **depression**: down from the horizontal. The two are equal when looking along the same line (parallel lines).
- **Bearings**: three digits, clockwise from north, such as 065°. To go back along a bearing, add or subtract 180°.

Draw a north line at every point.`]
  ],
  traps: [R`Being in the wrong calculator mode. Check: $\sin30=0.5$ in degrees.`, R`Measuring depression from the vertical.`, R`Using the sine rule for an angle and missing the obtuse possibility (see SL 3.5).`, R`Using $\frac12ab\sin C$ with an angle that is not between the two sides.`],
  formulas: [[R`\frac a{\sin A}=\frac b{\sin B}=\frac c{\sin C}`, 'Sine rule', 1], [R`c^2=a^2+b^2-2ab\cos C`, 'Cosine rule', 1], [R`\cos C=\frac{a^2+b^2-c^2}{2ab}`, 'Cosine rule for an angle', 1], [R`A=\tfrac12ab\sin C`, 'Area of a triangle', 1]],
  examples: [
    [R`From a point 50 m from the base of a tower the angle of elevation of the top is $38°$. Find the height of the tower.`, [R`$h=50\tan38°=39.1\ \text{m}$`]],
    [R`A ship sails 12 km on a bearing of 070°, then 9 km on a bearing of 160°. How far is it from the start, and on what bearing?`, [R`The turn is $90°$, so the triangle is right-angled: $d=\sqrt{144+81}=15\ \text{km}$.`, R`Angle at the start: $\tan^{-1}\dfrac9{12}=36.9°$.`, R`Bearing: $070°+36.9°=107°$`]]
  ],
  mcq: [
    [R`In a triangle two sides are 5 and 8 with an angle of $60°$ between them. The third side is`, ['7', R`$\sqrt{129}$`, '9', R`$\sqrt{89}$`], R`$25+64-40=49$.`],
    [R`The area of a triangle with sides 6 and 10 and included angle $30°$ is`, ['15', '30', '60', R`$15\sqrt3$`], R`$\frac12\times60\times\frac12$.`],
    ['The bearing of B from A is 125°. The bearing of A from B is', ['305°', '055°', '235°', '125°'], R`$125+180$.`],
    ['A triangle has sides 7, 8 and 13. Its largest angle is', ['120°', '60°', '90°', '135°'], R`$\cos C=\dfrac{49+64-169}{112}=-\frac12$.`],
    ['You know two angles and one side. The best first tool is', ['the sine rule', 'the cosine rule', 'Pythagoras', 'the area formula'], 'The third angle is known, so a side–angle pair exists.']
  ],
  gen: [
    r => { const a = r.int(4, 15), b = r.int(4, 15), g = r.int(25, 145), c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(g * D)); return { q: R`In triangle ABC, $a=${a}$, $b=${b}$ and $C=${g}°$. Find $c$.`, a: c, u: '', s: R`$c^2=${a}^2+${b}^2-2(${a})(${b})\cos${g}°$, so $c=${n(c)}$` }; },
    r => { const a = r.int(5, 20), A = r.int(30, 80), B = r.int(25, 85), b = a * Math.sin(B * D) / Math.sin(A * D); return { q: R`In triangle ABC, $a=${a}$, $A=${A}°$ and $B=${B}°$. Find $b$.`, a: b, u: '', s: R`$b=\dfrac{${a}\sin${B}°}{\sin${A}°}=${n(b)}$` }; },
    r => { const a = r.int(5, 12), b = r.int(5, 12), c = r.int(Math.abs(a - b) + 2, a + b - 2), t = Math.acos((a * a + b * b - c * c) / 2 / a / b) / D; return { q: R`A triangle has sides ${a}, ${b} and ${c}. Find the angle opposite the side of length ${c}, in degrees.`, a: t, u: '°', s: R`$\cos C=\dfrac{${a}^2+${b}^2-${c}^2}{2(${a})(${b})}$, so $C=${n(t)}°$` }; }
  ],
  exam: [
    { p: '2', stem: 'A drone flies from P on a bearing of 040° for 320 m to Q, then on a bearing of 115° for 450 m to R.', parts: [
      ['Show that angle PQR is 105°.', 2, R`At Q, the direction back to P is $220°$ (M1). $220°-115°=105°$ (A1).`],
      ['Find the distance PR.', 3, R`$PR^2=320^2+450^2-2(320)(450)\cos105°$ (M1)(A1). $PR=616\ \text{m}$ (A1).`],
      ['Find the bearing of R from P.', 3, R`$\dfrac{\sin\text{QPR}}{450}=\dfrac{\sin105°}{616}$ (M1). $\text{QPR}=44.9°$ (A1). Bearing $084.9°$, which is $085°$ (A1).`],
      ['Find the area enclosed by triangle PQR.', 2, R`$\frac12(320)(450)\sin105°$ (M1) $=69\,500\ \text{m}^2$ (A1).`]] }
  ],
  cards: [['When do you use the cosine rule?', 'Two sides and the included angle, or all three sides.'], ['When do you use the sine rule?', 'When you have a side and its opposite angle, plus one more piece.'], ['Area with two sides and the included angle', R`$\frac12ab\sin C$`], ['How is a bearing measured?', 'Clockwise from north, with three digits.'], ['Angle of depression', 'Measured down from the horizontal.'], ['Back bearing', 'Add or subtract 180°.']]
};

const g3 = {
  notes: [
    ['Radians (SL 3.4)', R`One radian is the angle at the center of a circle when the arc length equals the radius. $\pi\ \text{rad}=180°$.

Degrees to radians: multiply by $\dfrac\pi{180}$. Radians to degrees: multiply by $\dfrac{180}\pi$.`],
    ['Arcs and sectors', R`With $\theta$ in **radians**: arc length $l=r\theta$ and sector area $A=\frac12r^2\theta$.

- Sector perimeter: $2r+r\theta$.
- Segment area: sector minus triangle, $\frac12r^2(\theta-\sin\theta)$.`],
    ['The unit circle (SL 3.5)', R`A point at angle $\theta$ on the unit circle is $(\cos\theta,\sin\theta)$, and $\tan\theta=\dfrac{\sin\theta}{\cos\theta}$. This defines the ratios for any angle.

Signs by quadrant: 1 all positive, 2 sin only, 3 tan only, 4 cos only.

- $\sin(\pi-\theta)=\sin\theta$
- $\cos(2\pi-\theta)=\cos\theta$
- $\tan(\pi+\theta)=\tan\theta$`],
    ['Exact values to know for Paper 1', R`| | $0$ | $\frac\pi6$ | $\frac\pi4$ | $\frac\pi3$ | $\frac\pi2$ |
|---|---|---|---|---|---|
| sin | $0$ | $\frac12$ | $\frac{\sqrt2}2$ | $\frac{\sqrt3}2$ | $1$ |
| cos | $1$ | $\frac{\sqrt3}2$ | $\frac{\sqrt2}2$ | $\frac12$ | $0$ |
| tan | $0$ | $\frac{\sqrt3}3$ | $1$ | $\sqrt3$ | undefined |`],
    ['The ambiguous case of the sine rule', R`Because $\sin(180°-\theta)=\sin\theta$, finding an **angle** with the sine rule can give two triangles. If you know two sides and an angle that is not between them, test both $B$ and $180°-B$. Keep the second only if the angles still add to less than $180°$.`]
  ],
  traps: [R`Using $l=r\theta$ with degrees.`, R`Forgetting the two radii in the perimeter of a sector.`, R`Giving a decimal when “exact value” is asked.`, R`Losing the sign for angles in quadrants 2, 3 and 4.`],
  formulas: [[R`l=r\theta`, 'Arc length (radians)', 1], [R`A=\tfrac12r^2\theta`, 'Sector area (radians)', 1], [R`\tan\theta=\frac{\sin\theta}{\cos\theta}`, 'Tangent identity', 1], [R`A=\tfrac12r^2(\theta-\sin\theta)`, 'Segment area', 0]],
  examples: [
    [R`A sector has radius 6 cm and area $24\ \text{cm}^2$. Find its angle and perimeter.`, [R`$24=\frac12(36)\theta\Rightarrow\theta=\frac43$`, R`Perimeter $=12+6\times\frac43=20\ \text{cm}$`]],
    [R`In triangle ABC, $A=30°$, $a=5$ and $b=8$. Find the possible values of $B$.`, [R`$\sin B=\dfrac{8\sin30°}5=0.8$`, R`$B=53.1°$ or $126.9°$`, R`$30°+126.9°<180°$, so both are possible.`]]
  ],
  mcq: [
    [R`$\cos\dfrac{5\pi}6$ equals`, [R`$-\frac{\sqrt3}2$`, R`$\frac{\sqrt3}2$`, R`$-\frac12$`, R`$\frac12$`], R`Reference angle $\frac\pi6$ in quadrant 2, where cosine is negative.`],
    [R`$150°$ in radians is`, [R`$\frac{5\pi}6$`, R`$\frac{2\pi}3$`, R`$\frac{3\pi}4$`, R`$\frac{5\pi}3$`], R`$150\times\frac\pi{180}$.`],
    [R`$\sin\theta<0$ and $\tan\theta>0$. The angle is in quadrant`, ['3', '1', '2', '4'], 'Only tan is positive in quadrant 3.'],
    [R`An arc of length 12 cm belongs to a sector with angle 1.5 rad. The radius is`, ['8 cm', '18 cm', '0.125 cm', '6 cm'], R`$r=\dfrac l\theta$.`],
    [R`Given $\sin x=0.3$, the value of $\sin(\pi-x)$ is`, ['0.3', '−0.3', '0.7', '0.95'], 'Sine is symmetric about 90°.'],
    [R`$\tan\dfrac{4\pi}3$ equals`, [R`$\sqrt3$`, R`$-\sqrt3$`, R`$\frac{\sqrt3}3$`, R`$-\frac{\sqrt3}3$`], R`$\frac{4\pi}3=\pi+\frac\pi3$.`]
  ],
  gen: [
    r => { const q = r.int(3, 20), t = r.int(4, 28) / 10, A = q * q * t / 2; return { q: R`Find the area of a sector with radius ${q} cm and angle ${t} radians.`, a: A, u: 'cm²', s: R`$A=\frac12\times${q}^2\times${t}=${n(A, 4)}\ \text{cm}^2$` }; },
    r => { const q = r.int(3, 20), t = r.int(5, 28) / 10, A = q * q / 2 * (t - Math.sin(t)); return { q: R`A chord cuts off a minor segment with angle ${t} radians in a circle of radius ${q} cm. Find the area of the segment.`, a: A, u: 'cm²', s: R`$\frac12(${q})^2(${t}-\sin${t})=${n(A)}\ \text{cm}^2$` }; },
    r => { const q = r.int(3, 20), t = r.int(4, 28) / 10; return { q: R`Find the perimeter of a sector with radius ${q} cm and angle ${t} radians.`, a: q * (2 + t), u: 'cm', s: R`$2\times${q}+${q}\times${t}=${n(q * (2 + t), 4)}\ \text{cm}$` }; }
  ],
  exam: [
    { p: '1', stem: R`The diagram shows a circle with center O and radius $r$ cm. A sector OAB has angle $\dfrac\pi3$ and arc length $4\pi$ cm.`, parts: [
      [R`Find $r$.`, 2, R`$4\pi=r\times\dfrac\pi3$ (M1). $r=12$ (A1).`],
      ['Find the area of the sector.', 2, R`$\frac12\times144\times\dfrac\pi3$ (M1) $=24\pi\ \text{cm}^2$ (A1).`],
      ['Find the exact area of the segment cut off by the chord AB.', 3, R`Triangle: $\frac12\times144\times\sin\dfrac\pi3$ (M1) $=36\sqrt3$ (A1). Segment $=24\pi-36\sqrt3\ \text{cm}^2$ (A1).`]] },
    { p: '2', stem: R`In triangle PQR, PQ = 9.2 cm, QR = 6.5 cm and angle P $=40°$.`, parts: [
      ['Find the two possible sizes of angle R.', 4, R`$\dfrac{\sin R}{9.2}=\dfrac{\sin40°}{6.5}$ (M1). $\sin R=0.910$ (A1). $R=65.5°$ (A1) or $114.5°$ (A1).`],
      ['Given that R is obtuse, find the area of the triangle.', 3, R`$Q=180°-40°-114.5°=25.5°$ (A1). $\frac12(9.2)(6.5)\sin25.5°$ (M1) $=12.9\ \text{cm}^2$ (A1).`]] }
  ],
  cards: [[R`$\pi$ radians in degrees`, '180°'], ['Arc length and sector area', R`$l=r\theta$ and $A=\frac12r^2\theta$`], [R`$\sin\frac\pi3$`, R`$\frac{\sqrt3}2$`], [R`$\cos\frac\pi4$`, R`$\frac{\sqrt2}2$`], [R`$\tan\frac\pi6$`, R`$\frac{\sqrt3}3$`], ['When can the sine rule give two triangles?', 'When two sides and a non-included angle are known and the angle being found could be obtuse.'], [R`Coordinates at angle $\theta$ on the unit circle`, R`$(\cos\theta,\sin\theta)$`]]
};

const g4 = {
  notes: [
    ['Identities (SL 3.6)', R`- Pythagorean: $\cos^2\theta+\sin^2\theta=1$
- $\sin2\theta=2\sin\theta\cos\theta$
- $\cos2\theta=\cos^2\theta-\sin^2\theta=2\cos^2\theta-1=1-2\sin^2\theta$

Choose the version of $\cos2\theta$ that leaves only one trig function. To find $\cos\theta$ from $\sin\theta$, use a right triangle or the identity, then fix the **sign** from the quadrant.`],
    ['Circular functions (SL 3.7)', R`$f(x)=a\sin(b(x+c))+d$ (cosine is similar):

- Amplitude $|a|=\dfrac{\text{max}-\text{min}}2$
- Period $\dfrac{2\pi}b$
- Horizontal shift: left by $c$
- Principal axis $y=d=\dfrac{\text{max}+\text{min}}2$

$\tan x$ has period $\pi$, no amplitude, and asymptotes at $x=\frac\pi2+k\pi$.`],
    ['Modeling with sine and cosine', R`Use these for tides, Ferris wheels and hours of daylight. Find $d$ and $a$ from the maximum and minimum, $b$ from the period, then the shift from a known point. Use $-\cos$ if the motion starts at a minimum.`],
    ['Solving trig equations (SL 3.8)', R`1. Isolate the trig function.
2. Find the base solution (exact value or calculator).
3. Use the unit circle or graph for the other solution in one cycle.
4. Add or subtract periods to fill the interval.

For $\sin2x=k$ on $0\le x\le2\pi$, solve $\sin u=k$ on $0\le u\le4\pi$ **first**, then halve.`],
    ['Quadratic trig equations', R`Use an identity so only one function remains, then factor. For $2\sin^2x+3\cos x=3$, replace $\sin^2x$ with $1-\cos^2x$ to get $2\cos^2x-3\cos x+1=0$.

Reject values outside $[-1,1]$ for sine and cosine.`]
  ],
  traps: [R`Dividing by $\cos x$ and losing solutions. Factor instead.`, R`Forgetting to widen the interval for $2x$ or $3x$.`, R`Reading the period of $\sin3x$ as $3$.`, R`Working in degrees when the interval is in radians.`],
  formulas: [[R`\cos^2\theta+\sin^2\theta=1`, 'Pythagorean identity', 1], [R`\sin2\theta=2\sin\theta\cos\theta`, 'Double angle: sine', 1], [R`\cos2\theta=\cos^2\theta-\sin^2\theta=2\cos^2\theta-1=1-2\sin^2\theta`, 'Double angle: cosine', 1], [R`\text{period}=\frac{2\pi}b`, 'Period of sin(bx) and cos(bx)', 0], [R`|a|=\frac{\text{max}-\text{min}}2,\ d=\frac{\text{max}+\text{min}}2`, 'Amplitude and principal axis', 0]],
  examples: [
    [R`Given $\sin\theta=\dfrac35$ and $\dfrac\pi2<\theta<\pi$, find $\cos\theta$ and $\sin2\theta$.`, [R`$\cos^2\theta=1-\dfrac9{25}=\dfrac{16}{25}$. In quadrant 2 cosine is negative: $\cos\theta=-\dfrac45$.`, R`$\sin2\theta=2\times\dfrac35\times\left(-\dfrac45\right)=-\dfrac{24}{25}$`]],
    [R`Solve $\sin2x=\cos x$ for $0\le x\le2\pi$.`, [R`$2\sin x\cos x-\cos x=0\Rightarrow\cos x(2\sin x-1)=0$`, R`$\cos x=0$: $x=\dfrac\pi2,\dfrac{3\pi}2$`, R`$\sin x=\frac12$: $x=\dfrac\pi6,\dfrac{5\pi}6$`]]
  ],
  mcq: [
    [R`The period of $y=3\cos(4x)+1$ is`, [R`$\frac\pi2$`, R`$8\pi$`, R`$4$`, R`$\frac\pi4$`], R`$\dfrac{2\pi}4$.`],
    [R`The maximum value of $5-2\sin x$ is`, ['7', '3', '5', '2'], R`When $\sin x=-1$.`],
    [R`$1-2\sin^2\left(\dfrac\pi8\right)$ equals`, [R`$\frac{\sqrt2}2$`, R`$\frac12$`, R`$\frac{\sqrt3}2$`, '0'], R`It is $\cos\frac\pi4$.`],
    [R`How many solutions does $\cos2x=0.4$ have for $0\le x\le2\pi$?`, ['4', '2', '1', '8'], 'Two cycles with two solutions each.'],
    [R`If $\cos\theta=\frac13$ and $\theta$ is acute, then $\cos2\theta$ is`, [R`$-\frac79$`, R`$\frac23$`, R`$\frac79$`, R`$-\frac19$`], R`$2\times\frac19-1$.`],
    ['A tide varies between 2 m and 8 m with period 12 hours. A suitable model is', [R`$3\cos\left(\frac{\pi t}6\right)+5$`, R`$6\cos\left(\frac{\pi t}6\right)+2$`, R`$3\cos(12t)+5$`, R`$5\cos\left(\frac{\pi t}{12}\right)+3$`], R`Amplitude 3, axis 5, $b=\frac{2\pi}{12}$.`]
  ],
  gen: [
    r => { const [p, q, h] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [7, 24, 25]]), s = r.pick([1, -1]), v = 2 * p * q * s / h / h; return { q: R`$\sin\theta=\dfrac{${p}}{${h}}$ and $\theta$ is ${s > 0 ? 'acute' : 'obtuse'}. Find $\sin2\theta$.`, a: v, u: '', tol: 0.005, s: R`$\cos\theta=${s < 0 ? '-' : ''}\dfrac{${q}}{${h}}$, so $\sin2\theta=${s < 0 ? '-' : ''}\dfrac{${2 * p * q}}{${h * h}}=${n(v)}$` }; },
    r => { const M = r.int(8, 30), m = r.int(-5, 6), T = r.pick([6, 8, 10, 12, 24]), t = r.int(1, T / 2), h = (M - m) / 2 * Math.cos(2 * Math.PI * t / T) + (M + m) / 2; return { q: R`$h(t)=a\cos(bt)+d$ has maximum ${M} at $t=0$, minimum ${m} and period ${T}. Find $h(${t})$.`, a: h, u: '', tol: 0.02, s: R`$a=${(M - m) / 2}$, $d=${(M + m) / 2}$, $b=\dfrac{2\pi}{${T}}$, so $h(${t})=${n(h)}$` }; },
    r => { const k = r.int(1, 9) / 10, x = Math.asin(k); return { q: R`Solve $\sin x=${k}$ for $\dfrac\pi2\le x\le\pi$, in radians.`, a: Math.PI - x, u: 'rad', tol: 0.005, s: R`$x=\pi-\sin^{-1}(${k})=\pi-${n(x)}=${n(Math.PI - x)}$` }; }
  ],
  exam: [
    { p: '1', stem: R`Consider the equation $2\cos^2x+\sin x=1$ for $0\le x\le2\pi$.`, parts: [
      [R`Show that it can be written as $2\sin^2x-\sin x-1=0$.`, 2, R`$2(1-\sin^2x)+\sin x=1$ (M1). Rearranged to the given form (A1).`],
      ['Hence solve the equation.', 5, R`$(2\sin x+1)(\sin x-1)=0$ (M1). $\sin x=-\frac12$ or $\sin x=1$ (A1). $x=\dfrac\pi2$ (A1), $\dfrac{7\pi}6$ (A1), $\dfrac{11\pi}6$ (A1).`]] },
    { p: '2', stem: R`The height of a seat on a Ferris wheel is $h(t)=-28\cos\left(\dfrac{\pi t}{10}\right)+31$ meters, where $t$ is in minutes.`, parts: [
      ['Find the minimum and maximum heights.', 2, R`3 m (A1) and 59 m (A1).`],
      ['Find the time for one full turn.', 1, R`$\dfrac{2\pi}{\pi/10}=20$ minutes (A1).`],
      ['Find how long the seat is above 45 m in one turn.', 4, R`$-28\cos\left(\dfrac{\pi t}{10}\right)+31=45$ (M1). $t=6.67$ (A1) and $13.3$ (A1). 6.67 minutes (A1).`]] }
  ],
  cards: [[R`$\sin2\theta$`, R`$2\sin\theta\cos\theta$`], [R`Three forms of $\cos2\theta$`, R`$\cos^2\theta-\sin^2\theta$, $2\cos^2\theta-1$, $1-2\sin^2\theta$`], [R`Period of $\sin bx$`, R`$\dfrac{2\pi}b$`], [R`Period of $\tan x$`, R`$\pi$`], ['Amplitude from max and min', R`$\dfrac{\text{max}-\text{min}}2$`], [R`Before solving $\sin3x=k$ on $0\le x\le2\pi$…`, R`widen the interval: $0\le3x\le6\pi$.`]]
};
export default { g1, g2, g3, g4 };
