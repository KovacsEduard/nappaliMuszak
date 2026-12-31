const $ = id => document.getElementById(id);

    const canvas = $('sky'), ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    addEventListener('resize', resize);
    resize();
    const bats = Array.from({ length: 14 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: 14 + Math.random() * 18, v: .5 + Math.random() * 1.5 }));
    let drops = [];
    addEventListener('click', e => {
      for (let i = 0; i < 16; i++) drops.push({ x: e.clientX, y: e.clientY, dx: Math.random() * 8 - 4, dy: Math.random() * -7, life: 50 });
    });
    function draw(t) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bats.forEach((b, i) => {
        b.x = b.x > canvas.width + 30 ? -30 : b.x + b.v;
        ctx.font = `${b.s}px serif`;
        ctx.fillText('🦇', b.x, b.y + Math.sin(t / 300 + i) * 20);
      });
      ctx.fillStyle = '#c4001d';
      drops = drops.filter(d => d.life-- > 0);
      drops.forEach(d => {
        d.x += d.dx; d.y += d.dy; d.dy += .35;
        ctx.beginPath(); ctx.arc(d.x, d.y, 4, 0, 7); ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);

    $('mode').onclick = () => {
      const night = document.body.classList.toggle('night');
      $('mode').textContent = night ? '☀️ Nappali mód' : '🌙 Éjszakai mód';
    };

    $('play').onclick = () => {
      if (location.protocol === 'file:') {
        window.open('https://www.youtube.com/watch?v=7ulJciotFRY', '_blank', 'noopener');
        return;
      }
      $('video').innerHTML = '<iframe src="https://www.youtube.com/embed/7ulJciotFRY?autoplay=1" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="Előzetes"></iframe>';
    };

    const wiki = async title => {
      const res = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + title);
      if (!res.ok) throw new Error(res.status);
      return res.json();
    };

    wiki('Day_Shift_(2022_film)')
      .then(d => { $('wiki').textContent = 'Wikipédia (angolul): ' + d.extract; })
      .catch(() => { $('wiki').textContent = 'A Wikipédia-adat most nem érhető el.'; });

    [
      ['Jamie Foxx', 'Bud Jablonski, a vadász', 'Jamie_Foxx'],
      ['Dave Franco', 'Seth, a szakszervezet irodistája', 'Dave_Franco'],
      ['Snoop Dogg', 'Big John Elliott, veterán vadász', 'Snoop_Dogg'],
      ['Meagan Good', 'Jocelyn, Bud volt felesége', 'Meagan_Good'],
      ['Zion Broadnax', 'Paige, Bud lánya', ''],
      ['Karla Souza', 'Audrey, a vámpírvezér', 'Karla_Souza'],
      ['Natasha Liu Bordizzo', 'Heather, a szomszéd', 'Natasha_Liu_Bordizzo'],
      ['Scott Adkins', 'Diran Nazarian', 'Scott_Adkins'],
      ['Steve Howey', 'Mike Nazarian', 'Steve_Howey_(actor)'],
      ['Peter Stormare', 'Troy, a felvásárló', 'Peter_Stormare']
    ].forEach(([name, role, page]) => {
      const card = document.createElement('button');
      card.className = 'card';
      card.innerHTML = `<div class="inner"><div class="face"><span>${name}</span></div><div class="face back">${role}</div></div>`;
      card.onclick = () => card.classList.toggle('flip');
      $('castGrid').append(card);
      card.dataset.actor = name;
    });

    const setPhoto = (card, url) => {
      const img = new Image();
      img.alt = card.dataset.actor;
      img.onload = () => card.querySelector('.face').prepend(img);
      img.src = url;
    };

    const tvmaze = async name => {
      const res = await fetch('https://api.tvmaze.com/search/people?q=' + encodeURIComponent(name));
      const list = await res.json();
      const hit = list.find(x => x.person.name.toLowerCase() === name.toLowerCase() && x.person.image);
      return hit && hit.person.image.medium;
    };

    document.querySelectorAll('.card').forEach(async card => {
      try {
        const url = await tvmaze(card.dataset.actor);
        if (url) return setPhoto(card, url);
      } catch { }
      try {
        const d = await wiki(card.dataset.actor.replaceAll(' ', '_'));
        if (d.thumbnail) setPhoto(card, d.thumbnail.source);
      } catch { }
    });

    const ringObserver = new IntersectionObserver((entries, obs) => entries.forEach(e => {
      if (!e.isIntersecting) return;
      obs.unobserve(e.target);
      const ring = e.target.querySelector('i'), goal = +e.target.dataset.v;
      let p = 0;
      const step = () => { ring.style.setProperty('--p', ++p); if (p < goal) requestAnimationFrame(step); };
      step();
    }));
    document.querySelectorAll('.ring').forEach(r => ringObserver.observe(r));

    let reviews = [];
    try {
      const saved = JSON.parse(localStorage.getItem('dayshift'));
      if (Array.isArray(saved)) reviews = saved.filter(r => r && typeof r.name === 'string' && typeof r.text === 'string' && [1, 2, 3, 4, 5].includes(r.stars));
    } catch { }
    const showReviews = () => {
      $('list').replaceChildren(...reviews.map(r => {
        const box = document.createElement('div');
        box.textContent = `${'★'.repeat(r.stars)} ${r.name}: ${r.text}`;
        return box;
      }));
      $('avg').textContent = reviews.length
        ? `Látogatói átlag: ${(reviews.reduce((s, r) => s + r.stars, 0) / reviews.length).toFixed(1)} / 5 (${reviews.length} db)`
        : 'Még nincs vélemény, írd meg az elsőt!';
    };
    const badWords = ['fasz', 'geci', 'kurv', 'picsa', 'pina', 'basz', 'bazd', 'bazm', 'segg', 'buzi', 'kocsog', 'rohadek', 'ribanc', 'hulye', 'idiota', 'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'nigger'];
    const badPatterns = badWords.map(w => new RegExp('^(meg|el|ki|be|le|fel|ra|oda|ossze)?' + w.replace(/(.)\1*/g, (m, c) => `${c}{${m.length},}`)));
    const leet = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', '@': 'a', $: 's' };

    const hasProfanity = value => {
      const plain = value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[01345@$]/g, c => leet[c] || c)
        .replace(/(?<=\b\w)[ .*_-](?=\w\b)/g, '');
      return plain.split(/[^a-z]+/).some(word =>
        !word.startsWith('faszen') && (/^szar(os|sag)?$/.test(word) || badPatterns.some(p => p.test(word))));
    };

    const validate = (name, text) => {
      if (!/^[\p{L}][\p{L} .'-]{1,29}$/u.test(name)) return 'A név 2–30 karakter legyen, csak betűkkel.';
      if (text.length < 5 || text.length > 300) return 'A vélemény 5–300 karakter legyen.';
      if (/[<>]/.test(text)) return 'A < és > jel nem használható.';
      if (/https?:|www\.|\.(com|hu|net)\b/i.test(text)) return 'Linket nem lehet beküldeni.';
      if (/(.)\1{5,}/.test(text)) return 'Túl sok ismétlődő karakter.';
      if (hasProfanity(name) || hasProfanity(text)) return 'Csúnya szavakat nem lehet használni.';
      if (reviews.some(r => r.text.toLowerCase() === text.toLowerCase())) return 'Ezt a véleményt már beküldték.';
      return '';
    };

    let lastSent = 0;
    $('text').oninput = () => { $('count').textContent = `${$('text').value.length} / 300`; };
    $('form').onsubmit = e => {
      e.preventDefault();
      if ($('trap').value) return;
      const name = $('name').value.trim().replace(/\s+/g, ' ');
      const text = $('text').value.trim().replace(/\s+/g, ' ');
      const stars = Math.min(5, Math.max(1, parseInt($('stars').value, 10) || 5));
      const error = Date.now() - lastSent < 15000 ? 'Várj 15 másodpercet a következő küldés előtt.' : validate(name, text);
      $('msg').textContent = error || 'Köszönjük a véleményt!';
      if (error) return;
      lastSent = Date.now();
      reviews = [{ name, stars, text }, ...reviews].slice(0, 30);
      try { localStorage.setItem('dayshift', JSON.stringify(reviews)); } catch { }
      e.target.reset();
      $('count').textContent = '0 / 300';
      showReviews();
    };
    showReviews();

    addEventListener('scroll', () => $('top').classList.toggle('show', scrollY > 400));
    $('top').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

    const loadLA = async () => {
      try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=34.05&longitude=-118.24&current=temperature_2m,is_day&daily=sunrise,sunset&timezone=America%2FLos_Angeles&forecast_days=1');
        if (!res.ok) throw new Error(res.status);
        const d = await res.json();
        const hour = t => t.split('T')[1];
        $('la').innerHTML = [
          [d.current.is_day ? '☀️ Nappali műszak' : '🌙 Éjszaka van', d.current.is_day ? 'A vámpírok rejtőznek, lehet vadászni' : 'Maradj bent, a vámpíroké az utca'],
          [Math.round(d.current.temperature_2m) + ' °C', 'Hőmérséklet most'],
          [hour(d.daily.sunrise[0]), 'Napkelte (helyi idő)'],
          [hour(d.daily.sunset[0]), 'Napnyugta (helyi idő)']
        ].map(([value, label]) => `<div><b>${value}</b>${label}</div>`).join('');
      } catch {
        $('la').innerHTML = '<div>Az élő adat most nem érhető el.</div>';
      }
    };
    loadLA();
    setInterval(loadLA, 600000);