import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { getQuestionsForAge } from '../constants/onboarding';
import {
  AssessmentQuestion,
  AssessmentResult,
  LearningInterest,
} from '../types/onboarding';
import { calculateAssessmentResult } from '../utils/onboardingValidation';

interface OnboardingContextValue {
  age: number | null;
  interests: LearningInterest[];
  answers: Record<string, number>;
  questions: readonly AssessmentQuestion[];
  assessmentResult: AssessmentResult;
  setAge: (age: number) => void;
  toggleInterest: (interest: LearningInterest) => void;
  setAnswer: (questionId: string, optionIndex: number) => void;
  resetOnboarding: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

function getAgeGroup(age: number | null): string {
  if (age === null || age <= 6) {
    return 'early';
  }
  if (age <= 9) {
    return 'middle';
  }
  return 'older';
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [age, setAgeState] = useState<number | null>(null);
  const [interests, setInterests] = useState<LearningInterest[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const setAge = useCallback((nextAge: number) => {
    setAgeState((prevAge) => {
      if (getAgeGroup(prevAge) !== getAgeGroup(nextAge)) {
        setAnswers({});
      }
      return nextAge;
    });
  }, []);

  const toggleInterest = useCallback((interest: LearningInterest) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
  }, []);

  const setAnswer = useCallback((questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  }, []);

  const resetOnboarding = useCallback(() => {
    setAgeState(null);
    setInterests([]);
    setAnswers({});
  }, []);

  const questions = useMemo(() => getQuestionsForAge(age), [age]);

  const assessmentResult = useMemo(
    () => calculateAssessmentResult(questions, answers),
    [questions, answers]
  );

  const value = useMemo<OnboardingContextValue>(
    () => ({
      age,
      interests,
      answers,
      questions,
      assessmentResult,
      setAge,
      toggleInterest,
      setAnswer,
      resetOnboarding,
    }),
    [
      age,
      interests,
      answers,
      questions,
      assessmentResult,
      setAge,
      toggleInterest,
      setAnswer,
      resetOnboarding,
    ]
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding(): OnboardingContextValue {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
