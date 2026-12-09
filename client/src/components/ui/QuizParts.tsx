import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

export interface QuizQuestionData {
  id: string;
  question: string;
  options: string[];
  concept: string;
}

interface QuizQuestionCardProps {
  question: QuizQuestionData;
  index: number;
  total: number;
  selected: number | undefined;
  onSelect: (optionIndex: number) => void;
  groupName: string;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Multiple-choice question with lettered radio options. */
export const QuizQuestionCard: React.FC<QuizQuestionCardProps> = ({
  question,
  index,
  total,
  selected,
  onSelect,
  groupName,
}) => (
  <fieldset className="space-y-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
    <legend className="sr-only">
      Question {index + 1} of {total}
    </legend>
    <div className="flex items-center gap-2.5">
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-[11px] font-bold text-indigo-700">
        {index + 1}
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {question.concept} · {index + 1} of {total}
      </span>
    </div>
    <p className="text-sm font-semibold leading-relaxed text-slate-900">{question.question}</p>
    <div className="space-y-2">
      {question.options.map((opt, oIdx) => {
        const checked = selected === oIdx;
        return (
          <label
            key={oIdx}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-all ${
              checked
                ? 'border-indigo-400 bg-indigo-50 text-indigo-950 shadow-[0_0_0_3px_rgba(95,72,240,0.1)]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <input
              type="radio"
              name={groupName}
              checked={checked}
              onChange={() => onSelect(oIdx)}
              className="sr-only"
            />
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                checked ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {LETTERS[oIdx] ?? oIdx + 1}
            </span>
            <span className="pt-0.5 leading-snug">{opt}</span>
          </label>
        );
      })}
    </div>
  </fieldset>
);

interface BreakdownItem {
  questionId: string;
  concept: string;
  isCorrect: boolean;
  explanation: string;
}

/** Per-question correct / missed review list. */
export const QuizBreakdownList: React.FC<{ items: BreakdownItem[]; scrollable?: boolean }> = ({
  items,
  scrollable = false,
}) => (
  <div className={`space-y-2.5 ${scrollable ? 'max-h-96 overflow-y-auto pr-1' : ''}`}>
    {items.map((item, idx) => (
      <div
        key={item.questionId}
        className={`flex gap-3 rounded-xl border p-4 ${
          item.isCorrect ? 'border-emerald-200 bg-emerald-50/60' : 'border-rose-200 bg-rose-50/60'
        }`}
      >
        {item.isCorrect ? (
          <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-600" />
        ) : (
          <XCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-500" />
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-slate-800">
              Q{idx + 1} · {item.concept}
            </span>
            <span className={`font-semibold ${item.isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
              {item.isCorrect ? 'Correct' : 'Missed'}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.explanation}</p>
        </div>
      </div>
    ))}
  </div>
);
