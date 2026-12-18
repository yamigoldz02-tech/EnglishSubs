// @ts-check
/// <reference path="../modules/types.js" />
/**
 * @file data/irregular-verbs-data.js
 * @description User Irregular Verbs Dataset with Reference Lookup.
 * @AI-SECTION: IRREGULAR_VERBS_DATASET
 */

// Active catalog - contains only verbs added by the user
window.irregularVerbsData = [];

// Built-in English irregular verbs reference dataset (for auto-filling forms and lookups)
window.REFERENCE_IRREGULAR_VERBS = [
  {
    "v1": "be",
    "v2": "was / were",
    "v3": "been",
    "translation": "быть, являться",
    "group": "top30",
    "example": "I have been here for two hours."
  },
  {
    "v1": "have",
    "v2": "had",
    "v3": "had",
    "translation": "иметь, обладать",
    "group": "top30",
    "example": "She had a wonderful dream."
  },
  {
    "v1": "do",
    "v2": "did",
    "v3": "done",
    "translation": "делать, выполнять",
    "group": "top30",
    "example": "He did his homework yesterday."
  },
  {
    "v1": "say",
    "v2": "said",
    "v3": "said",
    "translation": "говорить, сказать",
    "group": "top30",
    "example": "They said everything will be fine."
  },
  {
    "v1": "go",
    "v2": "went",
    "v3": "gone",
    "translation": "идти, ехать",
    "group": "top30",
    "example": "We went to London last summer."
  },
  {
    "v1": "get",
    "v2": "got",
    "v3": "got / gotten",
    "translation": "получать, становиться",
    "group": "top30",
    "example": "I got your message in time."
  },
  {
    "v1": "make",
    "v2": "made",
    "v3": "made",
    "translation": "делать, создавать",
    "group": "top30",
    "example": "She made a delicious cake."
  },
  {
    "v1": "know",
    "v2": "knew",
    "v3": "known",
    "translation": "знать",
    "group": "top30",
    "example": "I knew the answer right away."
  },
  {
    "v1": "think",
    "v2": "thought",
    "v3": "thought",
    "translation": "думать, полагать",
    "group": "top30",
    "example": "We thought about that yesterday."
  },
  {
    "v1": "take",
    "v2": "took",
    "v3": "taken",
    "translation": "брать, взять",
    "group": "top30",
    "example": "He took an umbrella with him."
  },
  {
    "v1": "see",
    "v2": "saw",
    "v3": "seen",
    "translation": "видеть, смотреть",
    "group": "top30",
    "example": "I saw that movie last week."
  },
  {
    "v1": "come",
    "v2": "came",
    "v3": "come",
    "translation": "приходить, приезжать",
    "group": "top30",
    "example": "They came home late at night."
  },
  {
    "v1": "find",
    "v2": "found",
    "v3": "found",
    "translation": "находить, обнаружить",
    "group": "top30",
    "example": "She found her keys under the sofa."
  },
  {
    "v1": "give",
    "v2": "gave",
    "v3": "given",
    "translation": "давать, дарить",
    "group": "top30",
    "example": "He gave me a good piece of advice."
  },
  {
    "v1": "tell",
    "v2": "told",
    "v3": "told",
    "translation": "рассказывать, говорить",
    "group": "top30",
    "example": "She told us an interesting story."
  },
  {
    "v1": "feel",
    "v2": "felt",
    "v3": "felt",
    "translation": "чувствовать",
    "group": "top30",
    "example": "I felt much better after the walk."
  },
  {
    "v1": "become",
    "v2": "became",
    "v3": "become",
    "translation": "становиться",
    "group": "top30",
    "example": "It became cold in the evening."
  },
  {
    "v1": "leave",
    "v2": "left",
    "v3": "left",
    "translation": "уходить, оставлять",
    "group": "top30",
    "example": "The train left five minutes ago."
  },
  {
    "v1": "put",
    "v2": "put",
    "v3": "put",
    "translation": "класть, ставить",
    "group": "top30",
    "example": "Put the book on the table."
  },
  {
    "v1": "mean",
    "v2": "meant",
    "v3": "meant",
    "translation": "значить, иметь в виду",
    "group": "top30",
    "example": "I meant no offense."
  },
  {
    "v1": "keep",
    "v2": "kept",
    "v3": "kept",
    "translation": "держать, хранить",
    "group": "top30",
    "example": "She kept her promise."
  },
  {
    "v1": "let",
    "v2": "let",
    "v3": "let",
    "translation": "позволять, пускать",
    "group": "top30",
    "example": "Let me explain what happened."
  },
  {
    "v1": "begin",
    "v2": "began",
    "v3": "begun",
    "translation": "начинать",
    "group": "top30",
    "example": "The concert began at eight."
  },
  {
    "v1": "show",
    "v2": "showed",
    "v3": "shown",
    "translation": "показывать",
    "group": "top30",
    "example": "He showed me his new pictures."
  },
  {
    "v1": "hear",
    "v2": "heard",
    "v3": "heard",
    "translation": "слышать, услышать",
    "group": "top30",
    "example": "I heard a strange noise."
  },
  {
    "v1": "run",
    "v2": "ran",
    "v3": "run",
    "translation": "бежать, бегать",
    "group": "top30",
    "example": "They ran as fast as they could."
  },
  {
    "v1": "bring",
    "v2": "brought",
    "v3": "brought",
    "translation": "приносить, привозить",
    "group": "top30",
    "example": "She brought some coffee."
  },
  {
    "v1": "write",
    "v2": "wrote",
    "v3": "written",
    "translation": "писать",
    "group": "top30",
    "example": "He wrote an inspiring letter."
  },
  {
    "v1": "sit",
    "v2": "sat",
    "v3": "sat",
    "translation": "сидеть",
    "group": "top30",
    "example": "We sat in the front row."
  },
  {
    "v1": "stand",
    "v2": "stood",
    "v3": "stood",
    "translation": "стоять",
    "group": "top30",
    "example": "He stood by the window."
  },
  {
    "v1": "lose",
    "v2": "lost",
    "v3": "lost",
    "translation": "терять, проигрывать",
    "group": "top60",
    "example": "I lost my favorite pen."
  },
  {
    "v1": "pay",
    "v2": "paid",
    "v3": "paid",
    "translation": "платить, оплачивать",
    "group": "top60",
    "example": "He paid for our dinner."
  },
  {
    "v1": "meet",
    "v2": "met",
    "v3": "met",
    "translation": "встречать, знакомиться",
    "group": "top60",
    "example": "We met at the airport."
  },
  {
    "v1": "set",
    "v2": "set",
    "v3": "set",
    "translation": "устанавливать, ставить",
    "group": "top60",
    "example": "She set the clock on the shelf."
  },
  {
    "v1": "learn",
    "v2": "learnt / learned",
    "v3": "learnt / learned",
    "translation": "учить, узнавать",
    "group": "top60",
    "example": "He learned English in six months."
  },
  {
    "v1": "lead",
    "v2": "led",
    "v3": "led",
    "translation": "вести, руководить",
    "group": "top60",
    "example": "This path led to the river."
  },
  {
    "v1": "understand",
    "v2": "understood",
    "v3": "understood",
    "translation": "понимать",
    "group": "top60",
    "example": "I understood every word."
  },
  {
    "v1": "speak",
    "v2": "spoke",
    "v3": "spoken",
    "translation": "говорить, разговаривать",
    "group": "top60",
    "example": "She spoke very clearly."
  },
  {
    "v1": "read",
    "v2": "read",
    "v3": "read",
    "translation": "читать",
    "group": "top60",
    "example": "I read this book last year."
  },
  {
    "v1": "spend",
    "v2": "spent",
    "v3": "spent",
    "translation": "тратить, проводить (время)",
    "group": "top60",
    "example": "We spent a weekend in Paris."
  },
  {
    "v1": "grow",
    "v2": "grew",
    "v3": "grown",
    "translation": "расти, выращивать",
    "group": "top60",
    "example": "He grew up in a small town."
  },
  {
    "v1": "win",
    "v2": "won",
    "v3": "won",
    "translation": "побеждать, выигрывать",
    "group": "top60",
    "example": "Our team won the championship."
  },
  {
    "v1": "teach",
    "v2": "taught",
    "v3": "taught",
    "translation": "учить, преподавать",
    "group": "top60",
    "example": "She taught mathematics at school."
  },
  {
    "v1": "buy",
    "v2": "bought",
    "v3": "bought",
    "translation": "покупать",
    "group": "top60",
    "example": "I bought fresh bread."
  },
  {
    "v1": "send",
    "v2": "sent",
    "v3": "sent",
    "translation": "посылать, отправлять",
    "group": "top60",
    "example": "He sent me an email."
  },
  {
    "v1": "build",
    "v2": "built",
    "v3": "built",
    "translation": "строить",
    "group": "top60",
    "example": "They built a wooden house."
  },
  {
    "v1": "fall",
    "v2": "fell",
    "v3": "fallen",
    "translation": "падать",
    "group": "top60",
    "example": "The leaves fell from the trees."
  },
  {
    "v1": "cut",
    "v2": "cut",
    "v3": "cut",
    "translation": "резать, стричь",
    "group": "top60",
    "example": "He cut the paper into small pieces."
  },
  {
    "v1": "sell",
    "v2": "sold",
    "v3": "sold",
    "translation": "продавать",
    "group": "top60",
    "example": "She sold her old car."
  },
  {
    "v1": "drive",
    "v2": "drove",
    "v3": "driven",
    "translation": "водить машину, ехать",
    "group": "top60",
    "example": "He drove all night without stopping."
  },
  {
    "v1": "break",
    "v2": "broke",
    "v3": "broken",
    "translation": "ломать, разбивать",
    "group": "top60",
    "example": "Who broke the vase?"
  },
  {
    "v1": "hit",
    "v2": "hit",
    "v3": "hit",
    "translation": "ударять, попадать",
    "group": "top60",
    "example": "The ball hit the wall."
  },
  {
    "v1": "eat",
    "v2": "ate",
    "v3": "eaten",
    "translation": "есть, кушать",
    "group": "top60",
    "example": "We ate apples in the garden."
  },
  {
    "v1": "catch",
    "v2": "caught",
    "v3": "caught",
    "translation": "ловить, поймать",
    "group": "top60",
    "example": "He caught the ball with one hand."
  },
  {
    "v1": "draw",
    "v2": "drew",
    "v3": "drawn",
    "translation": "рисовать, тянуть",
    "group": "top60",
    "example": "She drew a beautiful portrait."
  },
  {
    "v1": "choose",
    "v2": "chose",
    "v3": "chosen",
    "translation": "выбирать",
    "group": "top60",
    "example": "They chose the best option."
  },
  {
    "v1": "fight",
    "v2": "fought",
    "v3": "fought",
    "translation": "бороться, драться",
    "group": "top60",
    "example": "They fought for their freedom."
  },
  {
    "v1": "throw",
    "v2": "threw",
    "v3": "thrown",
    "translation": "бросать, кидать",
    "group": "top60",
    "example": "He threw the ball to me."
  },
  {
    "v1": "wear",
    "v2": "wore",
    "v3": "worn",
    "translation": "носить (одежду)",
    "group": "top60",
    "example": "She wore a black dress."
  },
  {
    "v1": "forget",
    "v2": "forgot",
    "v3": "forgotten",
    "translation": "забывать",
    "group": "top60",
    "example": "Do not forget your passport."
  },
  {
    "v1": "fly",
    "v2": "flew",
    "v3": "flown",
    "translation": "летать",
    "group": "all",
    "example": "Birds flew to the south."
  },
  {
    "v1": "drink",
    "v2": "drank",
    "v3": "drunk",
    "translation": "пить",
    "group": "all",
    "example": "He drank a glass of water."
  },
  {
    "v1": "sing",
    "v2": "sang",
    "v3": "sung",
    "translation": "петь",
    "group": "all",
    "example": "She sang my favorite song."
  },
  {
    "v1": "sleep",
    "v2": "slept",
    "v3": "slept",
    "translation": "спать",
    "group": "all",
    "example": "The baby slept soundly."
  },
  {
    "v1": "swim",
    "v2": "swam",
    "v3": "swum",
    "translation": "плавать",
    "group": "all",
    "example": "We swam in the lake."
  },
  {
    "v1": "wake",
    "v2": "woke",
    "v3": "woken",
    "translation": "будить, просыпаться",
    "group": "all",
    "example": "I woke up at 7 AM."
  },
  {
    "v1": "hide",
    "v2": "hid",
    "v3": "hidden",
    "translation": "прятать, скрывать",
    "group": "all",
    "example": "The cat hid under the bed."
  },
  {
    "v1": "rise",
    "v2": "rose",
    "v3": "risen",
    "translation": "подниматься, вставать",
    "group": "all",
    "example": "The sun rose early today."
  },
  {
    "v1": "ride",
    "v2": "rode",
    "v3": "ridden",
    "translation": "ехать верхом, кататься",
    "group": "all",
    "example": "He rode a bicycle along the coast."
  },
  {
    "v1": "ring",
    "v2": "rang",
    "v3": "rung",
    "translation": "звонить, звенеть",
    "group": "all",
    "example": "The phone rang three times."
  },
  {
    "v1": "shake",
    "v2": "shook",
    "v3": "shaken",
    "translation": "трясти, качать",
    "group": "all",
    "example": "They shook hands warmly."
  },
  {
    "v1": "shine",
    "v2": "shone",
    "v3": "shone",
    "translation": "светить, сиять",
    "group": "all",
    "example": "Stars shone brightly."
  },
  {
    "v1": "shoot",
    "v2": "shot",
    "v3": "shot",
    "translation": "стрелять, снимать (видео)",
    "group": "all",
    "example": "They shot a new movie."
  },
  {
    "v1": "shut",
    "v2": "shut",
    "v3": "shut",
    "translation": "закрывать, захлопывать",
    "group": "all",
    "example": "Shut the door, please."
  },
  {
    "v1": "cost",
    "v2": "cost",
    "v3": "cost",
    "translation": "стоить",
    "group": "all",
    "example": "It cost ten dollars."
  },
  {
    "v1": "hurt",
    "v2": "hurt",
    "v3": "hurt",
    "translation": "болеть, причинять боль",
    "group": "all",
    "example": "My back hurt after the workout."
  },
  {
    "v1": "lend",
    "v2": "lent",
    "v3": "lent",
    "translation": "давать взаймы",
    "group": "all",
    "example": "She lent me her dictionary."
  },
  {
    "v1": "lie",
    "v2": "lay",
    "v3": "lain",
    "translation": "лежать",
    "group": "all",
    "example": "He lay on the grass looking at clouds."
  },
  {
    "v1": "steal",
    "v2": "stole",
    "v3": "stolen",
    "translation": "красть, воровать",
    "group": "all",
    "example": "Someone stole his wallet."
  },
  {
    "v1": "blow",
    "v2": "blew",
    "v3": "blown",
    "translation": "дуть",
    "group": "all",
    "example": "A gentle wind blew from the sea."
  },
  {
    "v1": "bite",
    "v2": "bit",
    "v3": "bitten",
    "translation": "кусать",
    "group": "all",
    "example": "The puppy bit the shoe."
  },
  {
    "v1": "burn",
    "v2": "burnt / burned",
    "v3": "burnt / burned",
    "translation": "гореть, жечь",
    "group": "all",
    "example": "The candle burned out."
  },
  {
    "v1": "freeze",
    "v2": "froze",
    "v3": "frozen",
    "translation": "замерзать, замораживать",
    "group": "all",
    "example": "The lake froze overnight."
  },
  {
    "v1": "hang",
    "v2": "hung",
    "v3": "hung",
    "translation": "вешать, висеть",
    "group": "all",
    "example": "She hung her coat in the hall."
  },
  {
    "v1": "hold",
    "v2": "held",
    "v3": "held",
    "translation": "держать, удерживать",
    "group": "all",
    "example": "He held the door open."
  },
  {
    "v1": "tear",
    "v2": "tore",
    "v3": "torn",
    "translation": "рвать, разрывать",
    "group": "all",
    "example": "He tore the envelope open."
  },
  {
    "v1": "sink",
    "v2": "sank",
    "v3": "sunk",
    "translation": "тонуть, погружаться",
    "group": "all",
    "example": "The ship sank into the ocean."
  },
  {
    "v1": "smell",
    "v2": "smelt / smelled",
    "v3": "smelt / smelled",
    "translation": "пахнуть, нюхать",
    "group": "all",
    "example": "The flowers smelled wonderful."
  },
  {
    "v1": "spell",
    "v2": "spelt / spelled",
    "v3": "spelt / spelled",
    "translation": "писать / произносить по буквам",
    "group": "all",
    "example": "How do you spell your name?"
  },
  {
    "v1": "spill",
    "v2": "spilt / spilled",
    "v3": "spilt / spilled",
    "translation": "проливать, рассыпать",
    "group": "all",
    "example": "She spilt the tea on the carpet."
  },
  {
    "v1": "spoil",
    "v2": "spoilt / spoiled",
    "v3": "spoilt / spoiled",
    "translation": "портить, баловать",
    "group": "all",
    "example": "Rain spoilt our plans for a picnic."
  },
  {
    "v1": "spread",
    "v2": "spread",
    "v3": "spread",
    "translation": "распространять(ся)",
    "group": "all",
    "example": "The news spread rapidly."
  },
  {
    "v1": "spring",
    "v2": "sprang",
    "v3": "sprung",
    "translation": "прыгать, возникать",
    "group": "all",
    "example": "A cat sprang onto the table."
  },
  {
    "v1": "stick",
    "v2": "stuck",
    "v3": "stuck",
    "translation": "приклеивать, застревать",
    "group": "all",
    "example": "The envelope stuck together."
  },
  {
    "v1": "strike",
    "v2": "struck",
    "v3": "struck",
    "translation": "ударять, поражать",
    "group": "all",
    "example": "Lightning struck the old tree."
  },
  {
    "v1": "swear",
    "v2": "swore",
    "v3": "sworn",
    "translation": "клясться, ругаться",
    "group": "all",
    "example": "He swore to tell the truth."
  },
  {
    "v1": "sweep",
    "v2": "swept",
    "v3": "swept",
    "translation": "мести, подметать",
    "group": "all",
    "example": "She swept the kitchen floor."
  },
  {
    "v1": "swing",
    "v2": "swung",
    "v3": "swung",
    "translation": "качать(ся), махать",
    "group": "all",
    "example": "Children swung on the swings."
  },
  {
    "v1": "forgive",
    "v2": "forgave",
    "v3": "forgiven",
    "translation": "прощать",
    "group": "all",
    "example": "She forgave his mistake."
  },
  {
    "v1": "beat",
    "v2": "beat",
    "v3": "beaten",
    "translation": "бить, побеждать",
    "group": "all",
    "example": "His heart beat fast."
  },
  {
    "v1": "bend",
    "v2": "bent",
    "v3": "bent",
    "translation": "гнуть, сгибать(ся)",
    "group": "all",
    "example": "He bent down to pick up the coin."
  },
  {
    "v1": "bet",
    "v2": "bet",
    "v3": "bet",
    "translation": "держать пари, ставить",
    "group": "all",
    "example": "I bet you can not do that."
  },
  {
    "v1": "bind",
    "v2": "bound",
    "v3": "bound",
    "translation": "связывать",
    "group": "all",
    "example": "The book was bound in leather."
  },
  {
    "v1": "bleed",
    "v2": "bled",
    "v3": "bled",
    "translation": "кровоточить",
    "group": "all",
    "example": "His finger bled slightly."
  },
  {
    "v1": "breed",
    "v2": "bred",
    "v3": "bred",
    "translation": "разводить, выращивать",
    "group": "all",
    "example": "They bred sheep on the farm."
  },
  {
    "v1": "burst",
    "v2": "burst",
    "v3": "burst",
    "translation": "взрываться, лопаться",
    "group": "all",
    "example": "The balloon burst with a loud pop."
  },
  {
    "v1": "cast",
    "v2": "cast",
    "v3": "cast",
    "translation": "бросать, отбрасывать",
    "group": "all",
    "example": "The tree cast a long shadow."
  },
  {
    "v1": "cling",
    "v2": "clung",
    "v3": "clung",
    "translation": "цепляться, держаться",
    "group": "all",
    "example": "He clung to hope."
  },
  {
    "v1": "creep",
    "v2": "crept",
    "v3": "crept",
    "translation": "ползти, подкрадываться",
    "group": "all",
    "example": "A spider crept along the ceiling."
  },
  {
    "v1": "deal",
    "v2": "dealt",
    "v3": "dealt",
    "translation": "иметь дело, распределять",
    "group": "all",
    "example": "We dealt with many challenges."
  },
  {
    "v1": "dig",
    "v2": "dug",
    "v3": "dug",
    "translation": "копать, рыть",
    "group": "all",
    "example": "The dog dug a hole in the yard."
  },
  {
    "v1": "flee",
    "v2": "fled",
    "v3": "fled",
    "translation": "спасаться бегством, бежать",
    "group": "all",
    "example": "The thief fled from the police."
  },
  {
    "v1": "forbid",
    "v2": "forbade",
    "v3": "forbidden",
    "translation": "запрещать",
    "group": "all",
    "example": "Smoking is strictly forbidden."
  },
  {
    "v1": "grind",
    "v2": "ground",
    "v3": "ground",
    "translation": "молоть, измельчать",
    "group": "all",
    "example": "He ground coffee beans."
  },
  {
    "v1": "kneel",
    "v2": "knelt",
    "v3": "knelt",
    "translation": "становиться на колени",
    "group": "all",
    "example": "He knelt down before the king."
  },
  {
    "v1": "leap",
    "v2": "leapt / leaped",
    "v3": "leapt / leaped",
    "translation": "прыгать, скакать",
    "group": "all",
    "example": "The deer leapt over the fence."
  },
  {
    "v1": "light",
    "v2": "lit",
    "v3": "lit",
    "translation": "зажигать, освещать",
    "group": "all",
    "example": "She lit the campfire."
  },
  {
    "v1": "shrink",
    "v2": "shrank",
    "v3": "shrunk",
    "translation": "сжиматься, садиться",
    "group": "all",
    "example": "The wool sweater shrank in wash."
  },
  {
    "v1": "slide",
    "v2": "slid",
    "v3": "slid",
    "translation": "скользить",
    "group": "all",
    "example": "The car slid on the icy road."
  },
  {
    "v1": "slit",
    "v2": "slit",
    "v3": "slit",
    "translation": "резать вдоль, делать разрез",
    "group": "all",
    "example": "He slit the envelope carefully."
  },
  {
    "v1": "speed",
    "v2": "sped",
    "v3": "sped",
    "translation": "мчаться, спешить",
    "group": "all",
    "example": "The ambulance sped down the street."
  },
  {
    "v1": "spin",
    "v2": "spun",
    "v3": "spun",
    "translation": "прясть, крутить(ся)",
    "group": "all",
    "example": "The dancer spun around."
  },
  {
    "v1": "split",
    "v2": "split",
    "v3": "split",
    "translation": "разделять(ся), раскалывать",
    "group": "all",
    "example": "They split the bill evenly."
  },
  {
    "v1": "sting",
    "v2": "stung",
    "v3": "stung",
    "translation": "жалить, уколоть",
    "group": "all",
    "example": "A wasp stung him on the arm."
  },
  {
    "v1": "stink",
    "v2": "stank",
    "v3": "stunk",
    "translation": "вонять, дурно пахнуть",
    "group": "all",
    "example": "The garbage stank in the heat."
  },
  {
    "v1": "stride",
    "v2": "strode",
    "v3": "stridden",
    "translation": "шагать большими шагами",
    "group": "all",
    "example": "He strode into the room confidently."
  },
  {
    "v1": "strive",
    "v2": "strove",
    "v3": "striven",
    "translation": "стремиться, стараться",
    "group": "all",
    "example": "We must strive for excellence."
  },
  {
    "v1": "thrust",
    "v2": "thrust",
    "v3": "thrust",
    "translation": "толкать, вонзать",
    "group": "all",
    "example": "He thrust his hands into pockets."
  },
  {
    "v1": "tread",
    "v2": "trod",
    "v3": "trodden",
    "translation": "ступать, наступать",
    "group": "all",
    "example": "Be careful where you tread."
  },
  {
    "v1": "undergo",
    "v2": "underwent",
    "v3": "undergone",
    "translation": "подвергаться, переносить",
    "group": "all",
    "example": "He underwent surgery successfully."
  },
  {
    "v1": "undertake",
    "v2": "undertook",
    "v3": "undertaken",
    "translation": "предпринимать, брать на себя",
    "group": "all",
    "example": "They undertook a risky expedition."
  },
  {
    "v1": "weep",
    "v2": "wept",
    "v3": "wept",
    "translation": "плакать, рыдать",
    "group": "all",
    "example": "She wept with joy."
  },
  {
    "v1": "wind",
    "v2": "wound",
    "v3": "wound",
    "translation": "заводить (часы), виться",
    "group": "all",
    "example": "The road wound through mountains."
  },
  {
    "v1": "withdraw",
    "v2": "withdrew",
    "v3": "withdrawn",
    "translation": "снимать со счета, изымать",
    "group": "all",
    "example": "He withdrew money from ATM."
  },
  {
    "v1": "lay",
    "v2": "laid",
    "v3": "laid",
    "translation": "класть, положить",
    "group": "top60",
    "example": "She laid the book on the table."
  },
  {
    "v1": "dream",
    "v2": "dreamt / dreamed",
    "v3": "dreamt / dreamed",
    "translation": "мечтать, видеть сны",
    "group": "top60",
    "example": "I dreamt about travelling around the world."
  },
  {
    "v1": "feed",
    "v2": "fed",
    "v3": "fed",
    "translation": "кормить",
    "group": "top60",
    "example": "Have you fed the cat yet?"
  },
  {
    "v1": "seek",
    "v2": "sought",
    "v3": "sought",
    "translation": "искать, добиваться",
    "group": "all",
    "example": "They sought shelter from the storm."
  },
  {
    "v1": "bear",
    "v2": "bore",
    "v3": "born / borne",
    "translation": "выдерживать, выносить, рождать",
    "group": "all",
    "example": "She bore the responsibility with dignity."
  },
  {
    "v1": "quit",
    "v2": "quit",
    "v3": "quit",
    "translation": "бросать, прекращать, уходить",
    "group": "top60",
    "example": "He quit smoking two years ago."
  },
  {
    "v1": "prove",
    "v2": "proved",
    "v3": "proven / proved",
    "translation": "доказывать",
    "group": "all",
    "example": "The theory was proven right."
  },
  {
    "v1": "mistake",
    "v2": "mistook",
    "v3": "mistaken",
    "translation": "ошибаться, принимать за другого",
    "group": "all",
    "example": "I mistook him for his brother."
  },
  {
    "v1": "overcome",
    "v2": "overcame",
    "v3": "overcome",
    "translation": "преодолевать",
    "group": "all",
    "example": "She overcame all difficulties."
  },
  {
    "v1": "awake",
    "v2": "awoke",
    "v3": "awoken",
    "translation": "просыпаться, будить",
    "group": "all",
    "example": "He awoke early in the morning."
  },
  {
    "v1": "fit",
    "v2": "fit / fitted",
    "v3": "fit / fitted",
    "translation": "подходить (по размеру)",
    "group": "all",
    "example": "This jacket fits you perfectly."
  },
  {
    "v1": "upset",
    "v2": "upset",
    "v3": "upset",
    "translation": "расстраивать, огорчать",
    "group": "all",
    "example": "The news upset everyone."
  }
];

