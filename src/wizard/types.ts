import type { SurveyAnswers } from "../planner/types";

export interface StepProps {
  answers: SurveyAnswers;
  update: (patch: Partial<SurveyAnswers>) => void;
}
