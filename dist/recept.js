(() => {
  const byId = id => document.getElementById(id);
  const steps = [...document.querySelectorAll('#bereiding h3')].map(title => ({
    name: title.textContent,
    text: title.nextElementSibling.textContent.trim()
  }));
  const count = byId('count');
  let glasses = 1;

  function update(n) {
    glasses = n;
    count.textContent = n === 1 ? '1 glas' : n + ' glazen';
    byId('less').disabled = n === 1;
    document.querySelectorAll('[data-count]').forEach(el => el.textContent = count.textContent);
    document.querySelectorAll('[data-qty]').forEach(el => el.textContent = n * Number(el.dataset.qty));
    const halves = (Math.floor(n / 2) || '') + (n % 2 ? '½' : '');
    byId('lime').textContent = halves + (n <= 2 ? ' limoen' : ' limoenen');
    const ingredients = [...document.querySelectorAll('#shopping label > span')]
      .map(el => el.firstElementChild.textContent + ' – ' + el.textContent.slice(el.firstElementChild.textContent.length));
    const title = 'De perfecte mojito voor ' + count.textContent;
    const url = document.querySelector('link[rel=canonical]').href + '#recept';
    byId('share-mix').href = 'https://wa.me/?text=' + encodeURIComponent([title, ...ingredients, url].join('\n'));
    const packs = [
      Math.ceil(n * 60 / 700) + ' × 700 ml witte rum',
      n + (n === 1 ? ' limoen' : ' limoenen'),
      (5 * n) + '–' + (7 * n) + ' takjes munt en ' + n + (n === 1 ? ' munttop' : ' munttoppen'),
      Math.ceil(n * 8 / 500) + ' × 500 g rietsuiker (nodig ca. ' + n * 8 + ' g)',
      Math.ceil(n * 50 / 500) + ' × 500 ml spuitwater',
      Math.ceil(n * 150 / 1000) + ' × 1 kg ijsblokjes',
      'Optioneel: ca. ' + n * 5 + ' ml bruine rum'
    ];
    byId('packs').replaceChildren(...packs.map(textContent => Object.assign(document.createElement('li'), {textContent})));
    const shopping = [title, ...packs].join('\n');
    byId('send-list').dataset.list = shopping;
    byId('send-list').href = 'https://wa.me/?text=' + encodeURIComponent(shopping);
    byId('list-status').textContent = '';
    const paper = byId('paper');
    paper.replaceChildren();
    function line(tag, text) {
      const el = document.createElement(tag);
      el.textContent = text;
      paper.append(el);
    }
    line('h1', title);
    ingredients.forEach(item => line('p', item));
    line('h2', 'Bereiding per glas');
    steps.forEach((step, i) => line('p', (i + 1) + '. ' + step.text));
    line('small', url);
  }

  byId('less').onclick = () => update(Math.max(1, glasses - 1));
  byId('more').onclick = () => update(glasses + 1);
  byId('print-mix').onclick = () => window.print();
  update(1);

  const dialog = byId('mix');
  let index = 0;
  function showStep(i) {
    index = i;
    byId('progress').textContent = 'Stap ' + (i + 1) + ' van ' + steps.length;
    dialog.querySelector('progress').value = i + 1;
    byId('portion').textContent = count.textContent + ' · Hoeveelheden per glas';
    byId('mix-title').textContent = steps[i].name;
    byId('instruction').textContent = steps[i].text;
    byId('prev').disabled = i === 0;
    byId('next').textContent = i === steps.length - 1 ? 'Klaar' : 'Volgende';
    dialog.scrollTop = 0;
  }
  document.querySelectorAll('[data-start]').forEach(btn => btn.onclick = () => {
    dialog.showModal();
    showStep(0);
  });
  byId('exit-mix').onclick = () => dialog.close();
  byId('prev').onclick = () => showStep(index - 1);
  byId('next').onclick = () => index === steps.length - 1 ? dialog.close() : showStep(index + 1);

  if ('wakeLock' in navigator) {
    const awake = byId('awake');
    const status = byId('awake-status');
    byId('awake-option').hidden = false;
    let lock;
    let pending = false;
    const wanted = () => dialog.open && awake.checked && !document.hidden;
    async function syncLock() {
      if (!wanted()) {
        await lock?.release();
        return;
      }
      if (pending || lock && !lock.released) return;
      pending = true;
      try {
        lock = await navigator.wakeLock.request('screen');
        if (!wanted()) await lock.release();
        else {
          status.textContent = 'Je scherm blijft aan.';
          lock.onrelease = () => {
            status.textContent = '';
            if (wanted()) awake.checked = false;
          };
        }
      } catch {
        awake.checked = false;
        status.textContent = 'Je browser kon het scherm niet aanhouden.';
      } finally {
        pending = false;
      }
    }
    awake.onchange = syncLock;
    document.addEventListener('visibilitychange', syncLock);
    dialog.onclose = () => {
      awake.checked = false;
      status.textContent = '';
      syncLock();
    };
  }
})();
