// Questions API for Vercel.
//
// GET /api/questions              today's quiz (UK date)
// GET /api/questions?date=YYYY-MM-DD   an earlier quiz (never a future one)
// GET /api/questions?list=1       the archive: every earlier scheduled quiz, newest first
//
// PREVIEW (for you, not players): set a PREVIEW_KEY environment variable in the Vercel project
// settings, then add &key=<that value> to a request for a future date, e.g.
//   /api/questions?date=2026-12-07&key=<PREVIEW_KEY>
// The game page does this for you: open  /?date=2026-12-07&key=<PREVIEW_KEY>
// Without the key, future days are refused. If PREVIEW_KEY isn't set, preview is off.
//
// Self-contained: no other project files needed. ESM (.mjs), so it works whatever
// your package.json "type" is.
//
// TO ADD NEW DAYS: append objects to DAYS below, one per date, in date order, then
// redeploy. Each question is [question, correct answer, wrong, wrong, wrong].
// lv is the difficulty: 1 Easy, 2 Medium, 3 Hard, 4 Very hard.
// If the schedule runs out, the quizzes start again from the first day.
//
// PICTURES AND SOUNDS: any question can carry an optional sixth item, an object:
//   ["Listen to the extract. From which opera...?", "Pagliacci", "wrong", "wrong", "wrong",
//    { audio: "media/2026-12-07/opera-1.mp3" }]
// Supported keys: audio, img, alt (picture description for screen readers), cap (caption).
// A value starting with http(s):// is used as it is. Anything else is joined onto the
// MEDIA_BASE_URL environment variable (your blob store's public address, set in the Vercel
// project settings). If that isn't set, it's served from your own site, so a file at
// public/media/x.mp3 is "media/x.mp3". Don't put the answer in a file name: the names are
// visible to anyone who opens the page's network tab.

