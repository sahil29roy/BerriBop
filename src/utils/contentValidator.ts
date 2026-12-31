import {
  ContentDifficulty,
  Exercise,
  LearningCategory,
  LearningCategoryId,
  Lesson,
  LessonBundle,
  Question,
  QuestionType,
  Topic,
} from '../types/content';

export interface ContentValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const VALID_DIFFICULTIES: readonly ContentDifficulty[] = [
  'easy',
  'medium',
  'hard',
];

const VALID_QUESTION_TYPES: readonly QuestionType[] = [
  'multiple_choice',
  'true_false',
  'fill_in_blank',
  'match_following',
  'word_ordering',
  'image_based',
];

const VALID_IMAGE_KEYS = new Set(['bear', 'parrot']);

function isDifficulty(value: string): value is ContentDifficulty {
  return (VALID_DIFFICULTIES as readonly string[]).includes(value);
}

function isQuestionType(value: string): value is QuestionType {
  return (VALID_QUESTION_TYPES as readonly string[]).includes(value);
}

function haveSameMultiset(
  first: readonly string[],
  second: readonly string[]
): boolean {
  if (first.length !== second.length) {
    return false;
  }
  const counts = new Map<string, number>();
  for (const item of first) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  for (const item of second) {
    const next = (counts.get(item) ?? 0) - 1;
    if (next < 0) {
      return false;
    }
    counts.set(item, next);
  }
  return true;
}

function validateQuestion(
  question: Question,
  exerciseIds: Set<string>,
  errors: string[]
): void {
  if (!question.id || !question.prompt?.trim()) {
    errors.push(
      `Question "${question.id || 'unknown'}" is missing required id or prompt.`
    );
  }
  if (!exerciseIds.has(question.exerciseId)) {
    errors.push(
      `Question "${question.id}" references unknown exercise "${question.exerciseId}".`
    );
  }
  if (!isDifficulty(question.difficulty)) {
    errors.push(
      `Question "${question.id}" has invalid difficulty "${question.difficulty}".`
    );
  }
  if (!isQuestionType(question.type)) {
    errors.push(
      `Question "${question.id}" has invalid type "${question.type}".`
    );
    return;
  }

  switch (question.type) {
    case 'multiple_choice':
    case 'image_based': {
      if (!question.options || question.options.length < 2) {
        errors.push(`Question "${question.id}" must have at least 2 options.`);
      } else {
        const optionIds = new Set<string>();
        for (const opt of question.options) {
          if (!opt.id || !opt.label?.trim()) {
            errors.push(
              `Question "${question.id}" has an option with missing id or label.`
            );
          }
          if (optionIds.has(opt.id)) {
            errors.push(
              `Question "${question.id}" has duplicate option ID "${opt.id}".`
            );
          }
          optionIds.add(opt.id);
        }
        if (
          !question.correctOptionId ||
          !optionIds.has(question.correctOptionId)
        ) {
          errors.push(
            `Question "${question.id}" has invalid correctOptionId "${question.correctOptionId ?? ''}".`
          );
        }
      }
      if (
        question.type === 'image_based' &&
        (!question.imageKey || !VALID_IMAGE_KEYS.has(question.imageKey))
      ) {
        errors.push(
          `Image question "${question.id}" references missing imageKey "${question.imageKey ?? ''}".`
        );
      }
      break;
    }
    case 'true_false': {
      if (typeof question.correctBoolean !== 'boolean') {
        errors.push(
          `True/False question "${question.id}" is missing correctBoolean.`
        );
      }
      break;
    }
    case 'fill_in_blank': {
      if (
        !question.sentenceTemplate ||
        !question.sentenceTemplate.includes('___') ||
        !question.acceptedAnswers ||
        question.acceptedAnswers.length === 0 ||
        question.acceptedAnswers.some((ans) => !ans.trim())
      ) {
        errors.push(
          `Fill-in-blank question "${question.id}" requires sentenceTemplate with "___" and non-empty acceptedAnswers.`
        );
      }
      break;
    }
    case 'match_following': {
      if (!question.pairs || question.pairs.length < 2) {
        errors.push(
          `Matching question "${question.id}" requires at least 2 pairs.`
        );
      } else {
        const pairIds = new Set<string>();
        for (const pair of question.pairs) {
          if (!pair.id || !pair.left?.trim() || !pair.right?.trim()) {
            errors.push(
              `Matching question "${question.id}" has an incomplete pair.`
            );
          }
          if (pairIds.has(pair.id)) {
            errors.push(
              `Matching question "${question.id}" has duplicate pair ID "${pair.id}".`
            );
          }
          pairIds.add(pair.id);
        }
      }
      break;
    }
    case 'word_ordering': {
      if (
        !question.shuffledWords ||
        !question.correctOrder ||
        question.shuffledWords.length === 0 ||
        !haveSameMultiset(question.shuffledWords, question.correctOrder)
      ) {
        errors.push(
          `Word-ordering question "${question.id}" has mismatched shuffledWords and correctOrder.`
        );
      }
      break;
    }
  }
}

