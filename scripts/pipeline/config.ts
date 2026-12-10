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
  "aerobic", "interval training", "yoga", "meditation", "mindfulness", "sauna",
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
  // Research about managing a specific illness rather than everyday health.
  "diabetes mellitus", "type 2 diabetes", "type 1 diabetes", "liver disease", "steatotic",
  "kidney disease", "lung disease", "pulmonary", "COPD", "asthma", "HIV", "arthritis",
  "fibromyalgia", "herniation", "polycystic", "depressive disorder", "PTSD",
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
  longevity:
    t([
      "all-cause mortality", "mortality", "longevity", "life expectancy", "lifespan", "healthspan",
      "healthy ageing", "healthy aging", "ageing", "aging", "older adults", "older people",
      "cardiorespiratory fitness", "grip strength", "gait speed", "physical function", "falls",
      "frailty", "biological age",
    ]) + ` AND ${lifestyle} NOT ${clinical}`,
  nutrition:
    t([
      "creatine", "vitamin D", "omega-3", "fish oil", "magnesium", "probiotic", "probiotics",
      "dietary fibre", "dietary fiber", "ultra-processed", "Mediterranean diet", "plant-based diet",
      "vegetarian", "vegan", "protein intake", "dietary pattern", "dietary patterns",
      "caffeine", "coffee", "sugar-sweetened", "whole grain", "nitrate", "polyphenol", "multivitamin",
    ]) + ` NOT ${clinical}`,
  "fat-loss":
    t([
      "weight loss", "fat loss", "body fat", "fat mass", "body composition", "body weight",
      "obesity", "overweight", "energy restriction", "caloric restriction", "calorie restriction",
      "intermittent fasting", "time-restricted eating", "low-carbohydrate", "ketogenic", "weight regain",
      "weight maintenance",
    ]) +
    ` AND ${lifestyle} NOT ${clinical}` +
    // Weight-loss medication and surgery are medical treatment, not everyday health.
    ` NOT ${t(["semaglutide", "tirzepatide", "liraglutide", "GLP-1", "bariatric", "pharmacotherapy", "medication"])}`,
  cardio:
    t([
      "aerobic exercise", "aerobic training", "endurance training", "endurance exercise",
      "interval training", "high-intensity interval", "HIIT", "sprint interval",
      "cardiorespiratory fitness", "VO2max", "VO2 max", "maximal oxygen uptake", "running",
      "cycling", "walking", "daily steps", "step count", "physical activity", "sedentary",
    ]) + ` NOT ${clinical}`,
  "stress-mood":
    t([
      "stress", "perceived stress", "anxiety", "mood", "depressive symptoms", "well-being",
      "wellbeing", "mental health", "burnout", "resilience",
    ]) +
    ` AND ${t(["exercise", "physical activity", "yoga", "tai chi", "meditation", "mindfulness", "breathing", "breathwork", "nature", "green space", "forest", "walking", "running", "sleep", "diet", "sauna", "cold water", "music", "resistance training", "aerobic"])}` +
    ` NOT ${clinical}`,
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
  "Obesity Reviews",
  "International Journal of Obesity",
  "Nutrients",
  "Advances in Nutrition",
  "British Journal of Nutrition",
  "Scandinavian Journal of Medicine & Science in Sports",
  "Journal of Applied Physiology",
  "Age and Ageing",
  "The Journals of Gerontology: Series A",
  "JAMA Internal Medicine",
  "JAMA Network Open",
];

/** Study designs we want, in Europe PMC PUB_TYPE terms. */
export const wantedPubTypes = [
  "Meta-Analysis",
  "Systematic Review",
  "Randomized Controlled Trial",
];

/** How many days back to look for new studies. */
export const lookbackDays = 14;

/** Sections where good studies are rarer look further back. */
export const lookbackDaysByTopic: Partial<Record<TopicSlug, number>> = {
  longevity: 45,
};

/** Default number of new articles to publish per run. One a day, chosen by the site owner on 2026-12-10 to keep the cost down. */
export const defaultMaxArticles = 1;

/** Claude model used to write the summaries. */
export const model = "claude-opus-5-5";
