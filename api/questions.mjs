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
// RUNWAY: GET /api/questions?runway=1 reports how many consecutive future days are scheduled after today
//   ({ today, left, last, todayCovered, low }). `low` is true when fewer than RUNWAY_MIN (3) days remain, or when
//   today has no quiz (players are then seeing a repeat). Today's quiz response also carries { runway: { left, low } }.
//   A daily Vercel cron (vercel.json) calls /api/runway-alert, which sends a warning to ALERT_WEBHOOK_URL (Slack or
//   Discord incoming webhook) and/or ALERT_NTFY_TOPIC (a free ntfy.sh topic, for phone notifications) while `low`.
//
// Self-contained: no other project files needed. ESM (.mjs), so it works whatever
// your package.json "type" is.
//
// TO ADD NEW DAYS: append objects to DAYS below, one per date, in date order, then
// redeploy. Each question is [question, correct answer, wrong, wrong, wrong].
// DIFFICULTY. Older quizzes use lv 1 Easy, 2 Medium, 3 Hard, 4 Very hard (out of 4).
// From Friday 4 December 2026 the quizzes follow a crossword-style week. Add  lab  (the label shown to
// players) and  of: 6  (the number of dots) to each new day, and write the questions to match:
//   Monday    lv 1  lab "Easiest"           Friday    lv 5  lab "Very hard"
//   Tuesday   lv 2  lab "Easy to moderate"  Saturday  lv 6  lab "Hardest"
//   Wednesday lv 3  lab "Moderate"          Sunday    lv 4  lab "Large puzzle"
//   Thursday  lv 4  lab "Hard"
// Quizzes that are already live are never edited.
// If the schedule runs out, the quizzes start again from the first day.
//
// PICTURES AND SOUNDS: any question can carry an optional sixth item, an object:
//   ["Listen to the extract. From which opera...?", "Pagliacci", "wrong", "wrong", "wrong",
//    { audio: "media/2026-12-07/opera-1.mp3" }]
// Supported keys: audio, img, alt (picture description for screen readers), cap (caption).
// A value starting with http(s):// is used as it is. Anything else is joined onto the
// MEDIA_BASE_URL environment variable (your blob store's public address, set in the Vercel
// project settings). If that isn't set, it's served from your own site, so a file at
// public/media/x.mp3 is "media/x.mp3". To keep a file in the site even when a blob store is
// connected, start the path with "/" (e.g. "/media/2026-12-21/art-1.jpg" for media/2026-12-21/art-1.jpg
// in the repo); such files can be opened before their day by anyone who guesses the address. Don't put the answer in a file name: the names are
// visible to anyone who opens the page's network tab.
//
// WIKIMEDIA COMMONS: a value "commons:<file name>" (e.g. { img: "commons:Vermeer - Girl with a Pearl Earring.jpg" } or
// { audio: "commons:Gustav Holst - the planets, op. 32 - i. mars, the bringer of war.ogg" }) uses that file from
// commons.wikimedia.org without copying it into the site. Players only ever see an opaque address such as
// /api/media?c=2026-12-28.4i, so the file name (which often gives the answer away) stays hidden, and it is released only
// on its day, like everything else. Pictures are scaled to 1024 pixels wide; audio is served as MP3 (Commons' own
// transcode when the original is Ogg, WAV or FLAC), cut to roughly its first minute, since players hear 15 seconds.
// Use only files marked public domain or CC0 on their Commons page, so no credit line is needed.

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
    d: "2026-12-04", n: "Experiments and Epochs", lv: 5, lab: "Very hard", of: 6, sub: "Name the scientist",
    s: [
      ["Working in Stockholm, which Swedish chemist discovered cerium, selenium and thorium and devised the modern system of letter symbols for the chemical elements?", "Jöns Jacob Berzelius", "Carl Wilhelm Scheele", "Torbern Bergman", "Axel Fredrik Cronstedt"],
      ["Born in Aarhus in 1644 and working at the Paris Observatory, which Danish astronomer deduced in 1676 that light travels at a finite speed, from timings of the eclipses of Jupiter’s moon Io?", "Ole Rømer", "Tycho Brahe", "Christiaan Huygens", "Giovanni Domenico Cassini"],
      ["Employed as a ‘computer’ at the Harvard College Observatory, which American astronomer showed in 1912 that brighter Cepheid variable stars have longer periods, a relation later used to measure the distances of galaxies?", "Henrietta Swan Leavitt", "Annie Jump Cannon", "Williamina Fleming", "Cecilia Payne-Gaposchkin"],
    ],
    r: [
      { t: "Art history", b: [
        ["Completed around 1515 for the Antonite monastery at Isenheim in Alsace, and now in the museum at Colmar, the Isenheim Altarpiece is the masterpiece of which German painter?", "Matthias Grünewald", "Albrecht Dürer", "Hans Holbein the Younger", "Lucas Cranach the Elder"],
        ["Painted in Delft in 1654, the year its artist was killed in the explosion of the town’s gunpowder store, ‘The Goldfinch’ is the work of which Dutch painter, a former pupil of Rembrandt?", "Carel Fabritius", "Pieter de Hooch", "Gerard ter Borch", "Jan Steen"],
        ["Painted in 1913 and 1914 and showing the artist embracing Alma Mahler, ‘The Bride of the Wind’ is by which Austrian Expressionist?", "Oskar Kokoschka", "Egon Schiele", "Gustav Klimt", "Max Beckmann"],
      ] },
      { t: "Linguistics", b: [
        ["Finnish, Estonian and Hungarian belong to which language family, a group unrelated to most other European languages?", "Uralic", "Indo-European", "Turkic", "Altaic"],
        ["Basque, spoken in the Pyrenees, is the best-known European example of what kind of language, one with no demonstrable relatives?", "A language isolate", "A creole", "A pidgin", "A substrate language"],
        ["Speaking to the Asiatic Society in Calcutta in 1786, which British philologist observed that Sanskrit, Greek and Latin had ‘sprung from some common source’?", "Sir William Jones", "Max Müller", "Franz Bopp", "Rasmus Rask"],
      ] },
      { t: "Twentieth-century history", b: [
        ["Signed in April 1922 on the sidelines of the Genoa Conference, which treaty restored diplomatic relations between Germany and Soviet Russia?", "The Treaty of Rapallo", "The Treaty of Locarno", "The Treaty of Brest-Litovsk", "The Treaty of Sèvres"],
        ["Which Austrian chancellor was shot dead in his own chancellery in July 1934 during an attempted coup by Austrian Nazis?", "Engelbert Dollfuss", "Kurt Schuschnigg", "Ignaz Seipel", "Karl Renner"],
        ["Prime minister during the Hungarian Uprising of 1956, which reformist communist was tried in secret and executed in June 1958?", "Imre Nagy", "János Kádár", "Mátyás Rákosi", "Ernő Gerő"],
      ] },
    ],
  },
  {
    d: "2026-12-05", n: "Blueprints and Laureates", lv: 6, lab: "Hardest", of: 6, sub: "Name the architect",
    s: [
      ["Born in Brno in 1870, which architect attacked decoration in his 1908 essay ‘Ornament and Crime’ and designed the austere Looshaus on Michaelerplatz in Vienna?", "Adolf Loos", "Otto Wagner", "Josef Hoffmann", "Joseph Maria Olbrich"],
      ["Chosen in a competition in 1957, the ‘Plano Piloto’ for Brazil’s new capital, Brasília, was drawn up by which urban planner, working alongside the architect Oscar Niemeyer?", "Lúcio Costa", "Roberto Burle Marx", "Affonso Eduardo Reidy", "Joaquim Cardozo"],
      ["Nicknamed ‘Greek’ for his Neoclassical manner, which Glasgow architect designed the St Vincent Street Church (1859) and the Egyptian Halls (1871)?", "Alexander Thomson", "Charles Rennie Mackintosh", "David Hamilton", "John Honeyman"],
    ],
    r: [
      { t: "Biology", b: [
        ["In 1952 which two American scientists, using bacteriophages labelled with radioactive sulphur and phosphorus, confirmed that DNA, not protein, carries genetic information?", "Alfred Hershey and Martha Chase", "Oswald Avery and Colin MacLeod", "Matthew Meselson and Franklin Stahl", "James Watson and Francis Crick"],
        ["In ‘An Introduction to the Study of Experimental Medicine’ (1865), which French physiologist formulated the idea of the milieu intérieur, the stable internal environment of the body?", "Claude Bernard", "Louis Pasteur", "François Magendie", "Xavier Bichat"],
        ["Awarded the Nobel Prize in Physiology or Medicine in 1983, Barbara McClintock discovered mobile genetic elements, or ‘jumping genes’, through her work on which crop?", "Maize", "Wheat", "Rice", "Barley"],
      ] },
      { t: "Nobel laureates in Literature", b: [
        ["Author of ‘The Captive Mind’ and a professor at Berkeley after defecting in 1951, which Polish poet won the Nobel Prize in Literature in 1980?", "Czesław Miłosz", "Wisława Szymborska", "Zbigniew Herbert", "Adam Zagajewski"],
        ["A survivor of Auschwitz and Buchenwald, which Hungarian author of ‘Fatelessness’ won the Nobel Prize in Literature in 2002?", "Imre Kertész", "Péter Nádas", "Péter Esterházy", "Sándor Márai"],
        ["Born on Saint Lucia and the author of the epic poem ‘Omeros’, which poet won the Nobel Prize in Literature in 1992?", "Derek Walcott", "V. S. Naipaul", "Aimé Césaire", "Édouard Glissant"],
      ] },
      { t: "European institutions", b: [
        ["Signed in April 1951 by six countries, which treaty created the European Coal and Steel Community?", "The Treaty of Paris", "The Treaty of Rome", "The Treaty of Brussels", "The Treaty of Maastricht"],
        ["Which German jurist served as the first President of the Commission of the European Economic Community, from 1958 to 1967?", "Walter Hallstein", "Jean Monnet", "Robert Schuman", "Paul-Henri Spaak"],
        ["Signed in Luxembourg and The Hague in 1986, the Single European Act committed member states to completing the internal market by the end of which year?", "1992", "1990", "1995", "2000"],
      ] },
    ],
  },
  {
    d: "2026-12-06", n: "Dates with Destiny", lv: 4, lab: "Large puzzle", of: 6, sub: "Name the year",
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
    d: "2026-12-07", n: "Arias and Antarctica", lv: 1, lab: "Easiest", of: 6, sub: "Name the playwright",
    s: [
      ["Born in Stratford-upon-Avon in 1564, which playwright wrote ‘Hamlet’, ‘Macbeth’ and ‘A Midsummer Night’s Dream’?", "William Shakespeare", "Christopher Marlowe", "Ben Jonson", "Oscar Wilde"],
      ["Written in 1895 and subtitled ‘A Trivial Comedy for Serious People’, ‘The Importance of Being Earnest’ is the work of which Irish playwright?", "Oscar Wilde", "George Bernard Shaw", "Samuel Beckett", "J. M. Synge"],
      ["First staged in 1949, ‘Death of a Salesman’, the story of the travelling salesman Willy Loman, was written by which American playwright?", "Arthur Miller", "Tennessee Williams", "Eugene O’Neill", "Edward Albee"],
    ],
    r: [
      { t: "Opera", b: [
        ["Which Italian composer wrote the operas ‘Rigoletto’, ‘La traviata’ and ‘Aida’?", "Giuseppe Verdi", "Giacomo Puccini", "Gioachino Rossini", "Gaetano Donizetti"],
        ["Which composer, born in Salzburg in 1756, wrote the operas ‘The Marriage of Figaro’ and ‘The Magic Flute’?", "Wolfgang Amadeus Mozart", "Ludwig van Beethoven", "Joseph Haydn", "Franz Schubert"],
        ["In which Italian city will you find the famous opera house La Scala?", "Milan", "Rome", "Venice", "Naples"],
      ] },
      { t: "Ancient Egypt", b: [
        ["Discovered by Howard Carter in 1922, the tomb of which pharaoh in the Valley of the Kings contained a famous golden death mask?", "Tutankhamun", "Ramesses II", "Akhenaten", "Khufu"],
        ["Which great river flows north through Egypt to the Mediterranean, and provided the fertile land on which ancient Egyptian civilisation depended?", "The Nile", "The Tigris", "The Euphrates", "The Jordan"],
        ["Deciphered in the 1820s with the help of the Rosetta Stone, what name is given to the picture-based writing system of ancient Egypt?", "Hieroglyphics", "Cuneiform", "Runes", "Linear B"],
      ] },
      { t: "Polar exploration", b: [
        ["Reaching the South Pole in December 1911, which Norwegian explorer was the first person to get there?", "Roald Amundsen", "Fridtjof Nansen", "Ernest Shackleton", "Edmund Hillary"],
        ["Which British naval officer led the Terra Nova Expedition, reached the South Pole in January 1912 to find the Norwegians had beaten him to it, and died on the return journey?", "Robert Falcon Scott", "Ernest Shackleton", "Douglas Mawson", "Captain James Cook"],
        ["Which species, the largest of all the penguins, breeds through the Antarctic winter?", "The emperor penguin", "The king penguin", "The Adélie penguin", "The gentoo penguin"],
      ] },
    ],
  },
  {
    d: "2026-12-08", n: "Reels and Rivers", lv: 2, lab: "Easy to moderate", of: 6, sub: "Name the film director",
    s: [
      ["Based on a novel by Peter Benchley and released in 1975, ‘Jaws’ is often described as the first summer blockbuster. Which director followed it in 1977 with ‘Close Encounters of the Third Kind’?", "Steven Spielberg", "George Lucas", "Martin Scorsese", "Francis Ford Coppola"],
      ["Adapted from a 1959 novel by Robert Bloch and filmed in black and white, ‘Psycho’ was released in 1960. Which director, who makes a cameo appearance in it, made the film?", "Alfred Hitchcock", "Orson Welles", "Billy Wilder", "Stanley Kubrick"],
      ["In 2020 the film ‘Parasite’ became the first non-English-language winner of the Academy Award for Best Picture. Which South Korean director made it?", "Bong Joon-ho", "Park Chan-wook", "Hirokazu Kore-eda", "Lee Chang-dong"],
    ],
    r: [
      { t: "Rivers", b: [
        ["Flowing through Oxford, Reading and London on its way to the North Sea, which is the longest river wholly within England?", "The Thames", "The Severn", "The Trent", "The Great Ouse"],
        ["Flowing through Baghdad, which river, together with the Euphrates, gave ancient Mesopotamia its name, meaning ‘the land between the rivers’?", "The Tigris", "The Jordan", "The Orontes", "The Indus"],
        ["The Danube, which passes through Vienna, Budapest and Belgrade, empties into which sea through a delta in Romania and Ukraine?", "The Black Sea", "The Baltic Sea", "The Caspian Sea", "The Adriatic Sea"],
      ] },
      { t: "Cricket", b: [
        ["Home of the Marylebone Cricket Club and often called the ‘Home of Cricket’, which ground is found in St John’s Wood, north London?", "Lord’s", "The Oval", "Headingley", "Trent Bridge"],
        ["Which England all-rounder, nicknamed ‘Beefy’, scored an unbeaten 149 at Headingley in 1981 as England won a Test after following on?", "Ian Botham", "Graham Gooch", "David Gower", "Mike Gatting"],
        ["Sir Donald Bradman retired after the 1948 Oval Test with a career Test batting average of 99.94. Needing four runs in his final innings to average 100, how many did he score?", "None", "One", "Two", "Three"],
      ] },
      { t: "Greek mythology", b: [
        ["Which Athenian hero killed the Minotaur in the Labyrinth on Crete, with the help of a ball of thread from Ariadne?", "Theseus", "Perseus", "Heracles", "Jason"],
        ["Which Titan was punished by Zeus, chained to a rock where an eagle ate his liver each day, for stealing fire and giving it to humankind?", "Prometheus", "Atlas", "Epimetheus", "Cronus"],
        ["Which winged horse sprang from the body of Medusa when Perseus cut off her head?", "Pegasus", "Arion", "Bucephalus", "Xanthos"],
      ] },
    ],
  },
  {
    d: "2026-12-09", n: "Capitals and Cabinets", lv: 3, lab: "Moderate", of: 6, sub: "Name the capital city",
    s: [
      ["Chosen by Queen Victoria in 1857 and now home to Parliament Hill, which city on the Ontario–Quebec border is the capital of Canada?", "Ottawa", "Toronto", "Montreal", "Quebec City"],
      ["Made capital in 1923, replacing Constantinople, which city on the Anatolian plateau is the capital of Turkey?", "Ankara", "Istanbul", "Izmir", "Bursa"],
      ["In 2005 the government of Myanmar began moving its administration from Yangon to a purpose-built city in the centre of the country. What is that capital called?", "Naypyidaw", "Mandalay", "Bago", "Pathein"],
    ],
    r: [
      { t: "British prime ministers", b: [
        ["Nicknamed ‘Supermac’, which Conservative succeeded Anthony Eden in 1957 and told the nation that most of its people had ‘never had it so good’?", "Harold Macmillan", "Alec Douglas-Home", "Edward Heath", "Rab Butler"],
        ["In January 1924 which Scottish politician became the first Labour prime minister?", "Ramsay MacDonald", "Clement Attlee", "Keir Hardie", "Arthur Henderson"],
        ["Shot in the lobby of the House of Commons in May 1812, which prime minister is the only one to have been assassinated?", "Spencer Perceval", "Lord Liverpool", "George Canning", "William Pitt the Younger"],
      ] },
      { t: "Botany", b: [
        ["Which green pigment in plant cells absorbs light, mainly red and blue wavelengths, to drive photosynthesis?", "Chlorophyll", "Carotene", "Xanthophyll", "Anthocyanin"],
        ["To which family of plants do wheat, rice, maize and bamboo all belong?", "The grasses", "The legumes", "The daisies", "The palms"],
        ["Which Swedish botanist devised the system of binomial names for species, set out in his ‘Species Plantarum’ of 1753?", "Carl Linnaeus", "Joseph Dalton Hooker", "Asa Gray", "Alexander von Humboldt"],
      ] },
      { t: "Jazz", b: [
        ["Born in New Orleans and nicknamed ‘Satchmo’, which trumpeter and singer recorded ‘What a Wonderful World’ in 1967?", "Louis Armstrong", "Duke Ellington", "Count Basie", "Cab Calloway"],
        ["Recorded in 1959 with John Coltrane and Bill Evans, ‘Kind of Blue’ is often cited as the best-selling jazz album ever. Which trumpeter led the sessions?", "Miles Davis", "Chet Baker", "Dizzy Gillespie", "Clifford Brown"],
        ["Written in 5/4 time and released in 1959 on the album ‘Time Out’, ‘Take Five’ was composed by which saxophonist in the Dave Brubeck Quartet?", "Paul Desmond", "Charlie Parker", "Cannonball Adderley", "Gerry Mulligan"],
      ] },
    ],
  },
  {
    d: "2026-12-10", n: "Battlefields and Binary", lv: 4, lab: "Hard", of: 6, sub: "Name the battle",
    s: [
      ["In June 1757 Robert Clive’s East India Company force defeated the Nawab of Bengal, Siraj ud-Daulah, in a battle that opened the way to British rule in Bengal. Which battle was it?", "Plassey", "Buxar", "Seringapatam", "Assaye"],
      ["Fought in September 31 BC off the west coast of Greece, which naval battle saw Octavian’s fleet under Agrippa defeat Mark Antony and Cleopatra?", "Actium", "Pharsalus", "Philippi", "Cannae"],
      ["On 7 October 1571 a fleet of the Holy League, led by Don John of Austria, destroyed the Ottoman navy in the Gulf of Patras. The writer Miguel de Cervantes was wounded in which battle?", "Lepanto", "Salamis", "Trafalgar", "Navarino"],
    ],
    r: [
      { t: "Computing", b: [
        ["Described in Ada Lovelace’s notes of 1843, which general-purpose mechanical computer, designed by Charles Babbage but never completed, was to be driven by punched cards?", "The Analytical Engine", "The Difference Engine", "The Jacquard loom", "Colossus"],
        ["Created by Dennis Ritchie at Bell Labs in the early 1970s and used to rewrite the Unix operating system, which programming language was named as the successor to Ken Thompson’s B?", "C", "B", "Pascal", "ALGOL"],
        ["While working at CERN in March 1989, which British scientist proposed the system of linked hypertext documents that became the World Wide Web?", "Tim Berners-Lee", "Vint Cerf", "Bob Kahn", "Donald Davies"],
      ] },
      { t: "Norse mythology", b: [
        ["In Norse myth, which monstrous wolf, a son of Loki, is destined to swallow Odin at Ragnarök?", "Fenrir", "Sköll", "Hati", "Garm"],
        ["Which 13th-century Icelandic chieftain and historian wrote the ‘Prose Edda’, our chief source for Norse mythology?", "Snorri Sturluson", "Saxo Grammaticus", "Ari Þorgilsson", "Egill Skallagrímsson"],
        ["Which goddess, wife of the poet-god Bragi, keeps the apples that keep the gods young?", "Idunn", "Frigg", "Freyja", "Sif"],
      ] },
      { t: "Tennis", b: [
        ["In the Silver Jubilee year of 1977 which British player won the Wimbledon ladies’ singles title?", "Virginia Wade", "Sue Barker", "Ann Jones", "Angela Mortimer"],
        ["Which Australian won the calendar-year Grand Slam in both 1962 and 1969, the only man to do so twice?", "Rod Laver", "Ken Rosewall", "John Newcombe", "Roy Emerson"],
        ["Which Swedish player won five consecutive Wimbledon men’s singles titles between 1976 and 1980?", "Björn Borg", "Mats Wilander", "Stefan Edberg", "Ilie Năstase"],
      ] },
    ],
  },
  {
    d: "2026-12-11", n: "Voyages and Vaccines", lv: 5, lab: "Very hard", of: 6, sub: "Name the explorer",
    s: [
      ["After Magellan was killed in the Philippines in 1521, which Basque navigator took command of the ‘Victoria’ and brought her home to Spain in 1522, completing the first circumnavigation of the globe?", "Juan Sebastián Elcano", "Antonio Pigafetta", "Gonzalo Gómez de Espinosa", "Álvaro de Mesquita"],
      ["Which Danish-born explorer in Russian service sailed through the strait between Asia and North America in 1728 and died on an island in the Commander group after being shipwrecked in 1741?", "Vitus Bering", "Semyon Dezhnev", "Otto von Kotzebue", "Adam Johann von Krusenstern"],
      ["Which Scottish explorer, who travelled up the Niger in 1795–97 and again in 1805–06, drowned in the river’s rapids at Bussa?", "Mungo Park", "David Livingstone", "James Bruce", "Hugh Clapperton"],
    ],
    r: [
      { t: "Geography of Asia", b: [
        ["The world’s second-highest mountain, K2, lies on the border of Pakistan and which other country?", "China", "India", "Nepal", "Afghanistan"],
        ["Which strait, one of the busiest shipping lanes in the world, separates the Malay Peninsula from the Indonesian island of Sumatra?", "The Strait of Malacca", "The Sunda Strait", "The Lombok Strait", "The Makassar Strait"],
        ["Fed by the Amu Darya and Syr Darya, which Central Asian inland sea, shared by Kazakhstan and Uzbekistan, has shrunk dramatically since the 1960s after its rivers were diverted for irrigation?", "The Aral Sea", "The Caspian Sea", "Lake Balkhash", "Lake Issyk-Kul"],
      ] },
      { t: "Byzantine history", b: [
        ["Reigning from 976 to 1025, which emperor crushed the Bulgarians at the Battle of Kleidion in 1014 and earned the nickname ‘the Bulgar-slayer’?", "Basil II", "Alexios I Komnenos", "Nikephoros II Phokas", "Romanos IV Diogenes"],
        ["Which emperor, who reigned from 527 to 565, saw the church of Hagia Sophia in Constantinople rebuilt and dedicated in 537?", "Justinian I", "Constantine the Great", "Heraclius", "Theodosius II"],
        ["Which crusade, launched in 1202, ended with the sack of Constantinople in April 1204 instead of reaching the Holy Land?", "The Fourth Crusade", "The Third Crusade", "The Second Crusade", "The Fifth Crusade"],
      ] },
      { t: "History of medicine", b: [
        ["Working at the Vienna General Hospital in 1847, which Hungarian physician showed that handwashing in chlorinated lime solution sharply cut deaths from puerperal fever?", "Ignaz Semmelweis", "Joseph Lister", "John Snow", "Rudolf Virchow"],
        ["In 1854 John Snow traced an outbreak of cholera in Soho to a water pump in which street?", "Broad Street", "Wardour Street", "Berwick Street", "Dean Street"],
        ["In 1945 Alexander Fleming shared the Nobel Prize in Physiology or Medicine with Ernst Chain and which Australian pathologist who led the Oxford team that turned penicillin into a usable drug?", "Howard Florey", "Frank Macfarlane Burnet", "Henry Dale", "Edward Mellanby"],
      ] },
    ],
  },
  {
    d: "2026-12-12", n: "Tinsel and Trivia", lv: 2, lab: "Just for fun", of: 6, sub: "Name the Christmas film",
    s: [
      ["A boy accidentally left behind when his family flies to Paris for Christmas defends the family’s Chicago house against two bumbling burglars, Harry and Marv, in this 1990 comedy. Name the film.", "Home Alone", "The Santa Clause", "Jingle All the Way", "Deck the Halls"],
      ["Michael Caine plays Ebenezer Scrooge, with Kermit the Frog as Bob Cratchit, in this 1992 adaptation of a Dickens novella. Name the film.", "The Muppet Christmas Carol", "Scrooged", "The Nightmare Before Christmas", "Mickey’s Christmas Carol"],
      ["A human raised by elves at the North Pole travels to New York to find his birth father in this 2003 comedy starring Will Ferrell. Name the film.", "Elf", "Arthur Christmas", "The Polar Express", "Fred Claus"],
    ],
    r: [
      { t: "Christmas traditions", b: [
        ["Which plant, hung in doorways, is traditionally associated with kissing at Christmas?", "Mistletoe", "Holly", "Ivy", "Poinsettia"],
        ["The first royal Christmas message was broadcast on the radio from Sandringham in 1932. Which monarch delivered it?", "George V", "Edward VIII", "George VI", "Edward VII"],
        ["Which German-born consort of Queen Victoria did much to popularise the Christmas tree in Britain in the 1840s?", "Prince Albert", "Prince Leopold", "The Prince Regent", "The Duke of Wellington"],
      ] },
      { t: "Strange but true", b: [
        ["Which Australian marsupial produces cube-shaped droppings?", "The wombat", "The koala", "The wallaby", "The quokka"],
        ["Botanically speaking, which of these fruits counts as a berry?", "The banana", "The strawberry", "The raspberry", "The blackberry"],
        ["How many hearts does an octopus have?", "Three", "One", "Two", "Eight"],
      ] },
      { t: "Children’s television", b: [
        ["Which Aardman pair, an inventor who loves Wensleydale cheese and his silent dog, star in ‘The Wrong Trousers’?", "Wallace and Gromit", "Morph and Chas", "Shaun and Bitzer", "Postman Pat and Jess"],
        ["In the cartoon ‘Peppa Pig’, what is the name of Peppa’s little brother, who loves his toy dinosaur?", "George", "Danny", "Freddy", "Richard"],
        ["Which of these is one of the four Teletubbies?", "Dipsy", "Zippy", "Bungle", "Pingu"],
      ] },
    ],
  },
  {
    d: "2026-12-13", n: "Myths and Mix-ups", lv: 4, lab: "Myth-busting", of: 6, sub: "Spot the historical myth",
    s: [
      ["The popular image of Vikings in horned helmets, which has no support from archaeology, was popularised in the nineteenth century by costume designs for the first staging of the operas of which composer?", "Richard Wagner", "Giuseppe Verdi", "Giacomo Puccini", "Wolfgang Amadeus Mozart"],
      ["Marie Antoinette is famously said to have remarked ‘Let them eat cake’, but there is no evidence she did. Which philosopher, writing when she was a child, tells a similar story about ‘a great princess’ in his ‘Confessions’?", "Jean-Jacques Rousseau", "Voltaire", "Montesquieu", "Denis Diderot"],
      ["Napoleon is often said to have been unusually short. How tall was he, roughly, in modern units?", "About 5 ft 6 in to 5 ft 7 in, average or slightly above for his time", "About 5 ft 2 in", "About 4 ft 10 in", "About 5 ft 11 in"],
    ],
    r: [
      { t: "Science myths", b: [
        ["Deoxygenated blood in a human vein is what colour?", "Dark red", "Blue", "Purple", "Pale pink"],
        ["What causes the seasons on Earth?", "The tilt of the Earth’s axis", "The changing distance between the Earth and the Sun", "Changes in the Sun’s output", "The pull of the Moon"],
        ["Lightning is said never to strike the same place twice. Roughly how many times a year is New York’s Empire State Building struck?", "About 20 to 25 times", "Never", "Once or twice", "About once every ten years"],
      ] },
      { t: "Animal myths", b: [
        ["In bullfighting, what really provokes a bull to charge at the matador’s cape?", "The movement of the cape", "Its red colour", "The smell of the cloth", "The noise of the crowd"],
        ["Bats are often said to be blind. What is the truth?", "All bat species can see", "Only fruit bats are blind", "They are blind but navigate by smell", "They are blind only in daylight"],
        ["Camels are often said to store water in their humps. What do the humps mainly store?", "Fat", "Water", "Air", "Milk"],
      ] },
      { t: "Geography myths", b: [
        ["The Great Wall of China is often said to be visible to the naked eye from space. In 2003, which Chinese astronaut, aboard Shenzhou 5, reported that he had not seen it?", "Yang Liwei", "Zhai Zhigang", "Jing Haipeng", "Liu Yang"],
        ["Mount Everest is the highest mountain above sea level. Which mountain is the tallest when measured from its base on the ocean floor?", "Mauna Kea", "Mauna Loa", "Denali", "Kilimanjaro"],
        ["Russia spans eleven time zones. Which country has the most when its overseas territories are counted?", "France", "Russia", "The United States", "The United Kingdom"],
      ] },
    ],
  },
  {
    d: "2026-12-14", n: "Planets and Pop", lv: 1, lab: "Easiest", of: 6, sub: "Name the planet",
    s: [
      ["Named after the Roman god of war, which planet is known as the Red Planet?", "Mars", "Venus", "Jupiter", "Mercury"],
      ["Which planet, the largest in the Solar System, has a huge storm called the Great Red Spot?", "Jupiter", "Saturn", "Neptune", "Uranus"],
      ["Almost the same size as the Earth but wrapped in thick clouds of carbon dioxide, which planet is the hottest in the Solar System?", "Venus", "Mercury", "Mars", "Jupiter"],
    ],
    r: [
      { t: "Food and drink", b: [
        ["Which Italian city is the home of the pizza Margherita, said to have been created there in 1889 in honour of a queen?", "Naples", "Rome", "Milan", "Florence"],
        ["Which fruit is the main ingredient of guacamole?", "Avocado", "Mango", "Lime", "Tomato"],
        ["Harvested by hand from a type of crocus, which spice is the most expensive in the world by weight?", "Saffron", "Cardamom", "Turmeric", "Paprika"],
      ] },
      { t: "Victorian Britain", b: [
        ["Which novelist wrote ‘Oliver Twist’, ‘Great Expectations’ and ‘A Christmas Carol’?", "Charles Dickens", "William Thackeray", "Thomas Hardy", "Anthony Trollope"],
        ["Which engineer designed the SS Great Britain and the Clifton Suspension Bridge?", "Isambard Kingdom Brunel", "George Stephenson", "Thomas Telford", "Joseph Paxton"],
        ["The Great Exhibition of 1851 was held in a glass building known as the Crystal Palace. In which London park was it first built?", "Hyde Park", "Regent’s Park", "Green Park", "St James’s Park"],
      ] },
      { t: "Pop music", b: [
        ["Which Liverpool band released ‘Hey Jude’ in 1968?", "The Beatles", "The Rolling Stones", "The Kinks", "The Who"],
        ["Which British singer released the albums ‘19’, ‘21’ and ‘25’, and the hit ‘Rolling in the Deep’?", "Adele", "Amy Winehouse", "Duffy", "Dua Lipa"],
        ["Which Swedish group won the 1974 Eurovision Song Contest with ‘Waterloo’?", "ABBA", "Roxette", "Europe", "Ace of Base"],
      ] },
    ],
  },
  {
    d: "2026-12-15", n: "Monarchs and Mountains", lv: 2, lab: "Easy to moderate", of: 6, sub: "Name the monarch",
    s: [
      ["Killed at the Battle of Hastings in October 1066 after a reign of only nine months, which king of England was the last crowned Anglo-Saxon monarch?", "Harold II", "Edward the Confessor", "Harold Hardrada", "Edmund Ironside"],
      ["Reigning from 1760 to 1820, which Hanoverian king lost the American colonies and suffered bouts of severe illness in later life?", "George III", "George II", "George IV", "William IV"],
      ["Who reigned for 72 years, from 1643 to 1715, and built the palace of Versailles, taking the Sun as his emblem?", "Louis XIV", "Louis XIII", "Louis XV", "Louis XVI"],
    ],
    r: [
      { t: "Mountains", b: [
        ["Which mountain in north-west Wales, reached by a rack railway from Llanberis, is the highest in Wales?", "Snowdon", "Cadair Idris", "Pen y Fan", "Tryfan"],
        ["Which mountain range forms the border between France and Spain?", "The Pyrenees", "The Alps", "The Apennines", "The Carpathians"],
        ["Which mountain in Tanzania is the highest in Africa?", "Kilimanjaro", "Mount Kenya", "Mount Stanley", "Table Mountain"],
      ] },
      { t: "Cinema", b: [
        ["Which 1939 film, set during the American Civil War, starred Vivien Leigh as Scarlett O’Hara?", "Gone with the Wind", "Casablanca", "Citizen Kane", "Rebecca"],
        ["Which British actor played James Bond in ‘Casino Royale’ in 2006 and ‘Skyfall’ in 2012?", "Daniel Craig", "Pierce Brosnan", "Roger Moore", "Timothy Dalton"],
        ["Which 1994 Disney animated film tells the story of a young lion cub called Simba?", "The Lion King", "Aladdin", "Pocahontas", "Tarzan"],
      ] },
      { t: "Money", b: [
        ["Which currency is used in Japan?", "The yen", "The won", "The yuan", "The baht"],
        ["Which currency, divided into 100 rappen, is used in Switzerland?", "The Swiss franc", "The euro", "The krone", "The schilling"],
        ["Euro notes and coins entered circulation in January 2002. Which currency did the euro replace in Germany?", "The Deutsche Mark", "The franc", "The lira", "The schilling"],
      ] },
    ],
  },
  {
    d: "2026-12-16", n: "Elements and Empires", lv: 3, lab: "Moderate", of: 6, sub: "Name the chemical element",
    s: [
      ["Known in German as Wolfram and given the symbol W, which element has the highest melting point of any metal, at about 3,400 degrees Celsius?", "Tungsten", "Osmium", "Rhenium", "Titanium"],
      ["Discovered by Marie and Pierre Curie in 1898 and named after Marie’s native country, which radioactive element has atomic number 84?", "Polonium", "Radium", "Francium", "Germanium"],
      ["After oxygen, which element is the most abundant in the Earth’s crust by mass?", "Silicon", "Aluminium", "Iron", "Calcium"],
    ],
    r: [
      { t: "The Ottoman Empire", b: [
        ["Which sultan, nicknamed ‘the Conqueror’, captured Constantinople in May 1453?", "Mehmed II", "Suleiman I", "Selim I", "Bayezid II"],
        ["Which Ottoman general, hero of Gallipoli, founded the Republic of Turkey in 1923 and became its first president?", "Mustafa Kemal Atatürk", "Enver Pasha", "İsmet İnönü", "Talaat Pasha"],
        ["Which palace in Istanbul, beside the Bosphorus and the Golden Horn, was the main residence of the Ottoman sultans from the fifteenth century until the mid-nineteenth?", "Topkapı Palace", "Dolmabahçe Palace", "Yıldız Palace", "Beylerbeyi Palace"],
      ] },
      { t: "Crime fiction", b: [
        ["Which author created the Belgian detective Hercule Poirot?", "Agatha Christie", "Dorothy L. Sayers", "Ngaio Marsh", "P. D. James"],
        ["Which Scottish author created the Edinburgh detective John Rebus?", "Ian Rankin", "Val McDermid", "Ann Cleeves", "Denise Mina"],
        ["Which author wrote ‘The Hound of the Baskervilles’, set on Dartmoor?", "Arthur Conan Doyle", "Robert Louis Stevenson", "Wilkie Collins", "John Buchan"],
      ] },
      { t: "Oceans", b: [
        ["Which is the smallest of the world’s five oceans?", "The Arctic Ocean", "The Southern Ocean", "The Indian Ocean", "The Atlantic Ocean"],
        ["Named after a British survey ship, which is the deepest known point of the Earth’s seabed, in the Mariana Trench in the western Pacific?", "Challenger Deep", "Horizon Deep", "Sirena Deep", "Emden Deep"],
        ["Which warm ocean current, flowing from the Gulf of Mexico along the east coast of the United States, helps to keep north-west Europe mild?", "The Gulf Stream", "The Humboldt Current", "The Kuroshio Current", "The Benguela Current"],
      ] },
    ],
  },
  {
    d: "2026-12-17", n: "Marble and Meteorology", lv: 4, lab: "Hard", of: 6, sub: "Name the sculptor",
    s: [
      ["Which Florentine sculptor made a bronze statue of David in the 1440s, regarded as the first free-standing nude statue of the Renaissance?", "Donatello", "Lorenzo Ghiberti", "Andrea del Verrocchio", "Luca della Robbia"],
      ["Which Baroque sculptor carved ‘Apollo and Daphne’ and ‘The Ecstasy of Saint Teresa’, and designed the colonnade of St Peter’s Square in Rome?", "Gian Lorenzo Bernini", "Francesco Borromini", "Antonio Canova", "Alessandro Algardi"],
      ["Which British sculptor made the ‘Angel of the North’, the steel figure beside the A1 in Gateshead that was erected in 1998?", "Antony Gormley", "Henry Moore", "Anish Kapoor", "Barbara Hepworth"],
    ],
    r: [
      { t: "Chinese history", b: [
        ["Which dynasty, ruling from 1368 to 1644, built the Forbidden City in Beijing?", "The Ming", "The Qing", "The Tang", "The Song"],
        ["The Treaty of Nanking of 1842, which ceded Hong Kong Island to Britain, ended which conflict?", "The First Opium War", "The Second Opium War", "The Boxer Rising", "The First Sino-Japanese War"],
        ["Which rebellion of 1850–64, led by Hong Xiuquan, who believed himself to be the younger brother of Jesus, is thought to have cost millions of lives?", "The Taiping Rebellion", "The Boxer Rebellion", "The Nian Rebellion", "The Red Turban Rebellion"],
      ] },
      { t: "Meteorology", b: [
        ["Devised in 1805 by a Royal Navy officer, which scale runs from 0 to 12 and measures wind force at sea?", "The Beaufort scale", "The Fujita scale", "The Saffir–Simpson scale", "The Mercalli scale"],
        ["Which London pharmacist and amateur meteorologist proposed in 1802 the names cirrus, cumulus and stratus for clouds?", "Luke Howard", "Robert FitzRoy", "Lewis Fry Richardson", "John Dalton"],
        ["The apparent deflection of winds and ocean currents caused by the Earth’s rotation is named after which French engineer and mathematician, who described it in 1835?", "Gaspard-Gustave de Coriolis", "Pierre-Simon Laplace", "Joseph Fourier", "Siméon Denis Poisson"],
      ] },
      { t: "Musical instruments", b: [
        ["Which Italian city, home of Stradivari and the Amati family, is famous for making violins?", "Cremona", "Brescia", "Parma", "Verona"],
        ["Patented in Paris in 1846 by a Belgian instrument maker, which brass-bodied woodwind instrument uses a single reed?", "The saxophone", "The clarinet", "The oboe", "The bassoon"],
        ["Appearing on Irish coins and on the label of a famous stout, which stringed instrument is the national symbol of Ireland?", "The harp", "The bodhrán", "The uilleann pipes", "The tin whistle"],
      ] },
    ],
  },
  {
    d: "2026-12-18", n: "Theorems and Tordesillas", lv: 5, lab: "Very hard", of: 6, sub: "Name the mathematician",
    s: [
      ["Which Norwegian mathematician proved in 1824 that the general quintic equation cannot be solved by radicals, before dying of tuberculosis at the age of 26?", "Niels Henrik Abel", "Évariste Galois", "Sophus Lie", "Carl Gustav Jacobi"],
      ["In an 1859 paper on the number of primes below a given magnitude, which German mathematician put forward the hypothesis about the zeros of the zeta function that remains unproved?", "Bernhard Riemann", "Peter Dirichlet", "Carl Friedrich Gauss", "Richard Dedekind"],
      ["Which Indian mathematician, a clerk in Madras, wrote to G. H. Hardy in 1913 and was elected a Fellow of the Royal Society in 1918?", "Srinivasa Ramanujan", "Subrahmanyan Chandrasekhar", "Prasanta Chandra Mahalanobis", "Satyendra Nath Bose"],
    ],
    r: [
      { t: "Ornithology", b: [
        ["Which seabird has the greatest wingspan of any living bird, reaching about 3.5 metres?", "The wandering albatross", "The Andean condor", "The marabou stork", "The kori bustard"],
        ["Which flightless bird, the national symbol of New Zealand, has nostrils at the tip of its long bill?", "The kiwi", "The kakapo", "The takahe", "The weka"],
        ["Reintroduced to England in 1989 at sites in the Chilterns after being driven almost to extinction in Britain, which bird of prey has a deeply forked tail?", "The red kite", "The osprey", "The hen harrier", "The goshawk"],
      ] },
      { t: "Latin American history", b: [
        ["Which Argentine general led an army across the Andes in 1817 to help liberate Chile?", "José de San Martín", "Bernardo O’Higgins", "Antonio José de Sucre", "Francisco de Miranda"],
        ["Conquered by Hernán Cortés in 1521, which Aztec capital stood on an island in Lake Texcoco, on the site of present-day Mexico City?", "Tenochtitlan", "Teotihuacan", "Cusco", "Tikal"],
        ["Which treaty of 1494 divided newly discovered lands outside Europe between Spain and Portugal along a line west of the Cape Verde Islands?", "The Treaty of Tordesillas", "The Treaty of Zaragoza", "The Treaty of Utrecht", "The Treaty of Madrid"],
      ] },
      { t: "Cryptography", b: [
        ["Working for the Polish Cipher Bureau, which mathematician first broke the German Enigma machine, in December 1932?", "Marian Rejewski", "Alan Turing", "Gordon Welchman", "Dilly Knox"],
        ["Called ‘le chiffre indéchiffrable’ for centuries, which cipher uses a repeating keyword to shift letters by different amounts?", "The Vigenère cipher", "The Caesar cipher", "The Playfair cipher", "The Atbash cipher"],
        ["Described in 1977 by three MIT researchers, the RSA public-key algorithm takes its name from the initials of Rivest, Shamir and which third computer scientist?", "Leonard Adleman", "Whitfield Diffie", "Martin Hellman", "Ralph Merkle"],
      ] },
    ],
  },
  {
    d: "2026-12-19", n: "Crackers and Capers", lv: 2, lab: "Just for fun", of: 6, sub: "Name the pantomime",
    s: [
      ["A kitchen maid with two unkind stepsisters loses a glass slipper while fleeing a royal ball at midnight. Name the pantomime.", "Cinderella", "Aladdin", "Snow White", "Sleeping Beauty"],
      ["With a pantomime dame in the role of Widow Twankey, a boy finds a magic lamp containing a genie. Name the pantomime.", "Aladdin", "Cinderella", "Dick Whittington", "Jack and the Beanstalk"],
      ["A poor boy leaves for London with his cat, hears Bow Bells ring out and is told to turn again. Name the pantomime.", "Dick Whittington", "Puss in Boots", "Mother Goose", "Peter Pan"],
    ],
    r: [
      { t: "Christmas music", b: [
        ["Written by Bob Geldof and Midge Ure for Band Aid, which 1984 charity single became the best-selling UK single up to that time?", "Do They Know It’s Christmas?", "Fairytale of New York", "Merry Xmas Everybody", "Stay Another Day"],
        ["Which glam-rock band from Wolverhampton had the Christmas number one of 1973 with ‘Merry Xmas Everybody’?", "Slade", "Sweet", "Wizzard", "Mud"],
        ["‘Fairytale of New York’ is a duet between Shane MacGowan of The Pogues and which singer?", "Kirsty MacColl", "Sinéad O’Connor", "Annie Lennox", "Chrissie Hynde"],
      ] },
      { t: "Christmas food", b: [
        ["Brussels sprouts are named after the capital of which country?", "Belgium", "The Netherlands", "Luxembourg", "France"],
        ["In British cooking, what are ‘pigs in blankets’?", "Sausages wrapped in bacon", "Pork pies wrapped in pastry", "Stuffing wrapped in ham", "Pigs’ trotters baked in pastry"],
        ["Which small silver coin was traditionally hidden in a British Christmas pudding for good luck?", "A sixpence", "A shilling", "A florin", "A farthing"],
      ] },
      { t: "Collective nouns", b: [
        ["What is a group of owls called?", "A parliament", "A gaggle", "A pride", "A school"],
        ["What is a group of crows called?", "A murder", "A mob", "A bloat", "A gaggle"],
        ["What is a group of flamingos called?", "A flamboyance", "A crash", "A pride", "A kettle"],
      ] },
    ],
  },
  {
    d: "2026-12-20", n: "Tricks and Fibs", lv: 4, lab: "Trick questions", of: 6, sub: "Trick questions",
    s: [
      ["How many months of the year have 28 days?", "All twelve", "One", "Two", "Six"],
      ["A farmer has 17 sheep and all but 9 run away. How many are left?", "Nine", "Eight", "Seventeen", "None"],
      ["In which country did Panama hats originate?", "Ecuador", "Panama", "Colombia", "Peru"],
    ],
    r: [
      { t: "Misnomers", b: [
        ["Guinea pigs, which are neither pigs nor from Guinea, originally come from which continent?", "South America", "Africa", "Asia", "Australasia"],
        ["Koalas are not bears. What kind of animal are they?", "Marsupials", "Rodents", "Primates", "Reptiles"],
        ["The numerals 0 to 9, known as Arabic numerals, were developed in which part of the world before reaching Europe through the Arab world?", "India", "Arabia", "Greece", "China"],
      ] },
      { t: "Famous misquotes", b: [
        ["Which phrase, widely attributed to Sherlock Holmes, does he never actually say in Conan Doyle’s original stories?", "Elementary, my dear Watson", "The game is afoot", "You see, but you do not observe", "When you have eliminated the impossible, whatever remains, however improbable, must be the truth"],
        ["Which of these lines is not spoken in the film ‘Casablanca’?", "Play it again, Sam", "Here’s looking at you, kid", "Round up the usual suspects", "We’ll always have Paris"],
        ["In ‘The Empire Strikes Back’, which line does Darth Vader actually say to Luke Skywalker?", "No, I am your father", "Luke, I am your father", "Luke, you are my son", "Luke, I’m your dad"],
      ] },
      { t: "Health myths", b: [
        ["Which of these has not been shown to raise the risk of arthritis?", "Cracking your knuckles", "A previous joint injury", "Smoking", "Being very overweight"],
        ["What do controlled trials show about the effect of sugar on children’s behaviour?", "It has no consistent effect on behaviour", "It makes them noticeably hyperactive", "It makes them hyperactive only if eaten before bed", "It makes boys, but not girls, hyperactive"],
        ["How much of the human brain do we actually use?", "Virtually all of it, at one time or another", "About ten per cent", "About a quarter", "About half"],
      ] },
    ],
  },
  {
    d: "2026-12-21", n: "Masterpieces and Mistletoe", lv: 1, lab: "Easiest", of: 6, sub: "Name the artist",
    s: [
      ["Painted in 1889 while its artist was a patient at an asylum in Saint-R\u00e9my-de-Provence, the night sky shown is the work of which Dutch painter?", "Vincent van Gogh", "Paul Gauguin", "Paul C\u00e9zanne", "Georges Seurat", {"img": "/media/2026-12-21/art-1.jpg", "alt": "A painting"}],
      ["Thought to show Lisa Gherardini, the wife of a Florentine silk merchant, the portrait shown is probably the most famous painting in the world. Which Italian Renaissance artist painted it?", "Leonardo da Vinci", "Raphael", "Michelangelo", "Titian", {"img": "/media/2026-12-21/art-2.jpg", "alt": "A painting"}],
      ["Painted in Delft around 1665 and now in the Mauritshuis in The Hague, the picture shown is by which Dutch artist?", "Johannes Vermeer", "Rembrandt van Rijn", "Frans Hals", "Jan Steen", {"img": "/media/2026-12-21/art-3.jpg", "alt": "A painting"}],
    ],
    r: [
      { t: "Name the picture", b: [
        ["Made in 1893 by the Norwegian artist Edvard Munch, which work is shown?", "The Scream", "The Sick Child", "Madonna", "Vampire", {"img": "/media/2026-12-21/art-4.jpg", "alt": "A painting"}],
        ["Made around 1831 by Katsushika Hokusai for his series \u2018Thirty-six Views of Mount Fuji\u2019, which woodblock print is shown?", "The Great Wave off Kanagawa", "Fine Wind, Clear Morning", "Thunderstorm Beneath the Summit", "The Kirifuri Waterfall", {"img": "/media/2026-12-21/art-5.jpg", "alt": "A woodblock print"}],
        ["Completed by Rembrandt in 1642 for a company of Amsterdam\u2019s civic militia, which painting is shown?", "The Night Watch", "The Anatomy Lesson of Dr Nicolaes Tulp", "The Return of the Prodigal Son", "The Syndics of the Drapers\u2019 Guild", {"img": "/media/2026-12-21/art-6.jpg", "alt": "A painting"}],
      ] },
      { t: "Galleries", b: [
        ["Which museum in Paris, a former royal palace, is entered through a glass pyramid designed by I. M. Pei?", "The Louvre", "The Mus\u00e9e d\u2019Orsay", "The Centre Pompidou", "The Grand Palais"],
        ["Opened in 2000 in the former Bankside Power Station on the south bank of the Thames, which London gallery shows modern and contemporary art?", "Tate Modern", "Tate Britain", "The Hayward Gallery", "The Saatchi Gallery"],
        ["Home to Vel\u00e1zquez\u2019s \u2018Las Meninas\u2019, the Prado Museum is in which city?", "Madrid", "Barcelona", "Seville", "Lisbon"],
      ] },
      { t: "Christmas", b: [
        ["Every year since 1947, the large Christmas tree in London\u2019s Trafalgar Square has been a gift from the people of which country?", "Norway", "Sweden", "Denmark", "Finland"],
        ["Under which plant, which grows as a parasite on trees such as apple and oak, is it a Christmas tradition to kiss?", "Mistletoe", "Holly", "Ivy", "Poinsettia"],
        ["In the United Kingdom, Boxing Day falls on which date?", "26 December", "24 December", "27 December", "1 January"],
      ] },
    ],
  },
  {
    d: "2026-12-22", n: "Inventions and Invasions", lv: 2, lab: "Easy to moderate", of: 6, sub: "Name the inventor",
    s: [
      ["Born in Edinburgh in 1847, which inventor was granted a United States patent for the telephone in 1876?", "Alexander Graham Bell", "Thomas Edison", "Guglielmo Marconi", "Samuel Morse"],
      ["Which Scottish engineer gave a pioneering public demonstration of television to members of the Royal Institution in London in January 1926?", "John Logie Baird", "Philo Farnsworth", "Guglielmo Marconi", "Vladimir Zworykin"],
      ["Which Yorkshireman patented the reflective road stud known as the ‘cat’s eye’ in 1934?", "Percy Shaw", "John Boyd Dunlop", "Frank Whittle", "Trevor Baylis"],
    ],
    r: [
      { t: "Roman Britain", b: [
        ["Which Roman emperor ordered the building of a great wall across northern England, begun in about AD 122?", "Hadrian", "Claudius", "Nero", "Antoninus Pius"],
        ["Which queen of the Iceni led a revolt against Roman rule in about AD 60 or 61?", "Boudica", "Cartimandua", "Cleopatra", "Zenobia"],
        ["The Roman town of Aquae Sulis, known for its hot springs, is now which English city?", "Bath", "York", "Chester", "Lincoln"],
      ] },
      { t: "Bridges and tunnels", b: [
        ["Which crossing of the River Thames, opened in 1894, has a roadway that lifts to let ships pass through?", "Tower Bridge", "London Bridge", "Westminster Bridge", "Blackfriars Bridge"],
        ["The Golden Gate Bridge, opened in 1937, is a famous landmark of which American city?", "San Francisco", "Los Angeles", "Seattle", "Boston"],
        ["Opened in 1994, the Channel Tunnel runs from Folkestone to Coquelles, near which French port?", "Calais", "Dieppe", "Cherbourg", "Le Havre"],
      ] },
      { t: "Board games", b: [
        ["How many squares are there on a standard chessboard?", "64", "49", "81", "100"],
        ["On the standard British Monopoly board, which is the most expensive property to buy?", "Mayfair", "Park Lane", "Bond Street", "Piccadilly"],
        ["In English-language Scrabble, how many points is the letter Q worth?", "10", "5", "8", "12"],
      ] },
    ],
  },
  {
    d: "2026-12-23", n: "Pirouettes and Eruptions", lv: 3, lab: "Moderate", of: 6, sub: "Name the ballet",
    s: [
      ["Featuring the Sugar Plum Fairy, which ballet with music by Tchaikovsky was first performed in St Petersburg in December 1892?", "The Nutcracker", "Swan Lake", "The Sleeping Beauty", "Coppélia"],
      ["Which ballet, with music by Stravinsky and choreography by Nijinsky, caused uproar at its Paris premiere in May 1913?", "The Rite of Spring", "The Firebird", "Petrushka", "Pulcinella"],
      ["First performed in Paris in 1841 with music by Adolphe Adam, which ballet tells of a peasant girl who dies of a broken heart and joins the spirits known as the Wilis?", "Giselle", "La Sylphide", "Coppélia", "Sylvia"],
    ],
    r: [
      { t: "Volcanoes", b: [
        ["Which Roman writer described the eruption of Vesuvius in AD 79 in two letters to the historian Tacitus?", "Pliny the Younger", "Pliny the Elder", "Suetonius", "Livy"],
        ["The eruption in 1815 of which Indonesian volcano led to the ‘year without a summer’ in 1816?", "Tambora", "Krakatoa", "Merapi", "Agung"],
        ["Which Icelandic volcano produced the ash cloud that severely disrupted European air travel in April 2010?", "Eyjafjallajökull", "Hekla", "Katla", "Grímsvötn"],
      ] },
      { t: "The French Revolution", b: [
        ["Which fortress and prison in Paris was stormed on 14 July 1789?", "The Bastille", "The Conciergerie", "The Temple", "The Château de Vincennes"],
        ["Which radical journalist was stabbed to death in his bath by Charlotte Corday in July 1793?", "Jean-Paul Marat", "Georges Danton", "Camille Desmoulins", "Jacques Hébert"],
        ["The ‘Thermidorian Reaction’ of July 1794 takes its name from a month of the revolutionary calendar. Whose fall from power did it bring about?", "Maximilien Robespierre", "Georges Danton", "Louis XVI", "Napoleon Bonaparte"],
      ] },
      { t: "Early photography", b: [
        ["Which French artist and showman gave his name to an early photographic process made public in 1839?", "Louis Daguerre", "Nicéphore Niépce", "Nadar", "Eugène Atget"],
        ["At which house in Wiltshire did William Henry Fox Talbot make the earliest surviving photographic negative, in 1835?", "Lacock Abbey", "Longleat", "Wilton House", "Stourhead"],
        ["Which company, founded by George Eastman, was promoted with the slogan ‘You press the button, we do the rest’?", "Kodak", "Polaroid", "Ilford", "Agfa"],
      ] },
    ],
  },
  {
    d: "2026-12-24", n: "Saints and Silk Roads", lv: 4, lab: "Hard", of: 6, sub: "Name the saint",
    s: [
      ["Which monk of Melrose became bishop of Lindisfarne, died on Inner Farne in 687 and now lies in Durham Cathedral?", "St Cuthbert", "St Aidan", "St Wilfrid", "St Chad"],
      ["Which Irish-born abbot founded a monastery on Iona in about 563?", "St Columba", "St Columbanus", "St Ninian", "St Aidan"],
      ["Which fourth-century bishop of Myra, whose relics were carried off to Bari in 1087, lies behind the figure of Santa Claus?", "St Nicholas", "St Basil", "St Martin", "St Stephen"],
    ],
    r: [
      { t: "Comets", b: [
        ["Which Italian painter showed the Star of Bethlehem as a comet in his ‘Adoration of the Magi’ in the Scrovegni Chapel in Padua?", "Giotto", "Cimabue", "Duccio", "Fra Angelico"],
        ["Which English astronomer predicted that the comet seen in 1682 would return in about 1758?", "Edmond Halley", "John Flamsteed", "James Bradley", "Isaac Newton"],
        ["Which European Space Agency mission delivered the lander Philae to the surface of comet 67P in November 2014?", "Rosetta", "Stardust", "Deep Impact", "Hayabusa"],
      ] },
      { t: "Winter in children’s books", b: [
        ["In which of C. S. Lewis’s Narnia books is the land under a spell that makes it ‘always winter and never Christmas’?", "The Lion, the Witch and the Wardrobe", "Prince Caspian", "The Magician’s Nephew", "The Silver Chair"],
        ["Which Poet Laureate wrote ‘The Box of Delights’, a Christmas adventure published in 1935?", "John Masefield", "Robert Bridges", "Cecil Day-Lewis", "John Betjeman"],
        ["Which Finnish author and artist wrote ‘Moominland Midwinter’?", "Tove Jansson", "Astrid Lindgren", "Selma Lagerlöf", "Elsa Beskow"],
      ] },
      { t: "The Silk Road", b: [
        ["Which German geographer is credited with popularising the term ‘Silk Road’ in 1877?", "Ferdinand von Richthofen", "Alexander von Humboldt", "Carl Ritter", "Albert von Le Coq"],
        ["Which city in present-day Uzbekistan, site of the Registan square, did Timur make his capital?", "Samarkand", "Bukhara", "Khiva", "Tashkent"],
        ["The ‘Diamond Sutra’ of 868, the earliest surviving dated printed book, was found in a sealed cave near which Chinese oasis town?", "Dunhuang", "Kashgar", "Turfan", "Khotan"],
      ] },
    ],
  },
  {
    d: "2026-12-25", n: "Carols and Calendars", lv: 5, lab: "Very hard", of: 6, sub: "Name the carol",
    s: [
      ["Which carol began as a poem by Christina Rossetti, published in ‘Scribner’s Monthly’ in 1872, and was later set by both Gustav Holst and Harold Darke?", "In the Bleak Midwinter", "See Amid the Winter’s Snow", "A Great and Mighty Wonder", "It Came Upon the Midnight Clear"],
      ["In Britain, which carol with words by the American clergyman Phillips Brooks is usually sung to ‘Forest Green’, a tune adapted by Ralph Vaughan Williams?", "O Little Town of Bethlehem", "It Came Upon the Midnight Clear", "Once in Royal David’s City", "While Shepherds Watched Their Flocks"],
      ["The familiar tune of which carol was adapted by William H. Cummings from Mendelssohn’s ‘Festgesang’ of 1840, written to honour Gutenberg?", "Hark! The Herald Angels Sing", "Good Christian Men, Rejoice", "O Come, All Ye Faithful", "Joy to the World"],
    ],
    r: [
      { t: "Christmas Day in history", b: [
        ["Who was crowned the first king of Jerusalem in the Church of the Nativity at Bethlehem on Christmas Day 1100?", "Baldwin I", "Godfrey of Bouillon", "Baldwin II", "Fulk of Anjou"],
        ["Which Norman ruler was crowned the first king of Sicily in Palermo on Christmas Day 1130?", "Roger II", "Roger I", "William I", "Robert Guiscard"],
        ["On Christmas Day 1950, four Scottish students removed which object from Westminster Abbey?", "The Stone of Scone", "The Coronation Chair", "The sword of Edward III", "The Liber Regalis"],
      ] },
      { t: "Calendars", b: [
        ["Which pope introduced the reformed calendar in 1582?", "Gregory XIII", "Sixtus V", "Pius V", "Clement VIII"],
        ["When Britain adopted the new calendar in 1752, Wednesday 2 September was followed by Thursday of which date?", "14 September", "12 September", "13 September", "15 September"],
        ["What is the name of the first month of the Islamic calendar?", "Muharram", "Safar", "Ramadan", "Shawwal"],
      ] },
      { t: "Dickens’s Christmas books", b: [
        ["In which Christmas book of 1844 does Dickens tell of Toby ‘Trotty’ Veck, an elderly ticket-porter?", "The Chimes", "The Cricket on the Hearth", "The Battle of Life", "The Haunted Man"],
        ["In ‘A Christmas Carol’, what is the name of the young Scrooge’s jovial employer, who gives a Christmas Eve ball?", "Fezziwig", "Topper", "Wardle", "Cheeryble"],
        ["Who illustrated the first edition of ‘A Christmas Carol’ in 1843?", "John Leech", "George Cruikshank", "Hablot K. Browne", "John Tenniel"],
      ] },
    ],
  },
  {
    d: "2026-12-26", n: "Chroniclers and Crystals", lv: 6, lab: "Hardest", of: 6, sub: "Name the historian",
    s: [
      ["Which Byzantine historian, who accompanied Belisarius on campaign, wrote a scurrilous ‘Secret History’ attacking Justinian and Theodora?", "Procopius", "Agathias", "Michael Psellos", "John Malalas"],
      ["Which sixth-century Gallo-Roman bishop wrote the ‘Ten Books of Histories’, the chief narrative source for the early Merovingians?", "Gregory of Tours", "Fredegar", "Venantius Fortunatus", "Sidonius Apollinaris"],
      ["Which Dutch historian published ‘The Autumn of the Middle Ages’ in 1919?", "Johan Huizinga", "Jacob Burckhardt", "Henri Pirenne", "Pieter Geyl"],
    ],
    r: [
      { t: "Crystallography", b: [
        ["How many distinct Bravais lattices are there in three dimensions?", "14", "7", "32", "230"],
        ["Which Irish-born crystallographer showed in 1929, using hexamethylbenzene, that the benzene ring is flat?", "Kathleen Lonsdale", "Dorothy Hodgkin", "J. D. Bernal", "Rosalind Franklin"],
        ["Which German physicist was awarded the 1914 Nobel Prize in Physics for discovering the diffraction of X-rays by crystals?", "Max von Laue", "Wilhelm Röntgen", "Arnold Sommerfeld", "Paul Ewald"],
      ] },
      { t: "Baroque music", b: [
        ["Which Venetian singer and composer, a pupil of Francesco Cavalli, published eight volumes of vocal music between 1644 and 1664?", "Barbara Strozzi", "Francesca Caccini", "Isabella Leonarda", "Antonia Padoani Bembo"],
        ["Which Florentine-born composer became the dominant musical figure at the court of Louis XIV and collaborated with Molière?", "Jean-Baptiste Lully", "Francesco Cavalli", "Luigi Rossi", "Marc-Antoine Charpentier"],
        ["In 1705 the young J. S. Bach travelled from Arnstadt, reputedly on foot, to hear which organist at the Marienkirche in Lübeck?", "Dieterich Buxtehude", "Johann Pachelbel", "Georg Böhm", "Johann Adam Reincken"],
      ] },
      { t: "Heraldry", b: [
        ["In heraldry, what is the name of the tincture red?", "Gules", "Azure", "Vert", "Sable"],
        ["The three lions of the royal arms of England, walking with one forepaw raised and their faces turned to the viewer, are blazoned as what?", "Passant guardant", "Rampant guardant", "Statant guardant", "Passant regardant"],
        ["Which body, granted a charter by Richard III in 1484, has authority over heraldry in England?", "The College of Arms", "The Court of the Lord Lyon", "The Society of Antiquaries", "The Court of Chivalry"],
      ] },
    ],
  },
  {
    d: "2026-12-27", n: "Islands and Olympians", lv: 4, lab: "Large puzzle", of: 6, sub: "Name the island",
    s: [
      ["To which remote South Atlantic island was Napoleon exiled in 1815, remaining there until his death?", "St Helena", "Elba", "Ascension Island", "Tristan da Cunha"],
      ["On which uninhabited island of the Inner Hebrides would you find Fingal’s Cave?", "Staffa", "Iona", "Ulva", "Eigg"],
      ["Annexed by Chile in 1888, which remote Pacific island is famous for the giant stone figures called moai?", "Easter Island", "Pitcairn Island", "Robinson Crusoe Island", "Tahiti"],
    ],
    r: [
      { t: "The Olympic Games", b: [
        ["Which city hosted the first modern Olympic Games in 1896?", "Athens", "Paris", "London", "Rome"],
        ["Which British rower won gold medals at five consecutive Olympic Games from 1984 to 2000?", "Steve Redgrave", "Matthew Pinsent", "James Cracknell", "Andy Holmes"],
        ["Which American athlete won four gold medals at the 1936 Berlin Olympics?", "Jesse Owens", "Ralph Metcalfe", "Jim Thorpe", "Carl Lewis"],
      ] },
      { t: "Imaginary islands", b: [
        ["In ‘Gulliver’s Travels’, what is the name of the flying island?", "Laputa", "Lilliput", "Brobdingnag", "Balnibarbi"],
        ["Which work by Thomas More, published in 1516, describes an imaginary island with an ideal society?", "Utopia", "New Atlantis", "Erewhon", "The City of the Sun"],
        ["Who wrote ‘The Island of Doctor Moreau’, published in 1896?", "H. G. Wells", "Jules Verne", "Arthur Conan Doyle", "R. M. Ballantyne"],
      ] },
      { t: "Shipwrecks", b: [
        ["Which of Henry VIII’s warships sank off Portsmouth in 1545 and was raised from the Solent in 1982?", "The Mary Rose", "The Great Harry", "The Peter Pomegranate", "The Golden Hind"],
        ["Which Swedish warship sank in Stockholm harbour on her maiden voyage in 1628 and was salvaged in 1961?", "The Vasa", "The Kronan", "The Mars", "The Sofia Magdalena"],
        ["The wreck of which of Shackleton’s ships was found in the Weddell Sea in March 2022?", "Endurance", "Nimrod", "Quest", "Discovery"],
      ] },
    ],
  },
  {
    d: "2026-12-28", n: "Sitcoms and Stegosaurs", lv: 1, lab: "Easiest", of: 6, sub: "Name the sitcom",
    s: [
      ["Set in a Torquay hotel and first shown in 1975, which BBC sitcom starred John Cleese as the rude and accident-prone Basil?", "Fawlty Towers", "Porridge", "Dad’s Army", "Steptoe and Son"],
      ["First shown in 1968, which BBC sitcom followed a Home Guard platoon in the fictional seaside town of Walmington-on-Sea?", "Dad’s Army", "’Allo ’Allo!", "It Ain’t Half Hot Mum", "Blackadder Goes Forth"],
      ["Set in Peckham in south London, which sitcom starred David Jason as the market trader Del Boy Trotter?", "Only Fools and Horses", "Open All Hours", "Minder", "The Royle Family"],
    ],
    r: [
      { t: "Dinosaurs", b: [
        ["Which plant-eating dinosaur had three horns on its face and a large bony frill at the back of its head?", "Triceratops", "Stegosaurus", "Ankylosaurus", "Iguanodon"],
        ["Which dinosaur had two rows of large bony plates along its back and sharp spikes on the end of its tail?", "Stegosaurus", "Triceratops", "Velociraptor", "Brachiosaurus"],
        ["Born in Lyme Regis in 1799, which fossil hunter became famous for finding ichthyosaur and plesiosaur skeletons on the Dorset coast?", "Mary Anning", "Beatrix Potter", "Florence Nightingale", "Elizabeth Fry"],
      ] },
      { t: "Fruit", b: [
        ["Which fruit is the main ingredient of the Mexican dip guacamole?", "Avocado", "Lime", "Mango", "Papaya"],
        ["Bitter Seville oranges are traditionally used to make which breakfast preserve?", "Marmalade", "Jam", "Chutney", "Lemon curd"],
        ["What kind of fruit is a Granny Smith?", "An apple", "A pear", "A plum", "A grape"],
      ] },
      { t: "Fairy tales", b: [
        ["Which Danish writer wrote the fairy tales ‘The Little Mermaid’ and ‘The Ugly Duckling’?", "Hans Christian Andersen", "The Brothers Grimm", "Charles Perrault", "Aesop"],
        ["In the fairy tale, with how many dwarfs does Snow White live?", "Seven", "Five", "Six", "Eight"],
        ["In the Brothers Grimm’s tale, what do Hansel and Gretel find in the middle of the forest?", "A house made of bread and cake", "A golden goose", "A magic beanstalk", "A talking mirror"],
      ] },
    ],
  },
  {
    d: "2026-12-29", n: "Parks and Paddocks", lv: 2, lab: "Easy to moderate", of: 6, sub: "Name the national park",
    s: [
      ["Created in April 1951 as Britain’s first national park, which park lies mostly in Derbyshire and includes the moorland plateau of Kinder Scout?", "The Peak District", "The Lake District", "The Yorkshire Dales", "The North York Moors"],
      ["Designated in 1951 and made a UNESCO World Heritage Site in 2017, which national park is home to Windermere and Scafell Pike?", "The Lake District", "The Peak District", "Northumberland", "Exmoor"],
      ["Established in 2002 as Scotland’s first national park, which park contains the largest lake in Great Britain by surface area?", "Loch Lomond and The Trossachs", "The Cairngorms", "Northumberland", "The Broads"],
    ],
    r: [
      { t: "Cheese", b: [
        ["Which blue cheese, with protected status, may only be made in Derbyshire, Leicestershire and Nottinghamshire?", "Stilton", "Wensleydale", "Cheshire", "Red Leicester"],
        ["Halloumi, a firm cheese that is often grilled, traditionally comes from which Mediterranean island?", "Cyprus", "Crete", "Sicily", "Malta"],
        ["Which Italian cheese is the traditional topping of a Margherita pizza?", "Mozzarella", "Parmesan", "Gorgonzola", "Ricotta"],
      ] },
      { t: "South America", b: [
        ["Which is the longest mountain range in the world above sea level, running down the western side of South America?", "The Andes", "The Rockies", "The Himalayas", "The Atlas Mountains"],
        ["What is the official language of Brazil?", "Portuguese", "Spanish", "French", "Italian"],
        ["The Galápagos Islands, visited by Charles Darwin aboard HMS Beagle in 1835, belong to which country?", "Ecuador", "Peru", "Chile", "Colombia"],
      ] },
      { t: "Horse racing", b: [
        ["Which famous steeplechase is run each spring at Aintree, near Liverpool?", "The Grand National", "The Derby", "The Cheltenham Gold Cup", "The St Leger"],
        ["The Derby, first run in 1780, takes place on the Downs of which Surrey town?", "Epsom", "Ascot", "Newmarket", "Cheltenham"],
        ["Which horse won the Grand National three times, in 1973, 1974 and 1977?", "Red Rum", "Arkle", "Desert Orchid", "Shergar"],
      ] },
    ],
  },
  {
    d: "2026-12-30", n: "Musicals and Mushrooms", lv: 3, lab: "Moderate", of: 6, sub: "Name the musical",
    s: [
      ["Based on a novel by Gaston Leroux, which Andrew Lloyd Webber musical opened at what was then Her Majesty’s Theatre in London in October 1986?", "The Phantom of the Opera", "Cats", "Evita", "Sunset Boulevard"],
      ["Based on a novel by Victor Hugo, which musical by Claude-Michel Schönberg and Alain Boublil opened in London in 1985 and became the West End’s longest-running musical?", "Les Misérables", "Miss Saigon", "Martin Guerre", "Notre-Dame de Paris"],
      ["Which 1957 Broadway musical, with music by Leonard Bernstein and lyrics by Stephen Sondheim, moved the story of Romeo and Juliet to New York’s Upper West Side?", "West Side Story", "Guys and Dolls", "Gypsy", "On the Town"],
    ],
    r: [
      { t: "Fungi", b: [
        ["What name is given to the mass of branching, thread-like filaments that forms the main body of a fungus, usually hidden in soil or wood?", "Mycelium", "Rhizome", "Stolon", "Cambium"],
        ["Which prized underground fungi are traditionally hunted in France and Italy with the help of pigs or dogs?", "Truffles", "Morels", "Ceps", "Chanterelles"],
        ["What is the common name of the poisonous red-capped, white-spotted toadstool often pictured in fairy tales?", "Fly agaric", "Death cap", "Destroying angel", "Chanterelle"],
      ] },
      { t: "Napoleon", b: [
        ["At which battle of December 1805, often called the Battle of the Three Emperors, did Napoleon defeat the armies of Austria and Russia?", "Austerlitz", "Jena", "Wagram", "Borodino"],
        ["In September 1812 Napoleon’s Grande Armée entered which city, only to begin a disastrous retreat a month later?", "Moscow", "St Petersburg", "Kiev", "Riga"],
        ["In 1798 Nelson destroyed the French fleet that had carried Napoleon’s army to Egypt, in Aboukir Bay. What is the battle usually called?", "The Battle of the Nile", "The Battle of Trafalgar", "The Battle of Copenhagen", "The Battle of Cape St Vincent"],
      ] },
      { t: "Weights and measures", b: [
        ["How many pounds are there in a stone?", "14", "12", "16", "10"],
        ["How many yards are there in a mile?", "1,760", "1,500", "2,000", "1,640"],
        ["The hand, still used to measure the height of horses, is equal to how many inches?", "Four", "Three", "Five", "Six"],
      ] },
    ],
  },
  {
    d: "2026-12-31", n: "Novels and Hogmanay", lv: 4, lab: "Hard", of: 6, sub: "Name the novel",
    s: [
      ["Which novel by Thomas Hardy, published in 1891, carries the subtitle ‘A Pure Woman Faithfully Presented’?", "Tess of the d’Urbervilles", "Jude the Obscure", "Far from the Madding Crowd", "The Return of the Native"],
      ["Which 1938 novel by Daphne du Maurier opens with the line ‘Last night I dreamt I went to Manderley again’?", "Rebecca", "Jamaica Inn", "My Cousin Rachel", "Frenchman’s Creek"],
      ["Which novel by Anne Brontë, published in 1848, tells of Helen Graham, who has fled her drunken and abusive husband?", "The Tenant of Wildfell Hall", "Agnes Grey", "Villette", "Shirley"],
    ],
    r: [
      { t: "Hogmanay", b: [
        ["‘Auld Lang Syne’, sung at midnight on New Year’s Eve, was written down by Robert Burns. Roughly what does its title mean?", "Times long past", "Old friends forever", "Raise a glass", "Farewell, old year"],
        ["In Scottish tradition, what is the name for the first person to cross a household’s threshold after midnight on New Year’s Eve?", "The first-footer", "The guiser", "The bellman", "The wassailer"],
        ["Which Shetland fire festival, held in Lerwick on the last Tuesday of January, ends with the burning of a replica Viking galley?", "Up Helly Aa", "Burning the Clavie", "The Stonehaven Fireballs", "Beltane"],
      ] },
      { t: "Not who you think", b: [
        ["Painted in Delft in 1658 and now in the National Gallery in London, the picture shown is often mistaken for the work of a more famous Delft contemporary of its painter. Who actually painted it?", "Pieter de Hooch", "Johannes Vermeer", "Gabriel Metsu", "Carel Fabritius", { img: "commons:Pieter de Hooch - The Courtyard of a House in Delft.jpg", alt: "A sunlit brick courtyard. A woman stands in a passage leading through to the street while another woman and a small girl cross the yard." }],
        ["Bought by the Louvre as a Frans Hals, the picture shown was found in 1893 to carry its true painter’s monogram beneath a false Hals signature. Who painted it?", "Judith Leyster", "Frans Hals", "Jan Miense Molenaer", "Dirck Hals", { img: "commons:Leyster, Judith - La Joyeuse Compagnie, 1630, RF 2131.jpg", alt: "A laughing young couple making music and drinking together." }],
        ["The picture shown, now in the Uffizi, is so close in style to Caravaggio’s own painting of the same biblical scene that it is easily taken for his. Who painted it?", "Artemisia Gentileschi", "Caravaggio", "Orazio Gentileschi", "Bartolomeo Manfredi", { img: "commons:Artemisia Gentileschi - Giuditta decapita Oloferne - Google Art Project.jpg", alt: "Two women hold a bearded man down on a bed while one of them draws a sword across his neck; dramatic light against a dark background." }],
      ] },
      { t: "The Hanseatic League", b: [
        ["Which Baltic port, known as the ‘Queen of the Hanse’, was the leading city of the Hanseatic League?", "Lübeck", "Hamburg", "Bremen", "Danzig"],
        ["What was the name of the Hanseatic merchants’ walled base in London, on a site now occupied by Cannon Street station?", "The Steelyard", "The Vintry", "The Staple", "The Exchange"],
        ["In which Norwegian city does Bryggen, a row of wooden wharf buildings from the Hanseatic era, stand?", "Bergen", "Oslo", "Trondheim", "Stavanger"],
      ] },
    ],
  },
  {
    d: "2027-01-01", n: "Treaties and Primes", lv: 5, lab: "Very hard", of: 6, sub: "Name the treaty",
    s: [
      ["Which treaty of 1713 helped to end the War of the Spanish Succession and gave Britain Gibraltar and Minorca?", "The Treaty of Utrecht", "The Treaty of Rastatt", "The Treaty of Aix-la-Chapelle", "The Treaty of Ryswick"],
      ["Signed in March 1918 with the Central Powers, which treaty took Bolshevik Russia out of the First World War?", "The Treaty of Brest-Litovsk", "The Treaty of Rapallo", "The Treaty of Riga", "The Treaty of Bucharest"],
      ["Signed at a palace in Versailles in June 1920, which treaty left Hungary with less than a third of its pre-war territory?", "The Treaty of Trianon", "The Treaty of Saint-Germain", "The Treaty of Neuilly", "The Treaty of Sèvres"],
    ],
    r: [
      { t: "The Habsburgs", b: [
        ["Which Holy Roman Emperor abdicated in 1555–56, leaving Spain to his son Philip and the imperial title to his brother Ferdinand?", "Charles V", "Maximilian I", "Rudolf II", "Frederick III"],
        ["Which Austrian archduke, the younger brother of Franz Joseph, became Emperor of Mexico in 1864 and was executed by firing squad in 1867?", "Maximilian", "Rudolf", "Karl Ludwig", "Franz Ferdinand"],
        ["Which king, the last of the Spanish Habsburgs, died childless in 1700, setting off the War of the Spanish Succession?", "Charles II", "Philip IV", "Philip V", "Charles III"],
      ] },
      { t: "Prime numbers", b: [
        ["What is the smallest prime number greater than 100?", "101", "103", "107", "109"],
        ["Primes of the form 2ⁿ − 1 are named after which seventeenth-century French friar and mathematician?", "Marin Mersenne", "Pierre de Fermat", "Blaise Pascal", "René Descartes"],
        ["Which Greek mathematician gave the earliest known proof that there are infinitely many prime numbers?", "Euclid", "Eratosthenes", "Pythagoras", "Archimedes"],
      ] },
      { t: "New Year", b: [
        ["Which two-faced Roman god of doorways and beginnings gives his name to January?", "Janus", "Saturn", "Terminus", "Vesta"],
        ["Which march by Johann Strauss I, to which the audience claps along, traditionally ends the Vienna Philharmonic’s New Year’s Concert?", "The Radetzky March", "The Blue Danube", "The Thunder and Lightning Polka", "The Emperor Waltz"],
        ["Before the calendar reform of 1752, on which day did the legal year begin in England?", "25 March", "1 January", "25 December", "29 September"],
      ] },
    ],
  },
  {
    d: "2027-01-02", n: "Emperors and Edges", lv: 6, lab: "Hardest", of: 6, sub: "Name the Roman emperor",
    s: [
      ["Proclaimed emperor by his troops at York in 306 on the death of his father, who later refounded Byzantium as his new capital on the Bosphorus?", "Constantine I", "Constantius II", "Maxentius", "Licinius"],
      ["Which emperor, the son of a freedman and a former urban prefect of Rome, reigned for 87 days in 193 before being killed by the Praetorian Guard?", "Pertinax", "Didius Julianus", "Pescennius Niger", "Clodius Albinus"],
      ["Which emperor was captured by the Persian king Shapur I after the Battle of Edessa in 260 and died in captivity?", "Valerian", "Gallienus", "Philip the Arab", "Gordian III"],
    ],
    r: [
      { t: "Anglo-Saxon England", b: [
        ["Which eighth-century king of Mercia is credited with building a great earthwork along the border with Wales?", "Offa", "Penda", "Æthelbald", "Coenwulf"],
        ["The great ship burial at Sutton Hoo, excavated in 1939, is generally thought to be that of which king of East Anglia, who died in about 624?", "Rædwald", "Sæberht", "Penda", "Edwin"],
        ["Which daughter of Alfred the Great ruled Mercia as ‘Lady of the Mercians’ from 911 until her death in 918?", "Æthelflæd", "Ælfthryth", "Eadgifu", "Æthelgifu"],
      ] },
      { t: "Topology", b: [
        ["What is the Euler characteristic of the surface of a torus?", "0", "2", "1", "−2"],
        ["Which German mathematician gives his name to the one-sided surface with a single edge made by joining the ends of a strip after a half-twist?", "August Möbius", "Felix Klein", "Bernhard Riemann", "Carl Friedrich Gauss"],
        ["Which Russian mathematician proved the Poincaré conjecture and declined the Fields Medal in 2006?", "Grigori Perelman", "Mikhail Gromov", "Vladimir Arnold", "Sergei Novikov"],
      ] },
      { t: "Medieval Welsh literature", b: [
        ["Which collection of medieval Welsh prose tales, made famous in English by Lady Charlotte Guest’s translation, includes ‘Culhwch and Olwen’?", "The Mabinogion", "The Black Book of Carmarthen", "The Book of Taliesin", "Brut y Tywysogion"],
        ["Born in Ceredigion and active in the mid-fourteenth century, which poet, a master of the cywydd metre, is widely regarded as one of the greatest Welsh poets?", "Dafydd ap Gwilym", "Iolo Goch", "Taliesin", "Aneirin"],
        ["The early Welsh poem ‘Y Gododdin’, attributed to Aneirin, mourns warriors who fell in an attack on which place?", "Catraeth", "Camlann", "Mount Badon", "Chester"],
      ] },
    ],
  },
  {
    d: "2027-01-03", n: "Lines and Lighthouses", lv: 4, lab: "Large puzzle", of: 6, sub: "Name the London Underground line",
    s: [
      ["Coloured magenta on the Tube map, which line takes its name from the world’s first underground railway of 1863 and runs out to Amersham and Chesham?", "The Metropolitan line", "The Piccadilly line", "The Jubilee line", "The Central line"],
      ["Opened in 1979 and named to mark the Queen’s Silver Jubilee two years earlier, which line is shown in grey on the Tube map?", "The Jubilee line", "The Victoria line", "The Bakerloo line", "The Northern line"],
      ["Opened in stages between 1968 and 1971 and coloured light blue, which line runs from Walthamstow Central to Brixton?", "The Victoria line", "The Northern line", "The Waterloo & City line", "The Piccadilly line"],
    ],
    r: [
      { t: "Lighthouses", b: [
        ["The Pharos, one of the Seven Wonders of the Ancient World, was a lighthouse at which city?", "Alexandria", "Rhodes", "Halicarnassus", "Ephesus"],
        ["Which lighthouse keeper’s daughter became a national heroine in 1838 after rowing out with her father to rescue survivors of the ‘Forfarshire’ off the Farne Islands?", "Grace Darling", "Ida Lewis", "Edith Cavell", "Elizabeth Fry"],
        ["Whose lighthouse on the Eddystone Rocks, completed in 1759, was later dismantled and rebuilt on Plymouth Hoe?", "John Smeaton", "Robert Stevenson", "James Douglass", "Henry Winstanley"],
      ] },
      { t: "Famous diaries", b: [
        ["Which diarist described the Great Fire of London in 1666 and buried his Parmesan cheese in the garden to save it?", "Samuel Pepys", "John Evelyn", "James Boswell", "Francis Kilvert"],
        ["Whose diary, written while hiding in a secret annexe in Amsterdam, was first published in 1947?", "Anne Frank", "Etty Hillesum", "Corrie ten Boom", "Hannah Senesh"],
        ["Which fictional diarist, created by Sue Townsend, is aged 13¾ in his first book?", "Adrian Mole", "Nigel Molesworth", "Charles Pooter", "Greg Heffley"],
      ] },
      { t: "Famous dogs", b: [
        ["What is the name of the dog in Enid Blyton’s ‘Famous Five’ books?", "Timmy", "Scamp", "Rover", "Bouncer"],
        ["What breed of dog is Snoopy in Charles Schulz’s ‘Peanuts’ strip?", "A beagle", "A dachshund", "A basset hound", "A Jack Russell terrier"],
        ["Which collie found the stolen World Cup trophy wrapped in newspaper in a south London garden in March 1966?", "Pickles", "Lassie", "Bonzo", "Patch"],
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
// How many scheduled days are left? Counts consecutive dates with a quiz, starting tomorrow. Past RUNWAY_MIN the
// schedule is "low": time to add more days. A missing quiz for today means players are already seeing a repeat.
const RUNWAY_MIN = 3;
export function runwayInfo(today = ukToday()) {
  const have = new Set(DAYS.map((x) => x.d));
  let left = 0;
  for (let n = dayNum(today) + 1; left < 400; n++) {
    if (!have.has(new Date(n * MS_DAY).toISOString().slice(0, 10))) break;
    left++;
  }
  const last = DAYS.reduce((m, x) => (x.d > m ? x.d : m), "");
  const todayCovered = have.has(today);
  return { left, last, todayCovered, low: left < RUNWAY_MIN || !todayCovered };
}
const MEDIA_BASE = String(process.env.MEDIA_BASE_URL || "").replace(/\/+$/, "");
// PRIVATE blob store: connect the store to the project (adds BLOB_STORE_ID) and leave MEDIA_BASE_URL unset. Files are then
// served through /api/media, which only releases a day's files once that day has arrived.
const PRIVATE = !MEDIA_BASE && !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const COMMONS = /^commons:/i;
const mediaUrl = (u, key, at) => {
  if (COMMONS.test(u)) return "/api/media?c=" + at + (key ? "&key=" + encodeURIComponent(key) : "");
  if (/^https?:\/\//i.test(u)) return u;
  // A path starting with "/" is a file kept in the site itself (e.g. /media/2026-12-21/art-1.jpg in the repo),
  // served as it is even when a blob store is connected.
  if (/^\/(?!\/)/.test(u)) return u;
  const path = String(u).replace(/^\/+/, "");
  if (PRIVATE) return "/api/media?f=" + encodeURIComponent(path) + (key ? "&key=" + encodeURIComponent(key) : "");
  return (MEDIA_BASE || "") + "/" + path;
};
function norm([q, a, w1, w2, w3, m], key, date, slot) {
  const o = { q, a, w: [w1, w2, w3] };
  if (m && m.audio) o.audio = mediaUrl(m.audio, key, date + "." + slot + "a");
  if (m && m.img) o.img = mediaUrl(m.img, key, date + "." + slot + "i");
  if (m && m.alt) o.alt = m.alt;
  if (m && m.cap) o.cap = m.cap;
  return o;
}

function dayFor(date) {
  const D = DAYS.find((x) => x.d === date);
  return D || DAYS[(dayNum(date) - dayNum(FIRST)) % DAYS.length]; // schedule ran out: start again
}
// Questions in play order: the 3 starters, then each round's 3 bonuses. A question's place here is its media "slot".
const inOrder = (D) => [...D.s, ...D.r.flatMap((r) => r.b)];
// For /api/media: the Commons file name behind ?c=<date>.<slot><i|a>, or null.
export function commonsFile(date, slot, kind) {
  if (!validDate(date) || date < FIRST) return null;
  const q = inOrder(dayFor(date))[slot];
  const v = q && q[5] && q[5][kind === "a" ? "audio" : "img"];
  return typeof v === "string" && COMMONS.test(v) ? v.replace(COMMONS, "").trim() : null;
}

function quizFor(date, key) {
  const D = dayFor(date);
  return {
    d: date,
    no: quizNo(date),
    n: D.n,
    lv: D.lv,
    lab: D.lab || "",
    of: D.of || 4,
    sub: D.sub,
    s: D.s.map((x, i) => norm(x, key, date, i)),
    r: D.r.map((r, j) => ({ t: r.t, b: r.b.map((x, i) => norm(x, key, date, 3 + j * 3 + i)) })),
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

  if (query.runway) return res.status(200).json({ today, ...runwayInfo(today) });

  if (query.list) {
    const days = DAYS.filter((x) => x.d < today)
      .sort((a, b) => (a.d < b.d ? 1 : -1))
      .map((x) => ({ d: x.d, no: quizNo(x.d), n: x.n, lv: x.lv, lab: x.lab || "", of: x.of || 4, sub: x.sub }));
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
  const out = { today, ...quizFor(date, preview ? query.key : "") };
  if (date === today) {
    const r = runwayInfo(today);
    out.runway = { left: r.left, low: r.low };
  }
  return res.status(200).json(out);
}

// SPARE starter set ("Name the film director", level 2), moved out of 2 Dec to make room for the opera round.
// Paste it back into a day's `s: [...]` to reuse it:
// ["Based on a novel by Peter Benchley and released in 1975, ‘Jaws’ is often described as the first summer blockbuster. Which director followed it in 1977 with ‘Close Encounters of the Third Kind’?", "Steven Spielberg", "George Lucas", "Martin Scorsese", "Francis Ford Coppola"],
// ["Adapted from a 1959 novel by Robert Bloch and filmed in black and white, ‘Psycho’ was released in 1960. Which director, who makes a cameo appearance in it, made the film?", "Alfred Hitchcock", "Orson Welles", "Billy Wilder", "Stanley Kubrick"],
// ["In 2020 the film ‘Parasite’ became the first non-English-language winner of the Academy Award for Best Picture. Which South Korean director made it?", "Bong Joon-ho", "Park Chan-wook", "Hirokazu Kore-eda", "Lee Chang-dong"],
