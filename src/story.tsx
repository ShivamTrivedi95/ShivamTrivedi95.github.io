import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import { STORIES } from './ui/stories'
import type { StoryId } from './ui/Story'

const root = document.getElementById('root')!
const Page = STORIES[root.dataset.story as StoryId]
if (root.firstElementChild) hydrateRoot(root, <Page />)
else createRoot(root).render(<Page />)
