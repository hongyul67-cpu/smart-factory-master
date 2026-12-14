/* 주차별 참고표, 시범, 한 번 풀어 보는 별도 연습. 과제 폼의 입력값과 분리한다. */
(() => {
  const cards = window.smartFactoryWeeks;
  const weeks = Object.keys(cards);
  const requested = new URLSearchParams(location.search).get('w');
  const week = weeks.includes(requested) ? requested : weeks[0];
  const data = cards[week];
  const module = Math.min(8, Math.ceil(Number(week) / 2));
  const sheet = 'handout/w' + week.padStart(2, '0') + '.html';
  const practice = document.createElement('section');
  practice.id = 'practice';
  practice.dataset.keep = 'off';
  practice.tabIndex = -1;
  const lesson = document.querySelector('#slides');
  lesson.after(practice);

  function put(parent, type, content, cls) {
    const element = document.createElement(type);
    if (cls) element.className = cls;
    if (content) element.textContent = content;
    parent.append(element);
    return element;
  }
  function link(parent, url, title) {
    const a = put(parent, 'a', title);
    a.href = url;
    return a;
  }
  const nav = put(lesson, 'nav', '', 'wk-tools');
  nav.setAttribute('aria-label', '이번 모듈 자료');
  for (const w of weeks) {
    const url = new URL(location.href);
    url.searchParams.set('w', w);
    url.searchParams.delete('slide');
    url.searchParams.delete('sheet');
    url.hash = 'slides';
    if (w === week) put(nav, 'strong', w + '주');
    else link(nav, url, w + '주');
  }
  link(nav, '#practice', '시범·연습');
  link(nav, sheet, week + '주 유인물');
  link(nav, 'handout/m' + module + '-plus.html', '기초·심화 보충지');
  put(practice, 'h2', week + '주 · ' + data.title);
  const source = put(practice, 'p');
  link(source, 'index.html#board', '과목 홈 수업 슬라이드');
  source.append(' → ' + data.lecture + ' · 이번 주 ' + data.slide);
  const sample = put(practice, 'div', '', 'wk-demo');
  put(sample, 'strong', '시범 · ' + data.model[0]);
  put(sample, 'p', data.model[1].replace('｜', ' → '));
  const [question, a, b, correct, feedback] = data.quiz;
  const quiz = put(practice, 'div', '', 'wk-quiz');
  put(quiz, 'h3', question);
  const actions = put(quiz, 'div', '', 'wk-tools');
  const result = put(quiz, 'p');
  result.setAttribute('role', 'status');
  [a, b].forEach((label, idx) => {
    const button = put(actions, 'button', label);
    button.type = 'button';
    button.addEventListener('click', () => {
      for (const choice of actions.children) choice.disabled = true;
      const response = idx === Number(correct) ? '맞았습니다. ' : '다시 비교해 볼 답은 ‘' + [a, b][correct] + '’입니다. ';
      result.textContent = response + feedback;
    });
  });
  const material = put(practice, 'details', '', 'wk-ref');
  put(material, 'summary', '받는 자료 · ' + data.caption + ' (가상 기록)');
  const scroll = put(material, 'div', '', 'wk-table');
  const table = put(scroll, 'table');
  data.table.forEach((row, i) => {
    const tr = put(table, 'tr');
    row.forEach((value, j) => put(tr, i && j ? 'td' : 'th', value));
  });
  put(material, 'p', '따라 하기 · ' + data.task);
  put(practice, 'p', data.send);
  const more = put(practice, 'div', '', 'wk-tools');
  link(more, sheet, '유인물 1쪽 열기');
  link(more, '#worksheet', '모듈 관찰지');
  link(more, '#assignment', '파일 과제');
  const handoff = document.createElement('details');
  handoff.className = 'wk-ref';
  document.querySelector('#assignment h2').after(handoff);
  put(handoff, 'summary', '어느 유인물에서 옮길까요?');
  for (const w of weeks) {
    const p = put(handoff, 'p');
    link(p, 'handout/w' + w.padStart(2, '0') + '.html', w + '주');
    p.append(' · ' + cards[w].send);
  }
  put(practice, 'p', data.next, 'wk-next');
})();
