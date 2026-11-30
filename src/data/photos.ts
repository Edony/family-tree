/**
 * Placeholder photographs.
 *
 * Every photo used in the prototypes is listed here, so it is easy to swap
 * them: replace the file in /public/photos (or change `src`), and update the
 * alt text. `width` and `height` are the pixel size of the file. `focus` is
 * an optional CSS object-position that keeps faces in view when a photo is
 * cropped to a different shape.
 *
 * The pictures come from Wikimedia Commons under open licences, and a few
 * from Unsplash under the Unsplash License. They show
 * real people who have nothing to do with this product, so they must be
 * replaced with the client's own or properly licensed photography before
 * anything goes public. Credits and licences are kept next to each photo.
 */

export interface PlaceholderPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  focus?: string;
  credit: string;
  license: string;
  source: string;
}

const library = {
  margaret: {
    src: "/photos/margaret.jpg",
    alt: "Margaret, an older woman with curly silver hair, smiling",
    width: 640,
    height: 779,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Smiling_senior_woman_with_curly_hair_portrait.jpg",
  },
  arthur: {
    src: "/photos/arthur.jpg",
    alt: "Arthur, an older man with grey hair and glasses, smiling",
    width: 640,
    height: 916,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Elderly_couple_reading_a_book_together_at_home.jpg",
  },
  helen: {
    src: "/photos/helen.jpg",
    alt: "Helen, a woman with curly fair hair and glasses, smiling",
    width: 614,
    height: 792,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Older_woman_enjoying_a_video_call_at_home_while_smiling_and_expressing_gratitude.jpg",
  },
  daniel: {
    src: "/photos/daniel.jpg",
    alt: "Daniel, a man with grey hair, a beard and glasses, smiling",
    width: 640,
    height: 774,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Senior_man_holds_book_and_smiles_while_sitting_indoors_in_a_cozy_space_with_brick_walls_and_natural_light.jpg",
  },
  tom: {
    src: "/photos/tom.jpg",
    alt: "Tom, a man with short dark hair and glasses",
    width: 640,
    height: 671,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Middle-aged_man_holding_a_clock_closeup.jpg",
  },
  priya: {
    src: "/photos/priya.jpg",
    alt: "Priya, a woman with dark hair, smiling warmly",
    width: 640,
    height: 832,
    credit: "Yosarian",
    license: "CC BY-SA 2.5",
    source: "https://commons.wikimedia.org/wiki/File:Indian_woman_smiles.jpg",
  },
  sofia: {
    src: "/photos/sofia.jpg",
    alt: "Sofia, a young woman with dark curly hair, smiling",
    width: 640,
    height: 807,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Enjoying_a_warm_beverage_while_listening_to_vinyl_records.jpg",
  },
  leo: {
    src: "/photos/leo.jpg",
    alt: "Leo, a young boy with a big smile",
    width: 640,
    height: 763,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:A_young_child_sits_barefoot_on_a_wooden_stool,_smiling_joyfully_in_a_sunny_outdoor_garden.jpg",
  },
  margaretAtHome: {
    src: "/photos/margaretAtHome.jpg",
    alt: "Margaret sitting in her armchair at home, smiling",
    width: 1800,
    height: 2697,
    focus: "40% 18%",
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Smiling_senior_woman_with_curly_hair_portrait.jpg",
  },
  dance1961: {
    src: "/photos/dance1961.jpg",
    alt: "A young couple dancing close at a dance hall, black and white",
    width: 1800,
    height: 2586,
    focus: "45% 22%",
    credit: "Fortepan, photo 50718",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Dance,_double_portrait,_woman,_smile,_man,_wrist_watch_Fortepan_50718.jpg",
  },
  wedding1963: {
    src: "/photos/wedding1963.jpg",
    alt: "A bride and groom smiling in the back of a car on their wedding day, black and white",
    width: 1800,
    height: 1304,
    focus: "50% 40%",
    credit: "Fortepan, photo 104946",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Wedding_photography_1948,_Hungary_Fortepan_104946.jpg",
  },
  wedding1963b: {
    src: "/photos/wedding1963b.jpg",
    alt: "The bride and groom walking away from the church, black and white",
    width: 1600,
    height: 2332,
    focus: "50% 40%",
    credit: "Fortepan, photo 61798",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Wedding_ceremony,_bride_Fortepan_61798.jpg",
  },
  wedding1963c: {
    src: "/photos/wedding1963c.jpg",
    alt: "The wedding ceremony seen from the back of the hall, black and white",
    width: 1600,
    height: 1600,
    credit: "Fortepan, photo 87119",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Wedding_ceremony,_bride,_groom,_photography,_registrat_Fortepan_87119.jpg",
  },
  helenHome1966: {
    src: "/photos/helenHome1966.jpg",
    alt: "A mother holding her newborn baby and smiling down at her, black and white",
    width: 1800,
    height: 1866,
    focus: "50% 35%",
    credit: "Fortepan, photo 94336",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Double_portrait,_mother,_newborn,_balcony_Fortepan_94336.jpg",
  },
  chestnut1968: {
    src: "/photos/chestnut1968.jpg",
    alt: "A young mother and father holding their baby outdoors in the sunshine, 1960s colour photograph",
    width: 1800,
    height: 1200,
    focus: "50% 45%",
    credit: "Photo inhereited by Infrogmation of New Orleans. Please credit \"Family photos of",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Arizona_Kodacrhome_May_1961_-_mother_father_and_baby.jpg",
  },
  lake1975: {
    src: "/photos/lake1975.jpg",
    alt: "Two children sitting on an upturned rowing boat among the reeds, black and white",
    width: 1800,
    height: 1641,
    focus: "48% 40%",
    credit: "Fortepan, photo 18558",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Children,_1954_Fortepan_18558.jpg",
  },
  lake1975b: {
    src: "/photos/lake1975b.jpg",
    alt: "A father fishing at the water's edge with a child beside him, sepia photograph",
    width: 1600,
    height: 1643,
    credit: "Fortepan, photo 83760",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Fishing_Fortepan_83760.jpg",
  },
  graduation1988: {
    src: "/photos/graduation1988.jpg",
    alt: "A graduate in cap and gown being hugged tightly by her family",
    width: 1800,
    height: 2700,
    focus: "50% 28%",
    credit: "U.S. Marine Corps photo by Lance Cpl. Brody Robertson",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:MCCS_holds_graduation_ceremony_for_service_members_and_their_families_(9057104).jpg",
  },
  wedding1992: {
    src: "/photos/wedding1992.jpg",
    alt: "A bride and groom standing with their family on the wedding day, black and white",
    width: 1800,
    height: 2788,
    focus: "50% 35%",
    credit: "Adriana Saraceanu",
    license: "Unsplash License",
    source: "https://unsplash.com/photos/wedding-portrait-of-a-family-with-five-people-SnGUcY648lQ",
  },
  sofia1995: {
    src: "/photos/sofia1995.jpg",
    alt: "A newborn baby's feet resting in a parent's hands",
    width: 1800,
    height: 1197,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Tender_moment_between_a_parent_and_baby_holding_hands.jpg",
  },
  workshop2003: {
    src: "/photos/workshop2003.jpg",
    alt: "An older man with grey hair, working on a piece of carved wood with his hands",
    width: 1800,
    height: 1125,
    focus: "45% 40%",
    credit: "Vivek",
    license: "Unsplash License",
    source: "https://unsplash.com/photos/a-person-cutting-food-on-a-table-bgtoruICsE8",
  },
  anniversary2013: {
    src: "/photos/anniversary2013.jpg",
    alt: "An older couple sitting close together on the sofa with their coffee, laughing",
    width: 1900,
    height: 1264,
    focus: "55% 30%",
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Elderly_couple_enjoys_coffee_together_in_a_cozy_living_room.jpg",
  },
  letter2017: {
    src: "/photos/letter2017.jpg",
    alt: "Two hands resting on the keys of an old typewriter",
    width: 1800,
    height: 1197,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Hands_on_an_old_typewriter_closeup.jpg",
  },
  afternoon2019: {
    src: "/photos/afternoon2019.jpg",
    alt: "An older man with white hair sitting at home in a dark red cardigan, hands folded",
    width: 1800,
    height: 2718,
    focus: "50% 40%",
    credit: "Pietro Schellino",
    license: "Unsplash License",
    source: "https://unsplash.com/photos/man-in-red-and-black-jacket-sitting-on-black-couch-4GZhfxdVML4",
  },
  tomatoes2022: {
    src: "/photos/tomatoes2022.jpg",
    alt: "A grandmother and a small child planting seedlings together in a garden",
    width: 1800,
    height: 1200,
    focus: "60% 70%",
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Two_adults_and_a_child_dig_and_plant_seeds_in_a_garden_greenhouse.jpg",
  },
  tomatoes2022b: {
    src: "/photos/tomatoes2022b.jpg",
    alt: "A child watering young tomato plants with an orange watering can",
    width: 1600,
    height: 1067,
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Child_waters_tomato_plants_with_orange_watering_can_in_garden.jpg",
  },
  table2025: {
    src: "/photos/table2025.jpg",
    alt: "A family of three generations sharing a meal at the table, passing the dishes and laughing",
    width: 1800,
    height: 1200,
    focus: "50% 40%",
    credit: "National Cancer Institute",
    license: "Unsplash License",
    source: "https://unsplash.com/photos/group-of-person-eating-indoors-cfGG0niafjc",
  },
  birthday2026: {
    src: "/photos/birthday2026.jpg",
    alt: "An older woman smiling beside a tall birthday cake with balloons behind her",
    width: 1800,
    height: 1350,
    focus: "50% 35%",
    credit: "PoloX Hernandez",
    license: "Unsplash License",
    source: "https://unsplash.com/photos/woman-wearing-purple-floral-long-sleeved-dress-besides-4-layer-cake-itGcCnMWPpQ",
  },
  childReading: {
    src: "/photos/childReading.jpg",
    alt: "A young boy lying on the sofa by the window, absorbed in a book",
    width: 1800,
    height: 1202,
    focus: "60% 50%",
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Little_boy_playing_games_on_smartphone.jpg",
  },
  walk: {
    src: "/photos/walk.jpg",
    alt: "A grandfather and his small granddaughter walking hand in hand through a field",
    width: 1800,
    height: 2696,
    focus: "50% 55%",
    credit: "Shixart1985",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Little_girl_playing_with_grandfather_outdoor_in_the_park.jpg",
  },
} satisfies Record<string, PlaceholderPhoto>;

export const photos: Record<PhotoKey, PlaceholderPhoto> = {
  ...library,
  // The landing page reuses photos from the album. Point these at other
  // entries, or at new files, to change the landing page imagery.
  hero: library.anniversary2013,
  landingChildren: library.childReading,
  landingGrandparents: library.margaretAtHome,
  landingClosing: library.walk,
};

export type PhotoKey = keyof typeof library | "hero" | "landingChildren" | "landingGrandparents" | "landingClosing";
