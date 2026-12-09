export type TopicSlug =
  | "muscle-growth"
  | "heart-health"
  | "brain-foods"
  | "sleep"
  | "longevity"
  | "nutrition"
  | "fat-loss"
  | "cardio"
  | "stress-mood";

export type Topic = {
  slug: TopicSlug;
  name: string;
  /** Shorter name for the menu, when the full one is long */
  shortName?: string;
  /** Key of the icon in components/ui/TopicIcon */
  icon: TopicIconName;
  tagline: string;
  description: string;
};

export type TopicIconName =
  | "dumbbell"
  | "heart"
  | "brain"
  | "moon"
  | "hourglass"
  | "salad"
  | "scale"
  | "activity"
  | "leaf";

export const topics: Topic[] = [
  {
    slug: "muscle-growth",
    name: "Muscle growth",
    icon: "dumbbell",
    tagline: "How to train, eat and recover to build muscle.",
    description:
      "Research on resistance training, protein, recovery and how muscle actually grows. Written for people who lift, or want to start, not for scientists.",
  },
  {
    slug: "heart-health",
    name: "Heart health",
    icon: "heart",
    tagline: "Foods and habits that keep your heart working well.",
    description:
      "What studies say about diet, movement and everyday habits that protect your heart and blood vessels over the long run.",
  },
  {
    slug: "brain-foods",
    name: "Brain foods",
    icon: "brain",
    tagline: "What you eat and how your brain ages.",
    description:
      "Research on diets, nutrients and habits linked to memory, focus and a healthy brain as you get older. Including the studies that found nothing.",
  },
  {
    slug: "sleep",
    name: "Sleep",
    icon: "moon",
    tagline: "How much sleep matters, and what gets in the way.",
    description:
      "What the science says about sleep length, caffeine, recovery and why a bad night affects your body more than you might think.",
  },
  {
    slug: "longevity",
    name: "Longevity",
    icon: "hourglass",
    tagline: "What actually predicts a long, healthy life.",
    description:
      "Research on living longer and staying capable: fitness, strength, daily movement and the habits linked to more healthy years. No miracle cures.",
  },
  {
    slug: "nutrition",
    name: "Nutrition and supplements",
    shortName: "Nutrition",
    icon: "salad",
    tagline: "What to eat, and which supplements do anything.",
    description:
      "Studies on diets, protein, fibre, fasting and supplements such as creatine, vitamin D and omega-3. What works, what doesn't, and how sure we can be.",
  },
  {
    slug: "fat-loss",
    name: "Fat loss",
    icon: "scale",
    tagline: "Losing weight and keeping muscle, without the fads.",
    description:
      "What trials say about diets, exercise and habits for losing fat and keeping it off. We cover food and training here, not weight-loss medication.",
  },
  {
    slug: "cardio",
    name: "Cardio and fitness",
    shortName: "Cardio",
    icon: "activity",
    tagline: "Walking, running, intervals, and how much is enough.",
    description:
      "Research on endurance training, intervals, steps and aerobic fitness: how to build it, how little you can get away with, and why it matters.",
  },
  {
    slug: "stress-mood",
    name: "Stress and mood",
    shortName: "Stress",
    icon: "leaf",
    tagline: "Everyday habits for a calmer, steadier mind.",
    description:
      "What studies find about exercise, time outdoors, breathing, mindfulness and other everyday habits for stress and mood. Not a substitute for professional help.",
  },
];

export function getTopic(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}
