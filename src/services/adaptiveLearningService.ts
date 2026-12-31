import { ADAPTIVE_RULES } from '../constants/learningRules';
import {
  getTopicPerformanceById,
  getTopicPerformances,
  recordRecommendation,
  upsertTopicPerformance,
} from '../repositories/adaptiveRepository';
import { getActiveChildProfile } from '../repositories/childProfileRepository';
import { getVocabularyMasteryList } from '../repositories/learningProgressRepository';
import {
  getCategories,
  getLessonsByTopic,
  getTopicsByCategory,
} from './contentService';
import {
  AdaptiveDashboardSummary,
  LearningRecommendation,
  TopicMasteryStatus,
  TopicPerformance,
  TopicPracticeSuggestion,
} from '../types/adaptive';
import { ContentDifficulty, LearningCategoryId } from '../types/content';

function stepDifficulty(
  current: ContentDifficulty,
  accuracy: number,
  totalAttempts: number
): ContentDifficulty {
  if (totalAttempts < ADAPTIVE_RULES.minAttemptsForDifficultyChange) {
    return current;
  }

  if (accuracy >= ADAPTIVE_RULES.highAccuracyThreshold) {
    if (current === 'easy') {
      return 'medium';
    }
    if (current === 'medium') {
      return 'hard';
    }
    return 'hard';
  }

  if (accuracy < ADAPTIVE_RULES.lowAccuracyThreshold) {
    if (current === 'hard') {
      return 'medium';
    }
    if (current === 'medium') {
      return 'easy';
    }
    return 'easy';
  }

  return current;
}

function computeNextRevisionDate(accuracy: number, now: Date): string {
  let days: number = ADAPTIVE_RULES.revisionIntervalDays.moderate;
  if (accuracy < ADAPTIVE_RULES.weakTopicAccuracyThreshold) {
    days = ADAPTIVE_RULES.revisionIntervalDays.weak;
  } else if (accuracy >= ADAPTIVE_RULES.highAccuracyThreshold) {
    days = ADAPTIVE_RULES.revisionIntervalDays.strong;
  }

  const next = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}

function deriveMasteryStatus(
  accuracy: number,
  totalAttempts: number
): TopicMasteryStatus {
  if (totalAttempts === 0) {
    return 'not_started';
  }
  if (accuracy < ADAPTIVE_RULES.weakTopicAccuracyThreshold) {
    return 'needs_practice';
  }
  if (
    totalAttempts >= ADAPTIVE_RULES.minAttemptsForDifficultyChange &&
    accuracy >= ADAPTIVE_RULES.highAccuracyThreshold
  ) {
    return 'mastered';
  }
  return 'developing';
}

export async function recordLearningPerformance(input: {
  categoryId: LearningCategoryId;
  topicId: string;
  correctCount: number;
  totalCount: number;
}): Promise<TopicPerformance> {
  const existing = await getTopicPerformanceById(input.topicId);
  const now = new Date();

  const totalAttempts = (existing?.totalAttempts ?? 0) + input.totalCount;
  const correctAttempts = (existing?.correctAttempts ?? 0) + input.correctCount;
  const incorrectAttempts = Math.max(0, totalAttempts - correctAttempts);
  const accuracy =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  const currentDifficulty = stepDifficulty(
    existing?.currentDifficulty ?? 'easy',
    accuracy,
    totalAttempts
  );
  const masteryStatus = deriveMasteryStatus(accuracy, totalAttempts);
  const nextRevisionAt = computeNextRevisionDate(accuracy, now);

  const updated: TopicPerformance = {
    topicId: input.topicId,
    categoryId: input.categoryId,
    totalAttempts,
    correctAttempts,
    incorrectAttempts,
    accuracy,
    currentDifficulty,
    masteryStatus,
    lastPracticedAt: now.toISOString(),
    revisionAttempts: (existing?.revisionAttempts ?? 0) + (existing ? 1 : 0),
    nextRevisionAt,
  };

  await upsertTopicPerformance(updated);
  return updated;
}

