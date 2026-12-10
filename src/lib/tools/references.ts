/**
 * Where the calculators' equations and ranges come from. Every entry was
 * looked up before it was listed here (PubMed record, DOI or the publisher's
 * own page), except where `note` says otherwise.
 */
export type ToolReference = {
  id: string;
  citation: string;
  url?: string;
  /** Anything a reader should know about how sure we are of the source itself */
  note?: string;
};

export const toolReferences: ToolReference[] = [
  {
    id: "mifflin",
    citation:
      "Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. American Journal of Clinical Nutrition. 1990;51(2):241-247.",
    url: "https://pubmed.ncbi.nlm.nih.gov/2305711/",
  },
  {
    id: "fao-energy",
    citation:
      "Human energy requirements: report of a joint FAO/WHO/UNU expert consultation, Rome, 17 to 24 October 2001. FAO Food and Nutrition Technical Report Series 1. Rome: Food and Agriculture Organization; 2004.",
    url: "https://www.fao.org/4/y5686e/y5686e00.htm",
  },
  {
    id: "nice-weight",
    citation:
      "National Institute for Health and Care Excellence. Overweight and obesity management (NICE guideline NG246), section on physical activity and diet. 2025.",
    url: "https://www.nice.org.uk/guidance/ng246/chapter/physical-activity-and-diet",
  },
  {
    id: "who-protein",
    citation:
      "Protein and amino acid requirements in human nutrition: report of a joint FAO/WHO/UNU expert consultation. WHO Technical Report Series 935. Geneva: World Health Organization; 2007.",
    url: "https://iris.who.int/handle/10665/43411",
  },
  {
    id: "prot-age",
    citation:
      "Bauer J, Biolo G, Cederholm T, and others. Evidence-based recommendations for optimal dietary protein intake in older people: a position paper from the PROT-AGE Study Group. Journal of the American Medical Directors Association. 2013;14(8):542-559.",
    url: "https://pubmed.ncbi.nlm.nih.gov/23867520/",
  },
  {
    id: "morton-protein",
    citation:
      "Morton RW, Murphy KT, McKellar SR, and others. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. British Journal of Sports Medicine. 2018;52(6):376-384.",
    url: "https://pubmed.ncbi.nlm.nih.gov/28698222/",
  },
  {
    id: "epley",
    citation: "Epley B. Poundage chart. In: Boyd Epley Workout. Lincoln, Nebraska: Body Enterprises; 1985.",
    note: "This booklet is not available online. We use the equation as it is quoted throughout the strength-training literature and have not read the original.",
  },
  {
    id: "brzycki",
    citation:
      "Brzycki M. Strength testing: predicting a one-rep max from reps-to-fatigue. Journal of Physical Education, Recreation and Dance. 1993;64(1):88-90.",
    url: "https://doi.org/10.1080/07303084.1993.10606684",
  },
  {
    id: "tanaka",
    citation: "Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. Journal of the American College of Cardiology. 2001;37(1):153-156.",
    url: "https://pubmed.ncbi.nlm.nih.gov/11153730/",
  },
  {
    id: "karvonen",
    citation: "Karvonen MJ, Kentala E, Mustala O. The effects of training on heart rate; a longitudinal study. Annales Medicinae Experimentalis et Biologiae Fenniae. 1957;35(3):307-315.",
    url: "https://pubmed.ncbi.nlm.nih.gov/13470504/",
  },
  {
    id: "acsm",
    citation:
      "Garber CE, Blissmer B, Deschenes MR, and others. American College of Sports Medicine position stand. Quantity and quality of exercise for developing and maintaining cardiorespiratory, musculoskeletal, and neuromotor fitness in apparently healthy adults: guidance for prescribing exercise. Medicine and Science in Sports and Exercise. 2011;43(7):1334-1359.",
    url: "https://pubmed.ncbi.nlm.nih.gov/21694556/",
  },
  {
    id: "cdc-talk-test",
    citation:
      "Centers for Disease Control and Prevention. How to measure physical activity intensity. Reviewed 4 December 2025.",
    url: "https://www.cdc.gov/physical-activity-basics/measuring/",
  },
];

export const referencesFor = (ids: readonly string[]): ToolReference[] =>
  ids.map((id) => toolReferences.find((r) => r.id === id)).filter((r): r is ToolReference => r !== undefined);

/** The calculators, in the order they are listed. */
export const tools = [
  {
    slug: "protein",
    name: "Daily protein estimator",
    short: "How much protein a day, from your weight and what you are aiming for.",
    references: ["who-protein", "prot-age", "morton-protein"],
  },
  {
    slug: "energy",
    name: "Energy needs estimator",
    short: "Roughly how many calories your body uses at rest and over a whole day.",
    references: ["mifflin", "fao-energy", "nice-weight"],
  },
  {
    slug: "one-rep-max",
    name: "One-rep max estimator",
    short: "Estimate the most you could lift once from a set you have already done, without testing it.",
    references: ["epley", "brzycki"],
  },
  {
    slug: "heart-rate-zones",
    name: "Heart rate zone estimator",
    short: "Heart rate ranges for light, moderate and vigorous exercise at your age.",
    references: ["tanaka", "karvonen", "acsm", "cdc-talk-test"],
  },
] as const;

export type ToolSlug = (typeof tools)[number]["slug"];
