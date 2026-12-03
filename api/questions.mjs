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
    lab: D.lab || "",
    of: D.of || 4,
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
  return res.status(200).json({ today, ...quizFor(date, preview ? query.key : "") });
}

// SPARE starter set ("Name the film director", level 2), moved out of 2 Dec to make room for the opera round.
// Paste it back into a day's `s: [...]` to reuse it:
// ["Based on a novel by Peter Benchley and released in 1975, ‘Jaws’ is often described as the first summer blockbuster. Which director followed it in 1977 with ‘Close Encounters of the Third Kind’?", "Steven Spielberg", "George Lucas", "Martin Scorsese", "Francis Ford Coppola"],
// ["Adapted from a 1959 novel by Robert Bloch and filmed in black and white, ‘Psycho’ was released in 1960. Which director, who makes a cameo appearance in it, made the film?", "Alfred Hitchcock", "Orson Welles", "Billy Wilder", "Stanley Kubrick"],
// ["In 2020 the film ‘Parasite’ became the first non-English-language winner of the Academy Award for Best Picture. Which South Korean director made it?", "Bong Joon-ho", "Park Chan-wook", "Hirokazu Kore-eda", "Lee Chang-dong"],
