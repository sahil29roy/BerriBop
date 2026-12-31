import {
  GrammarTopicItem,
  ListeningActivity,
  ReadingPassage,
  SpeakingActivity,
  VocabularyItem,
  WritingActivity,
} from '../types/modules';

export const VOCABULARY_ITEMS: readonly VocabularyItem[] = [
  {
    id: 'vocab-apple',
    word: 'Apple',
    meaning: 'A fruit that can be red, green, or yellow.',
    definition: 'A sweet, crunchy fruit that grows on trees.',
    exampleSentence: 'I eat an apple for my snack.',
    topic: 'Fruits and Vegetables',
    difficulty: 'easy',
    audioKey: 'wordApple',
    practiceLessonId: 'vocabulary-level-1',
  },
  {
    id: 'vocab-bear',
    word: 'Bear',
    meaning: 'A large, furry forest animal.',
    definition: 'A friendly woodland animal with round ears and soft fur.',
    exampleSentence: 'The bear waves hello in the meadow.',
    topic: 'Animals',
    difficulty: 'easy',
    imageKey: 'bear',
    audioKey: 'wordBear',
    practiceLessonId: 'vocabulary-level-1',
  },
  {
    id: 'vocab-parrot',
    word: 'Parrot',
    meaning: 'A colourful bird that can repeat words.',
    definition: 'A bright bird with a curved beak and cheerful feathers.',
    exampleSentence: 'The purple parrot sings a happy song.',
    topic: 'Animals',
    difficulty: 'easy',
    imageKey: 'parrot',
    practiceLessonId: 'vocabulary-level-1',
  },
  {
    id: 'vocab-yellow',
    word: 'Yellow',
    meaning: 'The bright colour of the sun and bananas.',
    definition: 'A warm, cheerful colour you see in sunshine.',
    exampleSentence: 'The sun shines bright yellow in the sky.',
    topic: 'Colours',
    difficulty: 'easy',
    practiceLessonId: 'vocabulary-level-1',
  },
  {
    id: 'vocab-book',
    word: 'Book',
    meaning: 'Pages with stories or pictures held together.',
    definition: 'Something you open and read to learn new things.',
    exampleSentence: 'I read a storybook before bedtime.',
    topic: 'School',
    difficulty: 'medium',
    practiceLessonId: 'vocabulary-level-1',
  },
];

export const GRAMMAR_TOPICS: readonly GrammarTopicItem[] = [
  {
    id: 'grammar-nouns',
    topic: 'Nouns',
    title: 'Naming Words (Nouns)',
    explanation: 'A noun is the name of a person, place, animal, or thing.',
    rules: [
      'Every person, place, animal, or thing has a naming word.',
      'Nouns help us know who or what a sentence is about.',
    ],
    examples: [
      { label: 'Person', example: 'Teacher' },
      { label: 'Place', example: 'School' },
      { label: 'Animal', example: 'Dog' },
      { label: 'Thing', example: 'Book' },
    ],
    difficulty: 'easy',
    practiceLessonId: 'grammar-level-1',
  },
  {
    id: 'grammar-verbs',
    topic: 'Verbs',
    title: 'Action Words (Verbs)',
    explanation: 'A verb tells us what someone or something does.',
    rules: [
      'Action words show movement or something happening.',
      'Add -s to the verb for one person or animal (The bird flies).',
    ],
    examples: [
      { label: 'Run', example: 'The puppy runs fast.' },
      { label: 'Fly', example: 'The bird flies in the sky.' },
      { label: 'Read', example: 'We read together.' },
    ],
    difficulty: 'easy',
    practiceLessonId: 'grammar-level-1',
  },
  {
    id: 'grammar-adjectives',
    topic: 'Adjectives',
    title: 'Describing Words (Adjectives)',
    explanation: 'An adjective describes a noun, such as its colour or size.',
    rules: [
      'Adjectives tell us more about a person, animal, or thing.',
      'They often come right before the noun.',
    ],
    examples: [
      { label: 'Colour', example: 'A yellow sun' },
      { label: 'Size', example: 'A small bird' },
      { label: 'Feeling', example: 'A happy bear' },
    ],
    difficulty: 'medium',
    practiceLessonId: 'grammar-level-1',
  },
];

export const READING_PASSAGES: readonly ReadingPassage[] = [
  {
    id: 'reading-passage-1',
    title: "Tom's Red Ball",
    topic: 'Everyday Activities',
    difficulty: 'easy',
    readingLevel: 'Beginner (Level 1)',
    estimatedMinutes: 3,
    imageKey: 'bear',
    paragraphs: [
      'Tom goes to the sunny park with his best friend.',
      'He brings his bright red ball to play catch on the green grass.',
      'They toss the ball back and forth and laugh together.',
    ],
    comprehensionLessonId: 'reading-level-1',
  },
  {
    id: 'reading-passage-2',
    title: "Pip the Parrot's Morning",
    topic: 'Animals',
    difficulty: 'medium',
    readingLevel: 'Explorer (Level 2)',
    estimatedMinutes: 4,
    imageKey: 'parrot',
    paragraphs: [
      'Pip the purple parrot wakes up early in the tall mango tree.',
      'She says "Good morning!" to the friendly bear below.',
      'Together they share sweet yellow fruit and listen to the wind.',
    ],
    comprehensionLessonId: 'reading-level-1',
  },
];

export const WRITING_ACTIVITIES: readonly WritingActivity[] = [
  {
    id: 'writing-act-1',
    title: 'Missing Word & Spelling',
    activityType: 'Word Spelling',
    instruction: 'Type the missing word carefully. Check your spelling!',
    difficulty: 'medium',
    lessonId: 'writing-level-1',
  },
  {
    id: 'writing-act-2',
    title: 'Sentence & Greeting Builder',
    activityType: 'Word Ordering',
    instruction: 'Tap the words in the right order to form a friendly greeting.',
    difficulty: 'easy',
    lessonId: 'writing-level-1',
  },
];

export const LISTENING_ACTIVITIES: readonly ListeningActivity[] = [
  {
    id: 'listening-act-1',
    title: 'Pond Sound & Friend Match',
    instruction:
      'Listen to the local audio clip, then answer the listening questions.',
    audioKey: 'listeningStory',
    difficulty: 'easy',
    lessonId: 'listening-level-1',
  },
  {
    id: 'listening-act-2',
    title: 'Morning Greeting Listen',
    instruction:
      'Listen carefully to the greeting melody and practice identifying the friend.',
    audioKey: 'sentenceGreeting',
    difficulty: 'easy',
    lessonId: 'listening-level-1',
  },
];

export const SPEAKING_ACTIVITIES: readonly SpeakingActivity[] = [
  {
    id: 'speaking-act-1',
    title: 'Say Hello!',
    targetText: 'Hello, friend! How are you?',
    instruction:
      'Listen to the audio, say the greeting aloud clearly, then mark as practised.',
    audioKey: 'sentenceGreeting',
    difficulty: 'easy',
  },
  {
    id: 'speaking-act-2',
    title: 'Apple Word Practice',
    targetText: 'I eat a sweet red apple.',
    instruction:
      'Listen to the word sound, repeat the sentence aloud, and mark as practised.',
    audioKey: 'wordApple',
    difficulty: 'easy',
  },
  {
    id: 'speaking-act-3',
    title: 'Bear Friend Phrase',
    targetText: 'The friendly bear waves hello.',
    instruction:
      'Listen and repeat the sentence aloud at your own pace.',
    audioKey: 'wordBear',
    difficulty: 'medium',
  },
];
