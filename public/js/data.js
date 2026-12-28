// Static game data: characters, items, board space types, trivia, mini-game catalogue.
export const IDS = ['penny', 'ryan', 'steve', 'sheila', 'marcus', 'paul', 'vanessa', 'julie'];
// look: h=height, w=width, hair style, hat, coat etc. (built in characters.js)
export const CHARS = {
  penny: { name: 'Penny', col: '#ff5fa8', dark: '#c22d74', colour: 'Pink', ab: 'Christmas Magic', abd: 'Receive 3 extra presents.', skin: '#f6c9a6', hair: '#f2cf7a', style: 'pigtails', h: .93, w: .95, win: 'spin', lines: ['Sprinkle a little pink on it!', 'Oh, this is adorable!', 'Presents? For me?'] },
  ryan: { name: 'Ryan', col: '#2f6bff', dark: '#1a3fae', colour: 'Royal blue', ab: 'Super Speed', abd: 'Move 3 extra spaces this turn.', skin: '#e8b48c', hair: '#5a3a22', style: 'short', h: 1.04, w: .97, win: 'flip', lines: ['Try to keep up!', 'Zoom zoom!', 'Blink and you missed it.'] },
  steve: { name: 'Steve', col: '#ff8a1f', dark: '#b8560a', colour: 'Orange', ab: 'Snowball Power', abd: 'Steal 3 presents from another player.', skin: '#edb996', hair: '#8a5a2c', style: 'crew', beard: 'stubble', h: 1.0, w: 1.16, win: 'flex', lines: ['Incoming!', 'Nothing personal. It is snow.', 'Ha! Right in the scarf.'] },
  sheila: { name: 'Sheila', col: '#9a5cf0', dark: '#5e2bb0', colour: 'Purple', ab: 'Christmas Shield', abd: 'Block the next negative event.', skin: '#c98e63', hair: '#231a22', style: 'bob', glasses: true, h: .98, w: .96, win: 'wave', lines: ['Not today, Grinch.', 'I came prepared.', 'Elegance under fire.'] },
  marcus: { name: 'Marcus', col: '#e8283c', dark: '#96101f', colour: 'Red', ab: 'Golden Gifts', abd: 'Double your next board-space gift (up to +6).', skin: '#a8673f', hair: '#1d1512', style: 'fade', h: 1.08, w: .98, win: 'salute', lines: ['Now that is a return on investment.', 'Gold looks good on me.', 'At ease, everyone.'] },
  paul: { name: 'Paul', col: '#25b158', dark: '#0f6e33', colour: 'Green', ab: "Santa's Luck", abd: 'Roll twice and choose your result.', skin: '#f3c3a2', hair: '#b5562a', style: 'side', beard: 'full', h: .97, w: 1.2, win: 'jig', lines: ['Lucky me!', 'Ho ho hold on, I get to choose?', 'The dice love a good hat.'] },
  vanessa: { name: 'Vanessa', col: '#7fd8ff', dark: '#2a8fc4', colour: 'Ice blue', ab: 'Winter Magic', abd: 'Double your next mini-game presents (up to +6).', skin: '#e9b794', hair: '#3a2218', style: 'long', h: 1.03, w: .92, win: 'twirl', lines: ['Chill, I have got this.', 'Winter suits me.', 'Did it just get colder?'] },
  julie: { name: 'Julie', col: '#ffc53a', dark: '#b8800c', colour: 'Gold', ab: 'Christmas Miracle', abd: 'Receive 5 presents, or clear a negative effect.', skin: '#8f5a3a', hair: '#3b1d12', style: 'curly', h: .95, w: 1.0, win: 'jump', lines: ['Believe in the sparkle!', 'It is a miracle!', 'Shine on!'] }
};
export const SKINS = ['#fbdcc4', '#f6c9a6', '#e8b48c', '#c98e63', '#a8673f', '#8f5a3a', '#5f3a26'];
export const HAIRS = ['#1d1512', '#3a2218', '#5a3a22', '#8a5a2c', '#b5562a', '#f2cf7a', '#c9c3bb', '#f2f2f2'];
export const STYLES = ['short', 'crew', 'fade', 'side', 'pigtails', 'bob', 'long', 'curly', 'bun', 'bald'];

