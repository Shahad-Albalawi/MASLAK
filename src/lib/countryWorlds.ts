// The miniature world for each country: its places (unlocked by studying there), souvenirs and atmosphere.
// Five countries are hand-made; any other country gets a city island coloured from its code.

export type PlaceKind =
  | "kingdomTower" | "diriyah" | "elephantRock" | "fountain"
  | "pyramids" | "sphinx" | "karnak" | "felucca"
  | "colosseum" | "pisa" | "venice" | "cinqueTerre"
  | "fuji" | "torii" | "pagoda" | "sakuraGarden"
  | "matterhorn" | "chalets" | "lakeJet" | "mountainTrain"
  | "downtown" | "park" | "harbour";

export type WorldPlace = { id: string; kind: PlaceKind; name: string; city: string; souvenir: string; note: string };
export type Particles = "petals" | "snow" | "dust" | "none";
export type CountryWorld = {
  code: string; name: string; tagline: string;
  ground: string; side: string; deco: "palms" | "cypress" | "sakura" | "pines" | "trees";
  sky: [string, string]; accent: string; particles: Particles;
  places: WorldPlace[];
};

export const WORLDS: Record<string, CountryWorld> = {
  SA: {
    code: "SA", name: "السعودية", tagline: "رمال ذهبية، ونخيل، ومدن تلامس السماء",
    ground: "#E2B97A", side: "#B98A52", deco: "palms", sky: ["#FBD9A5", "#F3A86B"], accent: "#C9741A", particles: "dust",
    places: [
      { id: "kingdom", kind: "kingdomTower", name: "برج المملكة", city: "الرياض", souvenir: "فنجان قهوة عربية", note: "قوسه العلوي من أشهر معالم الرياض." },
      { id: "turaif", kind: "diriyah", name: "حي الطريف", city: "الدرعية", souvenir: "نقش من الطين النجدي", note: "مبانٍ طينية على الطراز النجدي، مسجّلة في التراث العالمي." },
      { id: "elephant", kind: "elephantRock", name: "جبل الفيل", city: "العُلا", souvenir: "حجر رملي صغير", note: "صخرة رملية شكّلتها الرياح على هيئة فيل." },
      { id: "fountain", kind: "fountain", name: "نافورة الملك فهد", city: "جدة", souvenir: "صدفة من البحر الأحمر", note: "من أعلى النوافير في العالم، على كورنيش جدة." },
    ],
  },
  EG: {
    code: "EG", name: "مصر", tagline: "النيل، والأهرامات، وحضارة عمرها آلاف السنين",
    ground: "#E8CF9A", side: "#B99A63", deco: "palms", sky: ["#FDE7B8", "#F6B56E"], accent: "#B5650D", particles: "dust",
    places: [
      { id: "pyramids", kind: "pyramids", name: "أهرامات الجيزة", city: "الجيزة", souvenir: "هرم صغير من الحجر", note: "الهرم الأكبر آخر عجائب الدنيا السبع القديمة الباقية." },
      { id: "sphinx", kind: "sphinx", name: "أبو الهول", city: "الجيزة", souvenir: "تمثال أبو الهول المصغّر", note: "تمثال بجسد أسد ورأس إنسان، يحرس هضبة الجيزة." },
      { id: "karnak", kind: "karnak", name: "معبد الكرنك", city: "الأقصر", souvenir: "بطاقة بريدية من الأقصر", note: "قاعة أعمدته الضخمة من أكبر القاعات القديمة في العالم." },
      { id: "felucca", kind: "felucca", name: "فلوكة على النيل", city: "أسوان", souvenir: "شراع صغير", note: "قوارب شراعية خشبية تعبر النيل منذ القدم." },
    ],
  },
  IT: {
    code: "IT", name: "إيطاليا", tagline: "قنوات وقرى ملوّنة وتاريخ في كل شارع",
    ground: "#9DBF6E", side: "#7A8F52", deco: "cypress", sky: ["#BFE3F6", "#F7D7A8"], accent: "#2E7DBA", particles: "none",
    places: [
      { id: "colosseum", kind: "colosseum", name: "الكولوسيوم", city: "روما", souvenir: "عملة رومانية", note: "مدرّج حجري عمره قرابة ألفي عام." },
      { id: "pisa", kind: "pisa", name: "البرج المائل", city: "بيزا", souvenir: "برج مائل مصغّر", note: "مال البرج أثناء بنائه بسبب ليونة التربة تحته." },
      { id: "venice", kind: "venice", name: "قنوات البندقية", city: "البندقية", souvenir: "قناع كرنفال البندقية", note: "مدينة على الماء، تتنقل فيها القوارب بدل السيارات." },
      { id: "cinque", kind: "cinqueTerre", name: "القرى الملوّنة", city: "تشينكوي تيري", souvenir: "ليمونة من الساحل", note: "بيوت زاهية الألوان متدرّجة على منحدرات البحر." },
    ],
  },
  JP: {
    code: "JP", name: "اليابان", tagline: "جبل فوجي، وأزهار الساكورا، وبوابات حمراء",
    ground: "#8DBF6E", side: "#6B8F55", deco: "sakura", sky: ["#FFE1EC", "#BFD9F2"], accent: "#D9385E", particles: "petals",
    places: [
      { id: "fuji", kind: "fuji", name: "جبل فوجي", city: "شيزوكا", souvenir: "مروحة يابانية", note: "أعلى جبل في اليابان، بقمّة مغطاة بالثلج." },
      { id: "torii", kind: "torii", name: "البوابة الحمراء (توري)", city: "كيوتو", souvenir: "تعويذة أوماموري", note: "البوابات الحمراء تقف عند مداخل المعابد." },
      { id: "pagoda", kind: "pagoda", name: "معبد الباغودا", city: "نارا", souvenir: "جرس صغير", note: "برج خشبي من خمس طبقات." },
      { id: "sakura", kind: "sakuraGarden", name: "حديقة الساكورا", city: "طوكيو", souvenir: "زهرة ساكورا مجففة", note: "تتفتّح أزهار الكرز في الربيع لأيام قليلة." },
    ],
  },
  CH: {
    code: "CH", name: "سويسرا", tagline: "قمم ثلجية، وبحيرات صافية، وقرى جبلية",
    ground: "#7FB26E", side: "#5F8452", deco: "pines", sky: ["#DDEFFC", "#9CC6EC"], accent: "#D93B3B", particles: "snow",
    places: [
      { id: "matterhorn", kind: "matterhorn", name: "جبل ماترهورن", city: "زيرمات", souvenir: "جرس بقرة صغير", note: "قمّة هرمية حادة من أشهر جبال الألب." },
      { id: "chalets", kind: "chalets", name: "قرية جبلية", city: "غريندلفالد", souvenir: "شاليه خشبي مصغّر", note: "بيوت خشبية بأسقف مائلة يتراكم عليها الثلج." },
      { id: "geneva", kind: "lakeJet", name: "نافورة بحيرة جنيف", city: "جنيف", souvenir: "ساعة سويسرية صغيرة", note: "نافورة ماء ترتفع فوق البحيرة." },
      { id: "train", kind: "mountainTrain", name: "القطار الجبلي", city: "جبال الألب", souvenir: "تذكرة قطار قديمة", note: "قطارات حمراء تصعد بين القمم." },
    ],
  },
};

