'use client';

import { useEffect, useState } from 'react';

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

interface ChartData {
  cells: (ContributionDay | null)[];
  numWeeks: number;
  monthLabels: { month: number; week: number; span: number }[];
  total: number;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function buildChartData(days: ContributionDay[]): ChartData {
  const firstDay = new Date(days[0].date + 'T00:00:00').getDay();
  const cells: (ContributionDay | null)[] = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (const day of days) cells.push(day);
  const numWeeks = Math.ceil(cells.length / 7);

  const starts: { month: number; week: number }[] = [];
  let prevMonth = -1;
  for (let w = 0; w < numWeeks; w += 1) {
    let month = -1;
    for (let r = 0; r < 7; r += 1) {
      const c = cells[w * 7 + r];
      if (c) {
        month = new Date(c.date + 'T00:00:00').getMonth();
        break;
      }
    }
    if (month !== -1 && month !== prevMonth) {
      starts.push({ month, week: w });
      prevMonth = month;
    }
  }

  const monthLabels = starts
    .map((s, i) => {
      const nextWeek = starts[i + 1] ? starts[i + 1].week : numWeeks;
      const span = nextWeek - s.week;
      return { ...s, span };
    })
    .filter((s) => s.span >= 2);

  let total = 0;
  for (const c of cells) {
    if (c) total += c.count;
  }

  return { cells, numWeeks, monthLabels, total };
}

export default function GitHubActivity() {
  const [chart, setChart] = useState<ChartData | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch('https://github-contributions-api.jogruber.de/v4/johnfritzel?y=last');
        if (!res.ok) throw new Error('contributions API returned ' + res.status);
        const data = await res.json();
        const days: ContributionDay[] = data.contributions;
        if (!Array.isArray(days) || days.length === 0) throw new Error('no contribution data');
        if (!cancelled) setChart(buildChartData(days));
      } catch {
        /* fallback link remains visible */
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="gh-card">
      <div className="gh-header">
        <a
          className="gh-handle"
          href="https://github.com/johnfritzel"
          target="_blank"
          rel="noopener"
        >
          @johnfritzel on GitHub
        </a>
        <span className="gh-total" id="gh-total">
          {chart ? `${chart.total.toLocaleString()} contributions in the last year` : ''}
        </span>
      </div>
      <div className="gh-inner">
        <div className="gh-wrap">
          {!chart && (
            <a
              className="gh-fallback"
              href="https://github.com/johnfritzel"
              target="_blank"
              rel="noopener"
            >
              View my activity on GitHub →
            </a>
          )}
          {chart && (
            <div className="gh-chart">
              <div
                className="gh-months"
                style={{ gridTemplateColumns: `repeat(${chart.numWeeks}, 11px)` }}
              >
                {chart.monthLabels.map((s) => (
                  <span
                    key={s.week}
                    className="gh-month"
                    style={{ gridColumn: `${s.week + 1} / span ${s.span}` }}
                  >
                    {MONTHS[s.month]}
                  </span>
                ))}
              </div>
              <div className="gh-days">
                {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((text, i) => (
                  <span key={i}>{text}</span>
                ))}
              </div>
              <div className="gh-grid">
                {chart.cells.map((c, i) =>
                  c ? (
                    <span
                      key={i}
                      className={`gh-cell gh-level-${c.level}`}
                      title={`${c.count} contribution${c.count === 1 ? '' : 's'} on ${c.date}`}
                    />
                  ) : (
                    <span key={i} className="gh-cell gh-empty" />
                  ),
                )}
              </div>
            </div>
          )}
        </div>
        {chart && (
          <div className="gh-legend">
            <span className="gh-legend-text">Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className={`gh-cell gh-level-${level}`} />
            ))}
            <span className="gh-legend-text">More</span>
          </div>
        )}
      </div>
    </div>
  );
}
