export type TopicSlug = "muscle-growth" | "heart-health" | "brain-foods" | "sleep";

export type Topic = {
  slug: TopicSlug;
  name: string;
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
];

export function getTopic(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}
