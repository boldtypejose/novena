// Each entry is a pair [Spanish, English]; pairs are shown level with each other.
// {r: [...]} is a rubric: an instruction, not a text to be read aloud.
const ORACIONES = {
  inicio: {
    title: ["Oración para todos los días", "Prayer for every day"],
    body: [
      { r: ["Todos hacen la señal de la cruz.", "Everyone makes the sign of the cross."] },
      ["En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.", "In the name of the Father, and of the Son, and of the Holy Spirit. Amen."],
      ["Benignísimo Dios de infinita caridad, que tanto amasteis a los hombres, que les disteis en vuestro Hijo la prenda de vuestro amor, para que hecho hombre en las entrañas de una Virgen naciese en un pesebre para nuestra salud y remedio;", "Most kind God of infinite charity, who so loved humankind that you gave us, in your Son, the pledge of your love, so that, made man in the womb of a Virgin, he might be born in a manger for our health and salvation:"],
      ["yo, en nombre de todos los mortales, os doy infinitas gracias por tan soberano beneficio.", "I, in the name of all people, give you infinite thanks for so great a gift."],
      ["En retorno de él os ofrezco la pobreza, humildad y demás virtudes de vuestro Hijo humanado,", "In return for it I offer you the poverty, humility and other virtues of your Son made man,"],
      ["suplicándoos por sus divinos méritos, por las incomodidades en que nació y por las tiernas lágrimas que derramó en el pesebre,", "begging you, by his divine merits, by the hardships in which he was born and by the tender tears he shed in the manger,"],
      ["que dispongáis nuestros corazones con humildad profunda, con amor encendido, con total desprecio de todo lo terreno, para que Jesús recién nacido tenga en ellos su cuna y more eternamente. Amén.", "to prepare our hearts with deep humility, with burning love and with complete disregard for all earthly things, so that the newborn Jesus may find in them his cradle and dwell there forever. Amen."],
      { r: ["Se reza tres veces el Gloria.", "Pray the Glory Be three times."] },
      ["Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.", "Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen."],
    ],
  },
  virgen: {
    title: ["Oración a la Santísima Virgen", "Prayer to the Blessed Virgin"],
    body: [
      ["Soberana María, que por vuestras grandes virtudes y especialmente por vuestra humildad, merecisteis que todo un Dios os escogiese por madre suya,", "Sovereign Mary, who by your great virtues, and above all by your humility, deserved that God himself should choose you as his mother,"],
      ["os suplico que vos misma preparéis y dispongáis mi alma, y la de todos los que en este tiempo hiciesen esta novena, para el nacimiento espiritual de vuestro adorado Hijo.", "I beg you to prepare and make ready my soul, and the souls of all who pray this novena at this time, for the spiritual birth of your beloved Son."],
      ["¡Oh dulcísima madre!, comunicadme algo del profundo recogimiento y divina ternura con que lo aguardasteis vos,", "O sweetest mother, share with me something of the deep recollection and divine tenderness with which you awaited him,"],
      ["para que nos hagáis menos indignos de verle, amarle y adorarle por toda la eternidad. Amén.", "that you may make us less unworthy to see him, love him and adore him for all eternity. Amen."],
      { r: ["Se reza nueve veces el Avemaría.", "Pray the Hail Mary nine times."] },
      ["Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús.", "Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus."],
      ["Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.", "Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen."],
    ],
  },
  jose: {
    title: ["Oración a San José", "Prayer to Saint Joseph"],
    body: [
      ["¡Oh santísimo José, esposo de María y padre adoptivo de Jesús! Infinitas gracias doy a Dios porque os escogió para tan soberanos misterios y os adornó con todos los dones proporcionados a tan excelente grandeza.", "O most holy Joseph, husband of Mary and adoptive father of Jesus! I give infinite thanks to God because he chose you for such sovereign mysteries and adorned you with every gift suited to such greatness."],
      ["Os ruego, por el amor que tuvisteis al Divino Niño, me abracéis en fervorosos deseos de verle y recibirle sacramentalmente, mientras en su divina esencia le vea y le goce en el cielo. Amén.", "I ask you, by the love you had for the Divine Child, to set me aflame with fervent desire to see him and receive him in the sacrament, until I see and enjoy him in his divine essence in heaven. Amen."],
      { r: ["Se reza un Padrenuestro, un Avemaría y un Gloria.", "Pray one Our Father, one Hail Mary and one Glory Be."] },
      ["Padre nuestro, que estás en el cielo, santificado sea tu nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo.", "Our Father, who art in heaven, hallowed be thy name; thy kingdom come, thy will be done on earth as it is in heaven."],
      ["Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.", "Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen."],
      ["Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.", "Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen."],
      ["Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.", "Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen."],
    ],
  },
  nino: {
    title: ["Oración al Niño Jesús", "Prayer to the Child Jesus"],
    body: [
      ["Acordaos, ¡oh dulcísimo Niño Jesús!, que dijisteis a la venerable Margarita del Santísimo Sacramento, y en persona suya a todos vuestros devotos, estas palabras tan consoladoras para nuestra pobre humanidad agobiada y doliente:", "Remember, O sweetest Child Jesus, that you said to the venerable Margaret of the Blessed Sacrament, and through her to all who are devoted to you, these words so consoling to our poor, burdened and suffering humanity:"],
      ["«Todo lo que quieras pedir, pídelo por los méritos de mi infancia, y nada te será negado».", "“Whatever you wish to ask, ask it through the merits of my childhood, and nothing will be denied you.”"],
      ["Llenos de confianza en vos, ¡oh Jesús!, que sois la misma verdad, venimos a exponeros toda nuestra miseria.", "Full of trust in you, O Jesus, who are truth itself, we come to lay before you all our misery."],
      ["Ayudadnos a llevar una vida santa, para conseguir una eternidad bienaventurada. Concedednos, por los méritos infinitos de vuestra infancia, la gracia de la cual necesitamos tanto.", "Help us to lead a holy life, so that we may reach a blessed eternity. Grant us, through the infinite merits of your childhood, the grace we need so much."],
      { r: ["Cada uno pide en silencio la gracia que desea.", "Each person silently asks for the grace they desire."] },
      ["Nos entregamos a vos, ¡oh Niño omnipotente!, seguros de que no quedará frustrada nuestra esperanza, y de que, en virtud de vuestra divina promesa, acogeréis y despacharéis favorablemente nuestra súplica. Amén.", "We give ourselves to you, O all-powerful Child, certain that our hope will not be disappointed and that, by virtue of your divine promise, you will receive and favorably answer our plea. Amen."],
      ["En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.", "In the name of the Father, and of the Son, and of the Holy Spirit. Amen."],
    ],
  },
};

