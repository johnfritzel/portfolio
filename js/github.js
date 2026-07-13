export function initGitHub() {
  renderContributions().catch(() => { /* fallback link remains visible */ });
}

async function renderContributions() {
  const section = document.getElementById('github-activity');
  const inner = section.querySelector('.gh-inner');
  const wrap = section.querySelector('.gh-wrap');
  const fallback = section.querySelector('.gh-fallback');
  const res = await fetch('https://github-contributions-api.jogruber.de/v4/johnfritzel?y=last');
  if (!res.ok) throw new Error('contributions API returned ' + res.status);
  const data = await res.json();
  const days = data.contributions;
  if (!Array.isArray(days) || days.length === 0) throw new Error('no contribution data');

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const firstDay = new Date(days[0].date + 'T00:00:00').getDay();
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (const day of days) cells.push(day);
  const numWeeks = Math.ceil(cells.length / 7);

  const chart = document.createElement('div');
  chart.className = 'gh-chart';

  const months = document.createElement('div');
  months.className = 'gh-months';
  months.style.gridTemplateColumns = 'repeat(' + numWeeks + ', 11px)';
  const starts = [];
  let prevMonth = -1;
  for (let w = 0; w < numWeeks; w += 1) {
    let month = -1;
    for (let r = 0; r < 7; r += 1) {
      const c = cells[w * 7 + r];
      if (c) { month = new Date(c.date + 'T00:00:00').getMonth(); break; }
    }
    if (month !== -1 && month !== prevMonth) {
      starts.push({ month: month, week: w });
      prevMonth = month;
    }
  }
  starts.forEach((s, i) => {
    const nextWeek = starts[i + 1] ? starts[i + 1].week : numWeeks;
    const span = nextWeek - s.week;
    if (span < 2) return;
    const label = document.createElement('span');
    label.className = 'gh-month';
    label.textContent = MONTHS[s.month];
    label.style.gridColumn = (s.week + 1) + ' / span ' + span;
    months.appendChild(label);
  });

  const daysCol = document.createElement('div');
  daysCol.className = 'gh-days';
  ['', 'Mon', '', 'Wed', '', 'Fri', ''].forEach((text) => {
    const span = document.createElement('span');
    span.textContent = text;
    daysCol.appendChild(span);
  });

  const grid = document.createElement('div');
  grid.className = 'gh-grid';
  let total = 0;
  for (const c of cells) {
    const cell = document.createElement('span');
    if (!c) {
      cell.className = 'gh-cell gh-empty';
    } else {
      total += c.count;
      cell.className = 'gh-cell gh-level-' + c.level;
      cell.title = c.count + ' contribution' + (c.count === 1 ? '' : 's') + ' on ' + c.date;
    }
    grid.appendChild(cell);
  }

  chart.appendChild(months);
  chart.appendChild(daysCol);
  chart.appendChild(grid);

  const legend = document.createElement('div');
  legend.className = 'gh-legend';
  const less = document.createElement('span');
  less.className = 'gh-legend-text';
  less.textContent = 'Less';
  legend.appendChild(less);
  for (let level = 0; level <= 4; level += 1) {
    const swatch = document.createElement('span');
    swatch.className = 'gh-cell gh-level-' + level;
    legend.appendChild(swatch);
  }
  const more = document.createElement('span');
  more.className = 'gh-legend-text';
  more.textContent = 'More';
  legend.appendChild(more);

  document.getElementById('gh-total').textContent =
    total.toLocaleString() + ' contributions in the last year';
  fallback.remove();
  wrap.appendChild(chart);
  inner.appendChild(legend);
}
