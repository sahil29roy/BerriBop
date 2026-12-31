import { AssessmentQuestion, LearningInterest } from '../types/onboarding';

export const AGE_OPTIONS: readonly number[] = [4, 5, 6, 7, 8, 9, 10, 11, 12];

export const LEARNING_INTERESTS: readonly LearningInterest[] = [
  'Vocabulary',
  'Grammar',
  'Reading',
  'Writing',
  'Listening',
  'Speaking',
  'Phonics',
];

const EARLY_QUESTIONS: readonly AssessmentQuestion[] = [
  {
    id: 'early-1',
    prompt: 'Which letter starts the word "Apple"?',
    options: ['A', 'B', 'C'],
    correctIndex: 0,
  },
  {
    id: 'early-2',
    prompt: 'Which one is a colour?',
    options: ['Chair', 'Yellow', 'Spoon'],
    correctIndex: 1,
  },
  {
    id: 'early-3',
    prompt: 'What sound does a cat say?',
    options: ['Woof', 'Moo', 'Meow'],
    correctIndex: 2,
  },
  {
    id: 'early-4',
    prompt: 'Which word is an animal?',
    options: ['Bear', 'Book', 'Shoe'],
    correctIndex: 0,
  },
];

const MIDDLE_QUESTIONS: readonly AssessmentQuestion[] = [
  {
    id: 'mid-1',
    prompt: 'Choose the correct word: "The bird ___ in the sky."',
    options: ['flies', 'swims', 'reads'],
    correctIndex: 0,
  },
  {
    id: 'mid-2',
    prompt: 'Which word rhymes with "cat"?',
    options: ['Dog', 'Hat', 'Cup'],
    correctIndex: 1,
  },
  {
    id: 'mid-3',
    prompt: 'What is the opposite of "big"?',
    options: ['Tall', 'Fast', 'Small'],
    correctIndex: 2,
  },
  {
    id: 'mid-4',
    prompt: 'Choose the correct sentence:',
    options: ['She like apples.', 'She likes apples.', 'She liking apples.'],
    correctIndex: 1,
  },
];

const OLDER_QUESTIONS: readonly AssessmentQuestion[] = [
  {
    id: 'old-1',
    prompt: 'Choose the correct past tense: "Yesterday, we ___ to the park."',
    options: ['go', 'went', 'going'],
    correctIndex: 1,
  },
  {
    id: 'old-2',
    prompt: 'Which word is an adjective in "The cheerful parrot sang loudly"?',
    options: ['cheerful', 'parrot', 'sang'],
    correctIndex: 0,
  },
  {
    id: 'old-3',
    prompt: 'Choose the word that means the same as "happy":',
    options: ['Tired', 'Quiet', 'Glad'],
    correctIndex: 2,
  },
  {
    id: 'old-4',
    prompt: 'Complete the sentence: "There ___ three books on the desk."',
    options: ['is', 'are', 'was'],
    correctIndex: 1,
  },
];

export function getQuestionsForAge(age: number | null): readonly AssessmentQuestion[] {
  if (age === null || age <= 6) {
    return EARLY_QUESTIONS;
  }

  if (age <= 9) {
    return MIDDLE_QUESTIONS;
  }

  return OLDER_QUESTIONS;
}
