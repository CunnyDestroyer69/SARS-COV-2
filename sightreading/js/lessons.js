/* The course. Each lesson is a list of short steps:
   {h, p, score, kb}  read and look      {ask, choices, a, why}  a question, first choice is right
   {tap, want}        find it on the keys   and a closing drill that practises the same thing.       */
'use strict';
const S = (rh, x = {}) => ({ rh, ...x }), B = (lh, x = {}) => ({ lh, ...x }), G2 = (rh, lh, x = {}) => ({ rh, lh, ...x });
const COURSE = [
  { title: 'Finding your way', blurb: 'From the keys under your hands to the lines on the page.', lessons: [
    { id: 'keys', title: 'The pattern on the keyboard', steps: [
      { h: 'Black keys are your map', p: 'Black keys come in groups of two and three, all the way up. Every white key gets its name from where it sits in that pattern. The white key just left of a group of two is always <b>C</b>.', kb: { lo: 48, hi: 83, mark: [48, 60, 72] } },
      { h: 'Seven letters, then repeat', p: 'White keys run A B C D E F G and start over. From one C to the next is an <b>octave</b>: same letter, higher sound. The C nearest the middle of the piano is Middle C, written C4.', kb: { lo: 60, hi: 83, labels: true }, hear: [60, 62, 64, 65, 67, 69, 71, 72] },
      { tap: 'Play Middle C', want: [60], kb: { lo: 48, hi: 83 }, hint: 'Left of a group of two black keys, near the center.' },
      { tap: 'Play any F', want: [53, 65, 77], kb: { lo: 48, hi: 83 }, hint: 'Just left of a group of three black keys.' },
      { ask: 'Which white key sits between the two black keys of a pair?', choices: ['D', 'G', 'A', 'B'], why: 'D is the only key in the middle of a group of two. It makes a fast landmark.' },
    ], drill: ['name', { set: 'middle' }, 'Name notes around Middle C'] },
    { id: 'staff', title: 'Lines and spaces', steps: [
      { h: 'Five lines, four spaces', p: 'Notes sit <b>on a line</b> (the line runs through them) or <b>in a space</b>. Each step up the staff, line to space to line, is one white key to the right. Higher on the page is higher on the piano.', score: S('e4:q f4 g4 a4 | b4 c5 d5 e5 | f5:w'), play: 1 },
      { h: 'The treble clef marks G', p: 'The curl of the treble clef wraps around the second line. That line is <b>G4</b>, the G above Middle C. Most right-hand music uses this clef.', score: S('g4:w'), kb: { lo: 60, hi: 77, mark: [67] } },
      { h: 'The bass clef marks F', p: 'The two dots of the bass clef sit either side of the fourth line. That line is <b>F3</b>, the F below Middle C. Most left-hand music uses this clef.', score: B('f3:w'), kb: { lo: 41, hi: 60, mark: [53] } },
      { ask: 'This note is one step above the treble clef’s G line. What is it?', score: S('a4:w'), choices: ['A', 'F', 'B', 'E'], why: 'Next space up from the G line, so next letter: A.' },
      { ask: 'And one step below the bass clef’s F line?', score: B('e3:w'), choices: ['E', 'G', 'D', 'A'], why: 'Going down the staff goes back through the alphabet: F, then E.' },
    ], drill: ['name', { set: 'treble' }, 'Name notes on the treble staff'] },
    { id: 'grand', title: 'The grand staff', steps: [
      { h: 'Two staves, one keyboard', p: 'Piano music joins a treble and a bass staff with a brace. Middle C sits exactly between them on its own short line, called a <b>ledger line</b>. Both of these notes are the same key.', score: G2('c4:h r | d4:q e4 f4 g4', 'r:h c4 | b3:q a3 g3 f3'), kb: { lo: 48, hi: 72, mark: [60] } },
      { h: 'Walk through the middle', p: 'Follow the line up from the bass staff into the treble. Nothing is missing between the staves; they are one ladder with Middle C as the hidden rung.', score: G2('r:w | c4:q d4 e4 f4 | g4:w', 'f3:q g3 a3 b3 | r:w | r:w'), play: 1 },
      { tap: 'Play this note', score: B('c4:w'), want: [60], kb: { lo: 48, hi: 72 }, hint: 'One ledger line above the bass staff.' },
      { ask: 'Two notes are each one ledger line away from their staff: one below treble, one above bass. How far apart are they?', choices: ['They are the same key', 'An octave', 'Two steps', 'A fifth'], why: 'Both are Middle C.' },
    ], drill: ['name', { set: 'middle' }, 'Name notes either side of Middle C'] },
    { id: 'landmarks', title: 'Landmark notes', steps: [
      { h: 'Know a few notes cold', p: 'Fluent readers do not recite “Every Good Boy”. They know a handful of notes on sight and read outward from them. Start with these five: <b>low F, Middle C, treble G</b>, and the Cs an octave either side.', score: G2('r:q c4 g4 c5', 'c3:q f3 r:h', { names: 1 }), opts: { names: true }, kb: { lo: 48, hi: 74, mark: [48, 53, 60, 67, 72] } },
      { h: 'The Cs mirror each other', p: 'C5 is in the second space from the top of the treble staff. C3 is in the second space from the bottom of the bass staff. Fold the page at Middle C and they land on each other.', score: G2('c5:w', 'c3:w'), play: 1 },
      { tap: 'Play this landmark', score: S('c5:w'), want: [72], kb: { lo: 48, hi: 79 } },
      { tap: 'And this one', score: B('c3:w'), want: [48], kb: { lo: 41, hi: 72 } },
      { ask: 'You see a note one step above treble G. Quickest way to name it?', choices: ['Read it from G: one up is A', 'Count up from the bottom line', 'Say the whole rhyme', 'Guess from the tune'], why: 'Landmark, then distance. It takes one thought instead of four.' },
    ], drill: ['name', { set: 'landmarks' }, 'Flash the landmarks until they are instant'] },
    { id: 'steps', title: 'Read by distance', steps: [
      { h: 'Same, step, skip', p: 'After the first note, your eyes should ask one question: how far to the next? <b>Line to the next space</b> is a step, the neighboring key. <b>Line to line</b> or <b>space to space</b> is a skip, one key left out.', score: S('g4:q g4 g4 a4 | g4 b4 g4:h'), play: 1 },
      { h: 'Your hand already knows', p: 'With five fingers resting on five keys, a step is the next finger and a skip misses one. Direction and distance are enough; the letter names can stay quiet.', score: S('c4:q/1 d4/2 e4/3 g4/5 | e4/3 c4/1 d4:h/2'), kb: { lo: 60, hi: 72, mark: [60, 62, 64, 65, 67] }, play: 1 },
      { ask: 'What is the move from the first note to the second?', score: S('e4:h g4'), choices: ['Skip up', 'Step up', 'Skip down', 'Same note'], why: 'Line to the very next line, going up.' },
      { ask: 'And here?', score: B('a3:h g3'), choices: ['Step down', 'Step up', 'Skip down', 'Same note'], why: 'The space right below that line is its neighbor, so a step.' },
    ], drill: ['interval', { max: 3 }, 'Spot steps, skips and repeats'] },
  ] },
  { title: 'Keeping time', blurb: 'Rhythm is half of reading, and the half that keeps you going.', lessons: [
    { id: 'values', title: 'Beats and note values', steps: [
      { h: 'Shape tells you how long', p: 'A steady pulse runs under almost all music. A <b>quarter note</b> lasts one beat. A <b>half note</b> lasts two, a <b>dotted half</b> three, a <b>whole note</b> four. Hollow notes are the long ones.', score: S('x:q x x x | x:h x | x:h. x:q | x:w', { staves: ['rhythm'] }), play: 1 },
      { h: 'Count out loud', p: 'Say “1 2 3 4” evenly and clap on the notes. While a half note holds, keep counting through it. The count never waits for the hands.', score: S('c4:q d4 e4:h | d4:q e4 c4:h'), play: 1 },
      { ask: 'How many beats does this last?', score: S('g4:h r'), choices: ['2', '1', '3', '4'], why: 'A hollow head with a stem is a half note: two beats.' },
      { ask: 'Which adds up to four beats?', choices: ['Half + quarter + quarter', 'Half + half + quarter', 'Dotted half + half', 'Quarter + quarter + quarter'], why: '2 + 1 + 1 = 4.' },
    ], drill: ['rhythm', { level: 1 }, 'Tap quarters and halves'] },
    { id: 'meter', title: 'Bars and time signatures', steps: [
      { h: 'Top number: how many', p: 'Vertical barlines cut the music into equal bars. The top number of the <b>time signature</b> says how many beats are in each bar. The bottom one says which note counts as a beat: 4 means quarter note.', score: G2('c4:q e4 g4 | e4:h.', 'c3:h. | c3:h.', { time: [3, 4] }), play: 1 },
      { h: 'Beat one is home', p: 'The first beat of each bar gets a little more weight. In 4/4 you feel ONE two three four, in 3/4 ONE two three. When you get lost, listen for the next ONE and jump back in there.', score: S('g4:q> e4 e4 | f4> d4 d4 | c4:h.', { time: [3, 4] }), play: 1 },
      { ask: 'What is this bar’s time signature?', score: S('c4:q d4 e4:e f4', { time: [3, 4] }), opts: { timeSig: false }, choices: ['3/4', '4/4', '2/4', '6/8'], why: 'Quarter, quarter, and two eighths that share one beat: three beats.' },
      { ask: 'What does the 8 in 6/8 tell you?', choices: ['Eighth notes are being counted', 'There are eight beats', 'Play eight bars', 'The speed'], why: 'Bottom number = the kind of note counted. There are six eighths in the bar.' },
    ], drill: ['rhythm', { level: 1 }, 'Tap in 4/4'] },
    { id: 'rests', title: 'Rests', steps: [
      { h: 'Silence is counted too', p: 'Every note value has a matching rest. The quarter rest looks like a tall squiggle. The half rest <b>sits on</b> the middle line, the whole rest <b>hangs from</b> the line above it. A whole rest also means “this entire bar is silent”, in any meter.', score: S('r:q g4 r g4 | r:h g4 | r:w'), play: 1 },
      { h: 'Lift, do not wait', p: 'Release the key exactly when the rest begins. Then use the silence: it is the best moment to move your hand and read ahead.', score: G2('g4:q r a4 r | g4:h r', 'c3:h r:q g3 | c3:w'), play: 1 },
      { ask: 'Which rest hangs from a line?', choices: ['Whole rest', 'Half rest', 'Quarter rest', 'Eighth rest'], why: 'Whole is heavy, so it hangs. Half sits like a hat.' },
    ], drill: ['rhythm', { level: 2 }, 'Tap around quarter rests'] },
    { id: 'eighths', title: 'Eighth notes', steps: [
      { h: 'Two to a beat', p: 'Eighth notes split the beat in half. Alone they carry a flag; in company they are joined by a <b>beam</b>. Count “1 and 2 and 3 and 4 and”. Beams group the notes by beat, so read the group, not the dots.', score: S('c4:q c4:e d4 e4:q e4:e f4 | g4:e f4 e4 d4 c4:h'), play: 1 },
      { h: 'The foot does not speed up', p: 'Between a bar of quarters and a bar of eighths the pulse is unchanged. Only the hands move twice as fast.', score: S('x:q x x x | x:e x x x x x x x | x:q x:e x x:q x:e x | x:w', { staves: ['rhythm'] }), play: 1 },
      { ask: 'On which count does the last eighth fall?', score: S('g4:q g4 g4 g4:e a4'), choices: ['The “and” of 4', 'Beat 4', 'The “and” of 3', 'Beat 1'], why: 'The first eighth lands on 4, the second on “and”.' },
    ], drill: ['rhythm', { level: 3 }, 'Tap eighth-note pairs'] },
    { id: 'dots', title: 'Dots and ties', steps: [
      { h: 'A dot adds half', p: 'A dot lengthens a note by half its value. A dotted quarter is a quarter plus an eighth: one and a half beats. It is nearly always followed by the eighth that completes the pair. Count “1 (2) <b>and</b>”.', score: S('c4:q. d4:e e4:q. f4:e | g4:h. r:q'), play: 1 },
      { h: 'A tie joins two notes', p: 'A <b>tie</b> is a curve between two notes on the <b>same</b> pitch. Play once and hold for both. A curve over <b>different</b> pitches is a <b>slur</b>, which means connect them smoothly.', score: S('g4:h g4~ | g4:q (e4 f4 g4)'), play: 1 },
      { ask: 'How many times do you press G?', score: S('g4:h~ g4:q g4'), choices: ['Twice', 'Once', 'Three times', 'Four times'], why: 'The first two are tied into one long note. The last one is new.' },
      { ask: 'How long is a dotted half note?', choices: ['3 beats', '2½ beats', '4 beats', '2 beats'], why: 'Two beats plus half of two.' },
    ], drill: ['rhythm', { level: 4 }, 'Tap dotted quarters'] },
    { id: 'compound', title: 'Compound time', steps: [
      { h: 'Beats that split in three', p: 'In 6/8 you feel <b>two</b> beats, each made of three eighths: ONE-la-li TWO-la-li. The beat itself is a dotted quarter. Beams come in threes, which is the quickest clue.', score: S('c4:e d4 e4 e4 d4 c4 | g4:q e4:e c4:q.', { time: [6, 8], tempo: 60 }), play: 1 },
      { h: '3/4 and 6/8 are not the same', p: 'Both hold six eighths. 3/4 groups them 2+2+2; 6/8 groups them 3+3. Listen to the same six notes both ways.', score: S('c4:e e4 g4 c5 g4 e4', { time: [3, 4] }), score2: S('c4:e e4 g4 c5 g4 e4', { time: [6, 8], tempo: 60 }), play: 1 },
      { ask: 'How many felt beats are in a bar of 9/8?', choices: ['3', '9', '6', '4'], why: 'Nine eighths in groups of three makes three beats.' },
    ], drill: ['rhythm', { level: 5 }, 'Tap in 6/8 and 9/8'] },
    { id: 'sixteenths', title: 'Sixteenth notes', steps: [
      { h: 'Four to a beat', p: 'Two beams, four notes per beat: “1 e and a”. The common mixtures are worth learning as pictures: long-short-short, short-short-long, and four even.', score: S('c4:s d4 e4 f4 g4:e e4:s f4 g4 f4 e4:e c4:q'), play: 1 },
      { h: 'Dotted eighth and sixteenth', p: 'The sixteenth lands on the very last quarter of the beat, just before the next one. It belongs to the note after it: “1 ... <b>a</b> 2”.', score: S('g4:e. g4:s a4:q g4:e. e4:s c4:q'), play: 1 },
      { ask: 'What is the count for this group?', score: S('g4:e g4:s a4 g4:h.'), choices: ['1 and a', '1 e and', '1 e and a', '1 a'], why: 'Eighth fills “1 e”, then the sixteenths take “and” and “a”.' },
    ], drill: ['rhythm', { level: 6 }, 'Tap sixteenth patterns'] },
    { id: 'sync', title: 'Triplets and syncopation', steps: [
      { h: 'Three in the space of two', p: 'A <b>triplet</b> squeezes three even notes into a beat that normally holds two. It is marked with a 3. Say “trip-o-let”.', score: S('c4:q e4:e3 f4 g4 a4:q g4:e3 f4 e4 | c4:w'), play: 1 },
      { h: 'Leaning off the beat', p: '<b>Syncopation</b> puts the long note where you do not expect it, usually on the “and”. Keep the pulse in your foot and let the note push against it.', score: S('g4:e a4:q g4:e e4:q r | g4:e a4:q g4:e c4:h'), play: 1 },
      { ask: 'Where does the long note start?', score: S('c4:e e4:q g4:e c5:h'), choices: ['On the “and” of 1', 'On beat 1', 'On beat 2', 'On the “and” of 2'], why: 'One eighth takes beat 1, so the quarter begins halfway through it.' },
    ], drill: ['rhythm', { level: 7 }, 'Tap off-beats'] },
  ] },
  { title: 'Distance and shape', blurb: 'Seeing intervals and groups, so you stop reading note by note.', lessons: [
    { id: 'intervals', title: 'Intervals to the octave', steps: [
      { h: 'Count both ends', p: 'An <b>interval</b> is the distance between two notes, counting both. C to E is C-D-E, a third. On the staff, <b>odd</b> intervals (3rd, 5th, 7th) join line to line or space to space. <b>Even</b> ones (2nd, 4th, 6th, octave) join a line to a space.', score: S('c4+d4:q c4+e4 c4+f4 c4+g4 | c4+a4 c4+b4 c4+c5:h'), play: 1 },
      { h: 'Give each one a feel', p: 'A 5th is your open hand, thumb to little finger. A 3rd skips one line or space. An octave is a full stretch and always goes line to space. See the gap, and the hand opens to fit.', score: S('g4:h b4 | g4 d5 | g4 g5'), kb: { lo: 60, hi: 84, mark: [67, 71, 74, 79] }, play: 1 },
      { ask: 'Name the interval', score: S('f4+c5:w'), choices: ['5th', '4th', '6th', '3rd'], why: 'Space to space with exactly one space between: a 5th.' },
      { ask: 'Name the interval', score: B('g2+e3:w'), choices: ['6th', '5th', '7th', 'Octave'], why: 'Line to space, so it is even; G up to E is six letters.' },
    ], drill: ['interval', { max: 8 }, 'Name intervals up to an octave'] },
    { id: 'ledger', title: 'Ledger lines', steps: [
      { h: 'The staff goes on', p: 'Ledger lines are short pieces of extra staff. The alphabet simply continues. New landmarks help more than counting: <b>high C</b> (C6) is the second ledger line above treble, <b>low C</b> (C2) is the second below bass.', score: G2('c6:w', 'c2:w'), kb: { lo: 36, hi: 84, mark: [36, 84] }, play: 1 },
      { h: 'Read down from the outer landmark', p: 'Just above the treble staff: G5 sits on top, A5 has one line through it, B5 sits on that line, C6 has the second line.', score: S('g5:q a5 b5 c6'), opts: { names: true }, play: 1 },
      { ask: 'What is this note?', score: S('a5:w'), choices: ['A', 'B', 'G', 'C'], why: 'One ledger line through the note above treble is A5.' },
      { ask: 'And this?', score: B('e2:w'), choices: ['E', 'F', 'D', 'C'], why: 'F2 hangs under the staff, and E2 has the first ledger line through it.' },
    ], drill: ['name', { set: 'ledger' }, 'Flash ledger-line notes'] },
    { id: 'accidentals', title: 'Sharps, flats and naturals', steps: [
      { h: 'One key to either side', p: 'A <b>sharp</b> raises a note to the very next key on the right. A <b>flat</b> lowers it to the next key on the left. A <b>natural</b> cancels either one.', score: S('f4:q f#4 g4 g4 | b4 bb4 a4:h'), kb: { lo: 60, hi: 76, mark: [66, 70] }, play: 1 },
      { h: 'They last until the barline', p: 'An accidental stays in force for that line or space until the end of the bar. Then the slate is wiped clean. Forgetting this is the most common wrong note in sight-reading.', score: S('f#4:q g4 f#4 g4 | f4:w'), play: 1 },
      { ask: 'What is the fourth note?', score: S('c#5:q d5 e5 c#5 | d5:w'), choices: ['C♯', 'C', 'D', 'B'], why: 'The sharp on the first note still counts, since we are in the same bar.' },
      { ask: 'Which pair is the same key on the piano?', choices: ['F♯ and G♭', 'F♯ and G♯', 'E and F♭♭', 'B♭ and B'], why: 'One key, two spellings. The key signature decides which one you see.' },
    ], drill: ['name', { set: 'accidentals' }, 'Name sharps and flats'] },
  ] },
  { title: 'Keys', blurb: 'Reading in a key means expecting the right notes before you see them.', lessons: [
    { id: 'major', title: 'The major scale', steps: [
      { h: 'A pattern of steps', p: 'Every major scale uses the same recipe: whole, whole, <b>half</b>, whole, whole, whole, <b>half</b>. From C it falls entirely on white keys. From anywhere else it needs black keys to keep the pattern.', score: S('c4:q d4 e4 f4 | g4 a4 b4 c5'), kb: { lo: 60, hi: 72, mark: [60, 62, 64, 65, 67, 69, 71, 72] }, play: 1 },
      { h: 'Home and away', p: 'The first note, the <b>tonic</b>, feels like home. The fifth feels like the farthest point. Most pieces end on the tonic, so the last bass note is a good clue to the key.', score: G2('g4:q a4 b4 d5 | c5:w', 'g3:h g2 | c3:w'), play: 1 },
      { ask: 'Between which scale notes are the half steps?', choices: ['3–4 and 7–8', '2–3 and 6–7', '1–2 and 5–6', '4–5 and 7–8'], why: 'In C major: E to F and B to C, the two places with no black key.' },
    ], drill: ['place', { set: 'treble' }, 'Place notes on the staff'] },
    { id: 'sharps', title: 'Sharp keys', steps: [
      { h: 'Read the last sharp', p: 'A <b>key signature</b> sharpens those notes everywhere, in every octave, for the whole piece. To name a sharp key: go <b>one half step up from the last sharp</b>. Last sharp F♯, so G major.', score: G2('g4:q a4 b4 c5 | d5 e5 f#5 g5', 'g3:w | g2', { key: 1 }), play: 1 },
      { h: 'Always in the same order', p: 'Sharps are added F C G D A E B. Three sharps can only be F♯ C♯ G♯. If the key has two, they are F and C. No need to read them one by one.', score: S('r:w', { key: 7 }) },
      { ask: 'Which major key is this?', score: S('r:w', { key: 3 }), choices: ['A major', 'D major', 'E major', 'G major'], why: 'The last sharp is G♯. A half step up is A.' },
      { ask: 'How do you play this note?', score: S('c5:w', { key: 2 }), choices: ['C♯', 'C', 'C♭', 'D'], why: 'Two sharps means every F and every C is sharp.' },
    ], drill: ['keysig', { max: 4, side: 1 }, 'Name sharp key signatures'] },
    { id: 'flats', title: 'Flat keys', steps: [
      { h: 'Read the second-to-last flat', p: 'Flats come in the reverse order: B E A D G C F. The key is named by the <b>next-to-last flat</b>. Flats B♭ E♭ A♭: next to last is E♭, so E♭ major. One flat is F major; learn that one by heart.', score: G2('eb4:q f4 g4 ab4 | bb4 c5 d5 eb5', 'eb3:w | eb3', { key: -3 }), play: 1 },
      { h: 'Think in the key', p: 'Before playing, find the black keys of the signature with your fingers and let your hand settle around them. In E♭ major your hand wants to sit on black keys. That is a feature.', score: S('eb4:q g4 bb4 g4 | ab4 f4 eb4:h', { key: -3 }), kb: { lo: 60, hi: 76, mark: [63, 65, 67, 68, 70, 72, 74, 75] }, play: 1 },
      { ask: 'Which major key is this?', score: S('r:w', { key: -4 }), choices: ['A♭ major', 'D♭ major', 'E♭ major', 'F major'], why: 'B♭ E♭ A♭ D♭: the next-to-last flat is A♭.' },
      { ask: 'And this?', score: B('r:w', { key: -1 }), choices: ['F major', 'B♭ major', 'G major', 'C major'], why: 'One flat is the one to memorize: F major.' },
    ], drill: ['keysig', { max: 5, side: -1 }, 'Name flat key signatures'] },
    { id: 'minor', title: 'Minor keys', steps: [
      { h: 'Relatives share a signature', p: 'Every major key has a <b>relative minor</b>, three half steps below, with the same signature. C major and A minor both have no sharps or flats.', score: G2('a4:q b4 c5 d5 | e5 c5 a4:h', 'a3:w | a2', {}), play: 1 },
      { h: 'The raised seventh gives it away', p: 'Minor music usually raises its seventh note to pull back to the tonic. If the signature has no sharps but you keep seeing <b>G♯</b>, you are in A minor.', score: G2('a4:q c5 b4 g#4 | a4:w', 'a2:h e3 | a2:w', { minor: true }), play: 1 },
      { ask: 'One sharp in the signature, D♯ keeps appearing, and the piece ends on E. Which key?', choices: ['E minor', 'G major', 'D major', 'B minor'], why: 'E minor is the relative of G major, and D♯ is its raised seventh.' },
    ], drill: ['keysig', { max: 4, minor: true }, 'Name major and minor signatures'] },
  ] },
  { title: 'Harmony you can see', blurb: 'Chords are shapes. Learn the shapes and whole bars become one thing to read.', lessons: [
    { id: 'triads', title: 'Triads', steps: [
      { h: 'Three notes stacked', p: 'A <b>triad</b> is a root with a third and a fifth above it. On the page it looks like a snowman: all lines or all spaces. Name the bottom note and you have named the chord.', score: S('c4+e4+g4:h d4+f4+a4 | f4+a4+c5 g4+b4+d5'), play: 1 },
      { h: 'Major, minor', p: 'A major triad has four half steps from root to third, a minor one has three. On white keys C, F and G are major; D, E and A are minor; B is diminished.', score: S('c4+e4+g4:h c4+eb4+g4'), kb: { lo: 60, hi: 72, mark: [60, 64, 67] }, play: 1 },
      { ask: 'Name this chord', score: S('f4+a4+c5:w'), choices: ['F major', 'A minor', 'D minor', 'C major'], why: 'All spaces, bottom note F.' },
      { tap: 'Play this triad', score: S('g4+b4+d5:w'), want: [67, 71, 74], all: true, kb: { lo: 60, hi: 79 }, hint: 'Bottom note is on the treble clef’s own line.' },
    ], drill: ['chord', { types: ['maj', 'min'], inv: 0 }, 'Flash root-position triads'] },
    { id: 'inversions', title: 'Inversions', steps: [
      { h: 'Look for the gap', p: 'Move the bottom note up an octave and the snowman gets a gap: a <b>fourth</b>. The note at the <b>top of the fourth</b> is the root. Gap on top means first inversion; gap at the bottom means second.', score: S('c4+e4+g4:q e4+g4+c5 g4+c5+e5 r'), play: 1 },
      { h: 'Why composers use them', p: 'Inversions let chords move with hardly any motion. From C to F to G the hand barely leaves its place.', score: G2('e4:h f4 | d4 e4', 'g3+c4+e4:h a3+c4+f4 | g3+b3+d4 g3+c4+e4'), play: 1 },
      { ask: 'What is the root?', score: S('e4+g4+c5:w'), choices: ['C', 'E', 'G', 'A'], why: 'The fourth is G to C, and its top note is C.' },
      { ask: 'Which position is this?', score: S('d4+g4+b4:w'), choices: ['Second inversion', 'First inversion', 'Root position', 'Not a triad'], why: 'The gap is at the bottom, D to G. G is the root.' },
    ], drill: ['chord', { types: ['maj', 'min'], inv: 2 }, 'Flash inverted triads'] },
    { id: 'broken', title: 'Broken chords and Alberti bass', steps: [
      { h: 'One chord, spread out', p: 'Left hands often play a chord one note at a time. Squash the bar in your mind: these four notes are just C major. Then set your whole hand and let the fingers roll.', score: G2('e5:h d5 | c5:w', 'c3:e g3 e3 g3 b2 g3 d3 g3 | c3 g3 e3 g3 c3:h'), play: 1 },
      { h: 'Read bar by bar', p: 'Alberti bass is low-high-middle-high. Read the first group as a chord, check the next group for what changed, and keep going. Often only one note moves.', score: G2('g4:w | a4 | g4', 'c3:e g3 e3 g3 c3 g3 e3 g3 | c3 a3 f3 a3 c3 a3 f3 a3 | b2 g3 d3 g3 c3+e3+g3:h'), play: 1 },
      { ask: 'Which chord is hiding here?', score: B('f3:e c4 a3 c4 f3 c4 a3 c4'), choices: ['F major', 'A minor', 'C major', 'D minor'], why: 'F, A and C: F major.' },
    ], drill: ['read', { level: 7, lh: 'alberti' }, 'Sight-read with an Alberti bass'] },
    { id: 'sevenths', title: 'Sevenths and cadences', steps: [
      { h: 'Four-note snowmen', p: 'Add one more third and you have a <b>seventh chord</b>. The dominant seventh, built on the fifth note of the key, wants badly to resolve home.', score: S('g4+b4+d5+f5:h g4+c5+e5'), play: 1 },
      { h: 'Punctuation', p: 'Phrases end with <b>cadences</b>. V to I is a full stop. Stopping on V is a comma. Expect one every four bars, and you will half know what is coming.', score: G2('e4:q g4 f4 d4 | d4:w | e4:q g4 f4 d4 | c4:w', 'c3:h f3 | g3:w | c3:h g2 | c3:w'), play: 1 },
      { ask: 'A phrase ends on a G chord in C major. How does it feel?', choices: ['Unfinished, like a comma', 'Finished, like a full stop', 'Sad', 'Like a new key'], why: 'G is V. It leaves the door open.' },
    ], drill: ['chord', { types: ['dom7', 'maj7', 'min7', 'maj', 'min'], inv: 0 }, 'Flash seventh chords'] },
  ] },
  { title: 'Reading like a musician', blurb: 'Habits that turn knowing the notes into playing at sight.', lessons: [
    { id: 'scan', title: 'The thirty-second scan', steps: [
      { h: 'Look before you play', p: 'Half a minute of looking is worth five minutes of stumbling. In order: <b>key</b>, <b>meter</b>, <b>starting hands</b>, <b>hardest bar</b>. Pick your tempo from the hardest bar, not the first one.', score: G2('!mp d5:q. c5:e b4:q a4 | b4:e c5 d5 e5 d5:h | g4:q b4 a4 f#4 | g4:w', 'g2+d3:w | g3:h b3 | c4 d4 | g2+d3:w', { key: 1, tempoText: 'Andante' }), play: 1 },
      { h: 'Hunt for repeats', p: 'Most music reuses itself. Find bars that are the same, or the same shape starting on another note. Every match is a bar you do not have to read.', score: S('c4:e e4 g4 e4 d4 f4 a4 f4 | e4 g4 b4 g4 c4:h'), play: 1 },
      { ask: 'Best way to choose a tempo for sight-reading?', choices: ['Slow enough for the hardest bar', 'The printed tempo, always', 'As fast as the first bar allows', 'Speed up as you go'], why: 'A steady slow run teaches reading. A fast one with stops teaches stopping.' },
    ], drill: ['read', { level: 3 }, 'Scan, then sight-read a new piece'] },
    { id: 'ahead', title: 'Eyes ahead', steps: [
      { h: 'Read the future', p: 'Good sight-readers look about a beat or more <b>ahead</b> of what they are playing. The hands play from short-term memory while the eyes collect the next group.', score: S('c4:q d4 e4 f4 | g4 e4 c4:h') },
      { h: 'How to train it', p: 'Two tools here force your eyes forward. <b>Look, hide, play</b> shows a bar and covers it before you start. The <b>curtain</b> in the reader hides each bar as you begin it. Both feel hard for a week, then normal.' },
      { ask: 'While you hold a half note, where should your eyes be?', choices: ['On the next group of notes', 'On the note you are holding', 'On your hands', 'On the title'], why: 'Long notes are free time. Spend them reading.' },
    ], drill: ['flash', { level: 2 }, 'Look, hide, play'] },
    { id: 'going', title: 'Keep going', steps: [
      { h: 'Never fix a wrong note', p: 'When you sight-read, the beat is the one thing you may not drop. A wrong note lasts a moment; a stop breaks the music. Leave notes out if you must, but be on the next beat one.' },
      { h: 'Play the outline', p: 'If it gets thick, keep the bass note on beat one and the melody. Skip inner notes and ornaments. Accompanists do this every day.', score: G2('g4:q a4 b4 d5 | c5:w', 'g2+d3+b3:q d3+a3 g2+d3 f3+b3 | c3+g3+e4:w'), score2: G2('g4:q a4 b4 d5 | c5:w', 'g2:w | c3:w'), play: 1 },
      { ask: 'You miss three notes in bar 4. What now?', choices: ['Land the first beat of bar 5', 'Go back to bar 4', 'Stop and work it out', 'Start again'], why: 'Practice sessions are for fixing. Sight-reading is for continuing.' },
    ], drill: ['read', { level: 3, mode: 'flow' }, 'Read without stopping'] },
    { id: 'together', title: 'Hands together', steps: [
      { h: 'Read up, not across', p: 'With two staves, read each beat from the <b>bottom up</b>: bass, then treble. Notes that line up vertically are played together. The page is a grid; the beat is the column.', score: G2('e4:q g4 f4 e4 | d4:h c4', 'c3:h d3 | g3 c3'), play: 1 },
      { h: 'Three kinds of motion', p: 'Hands can move <b>together</b> in the same direction, in <b>opposite</b> directions, or one can <b>stay</b> while the other moves. Name the motion of a bar before playing it and your hands get one instruction instead of two.', score: G2('c4:q d4 e4 f4 | g4 f4 e4 d4 | c4 d4 e4:h', 'c3:q d3 e3 f3 | c3 d3 e3 f3 | c3:w'), play: 1 },
      { ask: 'What motion do the hands make?', score: G2('c4:q d4 e4 f4', 'c4:q b3 a3 g3'), choices: ['Opposite', 'Together', 'One stays', 'Crossing'], why: 'Right hand climbs while the left descends. Your fingers mirror each other: 1-1, 2-2, 3-3.' },
    ], drill: ['read', { level: 4 }, 'Sight-read hands together'] },
    { id: 'marks', title: 'Marks that shape the sound', steps: [
      { h: 'Loud and soft', p: '<b>p</b> soft, <b>mp</b> medium soft, <b>mf</b> medium loud, <b>f</b> loud. An opening wedge means grow, a closing one fade. Read the dynamic with the first note, not after it.', score: S('!p !< c4:q d4 e4 f4 | !. !f g4 !> f4 e4 d4 | !. !p c4:w'), play: 1 },
      { h: 'Touch', p: 'A <b>dot above or below</b> a note is staccato, short. A <b>line</b> is tenuto, full length with a little weight. A wedge <b>&gt;</b> is an accent. A <b>curve over a group</b> is legato, one breath.', score: S("c4:q' e4' g4' e4' | c4_ e4_ g4> e4> | (c4 e4 g4 e4) | c4:w^"), play: 1 },
      { ask: 'What does the dot under a note mean?', score: S("g4:q' g4' g4' g4'"), choices: ['Play it short', 'Make it longer by half', 'Repeat it', 'Play it louder'], why: 'Beside the note, a dot adds length. Above or below it, it takes length away.' },
    ], drill: ['symbol', {}, 'Match symbols to meanings'] },
    { id: 'voices', title: 'Two voices in one hand', steps: [
      { h: 'Stems tell them apart', p: 'When one staff carries two lines, the upper voice has stems <b>up</b> and the lower voice stems <b>down</b>, whatever their height. Read the held note first, then move the other fingers around it.', score: { rh: 'e5:q d5 c5 d5 | c5:w', rh2: 'g4:h f4 | e4:w', lh: 'c3:h g2 | c3:w' }, play: 1 },
      { h: 'Bach lives here', p: 'In the C major Prelude the left hand has two voices: a low note held for two beats, and a second note that enters just after it and is held too. Keep both keys down.', score: { rh: 'r:e g4:s c5 e5 g4 c5 e5 r:e g4:s c5 e5 g4 c5 e5', lh: 'r:s e4:e.~ e4:q r:s e4:e.~ e4:q', lh2: 'c4:h c4' }, play: 1 },
      { ask: 'How long is the lower note held?', score: { rh: 'e5:q f5 g5 e5', rh2: 'c5:w' }, choices: ['4 beats', '1 beat', '2 beats', '3 beats'], why: 'The lower voice is a whole note, even though the upper one keeps moving.' },
    ], drill: ['read', { level: 10 }, 'Sight-read with inner voices'] },
  ] },
];
const LESSONS = COURSE.flatMap((u, ui) => u.lessons.map((l, li) => Object.assign(l, { unit: ui, no: 0 })));
LESSONS.forEach((l, i) => { l.no = i + 1; });

