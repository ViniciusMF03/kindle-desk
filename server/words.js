// Word of the day. One word per day, in order, then it starts again.
// Add your own words to the end of the list.
const WORDS = [
  { word: 'diligent', meaning: 'Working hard and carefully.', example: 'She was diligent about reviewing her notes every evening.' },
  { word: 'concise', meaning: 'Short and clear, with no extra words.', example: 'Keep your answer concise: two sentences are enough.' },
  { word: 'resilient', meaning: 'Able to recover quickly from problems.', example: 'Resilient students learn from a bad grade and keep going.' },
  { word: 'meticulous', meaning: 'Paying great attention to every detail.', example: 'He kept meticulous records of every experiment.' },
  { word: 'procrastinate', meaning: 'To delay doing something you should do.', example: 'I tend to procrastinate when a task feels too big.' },
  { word: 'ubiquitous', meaning: 'Found everywhere.', example: 'Smartphones have become ubiquitous.' },
  { word: 'pragmatic', meaning: 'Dealing with problems in a practical way.', example: 'We took a pragmatic approach and shipped the simple version first.' },
  { word: 'eloquent', meaning: 'Speaking or writing clearly and well.', example: 'Her eloquent speech convinced the whole room.' },
  { word: 'feasible', meaning: 'Possible to do.', example: 'Is it feasible to finish the project by Friday?' },
  { word: 'ambiguous', meaning: 'Having more than one possible meaning.', example: 'The instructions were ambiguous, so I asked for an example.' },
  { word: 'thorough', meaning: 'Complete and careful.', example: 'The teacher gave us thorough feedback on the essay.' },
  { word: 'tedious', meaning: 'Long, boring, and repetitive.', example: 'Copying data by hand is tedious; write a script instead.' },
  { word: 'insight', meaning: 'A deep and clear understanding of something.', example: 'The book gave me new insight into how memory works.' },
  { word: 'consistent', meaning: 'Always behaving or happening in the same way.', example: 'Consistent practice beats long, rare study sessions.' },
  { word: 'cumbersome', meaning: 'Large, heavy, or slow and hard to use.', example: 'The old process was cumbersome, so we automated it.' },
  { word: 'versatile', meaning: 'Able to be used in many different ways.', example: 'JavaScript is a versatile language.' },
  { word: 'deadline', meaning: 'The time by which something must be finished.', example: 'The deadline for the report is next Monday.' },
  { word: 'endeavor', meaning: 'A serious attempt to do something.', example: 'Learning a new language is a long endeavor.' },
  { word: 'grasp', meaning: 'To understand something.', example: 'It took me a while to grasp how recursion works.' },
  { word: 'overwhelmed', meaning: 'Feeling that you have too much to deal with.', example: 'I felt overwhelmed, so I wrote a list of three priorities.' },
  { word: 'straightforward', meaning: 'Easy to understand or do.', example: 'The setup is straightforward: install, run, done.' },
  { word: 'reluctant', meaning: 'Not wanting to do something.', example: 'He was reluctant to change his routine.' },
  { word: 'subtle', meaning: 'Small and not easy to notice.', example: 'There is a subtle difference between these two words.' },
  { word: 'fluent', meaning: 'Able to speak a language easily and well.', example: 'With daily practice, you can become fluent.' },
  { word: 'notorious', meaning: 'Famous for something bad.', example: 'That bug is notorious for being hard to reproduce.' },
  { word: 'tackle', meaning: 'To start dealing with a problem.', example: "Let's tackle the hardest task first." },
  { word: 'vivid', meaning: 'Very clear, bright, or detailed.', example: 'She has a vivid memory of her first day at university.' },
  { word: 'wholesome', meaning: 'Good for you, physically or morally.', example: 'A wholesome breakfast helps me focus in the morning.' },
  { word: 'leverage', meaning: 'To use something to get the best result.', example: 'Leverage what you already know to learn faster.' },
  { word: 'milestone', meaning: 'An important stage in a process.', example: 'Finishing the first version is a big milestone.' },
];

// Days since 1970-01-01 in the server's local time zone.
function dayNumber(date) {
  const local = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor(local / 86400000);
}

function wordOfTheDay(date = new Date()) {
  return WORDS[dayNumber(date) % WORDS.length];
}

module.exports = { wordOfTheDay, WORDS };
