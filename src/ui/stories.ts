import { DaymarkStory } from './DaymarkStory'
import { FieldnotesStory } from './FieldnotesStory'
import type { StoryId } from './Story'
import { TidelineStory } from './TidelineStory'

export const STORIES: Record<StoryId, () => React.ReactNode> = {
  daymark: DaymarkStory,
  tideline: TidelineStory,
  fieldnotes: FieldnotesStory,
}