const DAYS = [
  {
    d: "2026-11-26", n: "Brushstrokes and Bosworth", lv: 2, sub: "Name the artist",
    s: [
      ["Exhibited at the Royal Academy in 1821, ‘The Hay Wain’ shows a horse-drawn cart crossing the River Stour near Flatford Mill. Which English landscape painter, who won a gold medal at the Paris Salon of 1824, painted it?", "John Constable", "J. M. W. Turner", "Thomas Gainsborough", "John Crome"],
      ["A critic mocking an 1872 view of the port of Le Havre, shown at an independent exhibition in Paris in 1874, coined the term ‘Impressionist’. Which artist painted ‘Impression, Sunrise’?", "Claude Monet", "Camille Pissarro", "Alfred Sisley", "Berthe Morisot"],
      ["Painted in tempera in the 1480s, probably for a member of the Medici family, and now in the Uffizi, ‘The Birth of Venus’ is the work of which Florentine artist, born Alessandro Filipepi?", "Sandro Botticelli", "Raphael", "Titian", "Filippo Lippi"],
    ],
    r: [
      { t: "Africa", b: [
        ["Founded in the 1880s by Emperor Menelik II and home to the headquarters of the African Union, which city is the capital of Ethiopia?", "Addis Ababa", "Nairobi", "Khartoum", "Kampala"],
        ["Formerly known as German South West Africa, which country gained independence from South Africa in 1990 and has Windhoek as its capital?", "Namibia", "Botswana", "Zambia", "Angola"],
        ["The largest lake in Africa and the principal source of the White Nile, Lake Victoria is shared by Kenya, Uganda and which other country?", "Tanzania", "Rwanda", "Ethiopia", "Zambia"],
      ] },
      { t: "Physics", b: [
        ["Named after a German physicist who formulated a law relating voltage, current and resistance, what is the SI unit of electrical resistance, symbolised by the Greek letter omega?", "The ohm", "The henry", "The farad", "The tesla"],
        ["In quantum chromodynamics, the strong interaction between quarks is mediated by which massless gauge boson, whose name comes from the English word for an adhesive?", "The gluon", "The photon", "The W boson", "The graviton"],
        ["Awarded the Nobel Prize in Physics for 1932, which German physicist formulated an uncertainty principle in 1927?", "Werner Heisenberg", "Erwin Schrödinger", "Max Born", "Wolfgang Pauli"],
      ] },
      { t: "The Tudors", b: [
        ["Executed at the Tower of London in May 1536, which of Henry VIII’s wives was the mother of the future Elizabeth I?", "Anne Boleyn", "Jane Seymour", "Catherine Howard", "Anne of Cleves"],
        ["Fought in Leicestershire on 22 August 1485, which battle ended the reign of Richard III and brought Henry Tudor to the throne?", "Bosworth Field", "Towton", "Stoke Field", "Tewkesbury"],
        ["Proclaimed queen in July 1553 on the death of Edward VI, which great-granddaughter of Henry VII was deposed after nine days and executed the following year?", "Lady Jane Grey", "Mary I", "Margaret Beaufort", "Catherine Parr"],
      ] },
    ],
  },
  {
    d: "2026-11-27", n: "Plots and Penalties", lv: 2, sub: "Name the author",
    s: [
      ["Subtitled ‘A Study of Provincial Life’ and published in eight parts in 1871 and 1872, ‘Middlemarch’ is the work of which novelist, born Mary Ann Evans?", "George Eliot", "Elizabeth Gaskell", "Thomas Hardy", "Anthony Trollope"],
      ["Following seven generations of the Buendía family in the fictional town of Macondo, ‘One Hundred Years of Solitude’ was written by which Colombian winner of the 1982 Nobel Prize in Literature?", "Gabriel García Márquez", "Mario Vargas Llosa", "Jorge Luis Borges", "Isabel Allende"],
      ["A novel in which the Devil, calling himself Woland, visits Soviet Moscow accompanied by a talking black cat was written largely in the 1930s but not published until the 1960s. Name its author.", "Mikhail Bulgakov", "Nikolai Gogol", "Fyodor Dostoevsky", "Boris Pasternak"],
    ],
    r: [
      { t: "Football", b: [
        ["Staged in Montevideo in 1930 with thirteen competing teams, the first men’s World Cup was won by which host nation?", "Uruguay", "Argentina", "Brazil", "Italy"],
        ["England beat West Germany 4–2 after extra time in the 1966 World Cup final at Wembley. Which player scored a hat-trick, the first in a men’s World Cup final?", "Geoff Hurst", "Bobby Charlton", "Martin Peters", "Roger Hunt"],
        ["Winners of the first five European Cups, from 1956 to 1960, which Spanish club has won the competition more often than any other?", "Real Madrid", "AC Milan", "Liverpool", "Bayern Munich"],
      ] },
      { t: "Space", b: [
        ["Discovered in 1655 by Christiaan Huygens and the only moon known to have a dense atmosphere, Titan orbits which planet?", "Saturn", "Jupiter", "Neptune", "Uranus"],
        ["Flying aboard Vostok 6 in June 1963, which Soviet cosmonaut became the first woman in space?", "Valentina Tereshkova", "Sally Ride", "Svetlana Savitskaya", "Helen Sharman"],
        ["Carrying Neil Armstrong, Buzz Aldrin and Michael Collins and launched in July 1969, which mission put the first humans on the Moon?", "Apollo 11", "Apollo 8", "Apollo 10", "Apollo 13"],
      ] },
      { t: "The human body", b: [
        ["Covering an area of roughly two square metres in an average adult, which is the largest organ of the human body?", "The skin", "The liver", "The lungs", "The small intestine"],
        ["Running from the hip to the knee, which is the longest and strongest bone in the human body?", "The femur", "The tibia", "The humerus", "The fibula"],
        ["A deficiency of which vitamin, synthesised in the skin on exposure to ultraviolet B light, causes rickets in children?", "Vitamin D", "Vitamin C", "Vitamin A", "Vitamin K"],
      ] },
    ],
  },
  {
    d: "2026-11-28", n: "Scores and Strata", lv: 3, sub: "Name the composer",
    s: [
      ["Based on a fragmentary play by Georg Büchner and first performed in Berlin in 1925, the opera ‘Wozzeck’ is the work of which Austrian composer?", "Alban Berg", "Arnold Schoenberg", "Anton Webern", "Paul Hindemith"],
      ["Commissioned by the conductor Serge Koussevitzky and completed in 1943 while its composer was in exile in the United States, ‘Concerto for Orchestra’ is the best-known work of which Hungarian?", "Béla Bartók", "Zoltán Kodály", "György Ligeti", "Franz Liszt"],
      ["Setting a poem by Cardinal Newman and first performed at the Birmingham Festival in 1900, the oratorio ‘The Dream of Gerontius’ is by which English composer?", "Edward Elgar", "Ralph Vaughan Williams", "Gustav Holst", "Hubert Parry"],
    ],
    r: [
      { t: "Geology", b: [
        ["Named after a mountain range on the border of France and Switzerland, which period of the Mesozoic Era followed the Triassic?", "The Jurassic", "The Permian", "The Cretaceous", "The Devonian"],
        ["On the Mohs scale of mineral hardness, which mineral, composed of pure carbon, occupies the top position with a value of 10?", "Diamond", "Corundum", "Topaz", "Quartz"],
        ["Identified by a Croatian seismologist in 1909, the Mohorovičić discontinuity separates the Earth’s crust from which layer?", "The mantle", "The outer core", "The inner core", "The asthenosphere"],
      ] },
      { t: "Medieval history", b: [
        ["Signed in May 1420 and sealing Henry V’s betrothal to Catherine of Valois, which treaty recognised him as heir to the French king Charles VI?", "The Treaty of Troyes", "The Treaty of Brétigny", "The Treaty of Arras", "The Treaty of Paris"],
        ["In January 1077, after being excommunicated by Pope Gregory VII during the Investiture Controversy, which Holy Roman Emperor did penance at Canossa?", "Henry IV", "Frederick Barbarossa", "Otto I", "Henry V"],
        ["In which battle in eastern Anatolia in 1071 did the Seljuk sultan Alp Arslan capture the Byzantine emperor Romanos IV Diogenes?", "Manzikert", "Hattin", "Nicopolis", "Ankara"],
      ] },
      { t: "Philosophy", b: [
        ["First published in 1781 and substantially revised in 1787, the ‘Critique of Pure Reason’ is the major work of which philosopher from Königsberg?", "Immanuel Kant", "Georg Hegel", "Arthur Schopenhauer", "David Hume"],
        ["Dedicated to his teacher Edmund Husserl, ‘Being and Time’ was published in 1927 by which German philosopher?", "Martin Heidegger", "Edmund Husserl", "Karl Jaspers", "Jean-Paul Sartre"],
        ["Asking readers to choose principles of justice from behind a ‘veil of ignorance’, ‘A Theory of Justice’ was published in 1971 by which American philosopher?", "John Rawls", "Robert Nozick", "Ronald Dworkin", "John Stuart Mill"],
      ] },
    ],
  },
  {
    d: "2026-11-29", n: "Verse and Variables", lv: 4, sub: "Name the poet",
    s: [
      ["Named after a Quaker meeting house in what is now Cumbria, the poem ‘Briggflatts’ was published in 1966 and subtitled ‘An Autobiography’. Which Northumbrian poet wrote it?", "Basil Bunting", "Hugh MacDiarmid", "Ted Hughes", "Edwin Morgan"],
      ["Begun in August 1938 and responding to the Munich Crisis, ‘Autumn Journal’ was published in 1939. Which Belfast-born poet wrote it?", "Louis MacNeice", "W. H. Auden", "Stephen Spender", "Cecil Day-Lewis"],
      ["A sequence of thirty prose poems that imagines the eighth-century King Offa of Mercia alongside the poet’s own childhood in the West Midlands, ‘Mercian Hymns’ appeared in 1971. Who wrote it?", "Geoffrey Hill", "Philip Larkin", "Charles Tomlinson", "Ted Hughes"],
    ],
    r: [
      { t: "Mathematics", b: [
        ["Born in Moravia and later a member of the Institute for Advanced Study at Princeton, which logician published two incompleteness theorems in 1931, showing that in any sufficiently powerful consistent formal system there are true statements that cannot be proved?", "Kurt Gödel", "Alan Turing", "David Hilbert", "Alonzo Church"],
        ["Proposed in 1859, the Riemann hypothesis states that the non-trivial zeros of which function all have real part one-half?", "The zeta function", "The gamma function", "The Möbius function", "The logarithmic integral"],
        ["Within the classification of finite simple groups, how many sporadic groups, the largest of which is the Monster, are there?", "26", "18", "24", "32"],
      ] },
      { t: "Economics", b: [
        ["Published in 1936 during the Great Depression, ‘The General Theory of Employment, Interest and Money’ argued for government action to sustain demand. Name its author, who led the British delegation at Bretton Woods in 1944.", "John Maynard Keynes", "Friedrich Hayek", "Milton Friedman", "Joseph Schumpeter"],
        ["Using the example of trade in wine and cloth between Portugal and England, which economist set out the principle of comparative advantage in his book of 1817, ‘On the Principles of Political Economy and Taxation’?", "David Ricardo", "Adam Smith", "Thomas Malthus", "John Stuart Mill"],
        ["Born in Santiniketan in 1933 and later Master of Trinity College, Cambridge, which economist won the 1998 Nobel Memorial Prize for contributions to welfare economics?", "Amartya Sen", "Abhijit Banerjee", "Jagdish Bhagwati", "Raghuram Rajan"],
      ] },
      { t: "Anatomy", b: [
        ["The longest of the cranial nerves, whose name comes from the Latin for ‘wandering’, the vagus nerve is numbered as which of the twelve pairs?", "The tenth", "The ninth", "The eleventh", "The seventh"],
        ["Found in the middle ear and named from the Latin for a stirrup, which is the smallest bone in the human body?", "The stapes", "The incus", "The malleus", "The hyoid"],
        ["Named after an Italian anatomist, the organ of Corti contains the hair cells that turn sound vibrations into nerve impulses. In which spiral structure of the inner ear is it found?", "The cochlea", "The vestibule", "The utricle", "The semicircular canals"],
      ] },
    ],
  },
  {
    d: "2026-11-30", n: "Flying Colours", lv: 2, sub: "Name the country from its flag",
    s: [
      ["Its green, white and orange stripes are often said to stand for the Gaelic tradition, a lasting peace and the followers of William of Orange. Which country\u2019s national flag is shown?", "Ireland", "Italy", "C\u00f4te d\u2019Ivoire", "India", {"img": "media/2026-11-30/flag-1.png", "alt": "A national flag"}],
      ["Bearing a coat of arms that includes the peak of Mount Triglav, the flag shown belongs to which country?", "Slovenia", "Slovakia", "Serbia", "Russia", {"img": "media/2026-11-30/flag-2.png", "alt": "A national flag"}],
      ["Unique among the flags of sovereign states in not being a quadrilateral, the flag shown belongs to which Asian country?", "Nepal", "Bhutan", "Sri Lanka", "Cambodia", {"img": "media/2026-11-30/flag-3.png", "alt": "A national flag"}],
    ],
    r: [
      { t: "Animals", b: [
        ["Weighing up to around six tonnes in the case of large males, which is the largest living land animal?", "The African elephant", "The white rhinoceros", "The hippopotamus", "The giraffe"],
        ["Belonging to the class Arachnida, a spider differs from an insect in having how many legs?", "Eight", "Six", "Ten", "Twelve"],
        ["Born at an extremely undeveloped stage and then carried in its mother’s pouch, what is a young kangaroo called?", "A joey", "A cub", "A kit", "A pup"],
      ] },
      { t: "Science basics", b: [
        ["In photosynthesis, chlorophyll uses the energy of sunlight to turn water and which gas from the air into glucose and oxygen?", "Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"],
        ["Orbiting the Sun once every 88 Earth days, which is the innermost planet of the Solar System?", "Mercury", "Venus", "Mars", "Earth"],
        ["At standard atmospheric pressure at sea level, at what temperature in degrees Celsius does pure water boil?", "100", "90", "80", "120"],
      ] },
      { t: "British geography", b: [
        ["Rising on Plynlimon in the Cambrian Mountains and flowing through Shrewsbury, Worcester and Gloucester to the Bristol Channel, which is the longest river in the United Kingdom?", "The Severn", "The Thames", "The Trent", "The Tay"],
        ["Rising to 1,345 metres in the Grampian Mountains near Fort William, which is the highest mountain in the United Kingdom?", "Ben Nevis", "Snowdon", "Scafell Pike", "Ben Macdui"],
        ["Proclaimed the capital of Wales in 1955, which city, at the mouth of the River Taff, is now the home of the Senedd?", "Cardiff", "Swansea", "Newport", "Wrexham"],
      ] },
    ],
  },
  {
    d: "2026-12-01", n: "Novel Beginnings", lv: 1, sub: "Name the author",
    s: [
      ["Published in 1813 and opening with a famous remark about a single man in possession of a good fortune, ‘Pride and Prejudice’ follows Elizabeth Bennet and Mr Darcy. Name its author.", "Jane Austen", "Charlotte Brontë", "George Eliot", "Mary Shelley"],
      ["Published in 1949, ‘Nineteen Eighty-Four’ depicts a totalitarian Oceania ruled by Big Brother. Which author, born Eric Blair, wrote it?", "George Orwell", "Aldous Huxley", "H. G. Wells", "Evelyn Waugh"],
      ["Published in 1954, ‘Lord of the Flies’ tells of schoolboys stranded on an uninhabited island after an aeroplane crash. Which former schoolmaster, born in Cornwall, wrote it?", "William Golding", "George Orwell", "Graham Greene", "Evelyn Waugh"],
    ],
    r: [
      { t: "World history", b: [
        ["Built as a tomb for the pharaoh Khufu around 2560 BC, which of the Seven Wonders of the Ancient World is the only one still largely standing?", "The Great Pyramid of Giza", "The Colossus of Rhodes", "The Hanging Gardens of Babylon", "The Lighthouse of Alexandria"],
        ["Following the assassination of Archduke Franz Ferdinand in Sarajevo, in which year did the First World War begin?", "1914", "1912", "1916", "1918"],
        ["Born Gaius Octavius and adopted in the will of Julius Caesar, who became the first Roman emperor in 27 BC?", "Augustus", "Julius Caesar", "Nero", "Trajan"],
      ] },
      { t: "Sport", b: [
        ["In tennis scoring, which word, perhaps derived from the French for ‘the egg’, is used for a score of zero?", "Love", "Nil", "Duck", "Deuce"],
        ["Established by Thomas Lord and opened at its present site in St John’s Wood in 1814, Lord’s is regarded as the home of which sport?", "Cricket", "Rugby union", "Tennis", "Golf"],
        ["Standardised at St Andrews in 1764, a full round of golf consists of how many holes?", "18", "9", "12", "24"],
      ] },
      { t: "Music", b: [
        ["Written by Freddie Mercury and released in 1975, ‘Bohemian Rhapsody’ appeared on the album ‘A Night at the Opera’. Which band recorded it?", "Queen", "The Beatles", "Led Zeppelin", "Pink Floyd"],
        ["Developed in Florence around 1700 by Bartolomeo Cristofori, which instrument typically has 88 keys?", "The piano", "The organ", "The harpsichord", "The accordion"],
        ["Formed in Dublin in 1976 and responsible for the albums ‘The Joshua Tree’ and ‘Achtung Baby’, U2 is fronted by which singer, born Paul Hewson?", "Bono", "Sting", "Bob Geldof", "Morrissey"],
      ] },
    ],
  },
  {
    d: "2026-12-02", n: "Curtain Up", lv: 2, sub: "Name the opera",
    s: [
      ["Listen to the extract. From which opera, first performed in Paris in 1875, does it come?", "Carmen", "La traviata", "The Magic Flute", "Madama Butterfly", {"audio": "media/2026-12-02/opera-1.mp3"}],
      ["Listen to the extract. From which opera, first performed in Munich in 1870, does it come?", "Die Walküre", "Tristan und Isolde", "Parsifal", "Lohengrin", {"audio": "media/2026-12-02/opera-2.mp3"}],
      ["Listen to the extract. From which opera, first performed in Rome in 1816, does it come?", "The Barber of Seville", "The Marriage of Figaro", "Don Giovanni", "La Cenerentola", {"audio": "media/2026-12-02/opera-3.mp3"}],
    ],
    r: [
      { t: "Chemistry", b: [
        ["Taken from the Latin ‘natrium’, which two-letter symbol represents the element sodium?", "Na", "S", "So", "Sd"],
        ["When zinc is added to dilute hydrochloric acid, zinc chloride forms together with bubbles of which gas, which burns with a ‘squeaky pop’?", "Hydrogen", "Oxygen", "Chlorine", "Carbon dioxide"],
        ["Making up roughly 78 per cent of dry air by volume, which gas is the most abundant in Earth’s atmosphere?", "Nitrogen", "Oxygen", "Argon", "Carbon dioxide"],
      ] },
      { t: "UK politics", b: [
        ["Leading the Labour Party to a landslide victory in May 1997, who then served as Prime Minister for just over ten years?", "Tony Blair", "Gordon Brown", "John Major", "David Cameron"],
        ["Traditionally dragged reluctantly to the chair on being elected, the presiding officer of the House of Commons holds which title?", "The Speaker", "The Chairman", "The Clerk", "The Whip"],
        ["The National Health Service came into being on 5 July 1948 under which Labour Prime Minister, who had defeated Winston Churchill in the 1945 general election?", "Clement Attlee", "Winston Churchill", "Harold Macmillan", "Anthony Eden"],
      ] },
      { t: "Shakespeare", b: [
        ["Having been usurped as Duke of Milan by his brother Antonio, which magician rules a remote island in ‘The Tempest’?", "Prospero", "Caliban", "Ariel", "Gonzalo"],
        ["Demanding a pound of flesh from Antonio if a loan is not repaid, the moneylender Shylock appears in which Shakespeare play?", "The Merchant of Venice", "Othello", "Twelfth Night", "The Winter’s Tale"],
        ["Passed over for promotion in favour of Michael Cassio, which ensign plots the downfall of the Moorish general in ‘Othello’?", "Iago", "Cassio", "Roderigo", "Brabantio"],
      ] },
    ],
  },
  {
    d: "2026-12-03", n: "Stars and Statutes", lv: 3, sub: "Name the author",
    s: [
      ["Set in the fictional Mexican town of Quauhnahuac on the Day of the Dead in 1938, ‘Under the Volcano’ follows the last day in the life of the alcoholic British consul Geoffrey Firmin. Name its author.", "Malcolm Lowry", "Graham Greene", "Evelyn Waugh", "Lawrence Durrell"],
      ["Narrated by Oskar Matzerath, a boy who decides to stop growing at the age of three, ‘The Tin Drum’ is set largely in Danzig. Which German author, awarded the Nobel Prize in Literature in 1999, wrote it?", "Günter Grass", "Heinrich Böll", "Thomas Mann", "W. G. Sebald"],
      ["A novel whose chapters alternate with the openings of ten different unfinished books, and which begins by addressing the Reader directly, ‘If on a winter’s night a traveller’ was published in 1979. Who wrote it?", "Italo Calvino", "Umberto Eco", "Primo Levi", "Italo Svevo"],
    ],
    r: [
      { t: "Astronomy", b: [
        ["Born in Hanover, which astronomer discovered Uranus from his garden in Bath in 1781, at first believing it to be a comet?", "William Herschel", "Edmond Halley", "Giovanni Cassini", "Johann Galle"],
        ["Calculated in 1930 by a young Indian astrophysicist on a voyage to England, which limit, approximately 1.4 solar masses, is the maximum mass of a stable white dwarf?", "The Chandrasekhar limit", "The Eddington limit", "The Roche limit", "The Tolman–Oppenheimer–Volkoff limit"],
        ["Also designated Messier 31 and lying about 2.5 million light years away, which spiral galaxy is the nearest large galaxy to the Milky Way?", "Andromeda", "Triangulum", "The Whirlpool Galaxy", "The Sombrero Galaxy"],
      ] },
      { t: "Opera", b: [
        ["A Valkyrie and daughter of the god Wotan, Brünnhilde appears in which cycle of four operas by Wagner, first performed complete at Bayreuth in 1876?", "Der Ring des Nibelungen", "Parsifal", "Tristan und Isolde", "Die Meistersinger von Nürnberg"],
        ["Premiered in Brno in 1924 and based on a serialised newspaper story, which Janáček opera has a title character called Bystrouška, or Sharp-ears?", "The Cunning Little Vixen", "Jenůfa", "Káťa Kabanová", "The Makropulos Affair"],
        ["Premiered at Covent Garden in 1951 with a libretto by E. M. Forster and Eric Crozier, which Britten opera is based on a posthumously published novella by Herman Melville?", "Billy Budd", "Peter Grimes", "The Turn of the Screw", "Death in Venice"],
      ] },
      { t: "Constitutional history", b: [
        ["Passed after the Glorious Revolution and the accession of William and Mary, which Act of 1689 set out the rights of Parliament and limited the powers of the Crown?", "The Bill of Rights", "The Act of Settlement", "The Habeas Corpus Act", "The Petition of Right"],
        ["Delivered by Chief Justice John Marshall, which decision of 1803 established the principle of judicial review in the United States?", "Marbury v. Madison", "McCulloch v. Maryland", "Dred Scott v. Sandford", "Brown v. Board of Education"],
        ["Passed because William III and Princess Anne had no surviving heirs, which Act of 1701 settled the succession on Sophia, Electress of Hanover, and her Protestant heirs?", "The Act of Settlement", "The Act of Union", "The Test Act", "The Declaration of Indulgence"],
      ] },
    ],
  },
  {
    d: "2026-12-04", n: "Experiments and Epochs", lv: 3, sub: "Name the scientist",
    s: [
      ["In August 1774 which English clergyman and chemist heated mercuric oxide to produce a gas he called ‘dephlogisticated air’, later named oxygen by Lavoisier?", "Joseph Priestley", "Antoine Lavoisier", "Henry Cavendish", "Humphry Davy"],
      ["Working at the Cavendish Laboratory in Cambridge, which physicist announced the discovery of the neutron in 1932 and received the Nobel Prize in Physics for it in 1935?", "James Chadwick", "Ernest Rutherford", "Enrico Fermi", "Paul Dirac"],
      ["Writing from the island of Ternate in 1858, which naturalist sent Charles Darwin an essay outlining evolution by natural selection, prompting a joint presentation at the Linnean Society?", "Alfred Russel Wallace", "Thomas Huxley", "Joseph Hooker", "Charles Lyell"],
    ],
    r: [
      { t: "Art history", b: [
        ["Completed in 1436 and built without a full wooden framework, the dome of Florence Cathedral was designed by which Renaissance architect?", "Filippo Brunelleschi", "Leon Battista Alberti", "Donato Bramante", "Michelangelo"],
        ["Published on the front page of the Paris newspaper Le Figaro in February 1909, Filippo Marinetti’s manifesto launched which Italian artistic movement that celebrated speed and technology?", "Futurism", "Cubism", "Vorticism", "Dada"],
        ["Painted between August and December 1957, Picasso’s 58 variations on ‘Las Meninas’ pay homage to which Spanish court painter?", "Diego Velázquez", "Francisco Goya", "El Greco", "Édouard Manet"],
      ] },
      { t: "Linguistics", b: [
        ["Taken from the title of a ninth-century treatise by al-Khwarizmi, the word ‘algebra’ derives from which language?", "Arabic", "Greek", "Latin", "Sanskrit"],
        ["Strictly speaking, what term is given to an abbreviation such as ‘NATO’ or ‘laser’, formed from initial letters and pronounced as a single word?", "An acronym", "An initialism", "A portmanteau", "A backronym"],
        ["In ‘Syntactic Structures’ (1957), which American linguist introduced transformational-generative grammar and illustrated his argument with the sentence ‘Colorless green ideas sleep furiously’?", "Noam Chomsky", "Ferdinand de Saussure", "Leonard Bloomfield", "Roman Jakobson"],
      ] },
      { t: "Twentieth-century history", b: [
        ["Held at the Livadia Palace in Crimea in February 1945, the conference of Churchill, Roosevelt and Stalin took its name from which resort town?", "Yalta", "Potsdam", "Tehran", "Casablanca"],
        ["Known to the Americans as Operation Vittles, an airlift supplied the western sectors of a divided city after Soviet forces closed land routes in June 1948. By what name is this crisis known?", "The Berlin Blockade", "The Suez Crisis", "The Korean War", "The Cuban Missile Crisis"],
        ["Signed in August 1975 by thirty-five states including the United States, the Soviet Union and Canada, which accords recognised the postwar frontiers of Europe and included commitments on human rights?", "The Helsinki Accords", "The Camp David Accords", "The Oslo Accords", "The Geneva Accords"],
      ] },
    ],
  },
  {
    d: "2026-12-05", n: "Blueprints and Laureates", lv: 3, sub: "Name the architect",
    s: [
      ["Standing at Poissy near Paris and completed in 1931, the Villa Savoye exemplifies the ‘five points’ of a new architecture set out by which Swiss-born architect, born Charles-Édouard Jeanneret?", "Le Corbusier", "Ludwig Mies van der Rohe", "Walter Gropius", "Alvar Aalto"],
      ["Remodelled with onion domes for the Prince Regent between 1815 and 1823, the Royal Pavilion at Brighton is the work of which architect, who also planned Regent Street and Regent’s Park?", "John Nash", "Robert Adam", "John Soane", "William Kent"],
      ["Completed in 1930 and briefly the tallest building in the world until the Empire State Building surpassed it in 1931, the Chrysler Building was designed by which architect?", "William Van Alen", "Raymond Hood", "Cass Gilbert", "Daniel Burnham"],
    ],
    r: [
      { t: "Biology", b: [
        ["During translation, which type of RNA molecule, folded into a cloverleaf shape and bearing an anticodon, delivers amino acids to the ribosome?", "Transfer RNA", "Messenger RNA", "Ribosomal RNA", "DNA polymerase"],
        ["Named after the German-born British biochemist Hans Krebs, the citric acid cycle takes place in the matrix of which organelle?", "The mitochondrion", "The nucleus", "The Golgi apparatus", "The chloroplast"],
        ["An Augustinian friar who worked in the gardens of his monastery at Brno, which scientist’s experiments on pea plants in the 1850s and 1860s laid the foundations of genetics?", "Gregor Mendel", "Thomas Hunt Morgan", "Francis Crick", "August Weismann"],
      ] },
      { t: "Nobel laureates in Literature", b: [
        ["Cited for his mastery of narrative art, most recently displayed in ‘The Old Man and the Sea’, which American novelist won the 1954 Nobel Prize in Literature?", "Ernest Hemingway", "William Faulkner", "John Steinbeck", "Albert Camus"],
        ["Winner of the Booker Prize in 1980 for ‘Rites of Passage’, which British novelist was awarded the Nobel Prize in Literature in 1983?", "William Golding", "Doris Lessing", "Samuel Beckett", "Nadine Gordimer"],
        ["Born in Nagasaki in 1954 and brought up in Surrey, which novelist, author of ‘The Remains of the Day’ and ‘Never Let Me Go’, won the 2017 Nobel Prize in Literature?", "Kazuo Ishiguro", "Haruki Murakami", "Ian McEwan", "Salman Rushdie"],
      ] },
      { t: "European institutions", b: [
        ["Signed in February 1992 and entering into force in November 1993, which treaty formally established the European Union?", "The Maastricht Treaty", "The Treaty of Rome", "The Treaty of Lisbon", "The Treaty of Amsterdam"],
        ["Following the accession of Croatia in July 2013, and before the departure of the United Kingdom in 2020, how many member states did the European Union have?", "28", "27", "25", "15"],
        ["Set up in 1959 under the Council of Europe’s Convention on Human Rights, the European Court of Human Rights sits in which French city on the Rhine?", "Strasbourg", "Luxembourg", "Brussels", "The Hague"],
      ] },
    ],
  },
  {
    d: "2026-12-06", n: "Dates with Destiny", lv: 4, sub: "Name the year",
    s: [
      ["Concluded in the Westphalian cities of Osnabrück and Münster and recognising the independence of the Dutch Republic, the Peace of Westphalia ended the Thirty Years’ War in which year?", "1648", "1618", "1659", "1713"],
      ["Issued at Fontainebleau, an edict withdrew toleration from French Protestants and prompted many Huguenots to emigrate. In which year did Louis XIV revoke the Edict of Nantes?", "1685", "1598", "1648", "1715"],
      ["In which year did Robert Clive’s forces defeat the Nawab of Bengal, Siraj ud-Daulah, at Plassey, laying the foundations of British rule in India?", "1757", "1739", "1764", "1773"],
    ],
    r: [
      { t: "Modern physics", b: [
        ["Responsible for the blue glow seen around a nuclear reactor core immersed in water, what radiation is emitted when a charged particle travels through a medium faster than light does in that medium?", "Cherenkov radiation", "The Compton effect", "The Zeeman effect", "The Hall effect"],
        ["Stating that no two identical fermions may occupy the same quantum state, the exclusion principle was formulated in 1925 by which Austrian-born physicist?", "Wolfgang Pauli", "Enrico Fermi", "Paul Dirac", "Satyendra Nath Bose"],
        ["Named after a Serbian-American inventor, what is the SI unit of magnetic flux density, equal to one weber per square metre?", "The tesla", "The weber", "The henry", "The gauss"],
      ] },
      { t: "Classics", b: [
        ["Exiled by Augustus to Tomis on the Black Sea in AD 8, which Roman poet wrote the ‘Metamorphoses’, a hexameter poem in fifteen books?", "Ovid", "Virgil", "Horace", "Lucretius"],
        ["An Athenian general who failed to save Amphipolis from the Spartan commander Brasidas in 424 BC and was subsequently exiled, which historian wrote an account of the war between Athens and Sparta?", "Thucydides", "Herodotus", "Xenophon", "Polybius"],
        ["First performed at the Dionysia in Athens in 458 BC, the ‘Oresteia’ comprises ‘Agamemnon’, ‘The Libation Bearers’ and ‘The Eumenides’. Which dramatist wrote this trilogy?", "Aeschylus", "Sophocles", "Euripides", "Aristophanes"],
      ] },
      { t: "Religion", b: [
        ["Consisting of a dialogue between the prince Arjuna and the god Krishna on the eve of battle, the Bhagavad Gita forms part of which Sanskrit epic?", "The Mahabharata", "The Ramayana", "The Rigveda", "The Upanishads"],
        ["Summoned by the emperor Constantine in AD 325, which council produced the original form of the creed that bears its name and condemned the teachings of Arius?", "The Council of Nicaea", "The Council of Chalcedon", "The Council of Ephesus", "The Council of Trent"],
        ["According to tradition, Martin Luther nailed his Ninety-five Theses to the door of the Castle Church in which Saxon town on 31 October 1517?", "Wittenberg", "Worms", "Erfurt", "Augsburg"],
      ] },
    ],
  },
  {
    d: "2026-12-07", n: "Arias and Antarctica", lv: 2, sub: "Name the playwright",
    s: [
      ["Written in 1895 and subtitled ‘A Trivial Comedy for Serious People’, ‘The Importance of Being Earnest’ is the work of which Irish playwright?", "Oscar Wilde", "George Bernard Shaw", "Samuel Beckett", "J. M. Synge"],
      ["First performed in Paris in 1953 and written in French, ‘Waiting for Godot’ was the work of which writer, who won the Nobel Prize in Literature in 1969?", "Samuel Beckett", "Harold Pinter", "Eugène Ionesco", "Tom Stoppard"],
      ["Premiered at the Royal Court Theatre in 1956 and giving rise to the label ‘angry young men’, ‘Look Back in Anger’ was written by which playwright?", "John Osborne", "Arnold Wesker", "Harold Pinter", "Tom Stoppard"],
    ],
    r: [
      { t: "Opera: name the work", b: [
        ["Listen to the extract. From which opera, first performed in Milan in 1892, does this tenor aria come?", "Pagliacci", "Cavalleria rusticana", "La bohème", "Tosca", {"audio": "media/2026-12-07/opera-1.mp3"}],
        ["Listen to the extract. From which opera, first performed in Venice in 1851, does this tenor aria come?", "Rigoletto", "Il trovatore", "La traviata", "Nabucco", {"audio": "media/2026-12-07/opera-2.mp3"}],
        ["Listen to the extract. From which opera, first performed in Milan in 1832, does this tenor aria come?", "L’elisir d’amore", "Don Pasquale", "Lucia di Lammermoor", "La sonnambula", {"audio": "media/2026-12-07/opera-3.mp3"}],
      ] },
      { t: "Ancient Egypt", b: [
        ["Discovered by Howard Carter in November 1922, the tomb of which pharaoh in the Valley of the Kings yielded a golden funerary mask?", "Tutankhamun", "Ramesses II", "Akhenaten", "Khufu"],
        ["Found in 1799 near the Mediterranean port of Rashid, which stone, inscribed with a decree in hieroglyphic, Demotic and Greek, allowed Champollion to decipher hieroglyphs in the 1820s?", "The Rosetta Stone", "The Palette of Narmer", "The Behistun Inscription", "The Moabite Stone"],
        ["The Ptolemaic dynasty ended with the death of Cleopatra VII in 30 BC, after which Egypt became a province of which state?", "The Roman Empire", "The Persian Empire", "The Seleucid Empire", "The Kingdom of Kush"],
      ] },
      { t: "Polar exploration", b: [
        ["Reaching the South Pole on 14 December 1911, which Norwegian explorer beat Robert Falcon Scott’s party by about five weeks?", "Roald Amundsen", "Otto Sverdrup", "Ernest Shackleton", "Carsten Borchgrevink"],
        ["Led by Ernest Shackleton on the Imperial Trans-Antarctic Expedition, which ship was crushed by pack ice in the Weddell Sea in 1915?", "Endurance", "Discovery", "Terra Nova", "Nimrod"],
        ["Awarded the Nobel Peace Prize in 1922 for his work on behalf of refugees, which Norwegian explorer led the first crossing of the Greenland ice cap in 1888?", "Fridtjof Nansen", "Knud Rasmussen", "Robert Peary", "Thor Heyerdahl"],
      ] },
    ],
  },
];

