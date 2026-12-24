import { DaymarkStory } from './DaymarkStory'
import { FieldnotesStory } from './FieldnotesStory'
import type { StoryId } from './Story'
import { SteadlineStory } from './SteadlineStory'
import { TidelineStory } from './TidelineStory'

export const STORIES: Record<StoryId, () => React.ReactNode> = {
  daymark: DaymarkStory,
  tideline: TidelineStory,
  fieldnotes: FieldnotesStory,
  steadline: SteadlineStory,
}
