import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from './types';

interface QuizSectionProps {
  lessonId: string;
  questions: QuizQuestion[];
  savedAnswers: Record<string, number>;
  onSelectAnswer: (question: QuizQuestion, chosenIndex: number) => void;
  onResetLessonQuiz?: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizSection({
  lessonId,
  questions,
  savedAnswers,
  onSelectAnswer,
}: QuizSectionProps) {
  const answeredCount = questions.filter((q) => savedAnswers[`${lessonId}::${q.id}`] !== undefined).length;
  const correctCount = questions.filter(
    (q) => savedAnswers[`${lessonId}::${q.id}`] === q.correctIndex
  ).length;

  return (
    <section className="quiz-wrapper" aria-label="本课情景判断测验">
      <div className="quiz-header">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HelpCircle size={19} color="var(--accent-primary)" />
            <span>本课直觉检验（{questions.length} 道情景判断）</span>
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            不考死记硬背公式——结合本课图解与核心机制做情景判断，答错自动记入错题本并给出原理解析。
          </p>
        </div>
        <div className="badge badge-info mono">
          已答 {answeredCount}/{questions.length} · 答对 {correctCount}
        </div>
      </div>

      {questions.map((q, qIdx) => {
        const key = `${lessonId}::${q.id}`;
        const chosen = savedAnswers[key];
        const hasAnswered = chosen !== undefined;
        const isCorrect = hasAnswered && chosen === q.correctIndex;

        return (
          <div key={q.id} className="quiz-question-card">
            <div className="quiz-q-prompt">
              <span className="mono" style={{ color: 'var(--accent-primary)', marginRight: '0.45rem' }}>
                Q{qIdx + 1}.
              </span>
              {q.prompt}
            </div>
            <div className="quiz-options">
              {q.options.map((opt, oIdx) => {
                let cls = 'quiz-option';
                if (hasAnswered) {
                  if (oIdx === q.correctIndex) cls += ' correct';
                  else if (oIdx === chosen) cls += ' wrong';
                }
                return (
                  <button
                    key={oIdx}
                    type="button"
                    className={cls}
                    onClick={() => onSelectAnswer(q, oIdx)}
                  >
                    <span className="quiz-option-letter">{LETTERS[oIdx]}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {hasAnswered && (
              <div className={`quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  {isCorrect ? (
                    <>
                      <CheckCircle2 size={16} color="var(--accent-positive)" />
                      <span>直觉准确！</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={16} color="var(--accent-danger)" />
                      <span>踩到常见直觉坑了（已记入错题本，可随时重选修正）</span>
                    </>
                  )}
                </div>
                {!isCorrect && q.optionFeedback?.[chosen] && (
                  <p style={{ margin: '0 0 0.45rem' }}>
                    <strong>为什么选项 {LETTERS[chosen]} 不对：</strong>
                    {q.optionFeedback[chosen]}
                  </p>
                )}
                <p style={{ margin: 0 }}>
                  <strong>直觉解析：</strong>
                  {q.intuitionExplanation}
                </p>
              </div>
            )}
          </div>
        );
      })}

      {answeredCount > 0 && answeredCount === questions.length && correctCount < questions.length && (
        <div
          style={{
            marginTop: '1rem',
            fontSize: '0.84rem',
            color: 'var(--ink-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
          }}
        >
          <RotateCcw size={14} />
          <span>提示：可以直接点击错题的正确选项重新作答，答对后会自动移出错题本。</span>
        </div>
      )}
    </section>
  );
}
