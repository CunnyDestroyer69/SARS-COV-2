// Base Camp: the shared groundwork. Clears the habits that give a starting accent away.
W.base = {
  id: 'base', name: 'Base camp', acc: 'us', std: 'us',
  deep: 'am_fenrir', bright: 'af_heart', others: ['am_puck', 'af_bella'],
  cast: { hank: { n: 'Hank', v: 'am_fenrir' }, loretta: { n: 'Loretta', v: 'af_heart' } },
  stops: [
    {
      id: 'b1', t: 'W is not V', at: 'The wagon', prize: 'Canvas tent',
      idea: 'W is all lips: round them like you are about to whistle, teeth nowhere near. V is teeth on lip with a buzz.',
      how: ['Push both lips forward into a small circle, as if blowing on hot coffee.', 'Start the voice while the lips are still round, then open: oo-est, "west".', 'For V, rest your top teeth on your bottom lip and buzz: vvv-est, "vest".', 'Swap back and forth in a mirror. If you can see your teeth on a W, reset.'],
      trap: 'This is the loudest clue in many starting accents. "Very well" is the test phrase: teeth, then lips.',
      mouth: { a: { n: 'V: teeth on lip', x: .45, y: .5, j: .18, r: 0, teeth: 1 }, b: { n: 'W: round lips', x: .85, y: .8, j: .12, r: 1 } },
      sets: [{ k: 'W', n: 'W words', w: ['west', 'wine', 'wet', 'while', 'wheel', 'work'] }, { k: 'V', n: 'V words', w: ['vest', 'vine', 'vet', 'vile', 'veal', 'very'] }],
      mix: [['west', 'vest'], ['wine', 'vine'], ['wet', 'vet'], ['while', 'vile'], ['wheel', 'veal'], ['worse', 'verse']],
      lines: ['Very well.', 'We were very well aware.', "We'd love a view of the west valley.", 'Will Victor visit on Wednesday?', 'What was the value of the van we want?', 'Everyone wants to work with Vivian this week.']
    },
    {
      id: 'b2', t: 'Two kinds of TH', at: 'The creek', prize: 'Tin cup',
      idea: 'Tongue tip peeks between the teeth and air slides over it. Think is breath only. They is the same shape with voice.',
      how: ['Let the tongue tip touch the bottom edge of your top teeth. You should be able to see it.', 'Blow gently, no voice: think, three, thanks.', 'Same shape, now hum through it: they, then, this.', 'Keep the air flowing. If it pops, it turned into T or D. If it hisses, it became S or Z.'],
      trap: 'Watch the small words. The, this, that, they and them come up every few seconds, so fixing them changes how you sound faster than anything else.',
      mouth: { a: { n: 'S or T: tongue inside', x: .1, y: .75, j: .14, r: 0 }, b: { n: 'TH: tip between teeth', x: -.02, y: .6, j: .2, r: 0, tip: 1 } },
      sets: [{ k: 'TH', n: 'Breath TH', w: ['think', 'three', 'thank', 'mouth', 'thick', 'both'] }, { k: 'DH', n: 'Voiced TH', w: ['they', 'then', 'this', 'those', 'breathe', 'other'] }],
      mix: [['think', 'sink', 'zinc'], ['three', 'tree', 'free'], ['thank', 'sank', 'tank'], ['mouth', 'mouse'], ['then', 'den', 'zen'], ['they', 'day'], ['breathe', 'breeze'], ['thick', 'sick', 'tick']],
      lines: ['Thanks for this.', 'I think they thought it through.', 'There are three things in there.', "That's the other brother, not this one.", 'Both of them came with their mother on Thursday.', 'The weather up north is smoother than this.']
    },
    {
      id: 'b3', t: 'Ship or sheep', at: 'The livestock pens', prize: 'Camp stool',
      idea: 'Sheep is long, tense and smiling. Ship is short, loose and lower. English keeps them apart and both accents then do their own thing with ship.',
      how: ['Say sheep with a tight smile and hold it: eee.', 'Now let your whole face go slack and drop your tongue a touch: ih. Keep it quick.', 'Alternate: sheep, ship, sheep, ship. The jaw should drop slightly on ship.', 'Do not just shorten sheep. The sound itself changes, not only the length.'],
      trap: 'If your first language has one "ee" for both, your ear merges them too. Spend extra time on the listening game here; the mouth follows the ear.',
      mouth: { a: { n: 'Sheep: high and tight', x: .12, y: .95, j: .08, r: 0 }, b: { n: 'Ship: loose and lower', x: .25, y: .72, j: .2, r: 0 } },
      sets: [{ k: 'KIT', n: 'Loose "ih"', w: ['ship', 'sit', '{live|lˈɪv}', 'bit', 'chip', 'this'] }, { k: 'FLEECE', n: 'Tense "ee"', w: ['sheep', 'seat', 'leave', 'beat', 'cheap', 'these'] }],
      mix: [['ship', 'sheep'], ['sit', 'seat'], ['{live|lˈɪv}', 'leave'], ['bit', 'beat'], ['chip', 'cheap'], ['this', 'these'], ['slip', 'sleep'], ['rich', 'reach']],
      lines: ['Sit in this seat.', 'These six sheep sleep in this ship.', 'He did leave it on the sheet.', "It's a bit cheap, isn't it?", 'I still need to finish this piece this week.', 'Please keep the lid on the green tin.']
    },
    {
      id: 'b4', t: 'Start on the S', at: 'The schoolhouse', prize: 'Slate and chalk',
      idea: 'School starts with S, not with a helper vowel. No "e-school". Begin the hiss from silence and glide straight into the next consonant.',
      how: ['Hiss like a slow tire leak: sssss.', 'Without stopping the hiss, close into the next sound: sssss-kool.', 'Shorten the hiss a little each time until it is just "school".', 'In a sentence, stick the S to the word before: "I speak" becomes "ice peak".'],
      trap: 'The helper vowel comes back when you are nervous or reading aloud. Mark every S-cluster in your notes before a meeting and hiss into them.',
      mouth: { a: { n: 'Helper vowel first', x: .2, y: .6, j: .3, r: 0 }, b: { n: 'Straight into S', x: .08, y: .85, j: .06, r: 0 } },
      sets: [{ k: 'S', n: 'S-clusters', w: ['school', 'street', 'speak', 'strong', 'snow', 'smile', 'split', 'state', 'special', 'square'] }],
      mix: [['state', 'estate'], ['steam', 'esteem'], ['strange', 'estrange'], ['squire', 'esquire'], ['sport', 'support'], ['steak', 'a steak']],
      lines: ['Stay strong.', 'Steve starts school in the spring.', 'I still speak to Stan.', 'The street outside the store is slippery.', 'Small steps, steady speed.', "Let's skip the slides and start with the stats."]
    },
    {
      id: 'b5', t: 'The lazy vowel', at: 'The hammock', prize: 'Striped hammock',
      idea: 'English squashes every syllable that is not important into "uh". It is the most common vowel in the language, and it is never written.',
      how: ['Say "uh" with a completely relaxed mouth. That is the sound.', 'Say banana: buh-NAN-uh. One real vowel, two lazy ones.', 'Now the little words: of is "uhv", to is "tuh", for is "fer", and is "un", can is "kun".', 'Exaggerate the gap. Make the strong syllable longer and the weak ones nearly disappear.'],
      trap: 'Giving every vowel its full, clear value sounds careful and formal, and it is what makes reading aloud sound foreign. Being lazier is the fix.',
      mouth: { a: { n: 'Every vowel clear', x: .6, y: .2, j: .6, r: 0 }, b: { n: 'Lazy "uh"', x: .5, y: .5, j: .28, r: 0 } },
      sets: [{ k: 'COMMA', n: 'Words with a lazy vowel', w: ['about', 'banana', 'problem', 'support', 'today', 'company', 'manager', 'another', 'photograph', 'photography'] }],
      mix: [['photograph', 'photography'], ['support', 'sport'], ['about', 'bout'], ['police', 'please'], ['parade', 'prayed']],
      lines: ['A cup of coffee.', 'A cup of coffee for the manager.', 'I can do it for you.', "There's a problem with the computer.", 'We wanted to talk to them about another company.', "It's a matter of time and a bit of patience."]
    },
    {
      id: 'b6', t: 'Stress that lands', at: 'The drum circle', prize: 'Rawhide drum',
      idea: 'English words have one syllable that is longer, louder and higher. Put the weight in the wrong place and people hear a different word.',
      how: ['Tap the table once per word, on the strong syllable only.', 'Make that syllable twice as long as feels normal.', 'Nouns often lean forward: a REcord, a PREsent. Verbs often lean back: to reCORD, to preSENT.', 'In a sentence, only the words carrying meaning get a tap. The rest hurry past.'],
      trap: 'If your habit is to lean on the last syllable, English words come out back to front. Learn each new word with its beat, not just its sounds.',
      mouth: { a: { n: 'Flat, even beats', x: .5, y: .5, j: .3, r: 0 }, b: { n: 'One big beat', x: .5, y: .2, j: .6, r: 0 } },
      sets: [{ k: 'BEAT', n: 'First-beat nouns', w: ['{record|ɹˈɛkəɹd}', '{present|pɹˈɛzᵊnt}', '{permit|pˈɜɹmˌɪt}', '{project|pɹˈɑʤˌɛkt}', '{object|ˈɑbʤəkt}', '{contract|kˈɑntɹˌækt}'] }, { k: 'BEAT2', n: 'Second-beat verbs', w: ['{to record|tə ɹəkˈɔɹd}', '{to present|tə pɹizˈɛnt}', '{to permit|tə pəɹmˈɪt}', '{to project|tə pɹəʤˈɛkt}', '{to object|tə əbʤˈɛkt}', '{to contract|tə kəntɹˈækt}'] }],
      mix: [['{record|ɹˈɛkəɹd}', '{to record|tə ɹəkˈɔɹd}'], ['{present|pɹˈɛzᵊnt}', '{to present|tə pɹizˈɛnt}'], ['{permit|pˈɜɹmˌɪt}', '{to permit|tə pəɹmˈɪt}'], ['desert', 'dessert'], ['{object|ˈɑbʤəkt}', '{to object|tə əbʤˈɛkt}']],
      lines: ['We {record|ɹəkˈɔɹd} every {record|ɹˈɛkəɹd}.', "I'll {present|pɹizˈɛnt} the {present|pɹˈɛzᵊnt} on Friday.", "They won't {permit|pəɹmˈɪt} it without a {permit|pˈɜɹmˌɪt}.", 'The development team presented a different idea.', 'Communication is important in every department.', 'Economics, economy, economist.']
    },
    {
      id: 'b7', t: 'Smooth R, soft NG', at: 'The stable', prize: 'Horse brush',
      idea: 'The English R touches nothing. The tongue bunches up in the middle of the mouth and hovers. NG is one sound made at the back, with no hard G after it.',
      how: ['Growl softly: errr. Feel the tongue tip hanging in space.', 'Start red from that growl: rrr-ed. No tap, no roll.', 'For NG, hold the end of sing and hum: singgg, with no pop.', 'Chain them: bringing, running, a long evening.'],
      trap: 'One quick tongue tap on "very" or "sorry" is enough for people to place your accent. Hover instead. Keep that tap, though: New Zealand uses it for Māori words.',
      mouth: { a: { n: 'Tapped R', x: .1, y: 1, j: .15, r: 0 }, b: { n: 'Hovering R', x: .5, y: .72, j: .18, r: .4 } },
      sets: [{ k: 'R', n: 'Hovering R', w: ['red', 'right', 'very', 'sorry', 'around', 'three', 'bring'] }, { k: 'NG', n: 'Soft NG', w: ['sing', 'singer', 'going', 'thing', 'hanging', 'long'] }],
      mix: [['thin', 'thing'], ['win', 'wing'], ['ban', 'bang'], ['sun', 'sung'], ['ran', 'rang'], ['ton', 'tongue']],
      lines: ['Sorry, right.', "I'm very sorry about the error.", 'Red roses are growing around the railing.', "She's singing the wrong song.", "We're bringing everything along.", 'I wrote the report three or four times before the hearing.']
    },
    {
      id: 'b8', t: 'Link it up', at: 'The campfire', prize: 'Campfire',
      idea: 'Fluent speakers do not leave gaps between words. A final consonant jumps onto the next vowel, and a vowel before a voiced sound gets longer.',
      how: ['Say "pick it up" as one word: pi-ki-tup.', 'Soften T between vowels: get it out becomes "geddidout".', 'Stretch the vowel in bad, bag and seed. Clip it in bat, back and seat. That length is how people hear the ending.', 'Read a sentence in groups of three to five words, with no gaps inside each group.'],
      trap: 'Reading aloud tempts you to treat each word as separate. Group words by breath, then let them run together.',
      mouth: { a: { n: 'Word. By. Word.', x: .5, y: .5, j: .2, r: 0 }, b: { n: 'Onebreathgroup', x: .4, y: .4, j: .45, r: 0 } },
      sets: [{ k: 'LONG', n: 'Long before voice', w: ['bad', 'seed', 'bag', 'prize', 'ride', 'cab'] }, { k: 'SHORT', n: 'Short before breath', w: ['bat', 'seat', 'back', 'price', 'right', 'cap'] }],
      mix: [['bad', 'bat'], ['seed', 'seat'], ['bag', 'back'], ['prize', 'price'], ['ride', 'right'], ['cab', 'cap'], ['need', 'neat'], ['log', 'lock']],
      lines: ['Pick it up.', 'Turn it off and get it out.', 'Not at all.', "I've been in and out of it all afternoon.", "It'll be an hour or two at least.", "Let's get it out in the open and talk it over."]
    }
  ]
};