const PALETTES: [string, string, [string, string]][] = [
  ["#9CC47A", "#6E8E57", ["#CFE8F7", "#F6D9B5"]],
  ["#C9B27A", "#9A8455", ["#F8E2BC", "#E8A98A"]],
  ["#86B9A8", "#5E8C7D", ["#D5EEF2", "#B7CDEB"]],
  ["#B9A6D6", "#8A78A8", ["#EEE3FA", "#F6C9D9"]],
];

/** Any country without a hand-made world: an island city, coloured from its country code. */
export function worldFor(code: string, countryName: string, cityName: string): CountryWorld {
  const w = WORLDS[code?.toUpperCase()];
  if (w) return w;
  const seed = [...(code || "XX")].reduce((a, c) => a + c.charCodeAt(0), 0);
  const [ground, side, sky] = PALETTES[seed % PALETTES.length];
  return {
    code, name: countryName || "وجهتك", tagline: "مدينة جديدة على خريطتك", ground, side, deco: "trees", sky,
    accent: "#2E46C4", particles: "none",
    places: [
      { id: "downtown", kind: "downtown", name: `وسط ${cityName}`, city: cityName, souvenir: "مغناطيس ثلاجة", note: "قلب المدينة وأشهر شوارعها." },
      { id: "park", kind: "park", name: "الحديقة الكبرى", city: cityName, souvenir: "ورقة شجر مجففة", note: "مساحة خضراء يقصدها الناس للراحة." },
      { id: "harbour", kind: "harbour", name: "الميناء", city: cityName, souvenir: "بطاقة بريدية", note: "حيث تلتقي المدينة بالماء." },
    ],
  };
}
