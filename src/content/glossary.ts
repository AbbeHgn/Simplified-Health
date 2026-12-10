export type GlossaryTerm = {
  slug: string;
  term: string;
  plain: string;
  example?: string;
};

export const glossary: GlossaryTerm[] = [
  {
    slug: "randomised-controlled-trial",
    term: "Randomised controlled trial (RCT)",
    plain:
      "An experiment where people are randomly split into groups. One group gets the thing being tested, the other gets something else (or nothing). Because the split is random, differences at the end are more likely to be caused by the thing tested. This is the most trusted single type of study.",
    example: "Half of 200 people take creatine, half take a fake powder, and researchers compare their strength after 8 weeks.",
  },
  {
    slug: "systematic-review",
    term: "Systematic review",
    plain:
      "A study of studies. Researchers search for every good study on a question and summarise what they found together, instead of relying on one result.",
  },
  {
    slug: "meta-analysis",
    term: "Meta-analysis",
    plain:
      "A systematic review that also combines the numbers from all the studies into one overall result. It carries more weight than any single study, as long as the studies it includes are good.",
  },
  {
    slug: "observational-study",
    term: "Observational study",
    plain:
      "Researchers watch what people already do (what they eat, how they sleep) and see what happens to them over time. It can show that two things go together, but not that one causes the other.",
    example: "People who eat more vegetables have fewer heart attacks. But they may also smoke less, exercise more and earn more.",
  },
  {
    slug: "cohort",
    term: "Cohort",
    plain:
      "A large group of people followed over years. A 'cohort study' is a type of observational study.",
  },
  {
    slug: "placebo",
    term: "Placebo",
    plain:
      "A fake version of a treatment, like a sugar pill, given so that people don't know whether they got the real thing. It helps separate the real effect from the effect of expecting to feel better.",
  },
  {
    slug: "double-blind",
    term: "Double-blind",
    plain:
      "Neither the participants nor the researchers know who got the real treatment until the study is over. This stops hopes and expectations from skewing the results.",
  },
  {
    slug: "confounder",
    term: "Confounder",
    plain:
      "A hidden factor that affects both things being studied and can make it look like one causes the other. Researchers try to 'adjust' for confounders, but they can never catch all of them.",
    example: "Coffee drinkers once appeared to get more lung cancer. The real cause was that coffee drinkers were more likely to smoke.",
  },
  {
    slug: "statistically-significant",
    term: "Statistically significant",
    plain:
      "The result is unlikely to be a fluke of chance. It does not mean the effect is large or important, only that it probably isn't random noise.",
  },
  {
    slug: "effect-size",
    term: "Effect size",
    plain:
      "How big the difference actually was. A result can be statistically significant but so small that it doesn't matter in real life. When studies use different tests, results are often put on one shared scale where 0 means no difference. As a common rule of thumb, about 0.2 on that scale is small, 0.5 is medium and 0.8 is large.",
    example: "A score of -0.22 is a small drop. A score of 0.8 would be a large rise.",
  },
  {
    slug: "confidence-interval",
    term: "Likely range (confidence interval)",
    plain:
      "A study never gives one exact answer, so researchers also give a range where the real answer most likely lies. A narrow range means a precise result. If the range reaches \"no difference\" (0 for a score, 1 for a ratio), the study cannot rule out that there is no effect at all.",
    example: "A drop of 0.22 with a range from 0.41 to 0.03: probably a real drop, but it could be close to nothing.",
  },
  {
    slug: "certainty-of-evidence",
    term: "Certainty of the evidence",
    plain:
      "How much the researchers themselves trust a result. A widely used system called GRADE has four levels: high, moderate, low and very low. Low or very low means that new studies could well change the answer.",
  },
  {
    slug: "relative-vs-absolute-risk",
    term: "Relative vs absolute risk",
    plain:
      "'30% lower risk' sounds huge, but it depends on where you started. If your risk goes from 2 in 100 to 1.4 in 100, that is a 30% relative drop but only a 0.6 in 100 absolute drop. Always ask: lower than what?",
  },
  {
    slug: "dose-response",
    term: "Dose-response",
    plain:
      "When more of something gives more of an effect (up to a point). Finding a dose-response pattern makes researchers more confident the link is real.",
  },
  {
    slug: "sample-size",
    term: "Sample size",
    plain:
      "How many people were in the study. Small studies are more likely to give misleading results by chance. A study with 20 people is a hint; a study with 20,000 is evidence.",
  },
  {
    slug: "hypertrophy",
    term: "Hypertrophy",
    plain: "Muscle growth. When muscle fibres get thicker in response to training.",
  },
  {
    slug: "muscle-protein-synthesis",
    term: "Muscle protein synthesis",
    plain:
      "The process where your body builds new muscle protein. Training and eating protein both switch it on. Muscle grows when you build more than you break down over time.",
  },
  {
    slug: "progressive-overload",
    term: "Progressive overload",
    plain:
      "Gradually asking more of your muscles over time: more weight, more reps or more sets. Without it, muscles stop adapting.",
  },
  {
    slug: "training-volume",
    term: "Training volume",
    plain:
      "How much work you do, usually counted as the number of hard sets per muscle per week.",
  },
  {
    slug: "sarcopenia",
    term: "Sarcopenia",
    plain:
      "The gradual loss of muscle and strength as people age. Resistance training and enough protein are the main ways to slow it down.",
  },
  {
    slug: "cardiovascular-disease",
    term: "Cardiovascular disease",
    plain:
      "Diseases of the heart and blood vessels, including heart attacks and strokes. Together they are the biggest cause of death worldwide.",
  },
  {
    slug: "ldl-hdl",
    term: "LDL and HDL cholesterol",
    plain:
      "Two ways cholesterol travels in your blood. High LDL is linked to clogged arteries, so it is often called 'bad'. HDL was long called 'good', though raising it with drugs hasn't clearly helped.",
  },
  {
    slug: "mediterranean-diet",
    term: "Mediterranean diet",
    plain:
      "An eating pattern based on vegetables, fruit, legumes, whole grains, nuts, fish and olive oil, with little red or processed meat and few sweets.",
  },
  {
    slug: "cognitive-decline",
    term: "Cognitive decline",
    plain:
      "A gradual worsening of memory, thinking speed or focus, usually with age. Some decline is normal; dementia is when it gets bad enough to affect daily life.",
  },
  {
    slug: "neurodegenerative",
    term: "Neurodegenerative",
    plain:
      "Describes diseases where brain cells slowly stop working or die, such as Alzheimer's and Parkinson's.",
  },
  {
    slug: "circadian-rhythm",
    term: "Circadian rhythm",
    plain:
      "Your body's roughly 24-hour internal clock. It controls when you feel sleepy and alert, and it is set mostly by light.",
  },
  {
    slug: "sleep-latency",
    term: "Sleep latency",
    plain: "How long it takes you to fall asleep after turning out the light.",
  },
  {
    slug: "sleep-efficiency",
    term: "Sleep efficiency",
    plain:
      "The share of time in bed you actually spend asleep. 85% or more is usually considered good.",
  },
  {
    slug: "inflammation",
    term: "Inflammation",
    plain:
      "Your body's response to injury or threat. Short bursts are healthy. Long-term, low-level inflammation is linked to heart disease, diabetes and many other conditions.",
  },
  {
    slug: "all-cause-mortality",
    term: "All-cause mortality",
    plain:
      "Death from any reason. Studies use it because it is the hardest outcome to argue with: it doesn't matter why someone died, only whether the group lived longer.",
  },
  {
    slug: "vo2-max",
    term: "VO2 max",
    plain: "The most oxygen your body can use during hard exercise. It is the standard measure of aerobic fitness, and a higher number is linked to living longer.",
    example: "Brisk hill walking, running and interval training all raise VO2 max over time.",
  },
  {
    slug: "zone-2",
    term: "Zone 2 training",
    plain: "Easy, steady cardio at a pace where you can still hold a conversation. It builds endurance without wearing you out.",
  },
  {
    slug: "hiit",
    term: "High-intensity interval training (HIIT)",
    plain: "Short bursts of hard effort with rests in between. It improves fitness in less time than steady exercise, but feels much harder.",
    example: "Four rounds of four minutes hard cycling, with three easy minutes between each.",
  },
  {
    slug: "calorie-deficit",
    term: "Calorie deficit",
    plain: "Eating less energy than your body uses. It is the condition every weight-loss diet has to create, whatever its rules are.",
  },
  {
    slug: "intermittent-fasting",
    term: "Intermittent fasting",
    plain: "Eating only during certain hours or on certain days, such as within an eight-hour window. Studies compare it with simply eating less all day.",
  },
  {
    slug: "body-mass-index",
    term: "Body mass index (BMI)",
    plain: "Your weight in kilos divided by your height in metres squared. A rough screening number for groups of people. It can't tell muscle from fat.",
  },
  {
    slug: "healthspan",
    term: "Healthspan",
    plain: "The years of life spent in good health and able to do what you want, as opposed to lifespan, which is simply how long you live.",
  },
  {
    slug: "cortisol",
    term: "Cortisol",
    plain: "A hormone your body releases under stress and when you wake up. Researchers often measure it as a sign of how stressed the body is.",
  },
];

export function getTerm(slug: string): GlossaryTerm | undefined {
  return glossary.find((t) => t.slug === slug);
}
