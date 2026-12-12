import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CornerDownLeft, FileText, GraduationCap, Lightbulb, Search, X } from 'lucide-react';
import type { CourseDefinition } from './types';
import { buildSearchIndex, searchEntries, type SearchEntryKind, type SearchIndexEntry } from './search';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
  courses: CourseDefinition[];
  onNavigate: (courseSlug: string, lessonId?: string) => void;
}

const KIND_LABELS: Record<SearchEntryKind, string> = {
  concept: '核心概念',
  lesson: '课程章节',
  course: '旗舰课程',
  basis: '严谨依据',
};

function KindIcon({ kind }: { kind: SearchEntryKind }) {
  if (kind === 'concept') return <Lightbulb size={15} />;
  if (kind === 'lesson') return <BookOpen size={15} />;
  if (kind === 'course') return <GraduationCap size={15} />;
  return <FileText size={15} />;
}

export function SearchModal({ isOpen, onClose, onToggle, courses, onNavigate }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const searchIndex = useMemo(() => buildSearchIndex(courses), [courses]);
  const results = useMemo(() => searchEntries(searchIndex, query, 24), [searchIndex, query]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onToggle();
      } else if (isOpen && e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isOpen, onClose, onToggle]);

  useEffect(() => {
    if (isOpen) {
      setActiveIndex(0);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 15);
      return () => window.clearTimeout(timer);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSelect = (entry: SearchIndexEntry) => {
    onNavigate(entry.courseSlug, entry.lessonId);
    onClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex] ?? results[0];
      if (target) handleSelect(target);
    }
  };

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-search-idx="${activeIndex}"]`);
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="search-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="全局概念与课程检索"
    >
      <div className="search-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-row">
          <Search size={18} className="search-input-icon" />
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="搜索课程或概念（如 久期、DSR）"
            aria-label="搜索课程与概念"
          />
          {query && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setQuery('')}
              aria-label="清空搜索词"
            >
              清空
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="关闭搜索框"
          >
            <X size={17} />
          </button>
        </div>

        <div className="search-results-list" ref={listRef}>
          {results.length === 0 ? (
            <div className="search-empty">
              未找到与 “<strong>{query}</strong>” 匹配的概念、课时或文献依据。可尝试输入英文缩写或更简短的关键词（如 SVB、Sharpe、XGBoost）。
            </div>
          ) : (
            results.map((entry, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={entry.id}
                  type="button"
                  data-search-idx={idx}
                  className={`search-result-item ${isActive ? 'active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(entry)}
                >
                  <div className="search-result-top">
                    <span className={`search-kind-pill kind-${entry.kind}`}>
                      <KindIcon kind={entry.kind} />
                      <span>{KIND_LABELS[entry.kind]}</span>
                    </span>
                    <span className="search-result-course">
                      {entry.courseTitle}
                      {entry.lessonNumber ? ` · 第 ${entry.lessonNumber} 课` : ''}
                    </span>
                  </div>
                  <div className="search-result-title">{entry.title}</div>
                  <div className="search-result-sub">{entry.subtitle}</div>
                </button>
              );
            })
          )}
        </div>

        <div className="search-modal-footer">
          <div className="search-shortcuts">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> 切换
            </span>
            <span>
              <kbd>
                <CornerDownLeft size={11} />
              </kbd>{' '}
              直达课时
            </span>
            <span>
              <kbd>Esc</kbd> 关闭
            </span>
          </div>
          <span className="mono search-footer-count">
            共索引 {searchIndex.length} 条目
          </span>
        </div>
      </div>
    </div>
  );
}
