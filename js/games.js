/* The game shelf (games.html).

   GAMES: one line per game.
     players: [min, max]   mins: [shortest, longest] play time
     weight:  the BoardGameGeek complexity rating, 1 to 5. The page turns it into a label:
              up to 1.5 very light, up to 2 light, up to 3 medium, above that hard
     about:   one plain sentence on what you do in it
     bgg:     the game's BoardGameGeek id (players and times are taken from there,
              except the word games, whose times are Guy's own)
     img:     box image   video: a how-to-play video on YouTube

   GAME_MAP: the star map. A junction has q (the full question), short (its label on the map)
   and a yes and a no branch (the first one has "ways" instead: several answers). A branch is either another junction or a destination:
   { name: "Label on the map", group: "shown before the name on phones", games: ["Title", ...] }, using titles from GAMES.
   The page lays the map out by itself. */
window.GAMES = [
  /* Words and guessing, in teams */
  { title: "Alias", players: [4, 12], mins: [30, 60], weight: 1.25, bgg: 3818,
    img: "https://cf.geekdo-images.com/b5ku0ffAvzeBydiOUDVELw__itemrep/img/uong2oM8DOOVzeOQY0ToM2CMa9U=/fit-in/246x300/filters:strip_icc()/pic451300.jpg",
    video: "https://www.youtube.com/watch?v=-5RpQhQnSHU",
    about: "Explain as many words as you can to your team before the timer runs out, without saying the word itself." },
  { title: "Codenames", players: [2, 8], mins: [30, 60], weight: 1.25, bgg: 178900,
    img: "https://cf.geekdo-images.com/nC6ifPCDnAItwoKSKXVrnw__itemrep@2x/img/aunQPNKfQbrb3ok4ayEhC4osqkc=/fit-in/492x600/filters:strip_icc()/pic8907965.jpg",
    video: "https://www.youtube.com/watch?v=zQVHkl8oQEU",
    about: "Two spymasters give one-word clues that should point their team at several cards at once." },
  { title: "The Chameleon", players: [3, 8], mins: [15, 15], weight: 1.05, bgg: 227072,
    img: "https://cf.geekdo-images.com/-uBkiypUVyRKxNuOI_-ZpQ__itemrep/img/jvv0mLqK_99ftOamm799kL8-Gi8=/fit-in/246x300/filters:strip_icc()/pic3552344.png",
    video: "https://www.youtube.com/watch?v=Tgn2W4KIanY",
    about: "Everyone gives a one-word clue about the secret word, except the Chameleon, who doesn't know it and has to blend in." },
  { title: "Wavelength", players: [2, 12], mins: [15, 30], weight: 1.10, bgg: 262543,
    img: "https://cf.geekdo-images.com/z4fbPdmJg_5yphJEvql4ZA__itemrep@2x/img/SCljMA8gcFjqE3K62EM-8gha20o=/fit-in/492x600/filters:strip_icc()/pic4552862.png",
    video: "https://www.youtube.com/watch?v=MR_ughqNorg",
    about: "One clue places a hidden target on a scale, such as hot to cold, and the team argues about where it sits." },
  { title: "Hues and Cues", players: [3, 10], mins: [30, 45], weight: 1.06, bgg: 302520,
    img: "https://cf.geekdo-images.com/jdR8WW75HkaoHGMTCIx9lA__itemrep@2x/img/T7HPxeqQKsCJzNrb5gxNA-mDD2I=/fit-in/492x600/filters:strip_icc()/pic5390676.jpg",
    video: "https://www.youtube.com/watch?v=emL0VvBnaMQ",
    about: "Describe one exact shade out of 480 in a word or two, and everyone guesses which square you meant." },

  /* Bluffing and hidden roles */
  { title: "Coup", players: [2, 6], mins: [15, 15], weight: 1.41, bgg: 131357,
    img: "https://cf.geekdo-images.com/MWhSY_GOe2-bmlQ2rntSVg__itemrep/img/QRw3T5XGsrRs-QKCSpzwE7nFqOg=/fit-in/246x300/filters:strip_icc()/pic2016054.jpg",
    video: "https://www.youtube.com/watch?v=a8bY3zI9FL4",
    about: "Claim any role you like, and call the bluff when you don't believe someone else's." },
  { title: "Cockroach Poker", players: [2, 6], mins: [20, 20], weight: 1.09, bgg: 11971,
    img: "https://cf.geekdo-images.com/lHadyVLPUQfNz_qV6MMp_Q__itemrep@2x/img/mSYE6mW7amyka11XYBx-i5aGig8=/fit-in/492x600/filters:strip_icc()/pic3218988.jpg",
    video: "https://www.youtube.com/watch?v=jsx0Bwrdoo0",
    about: "Pass a card face down, say what it is, and dare the next player to call it true or false." },
  { title: "Agent Avenue", players: [2, 4], mins: [10, 20], weight: 1.22, bgg: 422732,
    img: "https://cf.geekdo-images.com/qC5YwZANir1Cmg6d-1UUpQ__itemrep@2x/img/caAZbqQoefv6RtvGQvY3THNTZJ0=/fit-in/492x600/filters:strip_icc()/pic8427963.png",
    video: "https://www.youtube.com/watch?v=BrNGWU092Dc",
    about: "Offer two agents, one face up and one face down. Your rival takes one and you keep the other." },
  { title: "One Night Ultimate Werewolf", players: [3, 10], mins: [10, 10], weight: 1.38, bgg: 147949,
    img: "https://cf.geekdo-images.com/rqLju4uaZq-G9z4g91aPPQ__itemrep@2x/img/Z8a4bvO7Pm0fAGeyPQ3-YXHRBhA=/fit-in/492x600/filters:strip_icc()/pic8783294.png",
    video: "https://www.youtube.com/watch?v=XsP6LvZQpLk",
    about: "One night, one vote: roles get swapped while eyes are closed, then everyone has a few minutes to argue about who the werewolf is." },
  { title: "Secret Hitler", players: [5, 10], mins: [45, 45], weight: 1.73, bgg: 188834,
    img: "https://cf.geekdo-images.com/NSHhYZa7alkBYHqKzVwSIQ__itemrep/img/2AjEaWnLpGa_v7YS-Iy07ZyU8R8=/fit-in/246x300/filters:strip_icc()/pic9911416.jpg",
    video: "https://www.youtube.com/watch?v=mbGXIDYdtas",
    about: "Hidden teams pass laws together while trying to work out who is lying about theirs." },
  { title: "Bang!", players: [4, 7], mins: [20, 40], weight: 1.63, bgg: 3955,
    img: "https://cf.geekdo-images.com/_04xA-d-rfygm0c49HE4vA__itemrep@2x/img/y8voqbS1PSXTwdM-hIhQYDNACls=/fit-in/492x600/filters:strip_icc()/pic1170986.jpg",
    video: "https://www.youtube.com/watch?v=dcanu6cwfxc",
    about: "A Wild West shootout where only the Sheriff is known and everyone else hides which side they are on." },
  { title: "Sheriff of Nottingham", players: [3, 5], mins: [60, 60], weight: 1.66, bgg: 157969,
    img: "https://cf.geekdo-images.com/BBgLFKUzr6tcKtlIM2JSFw__itemrep@2x/img/0cqC8CqGw9xJl3yV7Ws6KTCQGEM=/fit-in/492x600/filters:strip_icc()/pic2075830.jpg",
    video: "https://www.youtube.com/watch?v=zp20GPd57Ng",
    about: "Declare what is in your bag, truthfully or not, and bribe the Sheriff when the truth won't do." },

  /* Trading and auctions */
  { title: "High Society", players: [3, 5], mins: [15, 30], weight: 1.48, bgg: 220,
    img: "https://cf.geekdo-images.com/lNRG273h6gkd3szSY3EswQ__itemrep@2x/img/3OOh0Va6o6126Vho1LvZMupff80=/fit-in/492x600/filters:strip_icc()/pic9202764.png",
    video: "https://www.youtube.com/watch?v=59v5WTGZdvc",
    about: "Bid for luxuries, but whoever ends with the least money left is out of the running." },
  { title: "נדל״ן בקטן", players: [3, 6], mins: [30, 30], weight: 1.25, bgg: 172,
    img: "https://cf.geekdo-images.com/dJh9HkZC346NgPTAicJq_A__itemrep@2x/img/wvMylNRaOq0xUo7IEZQ2MFY1T-8=/fit-in/492x600/filters:strip_icc()/pic1513085.jpg",
    video: "https://www.youtube.com/watch?v=OZ0RLgnBp6o",
    about: "Bid for properties in the first half, then sell them for the best cheques in the second." },
  { title: "Jaipur", players: [2, 2], mins: [30, 30], weight: 1.46, bgg: 54043,
    img: "https://cf.geekdo-images.com/_LTujSe_o16nvjDC-J0seA__itemrep@2x/img/Gegca8Y6LO7RuZFDYzRx89KjE6o=/fit-in/492x600/filters:strip_icc()/pic5100947.jpg",
    video: "https://www.youtube.com/watch?v=IuSYx2f_Co4",
    about: "A two-player trading duel: collect sets of goods and sell them before your rival does." },
  { title: "Kuhhandel", players: [3, 5], mins: [45, 45], weight: 1.63, bgg: 1117,
    img: "https://cf.geekdo-images.com/j7k4vyu3nOY0vOlizLznZQ__itemrep@2x/img/cq5pzIJRFVwltGunNneHFsKJO3U=/fit-in/492x600/filters:strip_icc()/pic1068602.jpg",
    video: "https://www.youtube.com/watch?v=MiXGkKOKwN0",
    about: "Auction farm animals, then use hidden money offers to take them off each other." },
  { title: "Bohnanza", players: [3, 7], mins: [45, 45], weight: 1.67, bgg: 11,
    img: "https://cf.geekdo-images.com/pjAJMBAvermX3JR04Iy4qw__itemrep@2x/img/guaaxEgHlwnB1PgHmt2jY5_kKPQ=/fit-in/492x600/filters:strip_icc()/pic9797400.png",
    video: "https://www.youtube.com/watch?v=O_OsVHe5-OE",
    about: "Plant beans from a hand you may not reorder, so you trade all the time to get rid of the wrong ones." },
  { title: "Catan", players: [3, 4], mins: [60, 120], weight: 2.28, bgg: 13,
    img: "https://cf.geekdo-images.com/0XODRpReiZBFUffEcqT5-Q__itemrep@2x/img/81lS9PRn2JwyE4br1l7Z5fgSyFo=/fit-in/492x600/filters:strip_icc()/pic9156909.png",
    video: "https://www.youtube.com/watch?v=8Yj0Y3GKE40",
    about: "Settle an island by collecting and trading resources to build roads, settlements and cities." },

  /* Betting and pushing your luck */
  { title: "Flip 7", players: [3, 18], mins: [20, 20], weight: 1.04, bgg: 420087,
    img: "https://cf.geekdo-images.com/YrQxEB9Ef0kQorRApzG5vQ__itemrep@2x/img/L_9BNzwp1B3BMbwbFhO5OGCAm5Y=/fit-in/492x600/filters:strip_icc()/pic8780246.jpg",
    video: "https://www.youtube.com/watch?v=DR0ANDtozxs",
    about: "Keep flipping cards for points, and lose the round if you flip the same number twice." },
  { title: "Hot Streak", players: [2, 9], mins: [20, 20], weight: 1.22, bgg: 446497,
    img: "https://cf.geekdo-images.com/co36SqyPYlM1QwVW6XSwyQ__itemrep@2x/img/IIaW96snn28XYCsDrAR6FkIxCUw=/fit-in/492x600/filters:strip_icc()/pic8933083.jpg",
    video: "https://www.youtube.com/watch?v=qwtUa2Mevfk",
    about: "Bet on a race between mascots, then help stack the deck that decides how they run." },
  { title: "Camel Up", players: [3, 8], mins: [30, 45], weight: 1.51, bgg: 260605,
    img: "https://cf.geekdo-images.com/qnR2V3YsW963_JaVznBjsw__itemrep@2x/img/V7DdqZ6UqzwaCEc_3BVkvdlylh8=/fit-in/492x600/filters:strip_icc()/pic8584959.jpg",
    video: "https://www.youtube.com/watch?v=5oX4Q7AcpxQ",
    about: "Bet on a camel race where camels stack up and carry each other across the line." },
  { title: "Magical Athlete", players: [2, 6], mins: [30, 30], weight: 1.17, bgg: 454103,
    img: "https://cf.geekdo-images.com/1uW8t9AkuqOF0xjv_sXKgw__itemrep@2x/img/tTDOzC0g3A_Y4U3clbrJsn2IYz0=/fit-in/492x600/filters:strip_icc()/pic9106864.png",
    video: "https://www.youtube.com/watch?v=OXmNWrHc8xw",
    about: "Draft a team of racers with rule-breaking powers, then roll and watch the chaos." },

  /* Playing together against the game */
  { title: "The Gang", players: [3, 6], mins: [20, 20], weight: 1.56, bgg: 411567,
    img: "https://cf.geekdo-images.com/ydwU0FMlRVa6wt8tOu1tgg__itemrep@2x/img/5AcktNDYWfEXow8X0W15hMi8D7o=/fit-in/492x600/filters:strip_icc()/pic7962719.jpg",
    video: "https://www.youtube.com/watch?v=cJa-97kH4o8",
    about: "Cooperative poker: without showing your cards, agree as a table on whose hand is strongest." },
  { title: "Pandemic", players: [2, 4], mins: [45, 45], weight: 2.39, bgg: 30549,
    img: "https://cf.geekdo-images.com/S3ybV1LAp-8SnHIXLLjVqA__itemrep@2x/img/qnS9n-lo85ht2reXk7MsdbgeQfM=/fit-in/492x600/filters:strip_icc()/pic1534148.jpg",
    video: "https://www.youtube.com/watch?v=ojkScPkdgsk",
    about: "Work as one team to cure four diseases before outbreaks overrun the map." },

  /* Quiet building and puzzles */
  { title: "Fishing", players: [3, 5], mins: [40, 60], weight: 1.87, bgg: 419195,
    img: "https://cf.geekdo-images.com/LjqYcVKq6YrQ0rJ4H4Lusg__itemrep@2x/img/hDBMZSUaYrHdyMLR7J7kWEpq6_A=/fit-in/492x600/filters:strip_icc()/pic8149442.png",
    video: "https://www.youtube.com/watch?v=bWii8kGMxzs",
    about: "A trick-taking game where the cards you win become your next hand, and weak hands draw stronger cards." },
  { title: "Splendor", players: [2, 4], mins: [30, 30], weight: 1.77, bgg: 148228,
    img: "https://cf.geekdo-images.com/vNFe4JkhKAERzi4T0Ntwpw__itemrep@2x/img/qDjpnPQ6u7oROPU9dS3c_opVIFc=/fit-in/492x600/filters:strip_icc()/pic8234167.png",
    video: "https://www.youtube.com/watch?v=rue8-jvbc9I",
    about: "Collect gems to buy cards that make every later card cheaper." },
  { title: "Azul", players: [2, 4], mins: [30, 45], weight: 1.77, bgg: 230802,
    img: "https://cf.geekdo-images.com/aPSHJO0d0XOpQR5X-wJonw__itemrep@2x/img/PH6uta5QGxUHg7aZ609yifJQrhY=/fit-in/492x600/filters:strip_icc()/pic6973671.png",
    video: "https://www.youtube.com/watch?v=193R2h2M3Yk",
    about: "Draft coloured tiles to fill a wall pattern, and lose points for the ones you can't place." },
  { title: "Cascadia", players: [1, 4], mins: [30, 45], weight: 1.85, bgg: 295947,
    img: "https://cf.geekdo-images.com/MjeJZfulbsM1DSV3DrGJYA__itemrep@2x/img/jluk2bo_VuQ6kgX2bH9gFI9j0AM=/fit-in/492x600/filters:strip_icc()/pic5100691.jpg",
    video: "https://www.youtube.com/watch?v=w-r_TekunQI",
    about: "Pair habitat tiles with wildlife tokens to build a landscape that scores for both." },
  { title: "Harmonies", players: [1, 4], mins: [30, 45], weight: 2.01, bgg: 414317,
    img: "https://cf.geekdo-images.com/A_XP2_VN3ugyqPhezowB_w__itemrep@2x/img/eRw-ai-NVnY8tRnRrM-IGbHgW4M=/fit-in/492x600/filters:strip_icc()/pic8026369.png",
    video: "https://www.youtube.com/watch?v=9KnVmcKEg7I",
    about: "Stack coloured tokens into landscapes that match the habitats on your animal cards." },
  { title: "Ticket to Ride", players: [2, 5], mins: [30, 60], weight: 1.82, bgg: 9209,
    img: "https://cf.geekdo-images.com/kdWYkW-7AqG63HhqPL6ekA__itemrep@2x/img/nAI08lHzxwXX2mVrNcBms4FEO_o=/fit-in/492x600/filters:strip_icc()/pic8937637.jpg",
    video: "https://www.youtube.com/watch?v=yPGLlaGrShY",
    about: "Collect train cards to claim routes and connect the cities on your secret tickets." },

  /* Added later: Monopoly Deal sits under Deals, Exploding Kittens under Bets, Mandala under Patterns */
  { title: "Monopoly Deal", players: [2, 5], mins: [15, 15], weight: 1.31, bgg: 40398,
    img: "https://cf.geekdo-images.com/XACkCb3JL0uvF6xOn0lRSg__itemrep@2x/img/xpTQraVkDBvipO5AdtwCiT76TCY=/fit-in/492x600/filters:strip_icc()/pic4595026.jpg",
    video: "https://www.youtube.com/watch?v=DAw_EhrbQK0",
    about: "Collect three full property sets from the deck while charging rent and stealing sets from each other." },
  { title: "Exploding Kittens", players: [2, 5], mins: [15, 15], weight: 1.08, bgg: 172225,
    img: "https://cf.geekdo-images.com/N8bL53-pRU7zaXDTrEaYrw__itemrep/img/ON0bQporMQQ9KJlVC2UP8LAa_WI=/fit-in/246x300/filters:strip_icc()/pic2691976.png",
    video: "https://www.youtube.com/watch?v=kAkRKuv5Rts",
    about: "Keep drawing cards and use the rest of your hand to dodge, peek or pass the turn. Draw a kitten and you're out." },
  { title: "Mandala", players: [2, 2], mins: [20, 20], weight: 1.79, bgg: 264241,
    img: "https://cf.geekdo-images.com/FZUJ_Ieaw83mpz1eL-dY_g__itemrep@2x/img/JMrLSE6uCRCh4MbAqXJGcwKupT0=/fit-in/492x600/filters:strip_icc()/pic5056121.jpg",
    video: "https://www.youtube.com/watch?v=3Zhr2qLm8wI",
    about: "A two-player duel: play coloured cards into two shared mandalas, then split what was built between you." },

  /* Solo only */
  { title: "For Northwood!", players: [1, 1], mins: [15, 30], weight: 1.84, bgg: 334590,
    img: "https://cf.geekdo-images.com/3MdUGB8YD_jGTDyfbAnX9Q__itemrep@2x/img/mPdOBaNYYAQvfBbkaLpSfmBjf34=/fit-in/492x600/filters:strip_icc()/pic6763912.png",
    video: "https://www.youtube.com/watch?v=CmulUKI-iMs",
    about: "A solo trick-taking game: visit eight animal rulers and win exactly the number of tricks each one asks for." },

  /* Logic */
  { title: "Turing Machine", players: [1, 4], mins: [20, 20], weight: 2.53, bgg: 356123,
    img: "https://cf.geekdo-images.com/un5yundwtC6q1U9gWTY8Yw__itemrep@2x/img/FC67O35roP85oaXUqtGYUyLXovg=/fit-in/492x600/filters:strip_icc()/pic6883492.png",
    video: "https://www.youtube.com/watch?v=ESGvF8_Q2zA",
    about: "Find the one three-digit code that passes every test, by asking a punch-card machine as few questions as you can." },

  /* Long optimisation */
  { title: "Wingspan", players: [1, 5], mins: [40, 70], weight: 2.48, bgg: 266192,
    img: "https://cf.geekdo-images.com/yLZJCVLlIx4c7eJEWUNJ7w__itemrep@2x/img/veohwKEtFpERbDq7xGMggHqLKX8=/fit-in/492x600/filters:strip_icc()/pic4458123.jpg",
    video: "https://www.youtube.com/watch?v=lgDgcLI2B0U",
    about: "Build an engine of birds across three habitats so each turn does more than the last." },
  { title: "Ark Nova", players: [1, 4], mins: [90, 150], weight: 3.80, bgg: 342942,
    img: "https://cf.geekdo-images.com/SoU8p28Sk1s8MSvoM4N8pQ__itemrep@2x/img/Pr8zSaMINlALYjR0agud0_EFESs=/fit-in/492x600/filters:strip_icc()/pic6293412.jpg",
    video: "https://www.youtube.com/watch?v=9H_kz4RS5T8",
    about: "Plan and build a zoo, juggling five action cards whose strength depends on when you play them." },
];

