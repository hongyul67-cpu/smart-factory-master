/* 교사용 장에 이미 그려진 본문·그림·발문을 학생 기록지에도 그대로 사용한다. */
(() => {
  const params = new URLSearchParams(location.search);
  const native = document.getElementById('slides');
  if (!native) return;
  const make = (tag, value) => {
    const n = document.createElement(tag);
    if (value !== undefined) n.textContent = value;
    return n;
  };
  function link(label, url) {
    const a = make('a', label); a.href = url; return a;
  }
  function urlFor(number, week, mode) {
    const url = new URL(location.href);
    url.searchParams.set('slide', number);
    if (week) url.searchParams.set('w', week);
    if (mode) url.searchParams.set('sheet', mode); else url.searchParams.delete('sheet');
    url.hash = mode ? '' : 'slides';
    return url.href;
  }
  function current() {
    const position = native.querySelector('#position,#pageNo').textContent.match(/(\d+)\s*\/\s*\d+/);
    const number = Number(position[1]);
    const node = native.querySelector('article.slide:not([hidden]),.deck,.slide:not([hidden])');
    const heading = node.querySelector('h3').textContent;
    const label = (node.querySelector('small') || node.querySelector('h3')).textContent;
    return {number, node, heading, week: Number(label.match(/(\d+)주/)[1])};
  }
  const firstBottle = state => location.pathname.endsWith('/hazard-flow.html') && state.number === 1;
  const bottleQuestion = '음료 병이 세척된 뒤 상자에 담기기까지 어떤 공정을 차례로 거치나요?';
  if (!params.has('sheet')) {
    const bar = make('div'); bar.className = 'wk-tools slide-sheet-links'; native.append(bar);
    const update = () => {
      const state = current();
      bar.replaceChildren();
      if (firstBottle(state)) bar.append(make('p', bottleQuestion));
      for (const [mode, name] of [['pc','이 장 PC 활동지'], ['paper','이 장 A4 활동지']]) {
        const a = link(name, urlFor(state.number,state.week,mode)); a.target='_blank';a.rel='noopener';bar.append(a);
      }
    };
    const related = make('div');native.append(related);
    function showRelated() {
      if (!window.SlideRelated) return;
      const state=current(), name=location.pathname.split('/').pop().replace('.html','');
      const index=Math.min(8,Math.ceil(state.week/2)), padded=String(state.week).padStart(2,'0');
      const items=[
        {label:state.week===1?'적용 · P2 포장 라인에서 공정 찾기':state.week+'주 · 짝 실습 적용',url:'handout/class-w'+padded+'.html#practice'},
        {label:'기초·심화 보충지 · '+index+'단원',url:'handout/m'+index+'-plus.html'}];
      related.replaceChildren(window.SlideRelated.create({key:'smart-factory/'+name+'/'+state.number,items,editable:true}));
    }
    if (window.SlideRelated) showRelated();
    else {
      const script=document.createElement('script');
      script.src=location.protocol==='file:'?'../links/slide-related.js':'https://hongyul67-cpu.github.io/links/slide-related.js';
      script.onload=showRelated;document.head.append(script);
    }
    update();
    for (const id of ['prev','next']) native.querySelector('#'+id).addEventListener('click',showRelated);
    for (const id of ['prev','next']) native.querySelector('#'+id).addEventListener('click', update);
    return;
  }
  const nav = make('nav'), article = make('article'), source = make('div'), main = make('main');
  source.className='sol';article.id='slide-student-record';
  let title, question, identity, application, bottle = false;
  const state=current();
  title=state.heading;identity='스마트공장 · '+state.week+'주 · '+state.number+'장';
  const copy=state.node.cloneNode(true);copy.removeAttribute('hidden');copy.removeAttribute('id');copy.querySelectorAll('[id]').forEach(n=>{if(!n.closest('svg'))n.removeAttribute('id');});
  const ask=copy.querySelector('p:last-child b,strong:last-child') || copy.querySelector('p:last-child');
  question=ask ? ask.textContent : '';
  if (ask) (ask.parentElement.tagName==='P' ? ask.parentElement : ask).remove();
  const small=copy.querySelector('small');if(small)small.remove();
  const h=copy.querySelector('h3');if(h)h.remove();
  source.append(copy);
  bottle=firstBottle(state);
  nav.append(link('교사용 같은 장',urlFor(state.number,state.week,'')));
  application=link(state.week===1?'다음 적용 · P2 포장 라인':'다음 적용 · '+state.week+'주 짝 실습','handout/class-w'+String(state.week).padStart(2,'0')+'.html#practice');
  const print=make('button','A4 인쇄');print.type='button';print.onclick=()=>window.print();nav.append(print);
  const closeSheet=make('button','자료 닫고 보던 장으로');closeSheet.type='button';closeSheet.onclick=()=>window.close();nav.append(closeSheet);
  const css=make('link');css.rel='stylesheet';css.href='slide-sheet.css';document.head.append(css);
  const id=make('div');id.className='ident';
  for (const caption of ['반·번호','이름','짝 이름']) { const l=make('label',caption);l.append(make('input'));id.append(l); }
  article.append(nav,make('p',identity),make('h1',title),id,make('h2','교사가 설명한 자료'),source);
  if (bottle) {
    article.append(make('h2',bottleQuestion));
    const table=make('table');table.className='bottle';const top=table.insertRow(),row=table.insertRow();
    for (let i=1;i<=5;i++) {const h=make('th',i+'단계');top.append(h);const field=make('input');field.setAttribute('aria-label',i+'단계 공정');row.insertCell().append(field);}
    article.append(table);
  }
  const q=make('h2','같이 복습하자');article.append(q);
  const prompt=make('p');prompt.innerHTML=question;article.append(prompt);
  for (const caption of ['내 답','근거로 삼은 그림의 위치·기록·문장','짝이 확인하거나 보완한 점']) {
    const l=make('label',caption), input=make('textarea');input.setAttribute('aria-label',caption);l.append(input);article.append(l);
  }
  if(application){const more=make('nav');more.append(application);article.append(more);}
  main.append(article);document.body.className='slide-sheet-page';document.body.replaceChildren(main);
  document.title=title+' · 같은 장 활동지';
})();