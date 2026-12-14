(() => {
  const nav = document.getElementById("primary-nav");
  const mobileToggle = document.querySelector(".mobile-toggle");
  const groups = Array.from(nav.querySelectorAll("details"));
  const header = document.querySelector(".masthead");
  const searchToggle = document.getElementById("open-search");
  const panel = document.getElementById("search-panel");
  const input = document.getElementById("site-search");
  const status = document.getElementById("search-status");
  const results = document.getElementById("search-results");
  const up = document.querySelector(".up");

  function closeMenu() {
    nav.classList.remove("open");
    mobileToggle.setAttribute("aria-expanded", "false");
    groups.forEach(group => { group.open = false; });
  }

  function closeSearch() {
    panel.hidden = true;
    searchToggle.setAttribute("aria-expanded", "false");
  }

  mobileToggle.addEventListener("click", () => {
    if (nav.classList.contains("open")) {
      closeMenu();
    } else {
      closeSearch();
      nav.classList.add("open");
      mobileToggle.setAttribute("aria-expanded", "true");
    }
  });
  groups.forEach(group => group.addEventListener("toggle", () => {
    if (group.open) {
      closeSearch();
      groups.filter(other => other !== group).forEach(other => { other.open = false; });
    }
  }));
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) closeMenu();
  });

  const keywords = {
    "Рейтинг бригад": "бригада результаты работа сотрудников",
    "Анкета кандидата": "анкета соискатель резюме трудоустройство отклик",
    "Вакансии": "вакансия работа трудоустройство профессии",
    "Контакты": "адрес кадры отдел персонала телефон почта приемная",
    "Рост компании": "компания в цифрах динамика график показатели количество бригад",
    "Дополнительное образование": "обучение ОДПО",
    "Награды": "награда вымпел диплом архив"
  };
  const normalize = value => value.toLocaleLowerCase("ru").replace(/ё/g,"е").trim();
  const entries = Array.from(nav.querySelectorAll("a"), link => {
    const text = link.textContent.trim();
    return {text, href:link.getAttribute("href"), index:normalize(text + " " + (keywords[text] || ""))};
  });
  entries.push({text:"Работа в ЭКОТОН",href:"#career",index:"работа в экотон карьера"}, {text:"Сотрудникам",href:"#staff",index:"сотрудникам раздел сотрудников"});
  const popular = ["Вакансии","Анкета кандидата","Рейтинг бригад"];
  function updateResults() {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    const list = entries.filter(entry => terms.length ? terms.every(term => entry.index.includes(term)) : popular.includes(entry.text));
    results.replaceChildren();
    for (const entry of list) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = entry.href;
      link.textContent = entry.text;
      item.append(link);
      results.append(item);
    }
    if (!list.length) {
      const message = document.createElement("li");
      message.className = "empty";
      message.textContent = "Таких разделов не найдено";
      results.append(message);
    }
    status.textContent = "Найдено разделов: " + list.length;
  }
  searchToggle.addEventListener("click", () => {
    if (!panel.hidden) {
      closeSearch();
      return;
    }
    closeMenu();
    panel.hidden = false;
    searchToggle.setAttribute("aria-expanded","true");
    input.value = "";
    updateResults();
    input.focus();
  });
  input.addEventListener("input", updateResults);
  input.addEventListener("keydown", event => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      results.querySelector("a")?.focus();
    }
    if (event.key === "Enter") results.querySelector("a")?.click();
  });
  panel.querySelector(".close-search").addEventListener("click", () => {
    closeSearch();
    searchToggle.focus();
  });
  results.addEventListener("click", event => { if (event.target.closest("a")) closeSearch(); });
  document.addEventListener("pointerdown", event => {
    if (!nav.contains(event.target) && !mobileToggle.contains(event.target)) closeMenu();
    if (!panel.contains(event.target) && !searchToggle.contains(event.target)) closeSearch();
  });
  header.addEventListener("focusout", event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) { closeMenu(); closeSearch(); }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (!panel.hidden) {
      closeSearch();
      searchToggle.focus();
      return;
    }
    const group = groups.find(item => item.open);
    if (group) {
      group.open = false;
      group.querySelector("summary").focus();
    } else if (nav.classList.contains("open")) {
      closeMenu();
      mobileToggle.focus();
    }
  });
  matchMedia("(max-width: 940px)").addEventListener("change", closeMenu);
  const firstScreen = document.querySelector(".first-screen");
  new IntersectionObserver(([entry]) => {
    up.hidden = entry.isIntersecting || entry.boundingClientRect.top >= 0;
  }).observe(firstScreen);
  up.addEventListener("click", () => {
    up.hidden = true;
    document.querySelector(".brand").focus({preventScroll:true});
  });
})();
