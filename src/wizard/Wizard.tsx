import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import type { SurveyAnswers } from "../planner/types";
import { Step1Family } from "./steps/Step1Family";
import { Step2Duration } from "./steps/Step2Duration";
import { Step3Meals } from "./steps/Step3Meals";
import { Step4Allergies } from "./steps/Step4Allergies";
import { Step5Dislikes } from "./steps/Step5Dislikes";
import { Step6DishRatings } from "./steps/Step6DishRatings";
import { Step7Pantry } from "./steps/Step7Pantry";
import { Step8Kitchen } from "./steps/Step8Kitchen";
import { Step9Budget } from "./steps/Step9Budget";
import type { StepProps } from "./types";

const STEP_COMPONENTS: ((props: StepProps) => React.ReactElement)[] = [
  Step1Family,
  Step2Duration,
  Step3Meals,
  Step4Allergies,
  Step5Dislikes,
  Step6DishRatings,
  Step7Pantry,
  Step8Kitchen,
  Step9Budget,
];

export interface WizardProps {
  answers: SurveyAnswers;
  update: (patch: Partial<SurveyAnswers>) => void;
  onComplete: () => void;
  onExit: () => void;
}

export function Wizard({ answers, update, onComplete, onExit }: WizardProps) {
  const { t } = useLanguage();
  const [stepIndex, setStepIndex] = useState(0);
  const StepComponent = STEP_COMPONENTS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEP_COMPONENTS.length - 1;
  const progress = ((stepIndex + 1) / STEP_COMPONENTS.length) * 100;

  const canGoNext = () => {
    if (stepIndex === 2) return answers.mealTypes.length > 0; // meals step
    if (stepIndex === STEP_COMPONENTS.length - 1) return answers.budgetKzt > 0;
    return true;
  };

  const goNext = () => {
    if (!canGoNext()) return;
    if (isLast) {
      onComplete();
    } else {
      setStepIndex((i) => Math.min(STEP_COMPONENTS.length - 1, i + 1));
    }
  };

  const goBack = () => {
    if (isFirst) {
      onExit();
    } else {
      setStepIndex((i) => Math.max(0, i - 1));
    }
  };

  return (
    <main className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
        <span className="muted">{t.wizard.stepOf(stepIndex + 1, STEP_COMPONENTS.length, t.wizard.stepTitles[stepIndex])}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
      </div>

      <StepComponent key={stepIndex} answers={answers} update={update} />

      <div className="wizard-nav">
        <button type="button" className="btn btn-secondary" onClick={goBack}>
          ← {t.common.back}
        </button>
        <button type="button" className="btn btn-primary btn-block" onClick={goNext} disabled={!canGoNext()}>
          {isLast ? t.wizard.finish : `${t.common.next} →`}
        </button>
      </div>
    </main>
  );
}
