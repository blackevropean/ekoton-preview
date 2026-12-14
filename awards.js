(() => {
  const section = document.getElementById("awards");
  if (!section) return;

  const title = "Лучшее сервисное предприятие по ремонту скважин";
  const records = [
    { year: 2025 }, { year: 2024, half: true }, { year: 2022 },
    { year: 2021 }, { year: 2020 }, { year: 2019 }, { year: 2017 },
    { year: 2017, half: true, image: "2017-h1" },
    { year: 2016 }, { year: 2015 }, { year: 2014 }, { year: 2013 }, { year: 2012 },
    { year: 2010, title: "Лидер бизнеса Югры", caption: "Диплом I степени",
      description: "Победитель окружного конкурса в номинации «Нефтесервис»." }
  ];

  section.innerHTML = `
    <div class="wrap aw-wrap">
      <div class="aw-head">
        <h2>Награды компании</h2>
        <button type="button" class="aw-archive" aria-controls="aw-gallery" aria-expanded="false">Все награды</button>
      </div>
      <ul class="aw-gallery" id="aw-gallery" aria-label="Награды по годам"></ul>
      <div class="aw-navigation">
        <button type="button" class="aw-prev" aria-label="Предыдущая награда"></button>
        <span class="sr-only" aria-live="polite"></span>
        <button type="button" class="aw-next" aria-label="Следующая награда"></button>
      </div>
    </div>
    <dialog class="aw-dialog" aria-labelledby="aw-dialog-title">
      <div class="aw-dialog-inner">
        <button type="button" class="aw-close" aria-label="Закрыть награду">×</button>
        <div class="aw-large-figure"><img alt=""></div>
        <div class="aw-large-caption">
          <h3 id="aw-dialog-title"></h3>
          <p class="aw-large-about"></p>
        </div>
      </div>
    </dialog>`;

  const gallery = section.querySelector(".aw-gallery");
  const archive = section.querySelector(".aw-archive");
  const navigation = section.querySelector(".aw-navigation");
  const previous = section.querySelector(".aw-prev");
  const next = section.querySelector(".aw-next");
  const dialog = section.querySelector(".aw-dialog");
  const close = section.querySelector(".aw-close");
  const announcement = navigation.querySelector("span");
  let current = 0;
  let expanded = false;

  function showAward(record, imageUrl) {
    dialog.querySelector("img").src = imageUrl;
    dialog.querySelector("img").alt = record.caption || "Наградной вымпел компании ЭКОТОН";
    const heading = dialog.querySelector("h3");
    heading.textContent = record.title || title;
    heading.setAttribute("aria-label", awardName(record));
    dialog.querySelector(".aw-large-about").textContent = record.description || "ООО «РН-Юганскнефтегаз»";
    dialog.showModal();
  }

  function awardName(record) {
    const period = record.half ? `первое полугодие ${record.year} года` : `${record.year} год`;
    return [record.title || title, record.caption, period].filter(Boolean).join(", ");
  }

  const items = records.map((record, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "aw-piece";
    const plate = document.createElement("span");
    plate.className = "aw-plate";
    const image = new Image();
    const imageUrl = `assets/awards/${record.image || record.year}.webp`;
    image.alt = "";
    image.draggable = false;
    image.loading = "lazy";
    image.decoding = "async";
    image.src = imageUrl;
    plate.append(image);
    button.append(plate);
    button.addEventListener("click", () => {
      if (expanded || current === index) showAward(record, imageUrl);
      else select(index);
    });
    item.append(button);
    gallery.append(item);
    return {item, button, record};
  });

  function select(index) {
    const count = records.length;
    gallery.classList.toggle("moving", current !== index);
    current = (index + count) % count;
    items.forEach(({item, button, record}, i) => {
      // По обе стороны от текущей награды показываем ближайшие две по кругу.
      let offset = (i - current + count) % count;
      if (offset > count / 2) offset -= count;
      const openable = expanded || offset === 0;
      item.dataset.offset = Math.max(-3, Math.min(3, offset));
      item.inert = !expanded && Math.abs(offset) > 2;
      button.tabIndex = openable ? 0 : -1;
      button.setAttribute("aria-haspopup", openable ? "dialog" : "false");
      button.setAttribute("aria-label", (openable ? "Рассмотреть: " : "Выбрать: ") + awardName(record));
    });
    announcement.textContent = awardName(records[current]);
  }

  gallery.addEventListener("transitionend", event => {
    if (event.propertyName === "transform") gallery.classList.remove("moving");
  });
  previous.addEventListener("click", () => select(current - 1));
  next.addEventListener("click", () => select(current + 1));
  gallery.addEventListener("keydown", event => {
    if (expanded || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    select(current + (event.key === "ArrowRight" ? 1 : -1));
    items[current].button.focus({preventScroll: true});
  });

  let drag = null;
  gallery.addEventListener("pointerdown", event => {
    if (expanded || !event.isPrimary || event.button !== 0) return;
    drag = {id: event.pointerId, start: event.clientX};
  });
  gallery.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const distance = event.clientX - drag.start;
    if (!gallery.hasPointerCapture(event.pointerId)) {
      if (Math.abs(distance) < 8) return;
      gallery.setPointerCapture(event.pointerId);
    }
    gallery.style.setProperty("--drag", distance + "px");
    gallery.classList.remove("moving");
    gallery.classList.add("dragging");
  });
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const distance = event.clientX - drag.start;
    drag = null;
    gallery.classList.remove("dragging");
    gallery.classList.add("moving");
    gallery.style.removeProperty("--drag");
    if (event.type === "pointerup" && Math.abs(distance) > Math.min(60, gallery.clientWidth * .09)) {
      select(current - Math.sign(distance));
    }
  }
  gallery.addEventListener("pointerup", endDrag);
  gallery.addEventListener("pointercancel", endDrag);
  archive.addEventListener("click", () => {
    expanded = gallery.classList.toggle("aw-all");
    archive.setAttribute("aria-expanded", String(expanded));
    archive.textContent = expanded ? "Свернуть архив" : "Все награды";
    navigation.hidden = expanded;
    select(current);
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  select(0);
})();
