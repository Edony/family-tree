/**
 * Mock data for the design prototypes.
 *
 * One fictional family (the Calloways, three generations) and their memories.
 * Every concept reads from this file, so the three designs can be compared
 * with exactly the same content. Nothing here talks to a backend.
 */
import type { PhotoKey } from "./photos";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type PrivacyLevel =
  | "private"
  | "family"
  | "reveal-on-date"
  | "reveal-after-passing";

export type ProfileKind = "member" | "child" | "remembrance";

export interface Person {
  id: string;
  firstName: string;
  fullName: string;
  /** How the family describes this person, e.g. "Grandmother". */
  role: string;
  born: number;
  died?: number;
  generation: 1 | 2 | 3;
  /** member = has an account, child = profile kept by parents, remembrance = has passed away. */
  profile: ProfileKind;
  photo: PhotoKey;
  /** One warm line shown on profile cards. */
  note: string;
}

export interface MemoryComment {
  authorId: string;
  text: string;
  when: string;
}

export interface Memory {
  id: string;
  title: string;
  /** The date the memory happened (ISO, yyyy-mm-dd). The timeline sorts on this. */
  date: string;
  place: string;
  authorId: string;
  peopleIds: string[];
  privacy: PrivacyLevel;
  /** Extra line for the two "reveal" levels, e.g. when it opens or opened. */
  revealNote?: string;
  /** True while a reveal memory is still closed. Sealed memories show no content. */
  sealed?: boolean;
  cover: PhotoKey;
  /** Further photos shown on the memory page. */
  photos: PhotoKey[];
  excerpt: string;
  story: string[];
  hearts: number;
  comments: MemoryComment[];
  /** When it was added to the family space, in plain words. */
  added: string;
}

/** A couple (or one person) and their children. Used to draw the tree. */
export interface TreeNode {
  partners: string[];
  children: TreeNode[];
}

/* ------------------------------------------------------------------ */
/* Privacy levels                                                      */
/* ------------------------------------------------------------------ */

export const privacyLevels: Record<
  PrivacyLevel,
  { label: string; description: string }
> = {
  private: {
    label: "Private",
    description: "Only you can see it. A place for the things you are not ready to share.",
  },
  family: {
    label: "Family Only",
    description: "Everyone you have invited into your family space can see it. Nobody else.",
  },
  "reveal-on-date": {
    label: "Reveal On Date",
    description: "Sealed until a day you choose, such as an eighteenth birthday or a wedding day.",
  },
  "reveal-after-passing": {
    label: "Reveal After Passing",
    description: "Kept closed for now, and opened for your family after you are gone.",
  },
};

export const privacyOrder: PrivacyLevel[] = [
  "private",
  "family",
  "reveal-on-date",
  "reveal-after-passing",
];

/* ------------------------------------------------------------------ */
/* The family                                                          */
/* ------------------------------------------------------------------ */

export const family = {
  name: "The Calloway family",
  shortName: "Calloway",
  /** The prototypes are frozen on this day so "On this day" always works. */
  today: "2026-11-24",
  /** The person who is "logged in" in the prototypes. */
  currentUserId: "helen",
} as const;