/* Every group ends in the same last fork: half an hour or less, or longer.
   The split is not hand-picked: a game is "quick" when its longest listed play time is 30 minutes or less. */
var QUICK_MAX = 30;
function quick(group, q, titles) {
  function is(fast) {
    return titles.filter(function (t) {
      var g = window.GAMES.filter(function (x) { return x.title === t; })[0];
      return (g.mins[1] <= QUICK_MAX) === fast;
    });
  }
  return { q: q + " Half an hour or less?", short: group + ": quick?", label: group,
    yes: { group: group, name: "Quick", games: is(true) },
    no: { group: group, name: "Longer", games: is(false) } };
}

/* A game may sit on more than one path (the solo games, and Catan, each sit in two places). */
window.GAME_MAP = {
  /* The first fork is the only one that is not yes or no: "ways" lists its answers.
     a is the label on the map, say is the button, to is the branch. */
  q: "How many are you?", short: "How many?",
  ways: [
    { a: "1", say: "Just me",
      to: quick("Solo", "Playing solo.", ["For Northwood!", "Turing Machine", "Cascadia", "Harmonies", "Wingspan", "Ark Nova"]) },
    /* Only games BoardGameGeek voters rate as best with two. */
    { a: "2", say: "Two",
      to: quick("Two", "For two.", ["Jaipur", "Mandala", "Agent Avenue", "Azul", "Cascadia", "Harmonies", "Ark Nova"]) },
    { a: "3\u20136", say: "3 to 6", to: {
    q: "Do you want a game that is mostly talking?", short: "Talking?",
    yes: {
      q: "Should people lie to each other?", short: "Lying?",
      yes: quick("Bluffs", "Bluffing it is.",
        ["Coup", "Cockroach Poker", "Agent Avenue", "One Night Ultimate Werewolf", "Secret Hitler", "Bang!", "Sheriff of Nottingham"]),
      no: quick("Words", "Words and guessing, in teams.",
        ["Codenames", "The Chameleon", "Hues and Cues", "Alias", "Wavelength"])
    },
    no: {
      q: "Play together, against the game?", short: "Together?",
      yes: quick("Co-op", "One team, then.", ["The Gang", "Pandemic"]),
      no: {
        q: "Do you like to trade, bid and bet? (Play money only.)", short: "Deals & bets?",
        yes: {
          q: "Happy to leave it to luck?", short: "Luck?",
          yes: quick("Bets", "Betting and pushing your luck.",
            ["Flip 7", "Exploding Kittens", "Hot Streak", "Magical Athlete", "Camel Up"]),
          no: quick("Deals", "Trading and auctions.",
            ["Monopoly Deal", "High Society", "נדל״ן בקטן", "Jaipur", "Kuhhandel", "Bohnanza", "Catan"])
        },
        no: {
          q: "Is building something up the point?", short: "Building?",
          yes: {
            q: "An engine that does more every turn?", short: "Engine?",
            yes: quick("Engines", "Engine building.", ["Splendor", "Wingspan", "Ark Nova"]),
            no: {
              q: "All on one shared map, racing for the same spots?", short: "Map?",
              yes: { group: "Maps", name: "Routes", games: ["Ticket to Ride", "Catan"] },
              no: { group: "Tiles", name: "Patterns", games: ["Azul", "Mandala", "Cascadia", "Harmonies"] }
            }
          },
          no: {
            q: "Then it's cards or pure logic. Cards?", short: "Cards?",
            yes: { group: "Cards", name: "Tricks", games: ["Fishing"] },
            no: { group: "Logic", name: "Deduction", games: ["Turing Machine"] }
          }
        }
      }
    } } },
    /* Only games that seat seven or more. */
    { a: "7+", say: "7 or more", to: {
      q: "A big table. Do you want a game that is mostly talking?", short: "Talking?",
      yes: {
        q: "Should people lie to each other?", short: "Lying?",
        yes: { group: "Big", name: "Bluffs", games: ["One Night Ultimate Werewolf", "Secret Hitler", "Bang!"] },
        no: { group: "Big", name: "Words", games: ["The Chameleon", "Wavelength", "Codenames", "Hues and Cues", "Alias"] }
      },
      no: { group: "Big", name: "Bets & trades", games: ["Flip 7", "Hot Streak", "Camel Up", "Bohnanza"] }
    } }
  ]
};
