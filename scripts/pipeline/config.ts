import type { TopicSlug } from "../../src/content/topics";

/**
 * Search queries per topic, in Europe PMC syntax.
 * Europe PMC indexes PubMed/MEDLINE plus open-access full text, so one source
 * covers PubMed, BJSM, EJAP, Muscles (MDPI) and JMRCM.
 */
export const topicQueries: Record<TopicSlug, string> = {
  "muscle-growth":
    '("muscle hypertrophy" OR "muscle mass" OR "resistance training" OR "strength training" OR "muscle protein synthesis" OR sarcopenia)',
  "heart-health":
    '(("cardiovascular disease" OR "coronary heart disease" OR "blood pressure" OR hypertension OR cholesterol OR "heart failure") AND (diet OR dietary OR nutrition OR food OR exercise OR "physical activity"))',
  "brain-foods":
    '((cognition OR "cognitive decline" OR "cognitive function" OR dementia OR memory OR "brain health") AND (diet OR dietary OR nutrition OR food OR nutrient OR supplement))',
  sleep:
    '(("sleep duration" OR "sleep quality" OR insomnia OR "sleep deprivation" OR "sleep restriction" OR "circadian") AND (health OR exercise OR diet OR caffeine OR performance OR recovery))',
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