export function validateContentDataset(
  categories: readonly LearningCategory[],
  topics: readonly Topic[],
  bundles: readonly LessonBundle[]
): ContentValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const categoryIds = new Set<LearningCategoryId>();
  const topicIds = new Set<string>();
  const lessonIds = new Set<string>();
  const exerciseIds = new Set<string>();
  const questionIds = new Set<string>();
  const seenPrompts = new Map<string, string>();

  if (categories.length === 0) {
    errors.push('Categories collection is empty.');
  }
  if (topics.length === 0) {
    errors.push('Topics collection is empty.');
  }
  if (bundles.length === 0) {
    errors.push('Lesson bundles collection is empty.');
  }

  for (const category of categories) {
    if (!category.id || !category.name || !category.worldId) {
      errors.push(
        `Category "${category.id || 'unknown'}" is missing required fields.`
      );
    }
    if (categoryIds.has(category.id)) {
      errors.push(`Duplicate category ID "${category.id}".`);
    }
    categoryIds.add(category.id);
  }

  for (const topic of topics) {
    if (!topic.id || !topic.title) {
      errors.push(
        `Topic "${topic.id || 'unknown'}" is missing required fields.`
      );
    }
    if (topicIds.has(topic.id)) {
      errors.push(`Duplicate topic ID "${topic.id}".`);
    }
    if (!categoryIds.has(topic.categoryId)) {
      errors.push(
        `Topic "${topic.id}" references unknown category "${topic.categoryId}".`
      );
    }
    topicIds.add(topic.id);
  }

  const allExercises: Exercise[] = [];
  const allQuestions: Question[] = [];

  for (const bundle of bundles) {
    const lesson: Lesson = bundle.lesson;
    if (!lesson.id || !lesson.title) {
      errors.push(
        `Lesson "${lesson.id || 'unknown'}" is missing required fields.`
      );
    }
    if (lesson.exerciseIds.length === 0) {
      errors.push(`Lesson "${lesson.id}" has no exerciseIds.`);
    }
    if (lessonIds.has(lesson.id)) {
      errors.push(`Duplicate lesson ID "${lesson.id}".`);
    }
    if (!topicIds.has(lesson.topicId)) {
      errors.push(
        `Lesson "${lesson.id}" references unknown topic "${lesson.topicId}".`
      );
    }
    if (!categoryIds.has(lesson.category)) {
      errors.push(
        `Lesson "${lesson.id}" references unknown category "${lesson.category}".`
      );
    }
    if (!isDifficulty(lesson.difficulty)) {
      errors.push(
        `Lesson "${lesson.id}" has invalid difficulty "${lesson.difficulty}".`
      );
    }
    lessonIds.add(lesson.id);

    for (const exercise of bundle.exercises) {
      if (!exercise.id || !exercise.title) {
        errors.push(
          `Exercise "${exercise.id || 'unknown'}" is missing required fields.`
        );
      }
      if (exercise.questionIds.length === 0) {
        errors.push(`Exercise "${exercise.id}" has no questionIds.`);
      }
      if (exerciseIds.has(exercise.id)) {
        errors.push(`Duplicate exercise ID "${exercise.id}".`);
      }
      if (exercise.lessonId !== lesson.id) {
        errors.push(
          `Exercise "${exercise.id}" lessonId "${exercise.lessonId}" does not match "${lesson.id}".`
        );
      }
      if (!isDifficulty(exercise.difficulty)) {
        errors.push(
          `Exercise "${exercise.id}" has invalid difficulty "${exercise.difficulty}".`
        );
      }
      exerciseIds.add(exercise.id);
      allExercises.push(exercise);
    }

    for (const question of bundle.questions) {
      if (questionIds.has(question.id)) {
        errors.push(`Duplicate question ID "${question.id}".`);
      }
      const normalizedPrompt = question.prompt.trim().toLowerCase();
      const previousId = seenPrompts.get(normalizedPrompt);
      if (previousId) {
        warnings.push(
          `Question "${question.id}" shares prompt with "${previousId}".`
        );
      } else if (normalizedPrompt) {
        seenPrompts.set(normalizedPrompt, question.id);
      }
      questionIds.add(question.id);
      allQuestions.push(question);
    }
  }

  for (const exercise of allExercises) {
    for (const qId of exercise.questionIds) {
      if (!questionIds.has(qId)) {
        errors.push(
          `Exercise "${exercise.id}" references missing question "${qId}".`
        );
      }
    }
  }

  for (const question of allQuestions) {
    validateQuestion(question, exerciseIds, errors);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