import { timingSafeEqual } from "node:crypto";
const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

const FIRST = "2026-11-26"; // quiz No. 1
const MS_DAY = 864e5;

const ukToday = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" }); // YYYY-MM-DD
const dayNum = (s) => Math.floor(Date.parse(s + "T00:00:00Z") / MS_DAY);
const quizNo = (s) => dayNum(s) - dayNum(FIRST) + 1;
const validDate = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
const MEDIA_BASE = String(process.env.MEDIA_BASE_URL || "").replace(/\/+$/, "");
// PRIVATE blob store: connect the store to the project (adds BLOB_STORE_ID) and leave MEDIA_BASE_URL unset. Files are then
// served through /api/media, which only releases a day's files once that day has arrived.
const PRIVATE = !MEDIA_BASE && !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const mediaUrl = (u, key) => {
  if (/^https?:\/\//i.test(u)) return u;
  const path = String(u).replace(/^\/+/, "");
  if (PRIVATE) return "/api/media?f=" + encodeURIComponent(path) + (key ? "&key=" + encodeURIComponent(key) : "");
  return (MEDIA_BASE || "") + "/" + path;
};
function norm([q, a, w1, w2, w3, m], key) {
  const o = { q, a, w: [w1, w2, w3] };
  if (m && m.audio) o.audio = mediaUrl(m.audio, key);
  if (m && m.img) o.img = mediaUrl(m.img, key);
  if (m && m.alt) o.alt = m.alt;
  if (m && m.cap) o.cap = m.cap;
  return o;
}

function quizFor(date, key) {
  let D = DAYS.find((x) => x.d === date);
  if (!D) D = DAYS[(dayNum(date) - dayNum(FIRST)) % DAYS.length]; // schedule ran out: start again
  return {
    d: date,
    no: quizNo(date),
    n: D.n,
    lv: D.lv,
    sub: D.sub,
    s: D.s.map((x) => norm(x, key)),
    r: D.r.map((r) => ({ t: r.t, b: r.b.map((x) => norm(x, key)) })),
  };
}

// ---- the archive needs a sign-in (only enforced once Supabase sign-in is set up) ---------------
const SB_URL = () => String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const SB_KEY = () =>
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";
async function signedIn(req) {
  const m = /^Bearer\s+(.+)$/i.exec(String((req.headers && req.headers.authorization) || ""));
  if (!m) return false;
  try {
    const r = await fetch(SB_URL() + "/auth/v1/user", { headers: { apikey: SB_KEY(), Authorization: "Bearer " + m[1] } });
    if (!r.ok) return false;
    const u = await r.json();
    return !!(u && u.id);
  } catch (e) {
    return false;
  }
}
const authOn = () => !!(SB_URL() && SB_KEY());

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const today = ukToday();
  const query = req.query || {};

  const previewKey0 = process.env.PREVIEW_KEY || "";
  const isPreview = previewKey0 !== "" && query.key !== undefined && safeEq(query.key, previewKey0);
  const wantsArchive = !!query.list || (validDate(String(query.date || "")) && String(query.date) < today);
  if (wantsArchive && authOn() && !isPreview && !(await signedIn(req)))
    return res.status(401).json({ error: "Sign in to play the archive.", code: "login" });

  if (query.list) {
    const days = DAYS.filter((x) => x.d < today)
      .sort((a, b) => (a.d < b.d ? 1 : -1))
      .map((x) => ({ d: x.d, no: quizNo(x.d), n: x.n, lv: x.lv, sub: x.sub }));
    return res.status(200).json({ today, days });
  }

  const date = query.date ? String(query.date) : today;
  if (!validDate(date)) return res.status(400).json({ error: "Invalid date." });
  const previewKey = process.env.PREVIEW_KEY || "";
  const preview = previewKey !== "" && query.key !== undefined && safeEq(query.key, previewKey);
  if (date > today && !preview)
    return res.status(403).json({ error: "That quiz isn\u2019t available yet." });
  if (date < FIRST)
    return res.status(404).json({ error: "There\u2019s no quiz for that date." });
  return res.status(200).json({ today, ...quizFor(date, preview ? query.key : "") });
}

// SPARE starter set ("Name the film director", level 2), moved out of 2 Dec to make room for the opera round.
// Paste it back into a day's `s: [...]` to reuse it:
// ["Based on a novel by Peter Benchley and released in 1975, ‘Jaws’ is often described as the first summer blockbuster. Which director followed it in 1977 with ‘Close Encounters of the Third Kind’?", "Steven Spielberg", "George Lucas", "Martin Scorsese", "Francis Ford Coppola"],
// ["Adapted from a 1959 novel by Robert Bloch and filmed in black and white, ‘Psycho’ was released in 1960. Which director, who makes a cameo appearance in it, made the film?", "Alfred Hitchcock", "Orson Welles", "Billy Wilder", "Stanley Kubrick"],
// ["In 2020 the film ‘Parasite’ became the first non-English-language winner of the Academy Award for Best Picture. Which South Korean director made it?", "Bong Joon-ho", "Park Chan-wook", "Hirokazu Kore-eda", "Lee Chang-dong"],