export const people: Person[] = [
  {
    id: "arthur",
    firstName: "Arthur",
    fullName: "Arthur Calloway",
    role: "Grandfather",
    born: 1938,
    died: 2019,
    generation: 1,
    profile: "remembrance",
    photo: "arthur",
    note: "Boatbuilder, early riser, teller of long stories. His memories stay here for all of us.",
  },
  {
    id: "margaret",
    firstName: "Margaret",
    fullName: "Margaret Calloway",
    role: "Grandmother",
    born: 1941,
    generation: 1,
    profile: "member",
    photo: "margaret",
    note: "Maggie to everyone. Keeper of the garden, the recipes and most of the family stories.",
  },
  {
    id: "helen",
    firstName: "Helen",
    fullName: "Helen Reyes",
    role: "Daughter",
    born: 1966,
    generation: 2,
    profile: "member",
    photo: "helen",
    note: "The one who remembers every birthday. Started this family space in 2024.",
  },
  {
    id: "daniel",
    firstName: "Daniel",
    fullName: "Daniel Reyes",
    role: "Son-in-law",
    born: 1964,
    generation: 2,
    profile: "member",
    photo: "daniel",
    note: "Grew up in an apple orchard. Still brings a crate to every family dinner.",
  },
  {
    id: "tom",
    firstName: "Tom",
    fullName: "Tom Calloway",
    role: "Son",
    born: 1971,
    generation: 2,
    profile: "member",
    photo: "tom",
    note: "Took over his father's workshop, and his habit of measuring everything twice.",
  },
  {
    id: "priya",
    firstName: "Priya",
    fullName: "Priya Calloway",
    role: "Daughter-in-law",
    born: 1976,
    generation: 2,
    profile: "member",
    photo: "priya",
    note: "Family photographer. Most of the pictures from the last ten years are hers.",
  },
  {
    id: "sofia",
    firstName: "Sofia",
    fullName: "Sofia Reyes",
    role: "Granddaughter",
    born: 1995,
    generation: 3,
    profile: "member",
    photo: "sofia",
    note: "Asks the grandparents all the questions, and writes down the answers.",
  },
  {
    id: "leo",
    firstName: "Leo",
    fullName: "Leo Calloway",
    role: "Grandson",
    born: 2018,
    generation: 3,
    profile: "child",
    photo: "leo",
    note: "Eight years old. Tom and Priya look after his profile until he is old enough to take it over.",
  },
];

export const tree: TreeNode = {
  partners: ["arthur", "margaret"],
  children: [
    { partners: ["helen", "daniel"], children: [{ partners: ["sofia"], children: [] }] },
    { partners: ["tom", "priya"], children: [{ partners: ["leo"], children: [] }] },
  ],
};

export const generationLabels: Record<1 | 2 | 3, string> = {
  1: "Grandparents",
  2: "Their children",
  3: "Their grandchildren",
};

/* ------------------------------------------------------------------ */
/* Memories                                                            */
/* ------------------------------------------------------------------ */

