import { Activity, Brain, Dumbbell, HeartPulse, Hourglass, Leaf, Moon, Salad, Scale, type LucideIcon } from "lucide-react";
import type { TopicIconName } from "@/content/topics";

const icons: Record<TopicIconName, LucideIcon> = {
  dumbbell: Dumbbell,
  heart: HeartPulse,
  brain: Brain,
  moon: Moon,
  hourglass: Hourglass,
  salad: Salad,
  scale: Scale,
  activity: Activity,
  leaf: Leaf,
};

export default function TopicIcon({ name, className = "h-5 w-5" }: { name: TopicIconName; className?: string }) {
  const Icon = icons[name];
  return <Icon aria-hidden className={className} strokeWidth={1.75} />;
}
