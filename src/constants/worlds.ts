import { colors } from './theme';
import { AdventureLevel, LearningWorld } from '../types/adventure';

export const LEARNING_WORLDS: readonly LearningWorld[] = [
  {
    id: 'vocabulary',
    name: 'Vocabulary World',
    description: 'Discover fun everyday words and picture names.',
    category: 'Vocabulary',
    displayOrder: 1,
    status: 'available',
    accentColor: colors.sunshineYellow,
    levels: [
      {
        id: 'vocabulary-level-1',
        worldId: 'vocabulary',
        levelNumber: 1,
        title: 'First Words Meadow',
        status: 'available',
        displayOrder: 1,
      },
      {
        id: 'vocabulary-level-2',
        worldId: 'vocabulary',
        levelNumber: 2,
        title: 'Animal Friends Trail',
        status: 'locked',
        displayOrder: 2,
      },
      {
        id: 'vocabulary-level-3',
        worldId: 'vocabulary',
        levelNumber: 3,
        title: 'Colourful Market',
        status: 'locked',
        displayOrder: 3,
      },
    ],
  },
  {
    id: 'grammar',
    name: 'Grammar World',
    description: 'Build cheerful sentences step by step.',
    category: 'Grammar',
    displayOrder: 2,
    status: 'available',
    accentColor: colors.mintGreen,
    levels: [
      {
        id: 'grammar-level-1',
        worldId: 'grammar',
        levelNumber: 1,
        title: 'Sentence Garden',
        status: 'available',
        displayOrder: 1,
      },
      {
        id: 'grammar-level-2',
        worldId: 'grammar',
        levelNumber: 2,
        title: 'Action Bridge',
        status: 'locked',
        displayOrder: 2,
      },
      {
        id: 'grammar-level-3',
        worldId: 'grammar',
        levelNumber: 3,
        title: 'Story Builders Peak',
        status: 'locked',
        displayOrder: 3,
      },
    ],
  },
  {
    id: 'reading',
    name: 'Reading World',
    description: 'Explore short, friendly storybook adventures.',
    category: 'Reading',
    displayOrder: 3,
    status: 'available',
    accentColor: colors.skyBlue,
    levels: [
      {
        id: 'reading-level-1',
        worldId: 'reading',
        levelNumber: 1,
        title: 'Storybook Glade',
        status: 'available',
        displayOrder: 1,
      },
      {
        id: 'reading-level-2',
        worldId: 'reading',
        levelNumber: 2,
        title: 'Whispering Woods',
        status: 'locked',
        displayOrder: 2,
      },
      {
        id: 'reading-level-3',
        worldId: 'reading',
        levelNumber: 3,
        title: 'Chapter Castle',
        status: 'locked',
        displayOrder: 3,
      },
    ],
  },
  {
    id: 'writing',
    name: 'Writing World',
    description: 'Trace letters and practice playful words.',
    category: 'Writing',
    displayOrder: 4,
    status: 'available',
    accentColor: colors.orange,
    levels: [
      {
        id: 'writing-level-1',
        worldId: 'writing',
        levelNumber: 1,
        title: 'Letter Valley',
        status: 'available',
        displayOrder: 1,
      },
      {
        id: 'writing-level-2',
        worldId: 'writing',
        levelNumber: 2,
        title: 'Word Workshop',
        status: 'locked',
        displayOrder: 2,
      },
      {
        id: 'writing-level-3',
        worldId: 'writing',
        levelNumber: 3,
        title: 'Postcard Cove',
        status: 'locked',
        displayOrder: 3,
      },
    ],
  },
  {
    id: 'listening',
    name: 'Listening World',
    description: 'Tune in to friendly voices and story sounds.',
    category: 'Listening',
    displayOrder: 5,
    status: 'available',
    accentColor: colors.green,
    levels: [
      {
        id: 'listening-level-1',
        worldId: 'listening',
        levelNumber: 1,
        title: 'Echo Pond',
        status: 'available',
        displayOrder: 1,
      },
      {
        id: 'listening-level-2',
        worldId: 'listening',
        levelNumber: 2,
        title: 'Songbird Tree',
        status: 'locked',
        displayOrder: 2,
      },
      {
        id: 'listening-level-3',
        worldId: 'listening',
        levelNumber: 3,
        title: 'Story Lagoon',
        status: 'locked',
        displayOrder: 3,
      },
    ],
  },
  {
    id: 'speaking',
    name: 'Speaking World',
    description: 'Say hello and practice cheerful phrases.',
    category: 'Speaking',
    displayOrder: 6,
    status: 'available',
    accentColor: colors.sunshineYellow,
    levels: [
      {
        id: 'speaking-level-1',
        worldId: 'speaking',
        levelNumber: 1,
        title: 'Greeting Hill',
        status: 'available',
        displayOrder: 1,
      },
      {
        id: 'speaking-level-2',
        worldId: 'speaking',
        levelNumber: 2,
        title: 'Parrot Perch',
        status: 'locked',
        displayOrder: 2,
      },
      {
        id: 'speaking-level-3',
        worldId: 'speaking',
        levelNumber: 3,
        title: 'Showtime Stage',
        status: 'locked',
        displayOrder: 3,
      },
    ],
  },
  {
    id: 'phonics',
    name: 'Phonics World',
    description: 'Match letter sounds with playful rhymes.',
    category: 'Phonics',
    displayOrder: 7,
    status: 'available',
    accentColor: colors.mintGreen,
    levels: [
      {
        id: 'phonics-level-1',
        worldId: 'phonics',
        levelNumber: 1,
        title: 'Sound Safari',
        status: 'available',
        displayOrder: 1,
      },
      {
        id: 'phonics-level-2',
        worldId: 'phonics',
        levelNumber: 2,
        title: 'Rhyme River',
        status: 'locked',
        displayOrder: 2,
      },
      {
        id: 'phonics-level-3',
        worldId: 'phonics',
        levelNumber: 3,
        title: 'Blend Bay',
        status: 'locked',
        displayOrder: 3,
      },
    ],
  },
];

export function getWorldById(worldId: string): LearningWorld | undefined {
  return LEARNING_WORLDS.find((world) => world.id === worldId);
}

export function getLevelById(
  levelId: string
): { world: LearningWorld; level: AdventureLevel } | undefined {
  for (const world of LEARNING_WORLDS) {
    const level = world.levels.find((item) => item.id === levelId);
    if (level) {
      return { world, level };
    }
  }
  return undefined;
}