/** Signs, terms and symbols */
const GLOSSARY = [
  { t: 'Loudness', items: [['p', 'dp', 'Piano', 'Soft'], ['mp', 'dmp', 'Mezzo piano', 'Medium soft'], ['mf', 'dmf', 'Mezzo forte', 'Medium loud'], ['f', 'df', 'Forte', 'Loud'], ['pp', 'dpp', 'Pianissimo', 'Very soft'], ['ff', 'dff', 'Fortissimo', 'Very loud'], ['cresc.', 0, 'Crescendo', 'Getting louder'], ['dim.', 0, 'Diminuendo', 'Getting softer']] },
  { t: 'Touch and holding', items: [['stac', 'stacA', 'Staccato', 'Short and detached'], ['ten', 'tenA', 'Tenuto', 'Hold its full length, with a little weight'], ['acc', 'accentA', 'Accent', 'Play it stronger'], ['marc', 'marcA', 'Marcato', 'Strong and separated'], ['ferm', 'fermA', 'Fermata', 'Hold longer than written'], ['ped', 'ped', 'Pedal', 'Press the right pedal'], ['pedup', 'pedUp', 'Pedal up', 'Release the pedal'], ['breath', 'breath', 'Breath mark', 'Lift briefly before going on']] },
  { t: 'Pitch', items: [['sharp', 'sharp', 'Sharp', 'One half step higher'], ['flat', 'flat', 'Flat', 'One half step lower'], ['nat', 'natural', 'Natural', 'Cancels a sharp or flat'], ['ds', 'dsharp', 'Double sharp', 'Two half steps higher'], ['df', 'dflat', 'Double flat', 'Two half steps lower'], ['trill', 'trill', 'Trill', 'Alternate quickly with the note above'], ['mord', 'mordent', 'Mordent', 'Quick turn to the neighbor and back'], ['turn', 'turn', 'Turn', 'Note above, note, note below, note']] },
  { t: 'Rests', items: [['r1', 'r1', 'Whole rest', 'Four beats, or one full bar'], ['r2', 'r2', 'Half rest', 'Two beats'], ['r4', 'r4', 'Quarter rest', 'One beat'], ['r8', 'r8', 'Eighth rest', 'Half a beat'], ['r16', 'r16', 'Sixteenth rest', 'A quarter of a beat']] },
  { t: 'Finding your place', items: [['segno', 'segno', 'Segno', 'The spot “D.S.” sends you back to'], ['coda', 'coda', 'Coda', 'Jump to the closing section'], ['D.C.', 0, 'Da capo', 'Go back to the beginning'], ['Fine', 0, 'Fine', 'The end, after a D.C. or D.S.']] },
  { t: 'Speed', items: [['Largo', 0, 'Largo', 'Very slow and broad'], ['Adagio', 0, 'Adagio', 'Slow'], ['Andante', 0, 'Andante', 'Walking pace'], ['Moderato', 0, 'Moderato', 'Medium'], ['Allegretto', 0, 'Allegretto', 'Fairly quick'], ['Allegro', 0, 'Allegro', 'Quick'], ['Vivace', 0, 'Vivace', 'Lively and fast'], ['Presto', 0, 'Presto', 'Very fast'], ['rit.', 0, 'Ritardando', 'Slowing down'], ['a tempo', 0, 'A tempo', 'Back to the first speed']] },
  { t: 'Character', items: [['dolce', 0, 'Dolce', 'Sweetly'], ['cantabile', 0, 'Cantabile', 'Singing'], ['legato', 0, 'Legato', 'Smooth and connected'], ['leggiero', 0, 'Leggiero', 'Lightly'], ['maestoso', 0, 'Maestoso', 'Majestic'], ['sostenuto', 0, 'Sostenuto', 'Sustained'], ['con brio', 0, 'Con brio', 'With spirit'], ['espressivo', 0, 'Espressivo', 'With expression']] },
];