export async function getAdaptiveDashboardSummary(): Promise<AdaptiveDashboardSummary> {
  const [performances, profile, vocabMastery] = await Promise.all([
    getTopicPerformances(),
    getActiveChildProfile(),
    getVocabularyMasteryList(),
  ]);

  const nowIso = new Date().toISOString();
  const perfMap = new Map<string, TopicPerformance>();
  for (const perf of performances) {
    perfMap.set(perf.topicId, perf);
  }

  const topicsToPractise: TopicPracticeSuggestion[] = [];
  const categories = getCategories();

  for (const category of categories) {
    const topics = getTopicsByCategory(category.id);
    for (const topic of topics) {
      const perf = perfMap.get(topic.id);
      if (!perf) {
        continue;
      }

      const isWeak =
        perf.accuracy < ADAPTIVE_RULES.weakTopicAccuracyThreshold ||
        perf.masteryStatus === 'needs_practice';
      const isOverdueRevision = perf.nextRevisionAt <= nowIso;

      if (isWeak || isOverdueRevision) {
        topicsToPractise.push({
          topicId: topic.id,
          topicTitle: topic.title,
          categoryId: category.id,
          accuracy: perf.accuracy,
          isOverdueRevision,
          message: isOverdueRevision
            ? 'Time to revise some words!'
            : "Let's practise this again!",
        });
      }
    }
  }

  const vocabNeedsRevision = vocabMastery.some((item) => item.needsRevision);
  if (
    vocabNeedsRevision &&
    !topicsToPractise.some((t) => t.categoryId === 'vocabulary')
  ) {
    const vocabTopic = getTopicsByCategory('vocabulary')[0];
    if (vocabTopic) {
      topicsToPractise.push({
        topicId: vocabTopic.id,
        topicTitle: vocabTopic.title,
        categoryId: 'vocabulary',
        accuracy: 50,
        isOverdueRevision: true,
        message: 'Time to revise some words!',
      });
    }
  }

  topicsToPractise.sort((a, b) => {
    if (a.isOverdueRevision !== b.isOverdueRevision) {
      return a.isOverdueRevision ? -1 : 1;
    }
    return a.accuracy - b.accuracy;
  });

  const suggestedRevision =
    topicsToPractise.find((item) => item.isOverdueRevision) ??
    topicsToPractise[0] ??
    null;

  let recommendedLesson: LearningRecommendation | null = null;

  if (suggestedRevision) {
    const candidateLessons = getLessonsByTopic(suggestedRevision.topicId);
    const lesson = candidateLessons[0];
    if (lesson) {
      recommendedLesson = {
        lessonId: lesson.id,
        title: lesson.title,
        category: lesson.category,
        difficulty: lesson.difficulty,
        reason: suggestedRevision.message,
      };
    }
  }

  if (!recommendedLesson) {
    const preferredCategories = (profile?.interests ?? []).map((interest) =>
      interest.toLowerCase()
    ) as LearningCategoryId[];

    const orderedCategories = [...categories].sort((a, b) => {
      const aPreferred = preferredCategories.includes(a.id) ? 0 : 1;
      const bPreferred = preferredCategories.includes(b.id) ? 0 : 1;
      return aPreferred - bPreferred;
    });

    for (const category of orderedCategories) {
      const topics = getTopicsByCategory(category.id);
      for (const topic of topics) {
        const perf = perfMap.get(topic.id);
        const lessons = getLessonsByTopic(topic.id);
        const firstLesson = lessons[0];
        if (!firstLesson) {
          continue;
        }
        if (!perf) {
          recommendedLesson = {
            lessonId: firstLesson.id,
            title: firstLesson.title,
            category: firstLesson.category,
            difficulty: firstLesson.difficulty,
            reason: 'Ready for a new challenge!',
          };
          break;
        }
      }
      if (recommendedLesson) {
        break;
      }
    }
  }

  if (!recommendedLesson) {
    const fallbackTopic = getTopicsByCategory('vocabulary')[0];
    const fallbackLesson = fallbackTopic
      ? getLessonsByTopic(fallbackTopic.id)[0]
      : undefined;
    if (fallbackLesson) {
      recommendedLesson = {
        lessonId: fallbackLesson.id,
        title: fallbackLesson.title,
        category: fallbackLesson.category,
        difficulty: fallbackLesson.difficulty,
        reason: "You're getting better!",
      };
    }
  }

  if (recommendedLesson) {
    recordRecommendation(
      recommendedLesson.lessonId,
      recommendedLesson.reason
    ).catch((err: unknown) => {
      console.error('Failed to record recommendation history:', err);
    });
  }

  const averageDifficulty: ContentDifficulty =
    performances.some((p) => p.currentDifficulty === 'hard')
      ? 'hard'
      : performances.some((p) => p.currentDifficulty === 'medium')
        ? 'medium'
        : 'easy';

  return {
    recommendedLesson,
    topicsToPractise: topicsToPractise.slice(0, 3),
    suggestedRevision,
    currentDifficulty: averageDifficulty,
  };
}
