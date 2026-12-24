// Audio sources. `file` (an MP3 you have the right to use, e.g. "audio/coro.mp3") wins when set.
// Otherwise the YouTube videos are tried in order until one allows embedding.
// start/end are seconds; end: null plays until someone presses stop.
const CORO = { file: "audio/coro.mp3?v=100", videos: ["dLUPM2v9QVQ", "u6eFwnBfxcs", "BgM68-_E6jw"], start: 0, end: null };

// Songs listed in js/tiempos.js play our own guitar recordings instead.
// verses: [Spanish, English, isRefrain]; no verses means the lyrics are under copyright and not shown.
// original: "en" marks songs sung in English, so the Spanish is the translation.
const VILLANCICOS = [
  { id: "tutaina", title: ["Tutaina", "Tutaina"], file: null, videos: ["BQ8VoVg0Lkg"], verses: [
    ["Tutaina, tuturumá,\ntutaina, tuturumaina.\nTutaina, tuturumá, turumá,\ntutaina, tuturumaina.", "Tutaina, tuturumá,\ntutaina, tuturumaina.\nTutaina, tuturumá, turumá,\ntutaina, tuturumaina.", 1],
    ["Los pastores de Belén\nvienen a adorar al Niño;\nla Virgen y San José\nlos reciben con cariño.", "The shepherds of Bethlehem\ncome to adore the Child;\nthe Virgin and Saint Joseph\nwelcome them with love."],
    ["Tres reyes vienen también\ncon incienso, mirra y oro,\na ofrendar a Dios su bien\ncomo el más grande tesoro.", "Three kings are coming too\nwith incense, myrrh and gold,\nto offer God their goods\nas the greatest treasure."],
    ["Vamos todos a cantar\ncon amor y alegría,\nporque acaba de llegar\nde los cielos el Mesías.", "Let us all sing\nwith love and joy,\nfor the Messiah\nhas just come from heaven."],
  ] },
  { id: "anton", title: ["Antón tiruriru", "Antón Tiruriru"], file: null, videos: ["VJ_S-pnpIg4", "hvFgLesxdTg", "mFbzL89fddk"], verses: [
    ["Antón tiruliru liru,\nAntón tirulirulá.\nAntón tiruliru liru,\nAntón tirulirulá.\nJesús al pesebre\nvamos a adorar,\nJesús al pesebre\nvamos a adorar.", "Antón tiruliru liru,\nAntón tirulirulá.\nAntón tiruliru liru,\nAntón tirulirulá.\nJesus in the manger,\nlet us go and adore,\nJesus in the manger,\nlet us go and adore.", 1],
    ["Duérmete, Niño chiquito,\nque la noche viene ya;\ncierra pronto tus ojitos,\nque el viento te arrullará.", "Go to sleep, little Child,\nfor the night is coming now;\nclose your little eyes soon,\nand the wind will lull you."],
    ["Duérmete, Niño chiquito,\nque tu madre velará;\ncierra pronto tus ojitos,\nporque la entristecerás.", "Go to sleep, little Child,\nfor your mother will keep watch;\nclose your little eyes soon,\nor you will make her sad."],
  ] },
  { id: "zagalillos", title: ["Zagalillos del valle", "Little Shepherds of the Valley"], file: null, videos: ["flOG1eMHDwE", "MiSnXdIfvDQ", "5_xmeWBqxeA"], verses: [
    ["Zagalillos del valle, venid;\npastorcitos del monte, llegad.\nLa esperanza de un Dios prometido\nya vendrá, ya vendrá, ya vendrá.", "Little shepherds of the valley, come;\nlittle shepherds of the hills, draw near.\nThe hope of a promised God\nsoon will come, soon will come, soon will come.", 1],
    ["La esperanza, la gloria y la dicha\nla tendremos en él, ¿quién lo duda?\nDesdichado de aquel que no acuda\ncon la fe que le debe animar.", "Hope, glory and happiness\nwe shall have in him, who can doubt it?\nUnhappy are those who do not come\nwith the faith that should move them."],
  ] },
  { id: "pastores", title: ["Vamos, pastores, vamos", "Let Us Go, Shepherds"], file: null, videos: ["q7SJBbfa2W0", "ZlZc9MTVqnM", "jP5WI6O7jhU"], verses: [
    ["Vamos, pastores, vamos,\nvamos a Belén,\na ver en aquel Niño\nla gloria del Edén,\na ver en aquel Niño\nla gloria del Edén.", "Let us go, shepherds, let us go,\nlet us go to Bethlehem,\nto see in that Child\nthe glory of Eden,\nto see in that Child\nthe glory of Eden.", 1],
    ["Ese precioso Niño,\nyo me muero por él;\nsus ojitos me encantan,\nsu boquita también.", "That precious Child,\nI am dying of love for him;\nhis little eyes enchant me,\nand his little mouth too."],
    ["El padre lo acaricia,\nla madre mira en él,\ny los dos, extasiados,\ncontemplan aquel ser.", "His father caresses him,\nhis mother gazes at him,\nand both of them, enraptured,\ncontemplate that being."],
  ] },
  { id: "nanita", title: ["A la nanita nana", "A la Nanita Nana (Lullaby)"], file: null, videos: ["TexJy2rIR7Y", "kJJtutjwrVM", "opn62hyNHYE"], verses: [
    ["A la nanita nana,\nnanita ella, nanita ella,\nmi Jesús tiene sueño,\nbendito sea, bendito sea.", "Hush, hush-a-bye,\nhush-a-bye, hush-a-bye,\nmy Jesus is sleepy,\nblessed be he, blessed be he.", 1],
    ["Fuentecilla que corres\nclara y sonora,\nruiseñor que en la selva\ncantando lloras,\ncallad mientras la cuna\nse balancea,\ncallad mientras la cuna\nse balancea.", "Little spring that flows\nclear and murmuring,\nnightingale that in the woods\nweeps as it sings,\nbe still while the cradle\ngently sways,\nbe still while the cradle\ngently sways."],
  ] },
  { id: "campana", title: ["Campana sobre campana", "Bell upon Bell"], file: null, videos: ["Is9ph9d0RDY", "J--WMyzL8Qk", "iuL_5iY6sc4"], verses: [
    ["Campana sobre campana,\ny sobre campana una,\nasómate a la ventana,\nverás al Niño en la cuna.", "Bell upon bell,\nand upon that bell one more,\ncome to the window\nand see the Child in the cradle."],
    ["Belén, campanas de Belén,\nque los ángeles tocan,\n¿qué nueva me traéis?", "Bethlehem, bells of Bethlehem\nthat the angels ring,\nwhat news do you bring me?", 1],
    ["Recogido tu rebaño,\n¿a dónde vas, pastorcillo?\nVoy a llevar al portal\nrequesón, manteca y vino.", "With your flock gathered in,\nwhere are you going, little shepherd?\nI am taking to the stable\ncurds, butter and wine."],
    ["Campana sobre campana,\ny sobre campana dos,\nasómate a la ventana,\nporque está naciendo Dios.", "Bell upon bell,\nand upon that bell two,\ncome to the window,\nfor God is being born."],
  ] },
  { id: "peces", title: ["Los peces en el río", "The Fish in the River"], file: null, videos: ["kTkRVYw5Ze0"], verses: [
    ["La Virgen se está peinando\nentre cortina y cortina;\nlos cabellos son de oro\ny el peine de plata fina.", "The Virgin is combing her hair\nbetween curtain and curtain;\nher hair is of gold\nand the comb of fine silver."],
    ["Pero mira cómo beben\nlos peces en el río;\npero mira cómo beben\npor ver al Dios nacido.\nBeben y beben\ny vuelven a beber\nlos peces en el río\npor ver a Dios nacer.", "But look how they drink,\nthe fish in the river;\nbut look how they drink\nto see God who is born.\nThey drink and they drink\nand they drink once again,\nthe fish in the river,\nto see God being born.", 1],
    ["La Virgen lava pañales\ny los tiende en el romero;\nlos pajaritos cantando\ny el romero floreciendo.", "The Virgin washes diapers\nand hangs them on the rosemary;\nthe little birds are singing\nand the rosemary is in bloom."],
  ] },
  { id: "noche", title: ["Noche de paz", "Silent Night"], file: null, videos: ["RRho0R-nq6g", "E1zJW_yVHCo", "QDtcTSsmqHE"], verses: [
    ["Noche de paz, noche de amor,\ntodo duerme en derredor.\nEntre los astros que esparcen su luz,\nbella, anunciando al niñito Jesús,\nbrilla la estrella de paz,\nbrilla la estrella de paz.", "Silent night, holy night,\nall is calm, all is bright\nround yon Virgin Mother and Child,\nholy Infant so tender and mild,\nsleep in heavenly peace,\nsleep in heavenly peace."],
    ["Noche de paz, noche de amor,\noye humilde el fiel pastor\ncoros celestes que anuncian salud,\ngracias y glorias en gran plenitud,\npor nuestro buen Redentor,\npor nuestro buen Redentor.", "Silent night, holy night,\nshepherds quake at the sight,\nglories stream from heaven afar,\nheavenly hosts sing Alleluia;\nChrist the Savior is born,\nChrist the Savior is born."],
    ["Noche de paz, noche de amor,\nved qué bello resplandor\nluce en el rostro del niño Jesús,\nen el pesebre, del mundo la luz,\nastro de eterno fulgor,\nastro de eterno fulgor.", "Silent night, holy night,\nSon of God, love's pure light\nradiant beams from thy holy face,\nwith the dawn of redeeming grace,\nJesus, Lord, at thy birth,\nJesus, Lord, at thy birth."],
  ] },
  { id: "burrito", title: ["Mi burrito sabanero", "My Little Donkey from the Savanna"], file: null, videos: ["a6UUzl2QFd4", "_B-GIJ_LQx0", "dP-7Vkpm3mw", "PpBdb9Pq65w", "uztV3JdrAg4"], verses: [] },
  { id: "jingle", original: "en", title: ["Cascabeles", "Jingle Bells"], file: null, videos: [], verses: [
    ["Corriendo por la nieve\nen trineo de un caballo,\nvamos por los campos\nriendo sin parar.\nSuenan los cascabeles\ny alegran el corazón;\nqué divertido es pasear y cantar\nesta noche una canción.", "Dashing through the snow\nin a one-horse open sleigh,\no'er the fields we go,\nlaughing all the way.\nBells on bobtail ring,\nmaking spirits bright;\nwhat fun it is to ride and sing\na sleighing song tonight!"],
    ["Cascabeles, cascabeles,\nsuenen sin parar.\n¡Ay, qué divertido es pasear\nen trineo de un caballo!\nCascabeles, cascabeles,\nsuenen sin parar.\n¡Ay, qué divertido es pasear\nen trineo de un caballo!", "Jingle bells, jingle bells,\njingle all the way!\nOh, what fun it is to ride\nin a one-horse open sleigh, hey!\nJingle bells, jingle bells,\njingle all the way!\nOh, what fun it is to ride\nin a one-horse open sleigh!", 1],
    ["Hoy el suelo es blanco,\nsal mientras seas joven;\nlleva a las muchachas\ny canta esta canción.\nBusca un caballo bayo\nque sepa galopar,\nengánchalo al trineo,\n¡y adelante irás!", "Now the ground is white,\ngo it while you're young,\ntake the girls tonight\nand sing this sleighing song;\njust get a bobtailed bay,\ntwo-forty as his speed,\nhitch him to an open sleigh\nand crack! you'll take the lead."],
  ] },
  { id: "rock", original: "en", title: ["Jingle Bell Rock", "Jingle Bell Rock"], file: null, videos: ["ZnDmmiiFSUU", "Z0ajuTaHBtM", "Q8UYRDsdAo0"], verses: [] },
  { id: "adeste", original: "en", title: ["Venid, fieles todos", "O Come, All Ye Faithful"], file: null, videos: [], verses: [
    ["Venid, fieles todos,\nalegres y triunfantes,\nvenid, venid a Belén.\nVenid a contemplarlo,\nha nacido el Rey de los ángeles.", "O come, all ye faithful,\njoyful and triumphant,\nO come ye, O come ye to Bethlehem.\nCome and behold him,\nborn the King of angels."],
    ["Venid, adorémoslo,\nvenid, adorémoslo,\nvenid, adorémoslo,\na Cristo el Señor.", "O come, let us adore him,\nO come, let us adore him,\nO come, let us adore him,\nChrist the Lord.", 1],
    ["Cantad, coros de ángeles,\ncantad con alegría,\ncantad, moradores del cielo.\nGloria a Dios,\ngloria en las alturas.", "Sing, choirs of angels,\nsing in exultation,\nsing, all ye citizens of heaven above!\nGlory to God,\nall glory in the highest."],
    ["Sí, Señor, te saludamos,\nnacido en esta mañana feliz;\nJesús, a ti sea la gloria;\nVerbo del Padre,\nhecho carne entre nosotros.", "Yea, Lord, we greet thee,\nborn this happy morning;\nJesus, to thee be all glory given;\nWord of the Father,\nnow in flesh appearing."],
  ] },
  { id: "emmanuel", original: "en", title: ["Oh ven, Emmanuel", "O Come, O Come, Emmanuel"], file: null, videos: [], verses: [
    ["Oh ven, oh ven, Emmanuel,\ny rescata al cautivo Israel,\nque llora aquí en triste destierro\nhasta que venga el Hijo de Dios.", "O come, O come, Emmanuel,\nand ransom captive Israel,\nthat mourns in lonely exile here\nuntil the Son of God appear."],
    ["¡Alégrate! ¡Alégrate! Emmanuel\nvendrá a ti, oh Israel.", "Rejoice! Rejoice! Emmanuel\nshall come to thee, O Israel.", 1],
    ["Oh ven, Aurora, ven a alegrar\nnuestras almas con tu llegada;\ndispersa las nubes de la noche\ny ahuyenta las sombras de la muerte.", "O come, thou Dayspring, come and cheer\nour spirits by thine advent here;\ndisperse the gloomy clouds of night,\nand death's dark shadows put to flight."],
    ["Oh ven, Llave de David, ven\ny abre nuestra patria celestial;\nhaz seguro el camino a lo alto\ny cierra la senda del dolor.", "O come, thou Key of David, come,\nand open wide our heavenly home;\nmake safe the way that leads on high,\nand close the path to misery."],
  ] },
];