export const ITEMS = {
  double: { n: 'Double Dice', c: 5, d: 'Roll two dice this turn.', col: '#ff5b6e' },
  boost: { n: 'Candy Cane Boost', c: 4, d: 'Move 3 extra spaces.', col: '#ff8fb0' },
  shield: { n: "Santa's Shield", c: 6, d: 'Block the next negative event.', col: '#8f6bff' },
  snowball: { n: 'Snowball Attack', c: 7, d: 'Steal 3 presents from a rival.', col: '#9fd8ff' },
  golden: { n: 'Golden Present', c: 10, d: 'Open for a random bonus.', col: '#ffc53a' },
  teleport: { n: 'Teleport Ornament', c: 12, d: 'Jump to another board location.', col: '#35d0c0' },
  lucky: { n: 'Lucky Dice', c: 8, d: 'Choose your next dice result.', col: '#2fbf62' },
  magnet: { n: 'Gift Magnet', c: 9, d: 'Next gift space pays 5 more.', col: '#e8283c' },
  trap: { n: 'Frozen Trap', c: 8, d: 'A rival moves 3 fewer spaces.', col: '#5aa8ff' },
  star: { n: 'Christmas Star', c: 20, d: 'Gain one Christmas Star.', col: '#ffd84a' }
};
export const SLOTS = 3;

export const SPACES = {
  P: { n: 'Green Present', col: '#22b455', ic: 'present', d: 'Gain 3 presents' },
  R: { n: 'Red Grinch', col: '#d9213a', ic: 'grinch', d: 'Lose 3 presents' },
  E: { n: 'Blue Event', col: '#2b7bff', ic: 'event', d: 'A random Christmas event' },
  J: { n: 'Gold Jackpot', col: '#ffb514', ic: 'jackpot', d: 'Gain 8 presents' },
  H: { n: 'Purple Challenge', col: '#8a3ff0', ic: 'challenge', d: 'Bonus mini-game' },
  C: { n: 'Candy Cane', col: '#ff7fa6', ic: 'cane', d: 'Collect 3 candy canes' },
  S: { n: 'Santa', col: '#ff4a2e', ic: 'santa', d: 'Receive a random item' },
  W: { n: 'Snowstorm', col: '#a8c8e8', ic: 'flake', d: 'Move back 3 spaces' },
  B: { n: 'Shop', col: '#ff9a3d', ic: 'shop', d: 'Buy items from Pip the elf' },
  M: { n: 'Mystery', col: '#5236a8', ic: 'mystery', d: 'Anything could happen' },
  T: { n: 'Teleport', col: '#17bfae', ic: 'portal', d: 'Warp to another location' },
  X: { n: 'Gift Exchange', col: '#f0609a', ic: 'swap', d: 'Exchange presents with a player' },
  D: { n: 'Duel', col: '#b32a18', ic: 'duel', d: 'Challenge another character' },
  '*': { n: 'Christmas Star', col: '#ffe066', ic: 'star', d: 'Buy a Star for 20 presents' },
  K: { n: 'Team Challenge', col: '#3aa0c8', ic: 'team', d: 'Cooperate with a partner' }
};

