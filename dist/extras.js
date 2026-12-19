import nl from './video/mojito-nl.vtt';
import en from './video/mojito-en.vtt';
import de from './video/mojito-de.vtt';
import es from './video/mojito-es.vtt';

// Browsers isolate file URLs, so local previews need an in-page subtitle source.
if (location.protocol === 'file:') {
  const track = document.querySelector('video track');
  if (track) {
    const captions = {nl, en, de, es}[track.srclang];
    track.src = URL.createObjectURL(new Blob([captions], {type:'text/vtt'}));
  }
}

(() => {
  const id = key => document.getElementById(key);
  async function copy(value, target) {
    try {
      await navigator.clipboard.writeText(value);
      target.textContent = 'Gekopieerd!';
    } catch {
      const field = document.createElement('textarea');
      field.value = value;
      field.readOnly = true;
      field.setAttribute('aria-label', 'Tekst om te kopiëren');
      target.replaceChildren('Selecteer en kopieer de tekst hieronder.', field);
      field.focus();
      field.select();
    }
  }

  const player = document.querySelector('#receptvideo video');
  if (player) {
    const play = id('play-video');
    play.hidden = false;
    play.onclick = async () => {
      try { await player.play(); }
      catch { id('video-status').textContent = 'Gebruik de afspeelknop onderaan de video.'; }
    };
    player.onplay = () => { play.hidden = true; id('video-status').textContent = ''; };
    player.onended = () => { play.hidden = false; };
    id('copy-video').onclick = () => copy('https://www.perfect-mojito.nl/#receptvideo', id('video-status'));
    id('copy-list').onclick = () => copy(id('send-list').dataset.list, id('list-status'));

    const radios = [...document.querySelectorAll('.stars input')];
    const key = 'mojito-score';
    function rate(score, save) {
      let saved = true;
      if (save) {
        try {
          if (score) localStorage.setItem(key, score);
          else localStorage.removeItem(key);
        } catch { saved = false; }
      }
      radios.forEach((radio, i) => {
        radio.checked = score === i + 1;
        radio.parentElement.classList.toggle('filled', i < score);
      });
      id('forget').hidden = !score;
      id('score').textContent = (score ? score + ' van 5. ' : '') +
        (saved ? 'Je beoordeling blijft in deze browser.' : 'Lokale opslag is geblokkeerd.');
    }
    try { rate(Number(localStorage.getItem(key)), false); } catch {}
    radios.forEach(radio => radio.onchange = () => rate(Number(radio.value), true));
    id('forget').onclick = () => rate(0, true);

    const pins = [...document.querySelectorAll('[data-town]')];
    const places = [...document.querySelectorAll('[data-city]')];
    pins.forEach(pin => pin.onclick = () => {
      places.find(place => place.dataset.city === pin.dataset.town).open = true;
    });
    places.forEach(place => place.ontoggle = () => {
      if (place.open) places.forEach(other => { if (other !== place) other.open = false; });
      const town = places.find(el => el.open)?.dataset.city;
      pins.forEach(pin => pin.setAttribute('aria-pressed', pin.dataset.town === town));
    });
    const lang = document.querySelector('.lang-menu');
    document.addEventListener('click', e => { if (!lang.contains(e.target)) lang.open = false; });
    lang.onkeydown = e => { if (e.key === 'Escape') { lang.open = false; lang.querySelector('summary').focus(); } };
  }
  const translations = {
    nl: {
      names: ['Virgin', 'Aardbei', 'Passievrucht', 'Kokos', 'Varadero'],
      amounts: ['ml witte rum','ml limoensap','tl rietsuiker','takjes munt','ml spuitwater','ijsblokjes naar behoefte'],
      add: ['', 'g aardbeien', 'ml passievruchtpulp', 'ml kokoswater', 'ml bruine rum'],
      method: ['Roer het limoensap en de suiker door elkaar.', 'Druk de muntstelen zacht aan. Vul met ijs en spuitwater, roer en garneer met munt.', 'Laat de rum weg en gebruik extra spuitwater.', 'Kneus de aardbeien in het glas en voeg de witte rum toe.', 'Roer de passievruchtpulp door de witte rum en schenk erbij.', 'Schenk de witte rum en het kokoswater erbij.', 'Voeg de witte rum toe.', 'Schenk tot slot de bruine rum boven op de mojito. Roer niet meer.'],
      labels:['glas','glazen','Een glas minder','Een glas meer','Bereiding per glas','Alcoholvrij']
    },
    en: {
      names:['Virgin','Strawberry','Passion fruit','Coconut','Varadero'],
      amounts:['ml white rum','ml lime juice','tsp cane sugar','mint sprigs','ml sparkling water','ice cubes as needed'],
      add:['','g strawberries','ml passion fruit pulp','ml coconut water','ml amber rum'],
      method:['Mix the lime juice and sugar.', 'Gently press the mint stems. Add ice and sparkling water, stir and garnish with mint.', 'Skip the rum and use extra sparkling water.', 'Muddle the strawberries and add the white rum.', 'Stir the passion fruit into the white rum and pour it in.', 'Pour in the white rum and coconut water.', 'Add the white rum.', 'Float the amber rum on top without stirring again.'],
      labels:['glass','glasses','One fewer glass','One more glass','Method per glass','Alcohol-free']
    },
    de: {
      names:['Virgin','Erdbeere','Maracuja','Kokos','Varadero'],
      amounts:['ml weißer Rum','ml Limettensaft','TL Rohrzucker','Minzzweige','ml Sprudelwasser','Eiswürfel nach Bedarf'],
      add:['','g Erdbeeren','ml Maracujamark','ml Kokoswasser','ml brauner Rum'],
      method:['Limettensaft mit Zucker verrühren.', 'Minzstiele leicht andrücken. Eis und Sprudelwasser zugeben, umrühren und mit Minze garnieren.', 'Rum weglassen und mehr Sprudelwasser verwenden.', 'Erdbeeren zerdrücken und weißen Rum zugeben.', 'Maracujamark mit weißem Rum mischen und dazugeben.', 'Weißen Rum und Kokoswasser dazugeben.', 'Weißen Rum dazugeben.', 'Zum Schluss braunen Rum darübergeben und nicht mehr umrühren.'],
      labels:['Glas','Gläser','Ein Glas weniger','Ein Glas mehr','Zubereitung pro Glas','Alkoholfrei']
    },
    es: {
      names:['Sin alcohol','Fresa','Maracuyá','Coco','Varadero'],
      amounts:['ml de ron blanco','ml de zumo de lima','cditas. de azúcar de caña','ramitas de hierbabuena','ml de agua con gas','hielo al gusto'],
      add:['','g de fresas','ml de pulpa de maracuyá','ml de agua de coco','ml de ron oscuro'],
      method:['Mezcla el zumo de lima con el azúcar.', 'Presiona suavemente los tallos de hierbabuena. Añade hielo y agua con gas, remueve y decora con hierbabuena.', 'Omite el ron y usa más agua con gas.', 'Machaca las fresas y añade el ron blanco.', 'Mezcla la pulpa con el ron blanco y viértelo en el vaso.', 'Añade el ron blanco y el agua de coco.', 'Añade el ron blanco.', 'Vierte el ron oscuro por encima sin volver a remover.'],
      labels:['vaso','vasos','Un vaso menos','Un vaso más','Preparación por vaso','Sin alcohol']
    }
  };
  const {names, amounts, add, method, labels} = translations[document.documentElement.lang];
  function stepper(node, update) {
    let n = 1;
    node.innerHTML = '<button aria-label="'+labels[2]+'">−</button><output></output><button aria-label="'+labels[3]+'">+</button>';
    const [minus, output, plus] = node.children;
    function change(next) {
      n = Math.max(1, next);
      minus.disabled = n === 1;
      output.textContent = n + ' ' + labels[n === 1 ? 0 : 1];
      update(n);
    }
    minus.onclick = () => change(n - 1);
    plus.onclick = () => change(n + 1);
    change(1);
  }
  if (id('classic-count')) stepper(id('classic-count'), n => {
    document.querySelectorAll('[data-base]').forEach(el => el.textContent = n * Number(el.dataset.base));
  });
  const box = id('flavours');
  box.innerHTML = '<div class="taste-options"></div><article class="split taste"><div class="tile" role="img"></div><div><h3></h3><div class="portions"></div><ul></ul><h4></h4><p></p></div></article>';
  const list = box.querySelector('ul');
  const picture = box.querySelector('.tile');
  let active = 0, glasses = 1;
  function refresh() {
    const i = active;
    const items = [[i ? 60 : 0, amounts[0]], [25, amounts[1]], [2, amounts[2]], [5, amounts[3]], [[100,30,30,20,30][i], amounts[4]], [[0,50,30,40,5][i],add[i]]];
    const lines = items.filter(([qty]) => qty).map(([qty, name]) => qty * glasses + ' ' + name);
    lines.push(amounts[5]);
    list.replaceChildren(...lines.map(line => Object.assign(document.createElement('li'), {textContent:line})));
    picture.className = 'tile photo-' + i;

    box.querySelector('h3').textContent = document.documentElement.lang === 'es' ? ['Mojito sin alcohol','Mojito de fresa','Mojito de maracuyá','Mojito de coco','Mojito Varadero'][i] : names[i] + ' Mojito';
    picture.setAttribute('aria-label', box.querySelector('h3').textContent);
    box.querySelector('h4').textContent = labels[4];
    box.querySelector('p').textContent = [method[0],method[2+i],method[1],i===4 ? method[7] : ''].join(' ');
    box.querySelectorAll('.taste-options button').forEach((el,k)=>el.setAttribute('aria-pressed',i===k));
  }
  names.forEach((name,i)=>{
    const button = document.createElement('button');
    button.textContent = i ? name : labels[5];
    button.onclick = () => { active=i; refresh(); };
    box.firstElementChild.append(button);
  });
  stepper(box.querySelector('.portions'), n=>{ glasses=n; refresh(); });
})();
