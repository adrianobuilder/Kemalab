(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('menu-principal');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });

  document.querySelectorAll('[data-accordion]').forEach(group => {
    group.addEventListener('toggle', ({ target }) => {
      if (target instanceof HTMLDetailsElement && target.open) {
        group.querySelectorAll('details[open]').forEach(item => {
          if (item !== target) item.open = false;
        });
      }
    }, true);
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => {
      el.classList.add('is-pending');
      observer.observe(el);
    });
  }
  const hero = document.querySelector('.hero');
  let raf = 0;
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      hero.style.setProperty('--drift', reduce.matches ? '0px' : Math.min(window.scrollY * 0.12, 82) + 'px');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  const specialty = document.getElementById('especialidade');
  const day = document.getElementById('dia');
  const time = document.getElementById('horario');
  const submit = document.getElementById('simular');
  const form = document.getElementById('simulador');
  const result = document.getElementById('confirmacao');
  const schedule = [['09:00','11:30','15:00'],['10:00','14:00','16:30'],['09:30','13:00','17:00']];
  const format = new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'America/Sao_Paulo'});
  for (let n = 0, offset = 1; n < schedule.length; offset++) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    date.setHours(12,0,0,0);
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    day.add(new Option(format.format(date), String(n++)));
  }
  day.addEventListener('change', () => {
    time.length = 0;
    time.add(new Option(day.value === '' ? 'Escolha o dia primeiro' : 'Selecione um horário', ''));
    if (day.value !== '') schedule[Number(day.value)].forEach(t => time.add(new Option(t,t)));
    time.disabled = day.value === '';
    submit.disabled = true;
  });
  time.addEventListener('change', () => { submit.disabled = time.value === ''; });
  document.querySelectorAll('[data-interest]').forEach(link => {
    link.addEventListener('click', () => { specialty.value = link.dataset.interest; });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity() || day.value === '' || time.value === '') return;
    const text = specialty.selectedOptions[0].text + ' · ' + day.selectedOptions[0].text + ', às ' + time.value + '.';
    document.getElementById('resumo-agendamento').textContent = text;
    result.showModal();
  });
})();