export const TRIVIA = [
  // movies
  ['In "Home Alone", which city is the McCallister family flying to?', ['Paris', 'London', 'Rome', 'New York'], 'Movies'],
  ['What is the name of the main character in "It\'s a Wonderful Life"?', ['George Bailey', 'Henry Potter', 'Clarence Odbody', 'Ernie Bishop'], 'Movies'],
  ['In "Elf", what does Buddy pour on his spaghetti?', ['Maple syrup', 'Hot chocolate', 'Gravy', 'Honey'], 'Movies'],
  ['What is the name of the Grinch\'s dog?', ['Max', 'Rex', 'Buddy', 'Zero'], 'Movies'],
  ['In "The Polar Express", what is the first gift of Christmas?', ['A silver bell', 'A toy train', 'A gold ticket', 'A red scarf'], 'Movies'],
  ['Who directed "The Nightmare Before Christmas"?', ['Henry Selick', 'Tim Burton', 'Chris Columbus', 'Ron Howard'], 'Movies'],
  ['What does Ralphie want for Christmas in "A Christmas Story"?', ['A BB gun', 'A bicycle', 'A puppy', 'A sled'], 'Movies'],
  ['In "Miracle on 34th Street", which store employs Kris Kringle?', ["Macy's", "Bloomingdale's", 'Harrods', 'Sears'], 'Movies'],
  ['Who plays Scrooge in "The Muppet Christmas Carol"?', ['Michael Caine', 'Patrick Stewart', 'Jim Carrey', 'Bill Murray'], 'Movies'],
  ['In "The Santa Clause", what is the hero\'s name?', ['Scott Calvin', 'Clark Griswold', 'Howard Langston', 'Jack Campbell'], 'Movies'],
  ['What is the family name in "National Lampoon\'s Christmas Vacation"?', ['Griswold', 'McCallister', 'Parker', 'Langston'], 'Movies'],
  ['What brings Frosty the Snowman to life?', ['A magic hat', 'A magic scarf', 'A wish', 'A carrot nose'], 'Movies'],
  // traditions
  ['What do people traditionally do under the mistletoe?', ['Kiss', 'Sing', 'Open gifts', 'Bow'], 'Traditions'],
  ['In which country did decorated Christmas trees become popular in the 1500s?', ['Germany', 'Canada', 'Italy', 'Spain'], 'Traditions'],
  ['What is traditionally left out for Santa in North America?', ['Milk and cookies', 'Tea and toast', 'Pie and juice', 'Soup and bread'], 'Traditions'],
  ['How many candles does a traditional Advent wreath ring hold, not counting a centre candle?', ['4', '6', '8', '12'], 'Traditions'],
  ['What do naughty children receive from Santa?', ['Coal', 'Socks', 'Turnips', 'Snow'], 'Traditions'],
  ['Which plant is known as the Christmas flower?', ['Poinsettia', 'Tulip', 'Orchid', 'Daisy'], 'Traditions'],
  ['Boxing Day falls on which date?', ['December 26', 'December 24', 'December 31', 'January 6'], 'Traditions'],
  ['In the Netherlands, Sinterklaas is celebrated in early which month?', ['December', 'November', 'January', 'October'], 'Traditions'],
  ['What is pulled apart at the table at a British Christmas dinner?', ['A cracker', 'A ribbon', 'A stocking', 'A wreath'], 'Traditions'],
  ['Which country gives Trafalgar Square a Christmas tree each year?', ['Norway', 'Sweden', 'Germany', 'Canada'], 'Traditions'],
  ['Fried chicken is a popular Christmas meal in which country?', ['Japan', 'France', 'Brazil', 'Greece'], 'Traditions'],
  ['In Italy, who brings gifts on Epiphany?', ['La Befana', 'Krampus', 'The Yule Lads', 'Saint Lucia'], 'Traditions'],
  ['How many Yule Lads visit children in Iceland?', ['13', '7', '9', '24'], 'Traditions'],
  ['A pinata is a Christmas tradition most associated with which country?', ['Mexico', 'Finland', 'Poland', 'Australia'], 'Traditions'],
  // food
  ['What is eggnog traditionally sprinkled with?', ['Nutmeg', 'Paprika', 'Mint', 'Sesame'], 'Food'],
  ['Which spice gives gingerbread its name?', ['Ginger', 'Clove', 'Cardamom', 'Anise'], 'Food'],
  ['A Yule log, or buche de Noel, is what kind of food?', ['Cake', 'Bread', 'Cheese', 'Sausage'], 'Food'],
  ['Panettone comes from which country?', ['Italy', 'Portugal', 'Austria', 'Greece'], 'Food'],
  ['What fruit is traditionally put in the toe of a stocking?', ['An orange', 'A banana', 'A pear', 'A mango'], 'Food'],
  ['Stollen is a Christmas bread from which country?', ['Germany', 'Ireland', 'Norway', 'Russia'], 'Food'],
  ['What flavour is a traditional candy cane?', ['Peppermint', 'Cherry', 'Vanilla', 'Cinnamon'], 'Food'],
  ['Which vegetable is a classic, much debated part of British Christmas dinner?', ['Brussels sprouts', 'Broccoli', 'Asparagus', 'Okra'], 'Food'],
  ['Which nuts are "roasting on an open fire"?', ['Chestnuts', 'Almonds', 'Walnuts', 'Pecans'], 'Food'],
  ['Tourtiere, eaten on Christmas Eve in Quebec, is what?', ['A meat pie', 'A fruit cake', 'A fish soup', 'A cheese board'], 'Food'],
  ['What is the main meat in a traditional American Christmas centrepiece alongside turkey?', ['Ham', 'Duck', 'Venison', 'Rabbit'], 'Food'],
  ['Mulled wine is served how?', ['Warm and spiced', 'Frozen', 'With ice cream', 'With tonic'], 'Food'],
  // history
  ['Who wrote "A Christmas Carol"?', ['Charles Dickens', 'Mark Twain', 'Jane Austen', 'Oscar Wilde'], 'History'],
  ['In which year was "A Christmas Carol" first published?', ['1843', '1776', '1901', '1923'], 'History'],
  ['The Christmas truce of 1914 happened during which war?', ['World War I', 'World War II', 'The Crimean War', 'The Boer War'], 'History'],
  ['"Silent Night" was first performed in which country?', ['Austria', 'France', 'England', 'Denmark'], 'History'],
  ['Saint Nicholas was a bishop in what is now which country?', ['Turkey', 'Finland', 'Russia', 'Spain'], 'History'],
  ['Which queen helped make the Christmas tree popular in Britain?', ['Victoria', 'Elizabeth I', 'Anne', 'Mary I'], 'History'],
  ['The first commercial Christmas card was sent in which country?', ['England', 'USA', 'Japan', 'Switzerland'], 'History'],
  ['Which US president established Christmas as a federal holiday in 1870?', ['Ulysses S. Grant', 'Abraham Lincoln', 'George Washington', 'Theodore Roosevelt'], 'History'],
  ['Rudolph first appeared in 1939 in a booklet from which company?', ['Montgomery Ward', 'Coca-Cola', "Macy's", 'Hallmark'], 'History'],
  ['Which song was played from space by Gemini 6 astronauts in 1965?', ['Jingle Bells', 'Silent Night', 'White Christmas', 'Joy to the World'], 'History'],
  ['"Jingle Bells" was written by whom?', ['James Lord Pierpont', 'Irving Berlin', 'Franz Gruber', 'Mel Torme'], 'History'],
  // winter sports
  ['How many players per team are on the ice in hockey, goalie included?', ['6', '5', '7', '11'], 'Winter sports'],
  ['In curling, what is the target area called?', ['The house', 'The nest', 'The ring', 'The den'], 'Winter sports'],
  ['Which sport combines cross-country skiing and rifle shooting?', ['Biathlon', 'Skeleton', 'Luge', 'Nordic combined'], 'Winter sports'],
  ['In skeleton, how do athletes ride the sled?', ['Head first', 'Feet first', 'Sitting up', 'Standing'], 'Winter sports'],
  ['A triple Axel includes how many rotations?', ['3.5', '3', '2.5', '4'], 'Winter sports'],
  ['Where were the first Winter Olympics held in 1924?', ['Chamonix', 'Oslo', 'St. Moritz', 'Innsbruck'], 'Winter sports'],
  ['What is a hockey puck made of?', ['Vulcanized rubber', 'Hard plastic', 'Wood', 'Leather'], 'Winter sports'],
  ['What is the name of the hockey ice-resurfacing machine?', ['Zamboni', 'Snowcat', 'Bobcat', 'Groomer'], 'Winter sports'],
  ['Three goals by one player in a hockey game is called what?', ['A hat trick', 'A triple crown', 'A power play', 'A slam'], 'Winter sports'],
  ['A slalom skier must ski between what?', ['Gates', 'Trees', 'Barrels', 'Rails'], 'Winter sports'],
  // general
  ['How many reindeer pull Santa\'s sleigh, including Rudolph?', ['9', '8', '10', '12'], 'General'],
  ['Which of these is NOT one of Santa\'s reindeer?', ['Frosty', 'Vixen', 'Comet', 'Cupid'], 'General'],
  ['What colour is Rudolph\'s nose?', ['Red', 'Blue', 'Brown', 'Gold'], 'General'],
  ['How many gifts are given in total in "The Twelve Days of Christmas"?', ['364', '78', '144', '365'], 'General'],
  ['What did my true love give to me on the fifth day?', ['Gold rings', 'French hens', 'Turtle doves', 'Swans'], 'General'],
  ['How many points does a typical snowflake have?', ['6', '5', '8', '4'], 'General'],
  ['Where does Santa traditionally live?', ['The North Pole', 'The South Pole', 'Iceland', 'Alaska'], 'General'],
  ['What is Scrooge\'s first name?', ['Ebenezer', 'Jacob', 'Bob', 'Tim'], 'General'],
  ['What was Frosty the Snowman\'s nose made of?', ['A button', 'A carrot', 'A cherry', 'Coal'], 'General'],
  ['Which country is home to the village of Rovaniemi, "the official hometown of Santa Claus"?', ['Finland', 'Norway', 'Canada', 'Estonia'], 'General'],
  ['What are Santa\'s helpers called?', ['Elves', 'Gnomes', 'Pixies', 'Trolls'], 'General'],
  ['Kris Kringle is another name for whom?', ['Santa Claus', 'Jack Frost', 'The Grinch', 'Scrooge'], 'General'],
  ['On which night does Santa deliver presents?', ['December 24', 'December 20', 'December 31', 'January 1'], 'General'],
  ['What is the Canadian postal code for letters to Santa?', ['H0H 0H0', 'S4N 7A5', 'X0X 0X0', 'N0R 7H0'], 'General'],
  ['What does "Noel" come from?', ['A French word for Christmas', 'A type of bell', 'An old king', 'A German village'], 'General'],
  ['Which ghost visits Scrooge first after Marley?', ['Christmas Past', 'Christmas Present', 'Christmas Yet to Come', 'Christmas Morning'], 'General'],
  ['What is the shortest day of the year called?', ['Winter solstice', 'Equinox', 'Leap day', 'Advent'], 'General']
];

