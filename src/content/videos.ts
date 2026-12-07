import type { TopicSlug } from "./topics";

/**
 * Videos shown on each topic page. They are played through YouTube's own
 * player, which is how the video owners allow them to be shared; nothing is
 * copied or re-uploaded. Every id was checked against YouTube when added.
 */
export type Video = {
  /** YouTube video id */
  id: string;
  title: string;
  /** Who made it */
  by: string;
  /** One line on why it is worth watching */
  why: string;
};

export const videos: Record<TopicSlug, Video[]> = {
  "muscle-growth": [
    {
      id: "2tM1LFFxeKg",
      title: "What makes muscles grow?",
      by: "TED-Ed",
      why: "A four-minute animation of how training, food and sleep build muscle.",
    },
    {
      id: "JejTelL05Qw",
      title: "Strength training workout for older adults",
      by: "US National Institute on Aging",
      why: "A follow-along session from a public health institute. Good for any beginner.",
    },
  ],
  "heart-health": [
    {
      id: "ruM4Xxhx32U",
      title: "How the heart actually pumps blood",
      by: "TED-Ed",
      why: "The basics of how your heart works, in four minutes.",
    },
    {
      id: "3_PYnWVoUzM",
      title: "What happens during a heart attack?",
      by: "TED-Ed",
      why: "What goes wrong, the warning signs and how it is prevented.",
    },
  ],
  "brain-foods": [
    {
      id: "xyQY8a-ng6g",
      title: "How the food you eat affects your brain",
      by: "TED-Ed",
      why: "What fats, proteins and sugars do in the brain.",
    },
    {
      id: "BHY0FxzoKZE",
      title: "The brain-changing benefits of exercise",
      by: "Wendy Suzuki, neuroscientist, at TED",
      why: "A researcher explains what movement does for memory and mood.",
    },
  ],
  sleep: [
    {
      id: "gedoSfZvBgE",
      title: "The benefits of a good night's sleep",
      by: "TED-Ed",
      why: "How sleep turns what you learned today into lasting memory.",
    },
    {
      id: "5MuIMqhT8DM",
      title: "Sleep is your superpower",
      by: "Matt Walker, sleep scientist, at TED",
      why: "A well-known talk on what too little sleep does to body and brain.",
    },
    {
      id: "foLf5Bi9qXs",
      title: "How does caffeine keep us awake?",
      by: "TED-Ed",
      why: "Why coffee works, and why it lingers for hours.",
    },
  ],
  longevity: [
    {
      id: "GASaqPv0t0g",
      title: "Why do our bodies age?",
      by: "TED-Ed",
      why: "What ageing is at the level of cells, explained simply.",
    },
    {
      id: "wUEl8KrMz14",
      title: "Why sitting is bad for you",
      by: "TED-Ed",
      why: "What long hours in a chair do to the body, and the easy fix.",
    },
    {
      id: "G1lwVhnnkoU",
      title: "10-minute workout for older adults",
      by: "US National Institute on Aging",
      why: "A short follow-along routine for staying strong and steady.",
    },
  ],
  nutrition: [
    {
      id: "ISZLTJH5lYg",
      title: "How do vitamins work?",
      by: "TED-Ed",
      why: "What vitamins do and why you can't store all of them.",
    },
    {
      id: "wxzc_2c6GMg",
      title: "How do carbohydrates impact your health?",
      by: "TED-Ed",
      why: "Sugar, starch and fibre, and why they act so differently.",
    },
    {
      id: "QhUrc4BnPgg",
      title: "What is fat?",
      by: "TED-Ed",
      why: "Saturated, unsaturated and trans fats without the confusion.",
    },
  ],
  "fat-loss": [
    {
      id: "YVfyYrEmzgM",
      title: "How does your body know you're full?",
      by: "TED-Ed",
      why: "The hunger and fullness signals every diet has to work with.",
    },
    {
      id: "jn0Ygp7pMbA",
      title: "Why dieting doesn't usually work",
      by: "Sandra Aamodt, neuroscientist, at TED",
      why: "How the brain defends body weight, and what that means for diets.",
    },
    {
      id: "0z03xkwFbw4",
      title: "What is the best diet for humans?",
      by: "Eran Segal, researcher, at TEDx",
      why: "Why the same food affects people differently.",
    },
  ],
  cardio: [
    {
      id: "wWGulLAa0O0",
      title: "What happens inside your body when you exercise?",
      by: "British Heart Foundation",
      why: "A short look at what your heart, lungs and muscles do during exercise.",
    },
    {
      id: "hmFQqjMF_f0",
      title: "How playing sports benefits your body and your brain",
      by: "TED-Ed",
      why: "The physical and mental pay-off of regular activity.",
    },
    {
      id: "owpwsnBTpP8",
      title: "What is the Move Your Way campaign?",
      by: "US Office of Disease Prevention and Health Promotion",
      why: "The official activity guidelines, explained by the people who wrote them.",
    },
  ],
  "stress-mood": [
    {
      id: "v-t1Z5-oPtU",
      title: "How stress affects your body",
      by: "TED-Ed",
      why: "What long-lasting stress does to the heart, gut and immune system.",
    },
    {
      id: "WuyPuH9ojCE",
      title: "How stress affects your brain",
      by: "TED-Ed",
      why: "How constant stress changes memory and mood, and how to push back.",
    },
    {
      id: "RcGyVTAoXEU",
      title: "How to make stress your friend",
      by: "Kelly McGonigal, health psychologist, at TED",
      why: "A different way to think about the stress response.",
    },
  ],
};
