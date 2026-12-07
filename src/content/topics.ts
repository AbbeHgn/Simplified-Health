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
  emoji: string;
  tagline: string;
  description: string;
  /** Tailwind classes for the soft background tint and accent used on cards */
  tint: string;
  accent: string;
};

export const topics: Topic[] = [
  {
    slug: "muscle-growth",
    name: "Muscle growth",
    emoji: "💪",
    tagline: "How to train, eat and recover to build muscle.",
    description:
      "Research on resistance training, protein, recovery and how muscle actually grows. Written for people who lift, or want to start, not for scientists.",
    tint: "bg-rose-soft",
    accent: "text-terracotta-deep",
  },
  {
    slug: "heart-health",
    name: "Heart health",
    emoji: "❤️",
    tagline: "Foods and habits that keep your heart working well.",
    description:
      "What studies say about diet, movement and everyday habits that protect your heart and blood vessels over the long run.",
    tint: "bg-plum-soft",
    accent: "text-plum-deep",
  },
  {
    slug: "brain-foods",
    name: "Brain foods",
    emoji: "🧠",
    tagline: "What you eat and how your brain ages.",
    description:
      "Research on diets, nutrients and habits linked to memory, focus and a healthy brain as you get older. Including the studies that found nothing.",
    tint: "bg-sky-soft",
    accent: "text-sky-deep",
  },
  {
    slug: "sleep",
    name: "Sleep",
    emoji: "🌙",
    tagline: "How much sleep matters, and what gets in the way.",
    description:
      "What the science says about sleep length, caffeine, recovery and why a bad night affects your body more than you might think.",
    tint: "bg-sage-soft",
    accent: "text-sage-deep",
  },
  {
    slug: "longevity",
    name: "Longevity",
    emoji: "⏳",
    tagline: "What actually predicts a long, healthy life.",
    description:
      "Research on living longer and staying capable: fitness, strength, daily movement and the habits linked to more healthy years. No miracle cures.",
    tint: "bg-honey-soft",
    accent: "text-honey-deep",
  },
  {
    slug: "nutrition",
    name: "Nutrition and supplements",
    shortName: "Nutrition",
    emoji: "🥗",
    tagline: "What to eat, and which supplements do anything.",
    description:
      "Studies on diets, protein, fibre, fasting and supplements such as creatine, vitamin D and omega-3. What works, what doesn't, and how sure we can be.",
    tint: "bg-olive-soft",
    accent: "text-olive-deep",
  },
  {
    slug: "fat-loss",
    name: "Fat loss",
    emoji: "⚖️",
    tagline: "Losing weight and keeping muscle, without the fads.",
    description:
      "What trials say about diets, exercise and habits for losing fat and keeping it off. We cover food and training here, not weight-loss medication.",
    tint: "bg-coral-soft",
    accent: "text-coral-deep",
  },
  {
    slug: "cardio",
    name: "Cardio and fitness",
    shortName: "Cardio",
    emoji: "🏃",
    tagline: "Walking, running, intervals, and how much is enough.",
    description:
      "Research on endurance training, intervals, steps and aerobic fitness: how to build it, how little you can get away with, and why it matters.",
    tint: "bg-teal-soft",
    accent: "text-teal-deep",
  },
  {
    slug: "stress-mood",
    name: "Stress and mood",
    shortName: "Stress",
    emoji: "🌿",
    tagline: "Everyday habits for a calmer, steadier mind.",
    description:
      "What studies find about exercise, time outdoors, breathing, mindfulness and other everyday habits for stress and mood. Not a substitute for professional help.",
    tint: "bg-slate-soft",
    accent: "text-slate-deep",
  },
];

export function getTopic(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}
