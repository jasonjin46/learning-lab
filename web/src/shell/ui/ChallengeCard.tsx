import { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Circle, Compass, Lock, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useAcademyContext } from '../AcademyContext';
import {
  getCourseProgress,
  loadAcademyState,
  recordChallengeCompletion,
  subscribeAcademyStorage,
} from '../storage';
import type { ChallengeCardProps } from '../types';

export function ChallengeCard({
  courseSlug,
  lessonId: _lessonId,
  challengeId,
  title,
  goal,
  isSolved,
  hint,
  insightSummary,
  checklist,
  progressLabel,
  onResetChallenge,
}: ChallengeCardProps) {
  const academyCtx = useAcademyContext();
  const [standaloneSolved, setStandaloneSolved] = useState<boolean>(() => {
    if (academyCtx) return false;
    const state = loadAcademyState();
    return Boolean(getCourseProgress(state, courseSlug).completedChallenges?.[challengeId]);
  });
  const [justSolved, setJustSolved] = useState(false);
  const prevSolvedRef = useRef(isSolved);

  useEffect(() => {
    if (academyCtx) return;
    const sync = () => {
      const state = loadAcademyState();
      setStandaloneSolved(Boolean(getCourseProgress(state, courseSlug).completedChallenges?.[challengeId]));
    };
    sync();
    return subscribeAcademyStorage(sync);
  }, [academyCtx, courseSlug, challengeId]);

  const contextSolved = academyCtx
    ? Boolean(getCourseProgress(academyCtx.storage, courseSlug).completedChallenges?.[challengeId])
    : false;
  const wasPreviouslySolved = contextSolved || standaloneSolved;

  useEffect(() => {
    if (isSolved && !prevSolvedRef.current) {
      setJustSolved(true);
    } else if (!isSolved) {
      setJustSolved(false);
    }
    prevSolvedRef.current = isSolved;
  }, [isSolved]);

  useEffect(() => {
    if (!isSolved || wasPreviouslySolved) return;
    if (academyCtx) {
      academyCtx.markChallengeCompleted(courseSlug, challengeId);
    } else {
      recordChallengeCompletion(courseSlug, challengeId);
      setStandaloneSolved(true);
    }
  }, [isSolved, wasPreviouslySolved, academyCtx, courseSlug, challengeId]);

  const cardClass = isSolved
    ? `challenge-card solved ${justSolved ? 'celebrating' : ''}`
    : 'challenge-card pending';

  const isInsightUnlocked = isSolved || wasPreviouslySolved;

  return (
    <section className={cardClass} aria-label={title} data-challenge-id={challengeId}>
      <div className="challenge-header">
        <div className="challenge-title-row">
          <span className="challenge-icon-badge" aria-hidden="true">
            {isSolved ? <Trophy size={16} /> : <Compass size={16} />}
          </span>
          <h4 className="challenge-title">{title}</h4>
        </div>

        <div className="challenge-badges">
          {isSolved ? (
            <span className="badge badge-verified challenge-status-badge">
              <Sparkles size={13} />
              <span>挑战已通关</span>
            </span>
          ) : wasPreviouslySolved ? (
            <span className="badge badge-verified">
              <Award size={13} />
              <span>历史已通关</span>
            </span>
          ) : (
            <span className="badge badge-info">
              <span>未达标 · 调节参数闯关</span>
            </span>
          )}
          {onResetChallenge && (
            <button
              type="button"
              className="btn btn-ghost btn-sm challenge-reset-btn"
              onClick={onResetChallenge}
              title="重置回挑战初始困境状态"
            >
              <RotateCcw size={13} />
              <span>{isSolved || wasPreviouslySolved ? '再次尝试' : '重置场景'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="challenge-goal">
        <strong>通关目标：</strong>
        <span>{goal}</span>
      </div>

      {progressLabel && (
        <div className="challenge-progress-label mono">{progressLabel}</div>
      )}

      {checklist && checklist.length > 0 && (
        <ul className="challenge-checklist">
          {checklist.map((item, idx) => (
            <li key={idx} className={`challenge-check-item ${item.met ? 'met' : 'unmet'}`}>
              {item.met ? (
                <CheckCircle2 size={15} className="check-icon" />
              ) : (
                <Circle size={15} className="check-icon" />
              )}
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      )}

      {!isSolved && (
        <div className="challenge-hint">
          <strong>探索提示：</strong>
          <span>{hint}</span>
        </div>
      )}

      {isInsightUnlocked ? (
        <div className="challenge-insight unlocked">
          <div className="challenge-insight-head">
            <Sparkles size={15} />
            <span>通关顿悟总结{!isSolved && wasPreviouslySolved ? '（已解锁）' : ''}</span>
          </div>
          <p className="challenge-insight-body">{insightSummary}</p>
        </div>
      ) : (
        <div className="challenge-insight locked">
          <Lock size={14} />
          <span>完成上方挑战目标后，自动解锁「通关顿悟总结」</span>
        </div>
      )}
    </section>
  );
}
