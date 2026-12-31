import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CATEGORIES = [
  'vocabulary',
  'grammar',
  'reading',
  'writing',
  'listening',
  'speaking',
  'phonics',
];

const errors = [];
const warnings = [];
const topicIds = new Set();
const lessonIds = new Set();
const exerciseIds = new Set();
const questionIds = new Set();
const promptMap = new Map();
const validImageKeys = new Set(['bear', 'parrot']);
const validDifficulties = new Set(['easy', 'medium', 'hard']);
const validTypes = new Set([
  'multiple_choice',
  'true_false',
  'fill_in_blank',
  'match_following',
  'word_ordering',
  'image_based',
]);

for (const category of CATEGORIES) {
  const topicsPath = path.join(ROOT, 'content', category, 'topics.json');
  if (!fs.existsSync(topicsPath)) {
    errors.push(`Missing topics file: ${topicsPath}`);
    continue;
  }

  const topics = JSON.parse(fs.readFileSync(topicsPath, 'utf8'));
  if (!Array.isArray(topics) || topics.length === 0) {
    errors.push(`Empty topics array in ${topicsPath}`);
  } else {
    for (const topic of topics) {
      if (!topic.id || !topic.title) {
        errors.push(`Topic missing id or title in ${topicsPath}`);
      }
      if (topicIds.has(topic.id)) {
        errors.push(`Duplicate topic ID "${topic.id}" in ${topicsPath}`);
      }
      topicIds.add(topic.id);
    }
  }

  const lessonsDir = path.join(ROOT, 'content', category, 'lessons');
  if (!fs.existsSync(lessonsDir)) {
    errors.push(`Missing lessons directory: ${lessonsDir}`);
    continue;
  }

  const lessonFiles = fs
    .readdirSync(lessonsDir)
    .filter((f) => f.endsWith('.json'));
  if (lessonFiles.length === 0) {
    errors.push(`No lesson JSON files found in ${lessonsDir}`);
  }

  for (const file of lessonFiles) {
    const filePath = path.join(lessonsDir, file);
    const bundle = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const { lesson, exercises = [], questions = [] } = bundle;

    if (!lesson || !lesson.id || !lesson.title) {
      errors.push(`Invalid lesson metadata in ${filePath}`);
      continue;
    }
    if (lessonIds.has(lesson.id)) {
      errors.push(`Duplicate lesson ID "${lesson.id}" in ${filePath}`);
    }
    if (!topicIds.has(lesson.topicId)) {
      errors.push(
        `Lesson "${lesson.id}" references unknown topic "${lesson.topicId}" in ${filePath}`
      );
    }
    if (!validDifficulties.has(lesson.difficulty)) {
      errors.push(
        `Lesson "${lesson.id}" has invalid difficulty "${lesson.difficulty}" in ${filePath}`
      );
    }
    lessonIds.add(lesson.id);

    const localExerciseIds = new Set();
    for (const ex of exercises) {
      if (!ex.id || !ex.title) {
        errors.push(`Invalid exercise in ${filePath}`);
      }
      if (exerciseIds.has(ex.id)) {
        errors.push(`Duplicate exercise ID "${ex.id}" in ${filePath}`);
      }
      exerciseIds.add(ex.id);
      localExerciseIds.add(ex.id);
    }

    for (const q of questions) {
      if (!q.id || !q.prompt?.trim()) {
        errors.push(`Question missing id or prompt in ${filePath}`);
      }
      if (questionIds.has(q.id)) {
        errors.push(`Duplicate question ID "${q.id}" in ${filePath}`);
      }
      questionIds.add(q.id);

      if (!localExerciseIds.has(q.exerciseId)) {
        errors.push(
          `Question "${q.id}" references unknown exercise "${q.exerciseId}" in ${filePath}`
        );
      }
      if (!validDifficulties.has(q.difficulty)) {
        errors.push(
          `Question "${q.id}" has invalid difficulty "${q.difficulty}" in ${filePath}`
        );
      }
      if (!validTypes.has(q.type)) {
        errors.push(
          `Question "${q.id}" has invalid type "${q.type}" in ${filePath}`
        );
      }
      if (q.type === 'image_based' && !validImageKeys.has(q.imageKey)) {
        errors.push(
          `Question "${q.id}" references missing imageKey "${q.imageKey}" in ${filePath}`
        );
      }

      const normPrompt = (q.prompt || '').trim().toLowerCase();
      if (promptMap.has(normPrompt)) {
        warnings.push(
          `Duplicate prompt on "${q.id}" (matches "${promptMap.get(normPrompt)}")`
        );
      } else if (normPrompt) {
        promptMap.set(normPrompt, q.id);
      }
    }
  }
}

console.log(
  `Validated ${CATEGORIES.length} categories, ${topicIds.size} topics, ${lessonIds.size} lessons, ${exerciseIds.size} exercises, ${questionIds.size} questions.`
);
if (warnings.length > 0) {
  console.log('Warnings:', warnings);
}
if (errors.length > 0) {
  console.error('Errors:', errors);
  process.exit(1);
}
console.log('Content validation passed with 0 errors.');