const GOZOS = {
  title: ["Gozos", "Gozos (Joyful verses)"],
  response: ["Dulce Jesús mío,\nmi Niño adorado,\n¡ven a nuestras almas!\n¡Ven, no tardes tanto!", "My sweet Jesus,\nmy beloved Child,\ncome to our souls!\nCome, do not delay!"],
  chorus: ["Ven, ven, ven,\nven a nuestras almas, Jesús.\nVen, ven, ven, ven,\nven a nuestras almas, Jesús.\nVen, ven a nuestras almas,\nno tardes tanto,\nno tardes tanto,\nJesús, ven, ven.", "Come, come, come,\ncome to our souls, Jesus.\nCome, come, come, come,\ncome to our souls, Jesus.\nCome, come to our souls,\ndo not delay,\ndo not delay,\nJesus, come, come."],
  verses: [
    ["¡Oh, Sapiencia suma\ndel Dios soberano,\nque a infantil alcance\nte rebajas sacro!\n¡Oh, Divino Niño,\nven para enseñarnos\nla prudencia que hace\nverdaderos sabios!", "O highest Wisdom\nof the sovereign God,\nwho humble yourself\nto the reach of a child!\nO Divine Child,\ncome to teach us\nthe prudence that makes\npeople truly wise!"],
    ["¡Oh, Adonai potente,\nque a Moisés hablando,\nde Israel al pueblo\ndisteis los mandatos!\n¡Ah, ven prontamente\npara rescatarnos,\ny que un niño débil\nmuestre fuerte brazo!", "O mighty Adonai,\nwho, speaking to Moses,\ngave your commandments\nto the people of Israel!\nAh, come quickly\nto rescue us,\nand let a frail child\nshow a strong arm!"],
    ["¡Oh, raíz sagrada\nde Jesé, que en lo alto\npresentas al orbe\ntu fragante nardo!\n¡Dulcísimo Niño,\nque has sido llamado\nLirio de los valles,\nBella flor del campo!", "O sacred root\nof Jesse, who on high\npresent to the world\nyour fragrant blossom!\nSweetest Child,\nyou who have been called\nLily of the valleys,\nFair flower of the field!"],
    ["¡Llave de David\nque abre al desterrado\nlas cerradas puertas\ndel regio palacio!\n¡Sácanos, oh Niño,\ncon tu blanca mano,\nde la cárcel triste\nque labró el pecado!", "Key of David,\nthat opens to the exile\nthe closed gates\nof the royal palace!\nLead us, O Child,\nwith your pure hand,\nout of the sad prison\nthat sin has built!"],
    ["¡Oh, lumbre de Oriente,\nsol de eternos rayos,\nque entre las tinieblas\ntu esplendor veamos!\n¡Niño tan precioso,\ndicha del cristiano,\nluzca la sonrisa\nde tus dulces labios!", "O light of the East,\nsun of eternal rays,\nmay we see your splendor\nin the midst of darkness!\nChild so precious,\njoy of the Christian,\nlet the smile shine\nfrom your sweet lips!"],
    ["¡Espejo sin mancha,\nSanto de los santos,\nsin igual imagen\ndel Dios soberano!\n¡Borra nuestras culpas,\nsalva al desterrado\ny, en forma de niño,\nda al mísero amparo!", "Mirror without stain,\nHoly of holies,\npeerless image\nof the sovereign God!\nWipe away our faults,\nsave the exile\nand, in the form of a child,\ngive shelter to the wretched!"],
    ["¡Rey de las naciones,\nEmmanuel preclaro,\nde Israel anhelo,\nPastor del rebaño!\n¡Niño que apacientas\ncon suave cayado\nya la oveja arisca,\nya el cordero manso!", "King of the nations,\nillustrious Emmanuel,\nlonging of Israel,\nShepherd of the flock!\nChild who tend\nwith a gentle staff\nnow the unruly sheep,\nnow the meek lamb!"],
    ["¡Ábranse los cielos\ny llueva de lo alto\nbienhechor rocío\ncomo riego santo!\n¡Ven, hermoso Niño,\nven, Dios humanado!\n¡Luce, hermosa estrella!\n¡Brota, flor del campo!", "Let the heavens open\nand rain from on high\na kindly dew,\nlike holy water!\nCome, beautiful Child,\ncome, God made man!\nShine, lovely star!\nBloom, flower of the field!"],
    ["¡Ven, que ya María\npreviene sus brazos,\ndo su Niño vean\nen tiempo cercano!\n¡Ven, que ya José,\ncon anhelo sacro,\nse dispone a hacerse\nde tu amor sagrario!", "Come, for Mary now\nmakes ready her arms,\nwhere her Child will be seen\nin a time close at hand!\nCome, for Joseph now,\nwith holy longing,\nprepares to become\nthe shrine of your love!"],
    ["¡Del débil auxilio,\ndel doliente amparo,\nconsuelo del triste,\nluz del desterrado!\n¡Vida de mi vida,\nmi dueño adorado,\nmi constante amigo,\nmi divino hermano!", "Help of the weak,\nshelter of the suffering,\ncomfort of the sad,\nlight of the exile!\nLife of my life,\nmy beloved Lord,\nmy constant friend,\nmy divine brother!"],
    ["¡Véante mis ojos,\nde ti enamorados!\n¡Bese ya tus plantas!\n¡Bese ya tus manos!\n¡Prosternado en tierra,\nte tiendo los brazos,\ny aún más que mis frases\nte dice mi llanto!", "May my eyes see you,\nin love with you!\nLet me kiss your feet!\nLet me kiss your hands!\nKneeling on the ground,\nI hold out my arms to you,\nand more than my words\nmy weeping tells you!"],
    ["¡Ven, Salvador nuestro,\npor quien suspiramos,\nven a nuestras almas,\nven, no tardes tanto!", "Come, our Savior,\nfor whom we long,\ncome to our souls,\ncome, do not delay!"],
  ],
};