/**
 * Search irregular verb by V1 first (preventing collisions like "lay" V1 vs "lie" V2),
 * and optionally by V2/V3 forms when v1Only is false.
 * @param {string} word
 * @param {boolean} [v1Only=false]
 * @returns {any|null}
 */
window.findIrregularVerb = function(word, v1Only = false) {
  if (!word || typeof word !== 'string') return null;
  const q = word.trim().toLowerCase();
  if (!q) return null;
  const list = window.irregularVerbsData || [];
  const refList = window.REFERENCE_IRREGULAR_VERBS || [];

  // Pass 1: Exact V1 match always takes priority
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (item && item.v1 && item.v1.toLowerCase() === q) return item;
  }
  for (let i = 0; i < refList.length; i++) {
    const item = refList[i];
    if (item && item.v1 && item.v1.toLowerCase() === q) return item;
  }

  if (v1Only) return null;

  // Pass 2: Match V2 or V3 variants
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item) continue;
    const v2Parts = item.v2 ? item.v2.toLowerCase().split(/\s*[\/,]\s*/) : [];
    if (v2Parts.includes(q)) return item;
    const v3Parts = item.v3 ? item.v3.toLowerCase().split(/\s*[\/,]\s*/) : [];
    if (v3Parts.includes(q)) return item;
  }
  for (let i = 0; i < refList.length; i++) {
    const item = refList[i];
    if (!item) continue;
    const v2Parts = item.v2 ? item.v2.toLowerCase().split(/\s*[\/,]\s*/) : [];
    if (v2Parts.includes(q)) return item;
    const v3Parts = item.v3 ? item.v3.toLowerCase().split(/\s*[\/,]\s*/) : [];
    if (v3Parts.includes(q)) return item;
  }
  return null;
};
