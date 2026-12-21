import { LEARNING_EVENT, LEARNING_KEY, readLearning } from '@/lib/progress';

function decorateProgressDom() {
  const { ok, state } = readLearning();
  const completed = new Set(ok ? state.completedLessons : []);

  document.querySelectorAll<HTMLElement>('[data-lesson-path]').forEach((el) => {
    const done = completed.has(el.dataset.lessonPath ?? '');
    el.dataset.complete = done ? 'true' : 'false';
    const mark = el.querySelector<HTMLElement>('[data-complete-mark]');
    if (mark) mark.hidden = !done;
  });

  document.querySelectorAll<HTMLElement>('a[data-quiz-id]').forEach((el) => {
    const id = el.dataset.quizId ?? '';
    const result = ok ? state.quizResults[id] : undefined;
    const score = el.querySelector<HTMLElement>('[data-quiz-score]');
    if (score) {
      score.textContent = result
        ? `Highest score ${result.bestScore}/${result.total}${result.passed ? ' · passed' : ''}`
        : ok
          ? 'Not taken yet'
          : 'No saved score: check site storage';
    }
    el.dataset.quizPassed = result?.passed ? 'true' : 'false';
  });

  document.querySelectorAll<HTMLElement>('[data-chapter-scope]').forEach((scope) => {
    const links = Array.from(scope.querySelectorAll<HTMLElement>('[data-lesson-path]'));
    const total = links.length;
    const done = links.filter((el) => el.dataset.complete === 'true').length;
    const label = scope.querySelector<HTMLElement>('[data-chapter-progress]');
    if (label) label.textContent = done > 0 ? `${done} of ${total} complete` : `${total} lessons`;
  });

  document.querySelectorAll<HTMLElement>('[data-course-scope]').forEach((scope) => {
    const prefix = scope.dataset.coursePrefix ?? '';
    const total = Number(scope.dataset.courseTotal ?? '0');
    const done = ok
      ? Array.from(completed).filter((path) => path.startsWith(prefix)).length
      : 0;
    scope.dataset.courseDone = ok && total > 0 && done === total ? 'true' : 'false';
    const label = scope.querySelector<HTMLElement>('[data-course-progress]');
    if (label) {
      label.textContent = !ok
        ? 'No saved progress: check site storage'
        : done > 0
          ? `${done} of ${total} lessons`
          : 'Not started yet';
    }
    const bar = scope.querySelector<HTMLProgressElement>('progress[data-course-bar]');
    if (bar) {
      bar.max = total;
      bar.value = ok ? done : 0;
    }
  });
}

type ProgressDomWindow = Window & { __progressDomWired?: boolean };

export function initProgressDom() {
  if (typeof window === 'undefined') return;
  const win = window as ProgressDomWindow;
  if (win.__progressDomWired) {
    decorateProgressDom();
    return;
  }
  win.__progressDomWired = true;
  document.addEventListener('astro:page-load', decorateProgressDom);
  window.addEventListener(LEARNING_EVENT, decorateProgressDom);
  window.addEventListener('storage', (event) => {
    if (event.key === LEARNING_KEY) decorateProgressDom();
  });
  decorateProgressDom();
}
