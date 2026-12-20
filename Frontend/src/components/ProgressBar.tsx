import { Progress } from '@/components/ui/progress'

type ProgressBarProps = {
  value: number // e.g. 28.40
  goal: number // e.g. 35
}

// A bar that fills up toward a goal.
// Orange while filling, green once the goal is reached.
export function ProgressBar({ value, goal }: ProgressBarProps) {
  let percent = (value / goal) * 100
  if (percent > 100) {
    percent = 100
  }

  const fillColor = value >= goal ? 'bg-success-500' : 'bg-brand-500'

  return <Progress value={percent} className="h-2" indicatorClassName={fillColor} />
}
