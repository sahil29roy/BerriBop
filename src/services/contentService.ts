import vocabularyTopics from '../../content/vocabulary/topics.json';
import grammarTopics from '../../content/grammar/topics.json';
import readingTopics from '../../content/reading/topics.json';
import writingTopics from '../../content/writing/topics.json';
import listeningTopics from '../../content/listening/topics.json';
import speakingTopics from '../../content/speaking/topics.json';
import phonicsTopics from '../../content/phonics/topics.json';

import vocabularyLesson1 from '../../content/vocabulary/lessons/vocabulary-level-1.json';
import grammarLesson1 from '../../content/grammar/lessons/grammar-level-1.json';
import readingLesson1 from '../../content/reading/lessons/reading-level-1.json';
import writingLesson1 from '../../content/writing/lessons/writing-level-1.json';
import listeningLesson1 from '../../content/listening/lessons/listening-level-1.json';
import speakingLesson1 from '../../content/speaking/lessons/speaking-level-1.json';
import phonicsLesson1 from '../../content/phonics/lessons/phonics-level-1.json';

import {
  ContentDifficulty,
  Exercise,
  LearningCategory,
  LearningCategoryId,
  Lesson,
  LessonBundle,
  Question,
  Topic,
} from '../types/content';
import {
  ContentValidationResult,
  validateContentDataset,
} from '../utils/contentValidator';

const LEARNING_CATEGORIES: readonly LearningCategory[] = [
  {
    id: 'vocabulary',
    name: 'Vocabulary',
    description: 'Discover fun everyday words and picture names.',
    displayOrder: 1,
    worldId: 'vocabulary',
  },
  {
    id: 'grammar',
    name: 'Grammar',
    description: 'Build cheerful sentences step by step.',
    displayOrder: 2,
    worldId: 'grammar',
  },
  {
    id: 'reading',
    name: 'Reading',
    description: 'Explore short, friendly storybook adventures.',
    displayOrder: 3,
    worldId: 'reading',
  },
  {
    id: 'writing',
    name: 'Writing',
    description: 'Trace letters and practice playful words.',
    displayOrder: 4,
    worldId: 'writing',
  },
  {
    id: 'listening',
    name: 'Listening',
    description: 'Tune in to friendly voices and story sounds.',
    displayOrder: 5,
    worldId: 'listening',
  },
  {
    id: 'speaking',
    name: 'Speaking',
    description: 'Say hello and practice cheerful phrases.',
    displayOrder: 6,
    worldId: 'speaking',
  },
  {
    id: 'phonics',
    name: 'Phonics',
    description: 'Match letter sounds with playful rhymes.',
    displayOrder: 7,
    worldId: 'phonics',
  },
];

const ALL_TOPICS: readonly Topic[] = [
  ...(vocabularyTopics as Topic[]),
  ...(grammarTopics as Topic[]),
  ...(readingTopics as Topic[]),
  ...(writingTopics as Topic[]),
  ...(listeningTopics as Topic[]),
  ...(speakingTopics as Topic[]),
  ...(phonicsTopics as Topic[]),
];

const ALL_LESSON_BUNDLES: readonly LessonBundle[] = [
  vocabularyLesson1 as LessonBundle,
  grammarLesson1 as LessonBundle,
  readingLesson1 as LessonBundle,
  writingLesson1 as LessonBundle,
  listeningLesson1 as LessonBundle,
  speakingLesson1 as LessonBundle,
  phonicsLesson1 as LessonBundle,
];

const validationResult: ContentValidationResult = validateContentDataset(
  LEARNING_CATEGORIES,
  ALL_TOPICS,
  ALL_LESSON_BUNDLES
);

if (!validationResult.valid) {
  console.error('Content validation errors:', validationResult.errors);
}

export function validateAllContent(): ContentValidationResult {
  return validationResult;
}

export function getCategories(): readonly LearningCategory[] {
  return [...LEARNING_CATEGORIES].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export function getCategoryById(
  categoryId: LearningCategoryId
): LearningCategory | undefined {
  return LEARNING_CATEGORIES.find((cat) => cat.id === categoryId);
}

export function getTopicsByCategory(
  categoryId: LearningCategoryId
): readonly Topic[] {
  return ALL_TOPICS.filter((topic) => topic.categoryId === categoryId).sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export function getLessonsByTopic(topicId: string): readonly Lesson[] {
  return ALL_LESSON_BUNDLES.map((bundle) => bundle.lesson)
    .filter((lesson) => lesson.topicId === topicId)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  if (!validationResult.valid) {
    return undefined;
  }
  return ALL_LESSON_BUNDLES.find((bundle) => bundle.lesson.id === lessonId)
    ?.lesson;
}

export function getExercisesByLesson(lessonId: string): readonly Exercise[] {
  if (!validationResult.valid) {
    return [];
  }
  const bundle = ALL_LESSON_BUNDLES.find((b) => b.lesson.id === lessonId);
  if (!bundle) {
    return [];
  }
  return [...bundle.exercises].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getExerciseById(exerciseId: string): Exercise | undefined {
  if (!validationResult.valid) {
    return undefined;
  }
  for (const bundle of ALL_LESSON_BUNDLES) {
    const match = bundle.exercises.find((ex) => ex.id === exerciseId);
    if (match) {
      return match;
    }
  }
  return undefined;
}

export function getQuestionsByExercise(
  exerciseId: string
): readonly Question[] {
  if (!validationResult.valid) {
    return [];
  }
  for (const bundle of ALL_LESSON_BUNDLES) {
    if (bundle.exercises.some((ex) => ex.id === exerciseId)) {
      return bundle.questions
        .filter((q) => q.exerciseId === exerciseId)
        .sort((a, b) => a.displayOrder - b.displayOrder);
    }
  }
  return [];
}

export function filterLessonsByDifficulty(
  difficulty: ContentDifficulty,
  categoryId?: LearningCategoryId
): readonly Lesson[] {
  return ALL_LESSON_BUNDLES.map((bundle) => bundle.lesson)
    .filter((lesson) => {
      if (lesson.difficulty !== difficulty) {
        return false;
      }
      if (categoryId && lesson.category !== categoryId) {
        return false;
      }
      return true;
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function filterQuestionsByDifficulty(
  difficulty: ContentDifficulty,
  exerciseId?: string
): readonly Question[] {
  return ALL_LESSON_BUNDLES.flatMap((bundle) => bundle.questions)
    .filter((question) => {
      if (question.difficulty !== difficulty) {
        return false;
      }
      if (exerciseId && question.exerciseId !== exerciseId) {
        return false;
      }
      return true;
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
}
