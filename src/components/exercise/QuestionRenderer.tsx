import { Question } from '../../types/content';
import { SubmittedAnswer } from '../../types/exercise';
import { FillBlankQuestion } from './FillBlankQuestion';
import { ImageQuestion } from './ImageQuestion';
import { MatchingQuestion } from './MatchingQuestion';
import { MultipleChoiceQuestion } from './MultipleChoiceQuestion';
import { TrueFalseQuestion } from './TrueFalseQuestion';
import { WordOrderingQuestion } from './WordOrderingQuestion';

interface QuestionRendererProps {
  question: Question;
  answer: SubmittedAnswer | undefined;
  disabled: boolean;
  onChange: (answer: SubmittedAnswer) => void;
}

export function QuestionRenderer({
  question,
  answer,
  disabled,
  onChange,
}: QuestionRendererProps) {
  switch (question.type) {
    case 'multiple_choice':
      return (
        <MultipleChoiceQuestion
          question={question}
          answer={answer}
          disabled={disabled}
          onChange={onChange}
        />
      );
    case 'true_false':
      return (
        <TrueFalseQuestion
          question={question}
          answer={answer}
          disabled={disabled}
          onChange={onChange}
        />
      );
    case 'fill_in_blank':
      return (
        <FillBlankQuestion
          question={question}
          answer={answer}
          disabled={disabled}
          onChange={onChange}
        />
      );
    case 'match_following':
      return (
        <MatchingQuestion
          question={question}
          answer={answer}
          disabled={disabled}
          onChange={onChange}
        />
      );
    case 'word_ordering':
      return (
        <WordOrderingQuestion
          question={question}
          answer={answer}
          disabled={disabled}
          onChange={onChange}
        />
      );
    case 'image_based':
      return (
        <ImageQuestion
          question={question}
          answer={answer}
          disabled={disabled}
          onChange={onChange}
        />
      );
  }
}