export const memories: Memory[] = [
  {
    id: "the-dance-1961",
    title: "How I really met your grandmother",
    date: "1961-10-14",
    place: "The Grange Hall, Rockland, Maine",
    authorId: "arthur",
    peopleIds: ["arthur", "margaret"],
    privacy: "reveal-after-passing",
    revealNote: "Recorded by Arthur in 2016. Opened for the family in March 2019.",
    cover: "dance1961",
    photos: [],
    excerpt:
      "Your grandmother has told you for fifty years that I asked her to dance. This is not true.",
    story: [
      "Your grandmother has told you for fifty years that I asked her to dance. This is not true, and now that I am not there to be elbowed in the ribs, I can finally say so.",
      "It was the autumn dance at the Grange Hall in Rockland. I had been standing by the wall for an hour with a cup of punch, working up my courage. She walked straight across the floor, took the cup out of my hand, and said, “Are you going to stand there all night, or are you going to ask me?”",
      "So I asked. It was the bravest thing I ever saw anybody do, and she did it in her sister's shoes, which were a size too small.",
      "I am telling you this so that you know: the best thing that ever happened to me happened because somebody else was brave. Be the one who walks across the floor.",
    ],
    hearts: 9,
    comments: [
      { authorId: "margaret", text: "I did no such thing. (I did.)", when: "March 2019" },
      { authorId: "sofia", text: "I can hear his voice in every line of this. Thank you for leaving it for us, Grandpa.", when: "March 2019" },
      { authorId: "tom", text: "The shoes detail. He never forgot anything.", when: "April 2019" },
    ],
    added: "Opened in March 2019",
  },
  {
    id: "wedding-day-1963",
    title: "The day it rained and nobody minded",
    date: "1963-06-15",
    place: "St. Brigid's Church, Camden, Maine",
    authorId: "margaret",
    peopleIds: ["margaret", "arthur"],
    privacy: "family",
    cover: "wedding1963",
    photos: ["wedding1963b", "wedding1963c"],
    excerpt:
      "It rained from the moment I woke up. My father said that in this family we have never once waited for the weather.",
    story: [
      "It rained from the moment I woke up. My mother stood at the window in her good dress saying it was a bad sign, and my father told her that in this family we have never once waited for the weather.",
      "Arthur was at the church an hour early, which will surprise no one who knew him. His brother said he walked up and down the aisle so many times that the priest asked him to please sit down before he wore a path in the carpet.",
      "I remember very little of the ceremony itself. I remember that his hands were cold. I remember that when we came out through the doors, everyone had opened their umbrellas to make a kind of tunnel for us, and we ran through it laughing like children.",
      "We had sandwiches and a borrowed record player in the parish hall, and we danced until the caretaker turned the lights off. I have been to grander weddings since. I have never been to a happier one.",
      "I am writing this down because my granddaughter asked me what the day was like, and I realised that nobody alive remembers it but me. Now you do too.",
    ],
    hearts: 12,
    comments: [
      { authorId: "sofia", text: "Grandma, I have read this three times. The umbrella tunnel! I never knew.", when: "Yesterday" },
      { authorId: "tom", text: "Dad always claimed he was only forty minutes early. I believe your version.", when: "Yesterday" },
      { authorId: "helen", text: "“We have never once waited for the weather.” That explains a great deal about this family. Thank you for writing it down, Mum.", when: "Today" },
    ],
    added: "Added by Margaret yesterday",
  },
  {
    id: "bringing-helen-home-1966",
    title: "Bringing Helen home",
    date: "1966-11-24",
    place: "The flat above Doyle's Bakery, Camden, Maine",
    authorId: "margaret",
    peopleIds: ["margaret", "arthur", "helen"],
    privacy: "family",
    cover: "helenHome1966",
    photos: [],
    excerpt:
      "We brought you home on a Thursday, wrapped in the yellow blanket your great-grandmother knitted.",
    story: [
      "We brought you home on a Thursday, wrapped in the yellow blanket your great-grandmother knitted before anyone knew whether you would be a boy or a girl.",
      "Your father drove so slowly that a milk truck overtook us. He carried you up the stairs above the bakery as if you were made of glass, and then stood in the middle of the room, not knowing where to put you down.",
      "The whole flat smelled of bread, the way it always did before six in the morning. I have thought ever since that this is why you cannot walk past a bakery without going in.",
    ],
    hearts: 8,
    comments: [
      { authorId: "helen", text: "It is true. I cannot.", when: "2 weeks ago" },
      { authorId: "daniel", text: "I can confirm this. Thirty-four years of evidence.", when: "2 weeks ago" },
    ],
    added: "Added by Margaret 2 weeks ago",
  },
  {
    id: "chestnut-street-1968",
    title: "The house on Chestnut Street",
    date: "1968-05-04",
    place: "14 Chestnut Street, Camden, Maine",
    authorId: "margaret",
    peopleIds: ["margaret", "arthur", "helen"],
    privacy: "family",
    cover: "chestnut1968",
    photos: [],
    excerpt:
      "It had a porch that leaned a little to the left and a kitchen the colour of pea soup.",
    story: [
      "It had a porch that leaned a little to the left and a kitchen the colour of pea soup. The man at the bank called it “a house with potential”, which is what people say when they cannot think of a compliment.",
      "Arthur fixed the porch himself that first summer, one board at a time, in the evenings after work. He painted the kitchen white twice. The green came through both times, so in the end we decided we liked it.",
      "I have lived here for fifty-eight years now. Every one of you learned to walk in this hallway.",
    ],
    hearts: 10,
    comments: [
      { authorId: "tom", text: "The kitchen is still a little bit green if you look at it in the right light.", when: "3 weeks ago" },
      { authorId: "priya", text: "Leo asked me to read this one to him twice. He wants to know which board was the first one.", when: "3 weeks ago" },
    ],
    added: "Added by Margaret 3 weeks ago",
  },
  {
    id: "the-lake-1975",
    title: "The one that got away",
    date: "1975-07-19",
    place: "Megunticook Lake, Maine",
    authorId: "helen",
    peopleIds: ["arthur", "helen", "tom"],
    privacy: "family",
    cover: "lake1975",
    photos: ["lake1975b"],
    excerpt:
      "Dad woke us before the sun was up and handed each of us a sandwich wrapped in wax paper, as if we were going on an expedition.",
    story: [
      "Dad woke us before the sun was up and handed each of us a sandwich wrapped in wax paper, as if we were going on an expedition. In a way we were.",
      "Tom was four and mostly interested in the worms. I was eight and determined to catch something bigger than Dad did. Around ten o'clock my line went tight and the rod bent nearly double. Dad put his hands over mine and said, very quietly, “Slowly now. Let him get tired.”",
      "We never did see that fish. The line snapped and I cried, and Dad told me that the ones that get away are the ones you remember. He was right. I cannot remember a single fish I actually caught.",
    ],
    hearts: 7,
    comments: [
      { authorId: "tom", text: "For the record, the worms were very interesting.", when: "Last month" },
    ],
    added: "Added by Helen last month",
  },
  {
    id: "graduation-1988",
    title: "First in the family",
    date: "1988-05-21",
    place: "University of Maine, Orono",
    authorId: "helen",
    peopleIds: ["helen", "margaret", "arthur"],
    privacy: "family",
    cover: "graduation1988",
    photos: [],
    excerpt:
      "Mum cried through the whole ceremony and Dad pretended he had something in his eye.",
    story: [
      "Mum cried through the whole ceremony and Dad pretended he had something in his eye. Neither of them had finished school. Dad had taken extra shifts at the boatyard for four winters to keep me there.",
      "Afterwards he shook my hand, very formally, as if I were someone important he was meeting for the first time. Then he hugged me so hard that my cap fell off.",
    ],
    hearts: 6,
    comments: [
      { authorId: "margaret", text: "He had nothing in his eye. He cried all the way home as well.", when: "Last month" },
    ],
    added: "Added by Helen last month",
  },
  {
    id: "apple-trees-1992",
    title: "Under the apple trees",
    date: "1992-09-12",
    place: "The Reyes orchard, Hope, Maine",
    authorId: "daniel",
    peopleIds: ["helen", "daniel", "arthur", "margaret", "tom"],
    privacy: "family",
    cover: "wedding1992",
    photos: [],
    excerpt:
      "Helen wanted no aisle, no tent and no speeches. She got two out of three.",
    story: [
      "We were married in my parents' orchard, between two rows of trees my grandfather planted. Helen wanted no aisle, no tent and no speeches. She got two out of three, because nobody has ever stopped Arthur from giving a speech.",
      "He talked for eleven minutes. He told the story of the fish that got away. By the end, half the guests were crying and the other half were hungry.",
      "We still have the crate of apples he gave us that day. Not the apples, of course. The crate.",
    ],
    hearts: 11,
    comments: [
      { authorId: "helen", text: "Eleven minutes. I timed it.", when: "September" },
      { authorId: "sofia", text: "So that is where the crate in the hallway comes from!", when: "September" },
    ],
    added: "Added by Daniel in September",
  },
  {
    id: "sofia-arrives-1995",
    title: "Eleven minutes past midnight",
    date: "1995-03-14",
    place: "Pen Bay Medical Center, Rockport, Maine",
    authorId: "helen",
    peopleIds: ["sofia", "helen", "daniel"],
    privacy: "family",
    cover: "sofia1995",
    photos: [],
    excerpt:
      "You arrived two weeks early, in the middle of the last snowstorm of the winter.",
    story: [
      "You arrived eleven minutes past midnight, two weeks early, in the middle of the last snowstorm of the winter. Your father drove us to the hospital behind a snowplough.",
      "You did not cry at first. You just looked around the room with enormous dark eyes, as if you were checking that everything was in order. You still do that when you walk into a room.",
    ],
    hearts: 9,
    comments: [
      { authorId: "sofia", text: "I do not do that. (I do that.)", when: "March" },
    ],
    added: "Added by Helen in March",
  },
  {
    id: "grandpas-workshop-2003",
    title: "Grandpa's workshop",
    date: "2003-08-09",
    place: "The workshop behind 14 Chestnut Street",
    authorId: "sofia",
    peopleIds: ["arthur", "sofia"],
    privacy: "family",
    cover: "workshop2003",
    photos: [],
    excerpt:
      "I was eight and I wanted to build a birdhouse. Grandpa said, “Then we will build a proper one.”",
    story: [
      "I was eight and I wanted to build a birdhouse. Grandpa said, “Then we will build a proper one,” and for three Saturdays we did. He let me use the real hammer, not the small one.",
      "His workshop smelled of sawdust and pipe tobacco and the oil he rubbed into his tools. He measured everything twice and then let me measure it a third time. When I bent a nail he said, “Good. Now you know what a bent nail looks like.”",
      "The birdhouse is still in Grandma's garden. The roof is crooked. He never fixed it, and I am so glad.",
    ],
    hearts: 14,
    comments: [
      { authorId: "tom", text: "He said the same thing to me about the nail, thirty years earlier. Same hammer, too. It is on my bench now.", when: "2 weeks ago" },
      { authorId: "margaret", text: "A family of wrens moved in again this spring.", when: "2 weeks ago" },
    ],
    added: "Added by Sofia 2 weeks ago",
  },
  {
    id: "fifty-years-2013",
    title: "Fifty years, still dancing in the kitchen",
    date: "2013-06-15",
    place: "14 Chestnut Street, Camden, Maine",
    authorId: "tom",
    peopleIds: ["arthur", "margaret"],
    privacy: "family",
    cover: "anniversary2013",
    photos: [],
    excerpt:
      "We had planned a party at the yacht club. Mum and Dad asked, very politely, if we could have it at home instead.",
    story: [
      "We had planned a party at the yacht club. Mum and Dad thanked us, very politely, and asked if we could have it at home instead.",
      "So we pushed the kitchen table against the wall, the way they did when we were small, and Dad put on the same Nat King Cole record they had danced to in the parish hall in 1963. He was seventy-five and his knees were bad. They danced the whole first side.",
    ],
    hearts: 13,
    comments: [
      { authorId: "priya", text: "I took forty photographs that evening. This is the one from afterwards, when they finally sat down.", when: "June" },
    ],
    added: "Added by Tom in June",
  },
  {
    id: "letter-for-helen-2017",
    title: "For Helen, on your sixtieth birthday",
    date: "2017-10-08",
    place: "Written at the kitchen table, Chestnut Street",
    authorId: "arthur",
    peopleIds: ["arthur", "helen"],
    privacy: "reveal-on-date",
    revealNote: "Sealed by Arthur in 2017. Opened on November 22, 2026, Helen's 60th birthday.",
    cover: "letter2017",
    photos: [],
    excerpt:
      "If this machine has done what Sofia promised it would, you are reading this on your sixtieth birthday.",
    story: [
      "My dear Helen,",
      "If this machine has done what Sofia promised it would, you are reading this on your sixtieth birthday. I am seventy-nine as I write, and I have decided not to assume that I will be there to say it in person. If I am, come and find me, and I will say it again.",
      "On the day we brought you home I was twenty-eight and frightened of everything. I drove so slowly that a milk truck overtook us. I want you to know that I have been that proud, and that frightened, every single day since, and that it has been the great privilege of my life.",
      "You were always the one who kept us together. You remembered the birthdays, you made the telephone calls, you drove up every Sunday. I noticed. I did not say so often enough, so I am saying it now, where you can keep it.",
      "Sixty is not old. I built the porch swing at sixty-one. Go and do something that surprises them.",
      "All my love, always,\nDad",
    ],
    hearts: 0,
    comments: [],
    added: "Opened 2 days ago",
  },
  {
    id: "last-good-afternoon-2019",
    title: "The last good afternoon",
    date: "2019-03-02",
    place: "14 Chestnut Street, Camden, Maine",
    authorId: "helen",
    peopleIds: ["arthur", "helen"],
    privacy: "private",
    cover: "afternoon2019",
    photos: [],
    excerpt:
      "A week before he died, Dad had one clear, bright afternoon. I am keeping this one just for me, at least for now.",
    story: [
      "I am keeping this one just for me, at least for now.",
      "A week before he died, Dad had one clear, bright afternoon. He asked for coffee, which he was not supposed to have, and I made it anyway. We sat by the window and he named every bird at the feeder.",
      "He asked whether the porch needed painting. I said it did. He said, “Well. Don't let Tom do it.” It was the last joke he made, and it was a good one.",
    ],
    hearts: 0,
    comments: [],
    added: "Added by you in 2024",
  },
  {
    id: "tomatoes-2022",
    title: "Grandma teaches Leo about tomatoes",
    date: "2022-05-28",
    place: "Margaret's garden, Chestnut Street",
    authorId: "priya",
    peopleIds: ["margaret", "leo", "priya"],
    privacy: "family",
    cover: "tomatoes2022",
    photos: ["tomatoes2022b"],
    excerpt:
      "Leo was four and convinced that tomatoes came from the shop. Maggie took this very seriously.",
    story: [
      "Leo was four and convinced that tomatoes came from the shop. Maggie took this very seriously. She gave him his own trowel, his own row and his own watering can, and told him that the plants would be listening, so he should speak to them kindly.",
      "He has talked to them every weekend since. In August he ate the first one standing in the garden, juice all down his shirt, and announced that it was the best tomato in the world. It was.",
    ],
    hearts: 15,
    comments: [
      { authorId: "margaret", text: "He has a better touch with them than his father ever did.", when: "Last month" },
      { authorId: "tom", text: "I heard that.", when: "Last month" },
    ],
    added: "Added by Priya last month",
  },
  {
    id: "letter-for-leo-2024",
    title: "For Leo, when you turn eighteen",
    date: "2024-04-12",
    place: "Written at home, on his sixth birthday",
    authorId: "priya",
    peopleIds: ["leo", "priya", "tom"],
    privacy: "reveal-on-date",
    revealNote: "Sealed by Priya and Tom. Opens on April 12, 2036, Leo's 18th birthday.",
    sealed: true,
    cover: "letter2017",
    photos: [],
    excerpt: "This memory is sealed. It will open for Leo and the family on April 12, 2036.",
    story: [],
    hearts: 0,
    comments: [],
    added: "Sealed in April 2024",
  },
  {
    id: "one-table-2025",
    title: "All of us, one table",
    date: "2025-08-16",
    place: "The garden at Chestnut Street",
    authorId: "sofia",
    peopleIds: ["margaret", "helen", "daniel", "tom", "priya", "sofia", "leo"],
    privacy: "family",
    cover: "table2025",
    photos: [],
    excerpt:
      "For the first time in six years, all of us were in the same place on the same day.",
    story: [
      "For the first time in six years, all of us were in the same place on the same day. We carried the kitchen table out into the garden and added two doors on trestles to make it long enough.",
      "Grandma sat at the head. Uncle Tom burned the corn. Leo fell asleep under the table with the dog. Nobody looked at a phone for four hours, except me, to take this.",
      "We left a chair for Grandpa, like we always do.",
    ],
    hearts: 18,
    comments: [
      { authorId: "tom", text: "The corn was caramelised.", when: "August 2025" },
      { authorId: "margaret", text: "The best day of my year. Let us not wait six years again.", when: "August 2025" },
    ],
    added: "Added by Sofia in August 2025",
  },
  {
    id: "eighty-five-candles-2026",
    title: "Eighty-five candles",
    date: "2026-10-11",
    place: "14 Chestnut Street, Camden, Maine",
    authorId: "sofia",
    peopleIds: ["margaret", "leo", "helen", "sofia", "tom", "priya", "daniel"],
    privacy: "family",
    cover: "birthday2026",
    photos: [],
    excerpt:
      "Grandma said she did not want a fuss. We made a fuss.",
    story: [
      "Grandma said she did not want a fuss. We made a fuss. Leo insisted on all eighty-five candles, and Dad stood by with a jug of water, just in case.",
      "She blew them out in three tries and refused to tell us her wish. Then she looked around the table and said, “Actually, I think I already have it.”",
    ],
    hearts: 16,
    comments: [
      { authorId: "margaret", text: "I did not want a fuss. I am very glad you never listen to me.", when: "Last week" },
      { authorId: "priya", text: "Leo counted the candles twice to be sure. Eighty-five, confirmed.", when: "Last week" },
    ],
    added: "Added by Sofia last week",
  },
];

/* ------------------------------------------------------------------ */
/* Home page content                                                   */
/* ------------------------------------------------------------------ */

export const home = {
  /** Most recently added to the family space, newest first. */
  latestIds: [
    "wedding-day-1963",
    "eighty-five-candles-2026",
    "grandpas-workshop-2003",
    "chestnut-street-1968",
    "tomatoes-2022",
    "one-table-2025",
  ],
  onThisDay: {
    memoryId: "bringing-helen-home-1966",
    label: "Sixty years ago today",
  },
  storyPrompt: {
    kicker: "This week's question",
    question: "What was your first home like?",
    hint: "A few sentences is plenty. You can add photos whenever you like.",
    answeredBy: "Margaret has already told hers. Read “The house on Chestnut Street”.",
    answeredMemoryId: "chestnut-street-1968",
  },
  waiting: {
    memoryId: "letter-for-helen-2017",
    title: "A memory is waiting for you",
    text: "Your father sealed a letter for you in 2017, to be opened on your sixtieth birthday. It is ready whenever you are.",
    from: "From Arthur, written October 2017",
  },
} as const;

/** The memory shown at /memory when no id is given. */
export const featuredMemoryId = "wedding-day-1963";