// max = max simultaneous humans on one screen; team = team capable; race = counts as race win; v = view style
export const MINIS = [
  { id: 'snowball', n: 'Snowball Showdown', o: 'Be the last one standing. Three hits and you are out!', a: 'Throw snowball', b: 'Dodge roll', s: 'Survive longest. Hits you land break ties.', t: 80, max: 8 },
  { id: 'kart', n: 'Christmas Kart Racing', o: 'Finish three laps before everyone else.', a: 'Accelerate', b: 'Hold to drift, release for a boost', mv: 'Steer, up = gas, down = brake', s: 'Finishing position.', t: 110, max: 4, race: 1 },
  { id: 'wrap', n: 'Gift Wrapping Frenzy', o: 'Follow the wrapping steps to finish as many gifts as you can.', a: 'Tape', b: 'Ribbon', mv: 'Fold in the direction shown', s: 'Points per gift, plus a bonus for perfect wrapping.', t: 45, max: 8 },
  { id: 'skate', n: 'Ice Skating Survival', o: 'The ice is cracking. Stay out of the water!', a: 'Dash and bump', b: 'Brake', s: 'Last skater on the ice wins.', t: 75, max: 8 },
  { id: 'tower', n: 'Gingerbread Tower', o: 'Drop cookies to build the tallest tower. Too far off balance and it topples!', a: 'Drop piece', b: 'Slow the crane', mv: 'Nudge the crane', s: 'Best tower height.', t: 60, max: 8 },
  { id: 'delivery', n: "Santa's Delivery Dash", o: 'Collect gifts from the sleigh and deliver each to the house of the matching colour.', a: 'Sprint', b: 'Drop gift', s: '10 per delivery, plus a bonus for speed.', t: 70, max: 8 },
  { id: 'hockey', n: 'Christmas Hockey', o: 'Two teams, one puck. Beat the elf goalie!', a: 'Shoot, or check when defending', b: 'Pass', s: 'Winning team first, then your own goals and assists.', t: 90, max: 8, team: 1, duo: 1 },
  { id: 'reindeer', n: 'Reindeer Racing', o: 'Gallop through the forest to the finish line.', a: 'Jump', b: 'Gallop (uses stamina)', mv: 'Steer left and right', s: 'Finishing position.', t: 90, max: 4, race: 1 },
  { id: 'catch', n: 'Catch the Presents', o: 'Catch falling presents in your basket. Avoid the coal!', a: 'Dash', b: 'Jump', s: 'Present 1, golden present 5, coal loses 2.', t: 45, max: 8 },
  { id: 'dinner', n: 'Christmas Dinner Disaster', o: 'Collect, chop, cook and serve. Do not let it burn!', a: 'Use station', b: 'Throw away', s: 'Points per dish served, plus a perfect-cook bonus.', t: 90, max: 8 },
  { id: 'canes', n: 'Candy Cane Capture', o: 'Grab the most candy canes. Bump rivals to steal theirs!', a: 'Bump tackle', b: 'Jump', s: 'Candy canes held at the end.', t: 50, max: 8 },
  { id: 'snowboard', n: 'Snowboard Sprint', o: 'Shred down the mountain, land tricks and collect presents.', a: 'Jump. In the air: trick', b: 'Tuck for speed', mv: 'Steer. Hold a direction with a trick', s: 'Time bonus, presents and landed tricks.', t: 80, max: 4, race: 1 },
  { id: 'decorate', n: 'Decorate the Christmas Tree', o: 'Copy the pattern shown above your tree.', a: 'Hang ornament', b: 'Undo', mv: 'Left and right pick an ornament', s: '2 per correct ornament, 5 per perfect tree.', t: 60, max: 8 },
  { id: 'chimney', n: 'Chimney Chaos', o: 'Leap across the rooftops and drop presents down the chimneys.', a: 'Jump', b: 'Drop present', mv: 'Run left and right', s: 'Up to 5 per chimney for accuracy, plus a finish bonus.', t: 75, max: 4 },
  { id: 'memory', n: 'Elf Memory Challenge', o: 'Watch the lights, then repeat the sequence.', a: '-', b: '-', mv: 'Press the matching direction', s: 'Longest sequence. Two mistakes and you are out.', t: 120, max: 8 },
  { id: 'obstacle', n: 'North Pole Obstacle Course', o: 'Race to the flag past icicles, ice and spinning candy canes.', a: 'Jump', b: 'Dive', mv: 'Run', s: 'Fastest to the finish.', t: 90, max: 4, race: 1 },
  { id: 'fishing', n: 'Christmas Ice Fishing', o: 'Wait for a real bite, strike, then reel it in.', a: 'Strike, then tap to reel', b: 'Recast', s: 'Fish are worth 1 to 5, a golden fish 10.', t: 60, max: 8 },
  { id: 'sled', n: 'Mount Santa Sled Race', o: 'Slide to the bottom first. Pick your route!', a: 'Push for speed', b: 'Brake', mv: 'Lean left and right', s: 'Finishing position.', t: 90, max: 4, race: 1 },
  { id: 'trivia', n: 'Christmas Trivia Championship', o: 'Pick the right answer. Faster answers score more.', a: '-', b: '-', mv: 'Up, right, down or left picks an answer', s: 'Up to 10 points per question.', t: 160, max: 8 },
  { id: 'defend', n: 'Protect the Christmas Tree', o: 'Hold off waves of snow monsters together.', a: 'Throw snowball', b: 'Build candy cane fence (3 points)', s: 'Points for every monster you stop.', t: 90, max: 8, coop: 1 },
  { id: 'bowling', n: 'Christmas Bowling', o: 'Roll the snowball and knock down the snowmen.', a: 'Lock aim, then power', b: '-', mv: 'Left and right move your aim', s: 'Four frames with strikes and spares.', t: 90, max: 8 },
  { id: 'snowman', n: 'Build a Snowman', o: 'Roll three balls, then dress the snowman as shown on your sign.', a: 'Pick up or place', b: 'Drop', mv: 'Roll snow by walking', s: '6 per snowman, plus 3 for each correct piece.', t: 90, max: 8 },
  { id: 'treasure', n: 'Christmas Treasure Hunt', o: 'Search the village for buried gifts.', a: 'Hold to dig', b: 'Sense nearby treasure', s: 'Cane 1, present 3, golden treasure 10.', t: 60, max: 8 },
  { id: 'maze', n: 'Frozen Maze Escape', o: 'Find the exit and grab presents on the way.', a: 'Sprint', b: '-', s: 'Escape time, plus 3 per present.', t: 80, max: 8 },
  { id: 'dodgeball', n: 'Christmas Dodgeball', o: 'Two hits and you are out. Catch a throw and the thrower is out at once!', a: 'Throw', b: 'Catch, or dodge while moving', s: 'Survive longest. Eliminations break ties.', t: 80, max: 8, team: 1 },
  // sports
  { id: 'tennis', n: 'Christmas Tennis', o: 'Get to the glowing circle and hit the ball back over the net.', a: 'Hit', b: 'High lob', mv: 'Run. Hold a direction as you hit to aim', s: 'Winning team first, then your own winners.', t: 100, max: 8, team: 1, duo: 1, sp: 1 },
  { id: 'soccer', n: 'Christmas Soccer', o: 'Two teams, one ball. Score past the elf goalie!', a: 'Hold and let go to shoot. Tackle without the ball', b: 'Pass, or jump without the ball', s: 'Winning team first, then your own goals and assists.', t: 100, max: 8, team: 1, duo: 1, sp: 1 },
  { id: 'jetski', n: 'Jet Ski Race', o: 'Three laps over the waves. Hit the gates for a boost!', a: 'Throttle', b: 'Sharp turn. In the air: barrel roll', mv: 'Steer, up = gas, down = slow', s: 'Finishing position.', t: 120, max: 4, race: 1, sp: 1 },
  { id: 'golf', n: 'North Pole Mini Golf', o: 'Get your ball in the cup on every hole in as few hits as you can.', a: 'Start the power, then hit', b: 'Cancel the shot', mv: 'Hold a direction to turn your arrow', s: 'Fewest strokes. Faster play breaks ties.', t: 130, max: 8, sp: 1 },
  { id: 'hoops', n: 'Snowy Basketball', o: 'Shoot when the marker is in the green. The hoops start moving!', a: 'Shoot', b: '-', mv: 'Left and right line you up', s: 'Basket 2, swish 3, plus 1 each after three in a row.', t: 50, max: 8, sp: 1 },
  { id: 'volley', n: 'Winter Volleyball', o: 'Three touches a side. Set it up, then spike it!', a: 'Hit. In the air: spike', b: 'Jump', mv: 'Run. Push towards the net to send it over', s: 'Winning team first, then your own winners.', t: 100, max: 8, team: 1, duo: 1, sp: 1 },
  { id: 'archery', n: 'Ornament Archery', o: 'Everyone shoots at the same targets. Be first, and avoid the coal!', a: 'Shoot', b: '-', mv: 'Move your sight', s: 'Ornament 1, star 3, golden bell 5, coal loses 3.', t: 50, max: 8, sp: 1 },
  { id: 'slugger', n: 'Home Run Derby', o: 'Swing just as the ball reaches the plate.', a: 'Swing', b: '-', mv: 'Nothing to steer', s: 'Total distance. Golden balls count double.', t: 60, max: 8, sp: 1 },
  { id: 'curling', n: 'Christmas Curling', o: 'Slide your stone to the middle and knock the others away.', a: 'Start the power, then push. Tap to sweep', b: '-', mv: 'Left and right to aim', s: '10 in the middle, then 6, 4, 2 and 1. Every round counts.', t: 90, max: 8, sp: 1 },
  { id: 'jumprope', n: 'Garland Jump Rope', o: 'Jump the garland as it speeds up. Three trips and you are out!', a: 'Jump', b: '-', mv: 'Nothing to steer', s: 'Stay in the longest.', t: 90, max: 8, sp: 1 },
  { id: 'tug', n: 'Tug of War', o: 'Pull when the gold ring meets the white one. First team to win two.', a: 'Pull on the beat', b: 'Heave (after 5 perfect pulls)', mv: 'Nothing to steer', s: 'Winning team first, then your own pulling power.', t: 90, max: 8, team: 1, duo: 1, sp: 1 }
];
export const FINALE = { id: 'finale', n: 'The Championship Finale', o: 'Six stages, one castle. Give it everything!', a: 'Jump', b: 'Throw snowball', mv: 'Run', s: 'Finish order, plus presents found on the way.', t: 150, max: 4, race: 1 };
export const REWARDS = [15, 12, 10, 8, 6, 4, 2, 1];
export const LOCATIONS = ["Santa's Workshop", 'Gingerbread Village', 'Christmas Market', 'Frozen Lake', 'Reindeer Stable', 'Candy Cane Forest', 'Mount Santa Ski Resort', 'Christmas Tree Farm', 'North Pole Train Station', 'Ice Castle', 'Elf Headquarters', 'Christmas Town Square', 'Fireplace Lodge', "Snowman's Village", 'Christmas Castle'];
