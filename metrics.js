(() => {
  const section = document.getElementById("metrics");
  // Крайние значения предоставлены компанией. За 2012–2025 годы взят ряд
  // из https://ekoton.ooo/sites/default/files/diagramma_2026.png.
  const history = [
    [2006, 5], [2012, 66], [2013, 74], [2014, 82], [2015, 83],
    [2016, 110], [2017, 128], [2018, 142], [2019, 161], [2020, 133],
    [2021, 175], [2022, 207], [2023, 233], [2024, 231], [2025, 242],
    [2026, 270]
  ];
  const [firstYear, firstCount] = history[0];
  const [lastYear, lastCount] = history.at(-1);
  const maxCount = Math.max(...history.map(([, count]) => count));
  const chart = history.map(([year, count], index) => {
    const gap = index && year - history[index - 1][0] > 1;
    return `
      ${gap ? '<div class="year-gap">···</div>' : ''}
      <div class="production-year" style="--level:${100 * count / maxCount}%">
        <span class="production-date">${year}</span>
        <span class="production-bar"><strong>${count}</strong></span>
      </div>`;
  }).join("");

  section.innerHTML = `
    <div class="wrap production">
      <div class="production-heading">
        <h2>Рост компании</h2>
        <span>${firstYear} — ${lastYear}</span>
      </div>
      <p>За ${lastYear - firstYear} лет количество бригад выросло <strong>в ${lastCount / firstCount} раза</strong></p>
      <div class="production-chart" aria-hidden="true">${chart}</div>
      <details class="production-data">
        <summary>Таблица по годам<span aria-hidden="true"></span></summary>
        <table>
          <caption class="sr-only">Количество ремонтных бригад по годам</caption>
          <thead><tr><th scope="col">Год</th><th scope="col">Количество бригад</th></tr></thead>
          <tbody>${history.map(([year, count]) =>
            `<tr><th scope="row">${year}</th><td>${count}</td></tr>`).join("")}
          </tbody>
        </table>
      </details>
    </div>`;
})();
