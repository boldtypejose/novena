// Audio sources. `file` (an MP3 you have the right to use, e.g. "audio/coro.mp3") wins when set.
// Otherwise the YouTube videos are tried in order until one allows embedding.
// start/end are seconds; end: null plays until someone presses stop.
const CORO = { file: null, videos: ["dLUPM2v9QVQ", "u6eFwnBfxcs", "BgM68-_E6jw"], start: 0, end: null };

// Songs listed in js/tiempos.js play our own guitar recordings instead.
// verses: [Spanish, English, isRefrain]
const VILLANCICOS = [
  { id: "tutaina", title: ["Tutaina", "Tutaina"], file: null, videos: ["BQ8VoVg0Lkg"], verses: [
    ["Tutaina, tuturumá,\ntutaina, tuturumaina.\nTutaina, tuturumá, turumá,\ntutaina, tuturumaina.", "Tutaina, tuturumá,\ntutaina, tuturumaina.\nTutaina, tuturumá, turumá,\ntutaina, tuturumaina.", 1],
    ["Los pastores de Belén\nvienen a adorar al Niño;\nla Virgen y San José\nlos reciben con cariño.", "The shepherds of Bethlehem\ncome to adore the Child;\nthe Virgin and Saint Joseph\nwelcome them with love."],
    ["Tres reyes vienen también\ncon incienso, mirra y oro,\na ofrendar a Dios su bien\ncomo el más grande tesoro.", "Three kings are coming too\nwith incense, myrrh and gold,\nto offer God their goods\nas the greatest treasure."],
    ["Vamos todos a cantar\ncon amor y alegría,\nporque acaba de llegar\nde los cielos el Mesías.", "Let us all sing\nwith love and joy,\nfor the Messiah\nhas just come from heaven."],
  ] },
  { id: "anton", title: ["Antón tiruriru", "Antón Tiruriru"], file: null, videos: ["VJ_S-pnpIg4", "hvFgLesxdTg", "mFbzL89fddk"], verses: [
    ["Antón tiruliruliru,\nAntón tiruliruliru,\nJesús al pesebre\nvamos a adorar.", "Antón tiruliruliru,\nAntón tiruliruliru,\nJesus in the manger,\nlet us go and adore.", 1],
    ["Duérmete, Niño chiquito,\nque la noche viene ya;\ncierra pronto tus ojitos,\nque el viento te arrullará.", "Go to sleep, little Child,\nfor the night is coming now;\nclose your little eyes soon,\nand the wind will lull you."],
    ["Duérmete, Niño chiquito,\nque tu madre velará;\ncierra pronto tus ojitos,\nporque la entristecerás.", "Go to sleep, little Child,\nfor your mother will keep watch;\nclose your little eyes soon,\nor you will make her sad."],
  ] },
  { id: "zagalillos", title: ["Zagalillos del valle", "Little Shepherds of the Valley"], file: null, videos: ["flOG1eMHDwE", "MiSnXdIfvDQ", "5_xmeWBqxeA"], verses: [
    ["Zagalillos del valle, venid;\npastorcitos del monte, llegad.\nLa esperanza de un Dios prometido\nya vendrá, ya vendrá, ya vendrá.", "Little shepherds of the valley, come;\nlittle shepherds of the hills, draw near.\nThe hope of a promised God\nsoon will come, soon will come, soon will come.", 1],
    ["La esperanza, la gloria y la dicha\nla tendremos en él, ¿quién lo duda?\nDesdichado de aquel que no acuda\ncon la fe que le debe animar.", "Hope, glory and happiness\nwe shall have in him, who can doubt it?\nUnhappy are those who do not come\nwith the faith that should move them."],
  ] },
  { id: "pastores", title: ["Vamos, pastores, vamos", "Let Us Go, Shepherds"], file: null, videos: ["q7SJBbfa2W0", "ZlZc9MTVqnM", "jP5WI6O7jhU"], verses: [
    ["Vamos, pastores, vamos,\nvamos a Belén,\na ver en aquel Niño\nla gloria del Edén.", "Let us go, shepherds, let us go,\nlet us go to Bethlehem,\nto see in that Child\nthe glory of Eden.", 1],
    ["Ese precioso Niño,\nyo me muero por él;\nsus ojitos me encantan,\nsu boquita también.", "That precious Child,\nI am dying of love for him;\nhis little eyes enchant me,\nand his little mouth too."],
    ["El padre lo acaricia,\nla madre mira en él,\ny los dos, extasiados,\ncontemplan aquel ser.", "His father caresses him,\nhis mother gazes at him,\nand both of them, enraptured,\ncontemplate that being."],
  ] },
  { id: "nanita", title: ["A la nanita nana", "A la Nanita Nana (Lullaby)"], file: null, videos: ["TexJy2rIR7Y", "kJJtutjwrVM", "opn62hyNHYE"], verses: [
    ["A la nanita nana,\nnanita ella, nanita ella,\nmi Jesús tiene sueño,\nbendito sea, bendito sea.", "Hush, hush-a-bye,\nhush-a-bye, hush-a-bye,\nmy Jesus is sleepy,\nblessed be he, blessed be he.", 1],
    ["Fuentecilla que corres\nclara y sonora,\nruiseñor que en la selva\ncantando lloras,\ncallad mientras la cuna\nse balancea.", "Little spring that flows\nclear and murmuring,\nnightingale that in the woods\nweeps as it sings,\nbe still while the cradle\ngently sways."],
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
];
