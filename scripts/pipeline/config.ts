import type { TopicSlug } from "../../src/content/topics";

/**
 * Search queries per topic, in Europe PMC syntax.
 * Europe PMC indexes PubMed/MEDLINE plus open-access full text, so one source
 * covers PubMed, BJSM, EJAP, Muscles (MDPI) and JMRCM.
 *
 * Searching TITLE keeps results on-topic: a paper about resistance training
 * says so in its title. Broad abstract matches pulled in clinical papers.
 */
const t = (terms: string[]) => "(" + terms.map((x) => `TITLE:"${x}"`).join(" OR ") + ")";

/** Everyday-health framing: at least one of these must appear in the title. */
const lifestyle = t([
  "diet", "dietary", "nutrition", "nutritional", "food", "foods", "eating", "intake",
  "exercise", "training", "physical activity", "walking", "running", "cycling",
  "sleep", "protein", "supplement", "supplementation", "creatine", "caffeine", "coffee",
  "fasting", "meal", "vegetables", "fruit", "fibre", "fiber", "olive oil", "nuts",
  "Mediterranean", "plant-based", "omega-3", "vitamin", "magnesium", "steps",
]);

/** Clinical or off-topic framing we don't want, even if the topic words match. */
const clinical = t([
  "patients", "surgery", "surgical", "postoperative", "perioperative", "rehabilitation",
  "cancer", "chemotherapy", "tumor", "tumour", "stroke", "infarction", "PCI",
  "resynchronization", "heart failure", "transplant", "dialysis", "ICU", "intensive care",
  "multiple sclerosis", "Parkinson", "schizophrenia", "bipolar", "epilepsy", "autism",
  "apnea", "apnoea", "pharmacological", "drug", "gene", "genome", "genetic", "biomarker",
  "machine learning", "deep learning", "artificial intelligence", "prediction model",
  "pre-clinical", "preclinical", "animal", "rat", "rats", "mice", "mouse",
  "children", "adolescents", "pregnancy", "pregnant", "infant", "neonatal",
  "injury", "fracture", "pain", "osteoarthritis", "diabetic foot", "wound",
]);

export const topicQueries: Record<TopicSlug, string> = {
  "muscle-growth":
    t([
      "resistance training", "strength training", "resistance exercise", "muscle hypertrophy",
      "hypertrophy", "muscle mass", "lean mass", "muscle strength", "muscle protein synthesis",
      "sarcopenia", "creatine", "protein intake", "protein supplementation",
    ]) + ` NOT ${clinical}`,
  "heart-health":
    t([
      "cardiovascular", "cardiometabolic", "blood pressure", "hypertension", "cholesterol",
      "LDL", "heart health", "coronary", "cardiovascular mortality", "all-cause mortality",
    ]) + ` AND ${lifestyle} NOT ${clinical}`,
  "brain-foods":
    t([
      "cognition", "cognitive", "cognitive decline", "cognitive function", "dementia",
      "Alzheimer", "memory", "brain health", "brain", "mood", "depression",
    ]) +
    ` AND ${lifestyle} NOT ${clinical}` +
    // "training" alone also matches computer brain-training and staff training programmes.
    ` NOT ${t(["cognitive training", "brain training", "executive function training", "memory training", "training program", "training programme", "working memory training"])}`,
  sleep:
    t([
      "sleep", "sleep duration", "sleep quality", "insomnia", "sleep deprivation",
      "sleep restriction", "circadian", "napping", "chronotype", "shift work",
    ]) + ` NOT ${clinical}`,
};

/** Journals we especially trust for these topics. A small bonus in ranking. */
export const favouriteJournals = [
  "British Journal of Sports Medicine",
  "European Journal of Applied Physiology",
  "Muscles",
  "Journal of Muscle Research and Cell Motility",
  "Sports Medicine",
  "Medicine and Science in Sports and Exercise",
  "The American Journal of Clinical Nutrition",
  "JAMA",
  "BMJ",
  "The Lancet",
  "The New England Journal of Medicine",
  "Sleep",
  "Journal of Clinical Sleep Medicine",
  "Journal of the International Society of Sports Nutrition",
];

/** Study designs we want, in Europe PMC PUB_TYPE terms. */
export const wantedPubTypes = [
  "Meta-Analysis",
  "Systematic Review",
  "Randomized Controlled Trial",
];

/** How many days back to look for new studies. */
export const lookbackDays = 14;

/** Default number of new articles to publish per run. */
export const defaultMaxArticles = 2;

/** Claude model used to write the summaries. */
export const model = "claude-opus-5-5";
