/* Small authored comparisons, independent of the sequential learning route. */
const TourPurpose = (() => {
  'use strict';
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function init({data, sourceUrl, reveal}) {
    if (!data.reviewGroups?.length && !data.reviewComparison) return;
    const trigger = document.getElementById('purpose-open');
    trigger.hidden = false;
    document.querySelectorAll('[data-purpose-open]').forEach(button => button.hidden = false);
    const dialog = make('dialog', 'purpose-dialog');
    dialog.id = 'purpose-dialog';
    dialog.setAttribute('aria-labelledby', 'purpose-title');
    const header = make('header', 'purpose-header');
    const title = make('h2', '', '목적별 검토');
    title.id = 'purpose-title';
    const close = make('button', '', '읽던 코드로 복귀');
    close.type = 'button';
    close.addEventListener('click', () => dialog.close());
    header.append(title, close);
    const body = make('div', 'purpose-body');
    const label = make('label', '', '검토할 목적');
    const select = make('select');
    select.id = 'purpose-select';
    label.htmlFor = select.id;
    data.reviewGroups.forEach((group, index) => {
      const option = make('option', '', group.title);
      option.value = String(index);
      select.append(option);
    });
    const content = make('section', 'purpose-content');
    const coverage = make('details', 'purpose-unassigned');
    coverage.append(make('summary', '', `묶음 밖 변경 · ${data.ungroupedChanges.length}개 범위`),
      make('p', '', '추가·삭제 줄 중 어느 목적에도 포함되지 않은 범위입니다. 해설과 묶음은 전체 영향 분석이 아닙니다.'));
    data.ungroupedChanges.forEach(ref => {
      const row = make('p');
      const button = make('button', '', `${ref.file} · ${ref.metadata ? '파일 속성 또는 코드 미리보기 없음' : `${ref.side === 'left' ? '변경 전' : '변경 후'} L${ref.start}–${ref.end}`}`);
      button.type = 'button';
      button.addEventListener('click', () => {
        dialog.close();
        const step = data.steps.find(step => step.file === ref.file);
        if (ref.metadata) location.hash = step.id;
        else reveal({...ref, body:'묶음 밖 변경'});
      });
      row.append(button);
      if (!ref.metadata) row.append(make('span', 'purpose-location', ref.explained ? ' · 순차 해설 있음' : ' · 해설 범위 밖'));
      coverage.append(row);
    });
    body.append(make('p', 'purpose-limit', '파일 순서와 별개인 저자 작성 검토 경로입니다. 정의 미리보기와 달리 변경과 호출부·계약·테스트를 나란히 대조합니다.'), label, select, content, coverage);
    if (!data.reviewGroups.length) {
      label.hidden = select.hidden = true;
      content.append(make('p', 'purpose-limit', '작성된 검토 목적 없음'));
    }
    dialog.append(header, body);
    document.body.append(dialog);
    let selected = 0;
    function excerpt(ref) {
      const panel = make('section', 'purpose-excerpt');
      panel.append(make('h4', '', ref.text), make('p', 'purpose-location', `${ref.path} · ${ref.side === 'left' ? '변경 전' : '변경 후'} L${ref.start}–${ref.end} · ${ref.fileChanged ? '변경 파일' : 'diff 밖 파일'}`));
      const pre = make('pre');
      pre.tabIndex = 0;
      pre.setAttribute('aria-label', `${ref.path} L${ref.start}–${ref.end}`);
      TourSyntax.rows(ref.rows, ref.path, globalThis.hljs);
      ref.rows.forEach(row => {
        const line = make('span', 'purpose-line');
        line.append(make('span', 'purpose-number', String(row.line)));
        const code = make('span', 'code-cell');
        TourSyntax.append(code, row);
        line.append(code);
        pre.append(line);
      });
      const link = make('a', '', '이 커밋의 원본 ↗');
      link.href = sourceUrl(ref.path, ref.start, ref.end, ref.side);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      panel.append(pre, link);
      return panel;
    }
    function renderGroup(index) {
      selected = index;
      const group = data.reviewGroups[index];
      content.replaceChildren(make('p', '', group.intent));
      const changes = make('details', 'purpose-changes');
      changes.append(make('summary', '', `연결된 변경 · ${group.changes.length}곳`));
      group.changes.forEach(ref => {
        const section = excerpt(ref);
        const jump = make('button', '', '이 변경의 diff 보기');
        jump.type = 'button';
        jump.addEventListener('click', () => {dialog.close(); reveal({...ref, body:ref.text});});
        section.append(jump);
        changes.append(section);
      });
      content.append(changes, make('h4', '', '대조할 관계'));
      const relations = make('div', 'purpose-relations');
      const comparison = make('section', 'purpose-comparison');
      if (!group.relations.length) comparison.append(make('p', 'purpose-limit', '대조 관계 미작성'));
      group.relations.forEach((relation, i) => {
        const button = make('button', '', relation.title);
        button.type = 'button';
        button.dataset.relation = relation.id;
        const show = () => {
          [...relations.children].forEach(b => b.setAttribute('aria-pressed', String(b === button)));
          comparison.replaceChildren(make('h3', '', relation.title), make('p', 'purpose-basis', relation.basis === 'source' ? '코드 근거 첨부' : '추론 포함'), make('p', '', relation.claim));
          if (relation.uncertainty) comparison.append(make('p', 'purpose-uncertainty', `확인하지 못한 부분: ${relation.uncertainty}`));
          const pair = make('div', 'purpose-pair');
          pair.append(excerpt(relation.from), excerpt(relation.to));
          comparison.append(pair);
        };
        button.addEventListener('click', show);
        relations.append(button);
        if (i === 0) show();
      });
      content.append(relations, comparison, make('h4', '', '분석하지 않은 범위'));
      const limits = make('ul');
      group.limits.forEach(text => limits.append(make('li', '', text)));
      content.append(limits, make('p', 'purpose-limit', '원본과 줄 범위의 검증은 관계의 의미를 보증하지 않습니다.'));
    }
    // Snapshot comparison also stays reachable when every old group was removed.
    if (data.reviewComparison) {
        const review = make('details', 'purpose-recheck');
        review.append(make('summary', '', '이전 snapshot과 비교'));
        for (const name of ['previous', 'current']) {
          const pin = data.reviewComparison[name];
          review.append(make('p', 'purpose-location', `${name}: base ${pin.base} · merge-base ${pin.mergeBase} · head ${pin.head}`));
        }
        const states = {added:'새 목적', removed:'제거됨', changed:'설명 또는 근거 변경 · 다시 확인', unchanged:'설명·인용 동일 · 유효성 보증 아님'};
        data.reviewComparison.groups.forEach(item => review.append(make('p', '', `${item.title}: ${states[item.status]}`)));
        body.insertBefore(review, coverage);
    }
    select.addEventListener('change', () => {renderGroup(Number(select.value)); body.scrollTop = 0;});
    let returnTo = trigger;
    function open(button) {
      returnTo = button;
      if (!content.children.length) renderGroup(selected);
      dialog.showModal();
      close.focus({preventScroll:true});
    }
    trigger.addEventListener('click', () => open(trigger));
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-purpose-open]');
      if (button) open(button);
    });
    dialog.addEventListener('close', () => {
      const visible = node => node?.isConnected && node.getClientRects().length;
      const target = [returnTo, document.getElementById('code-menu-toggle'),
        document.querySelector('#guide [data-purpose-open]'), trigger].find(visible);
      target?.focus({preventScroll:true});
    });
    dialog.addEventListener('click', event => {if (event.target === dialog) {const r = dialog.getBoundingClientRect(); if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();}});
  }
  return {init};
})();
