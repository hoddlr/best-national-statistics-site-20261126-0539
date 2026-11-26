// View renderers — one function per page. Each returns { html, mount }:
// html is the page markup; mount runs after insertion (draws canvases and
// wires the page's controls). All figures come from data.js.

import { YEARS, COUNTRY, SERIES, SECTORS, INDICATORS, PEERS, COMPARE_METRICS, RELEASES } from './data.js';
import { lineChart, barChart, donutChart, hbarChart } from './charts.js';

const SRC = 'Source: Meridia NSO';

function kpi(label, value, delta, deltaGood, unit, source) {
  const arrow = delta > 0 ? '▲' : delta < 0 ? '▼' : '—';
  const cls = deltaGood ? 'up' : 'down';
  return `<article class="kpi">
    <div class="kpi-label">${label}</div>
    <div class="kpi-value">${value} <span class="kpi-unit">${unit}</span></div>
    <div class="kpi-delta ${cls}">${arrow} ${Math.abs(delta)}${label.includes('Unemployment') || label.includes('Inflation') ? ' pp' : '%'} vs 2024</div>
    <div class="kpi-src">${source}</div>
  </article>`;
}

function legend(items) {
  return `<div class="legend">${items.map((d) => `<span><i style="background:${d.color}"></i>${d.label} ${d.value}%</span>`).join('')}</div>`;
}

export function renderOverview() {
  const html = `
  <header class="page-head">
    <p class="eyebrow">Republic of Meridia · Statistical Yearbook 2025</p>
    <h1>Meridia at a glance</h1>
    <p class="lede">Eight headline figures for the country, drawn from the Yearbook released 21 October 2025. Every number below names its source and year.</p>
  </header>
  <section class="kpi-grid" aria-label="Headline indicators">
    ${kpi('Population', '8.42', 1.1, true, 'million', SRC + ', Population Estimates 2025')}
    ${kpi('GDP per capita', '$21,480', 1.6, true, 'USD', SRC + ', National Accounts 2025')}
    ${kpi('Life expectancy', '78.9', 0.2, true, 'years', SRC + ', Vital Statistics 2025')}
    ${kpi('Unemployment', '4.6', -0.3, true, '% of labour force', SRC + ', Labour Force Survey Q3 2025')}
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>GDP per capita, 2015–2025</h2>
      <p class="card-sub">US dollars, current prices. The 2020 dip tracks the pandemic year; growth resumed in 2021.</p>
      <canvas id="chart-gdp" role="img" aria-label="Line chart of GDP per capita rising from $14,820 in 2015 to $21,480 in 2025"></canvas>
      <p class="src-line">${SRC}, National Accounts 2025 · Table 2.1</p>
    </article>
    <article class="card">
      <h2>Employment by sector, 2025</h2>
      <p class="card-sub">Share of total employment. Services have grown every year since 2015; agriculture keeps shrinking.</p>
      <canvas id="chart-sectors" role="img" aria-label="Donut chart: services 71.2 percent, industry 22.6 percent, agriculture 6.2 percent"></canvas>
      ${legend(SECTORS)}
      <p class="src-line">${SRC}, Labour Force Survey Q3 2025 · Table 4.3</p>
    </article>
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Population, 2015–2025</h2>
      <p class="card-sub">Millions of residents at mid-year. Growth has eased from 1.2% a year to about 1.1%.</p>
      <canvas id="chart-pop" role="img" aria-label="Line chart of population rising from 7.61 million in 2015 to 8.42 million in 2025"></canvas>
      <p class="src-line">${SRC}, Population Estimates 2025 · Table 1.2</p>
    </article>
    <article class="card">
      <h2>Latest releases</h2>
      <ul class="release-list">
        ${RELEASES.slice(0, 3).map((r) => `<li><span class="rel-date">${r.date}</span><a href="#/releases">${r.title}</a></li>`).join('')}
      </ul>
      <p><a class="btn" href="#/releases">All releases →</a></p>
      <h3 class="mini-head">What stands out in 2025</h3>
      <p>Unemployment is at its lowest since the series began (4.6%), inflation has cooled to 2.4%, and 41.2% of adults now hold a tertiary qualification. The trade surplus widened to $2.5 billion on exports of $41.2 billion.</p>
      <p class="src-line">${SRC}, Statistical Yearbook 2025 · Chapter 1</p>
    </article>
  </section>`;
  return {
    html,
    mount() {
      lineChart(document.getElementById('chart-gdp'), YEARS, SERIES.gdpPerCapita, { format: (v) => '$' + (v / 1000).toFixed(0) + 'k' });
      donutChart(document.getElementById('chart-sectors'), SECTORS, { centre: '100%', centreLabel: 'of employment' });
      lineChart(document.getElementById('chart-pop'), YEARS, SERIES.population, { color: '#2e7d6b', format: (v) => v.toFixed(1) + 'M' });
    },
  };
}

let sortKey = 'name';
let sortDir = 1;
let query = '';

function fmtValue(ind) {
  const v = ind.value;
  if (ind.name === 'GDP per capita' || ind.name === 'Median household income') return '$' + v.toLocaleString('en-US');
  if (ind.name === 'Exports of goods') return '$' + v.toFixed(1) + 'B';
  return String(v);
}

export function renderIndicators() {
  const html = `
  <header class="page-head">
    <p class="eyebrow">Tables · 12 indicators</p>
    <h1>Indicators</h1>
    <p class="lede">The full headline set for 2025. Search by name, or sort any column. Change is measured against 2024.</p>
  </header>
  <article class="card">
    <div class="toolbar">
      <label class="search">Search indicators <input id="ind-search" type="search" placeholder="e.g. unemployment" value="${query}"></label>
      <span class="count" id="ind-count"></span>
    </div>
    <div class="table-wrap">
      <table id="ind-table">
        <thead><tr>
          <th data-k="name">Indicator</th><th data-k="value">2025</th><th data-k="change">Change</th><th>Unit</th><th>Source</th>
        </tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <p class="src-line">All figures: Meridia NSO, Statistical Yearbook 2025. Change in percentage points for rates, percent otherwise.</p>
  </article>`;
  function draw() {
    const rows = INDICATORS.filter((d) => d.name.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        return (typeof av === 'string' ? av.localeCompare(bv) : av - bv) * sortDir;
      });
    const tb = document.querySelector('#ind-table tbody');
    tb.innerHTML = rows.map((d) => {
      const up = d.change >= 0;
      const good = (d.name === 'Unemployment rate' || d.name === 'Inflation (CPI)' || d.name === 'Public debt') ? !up : up;
      return `<tr><td>${d.name}</td><td class="num">${fmtValue(d)}</td>
        <td class="num ${good ? 'good' : 'bad'}">${up ? '+' : ''}${d.change}${d.name.includes('rate') || d.name.includes('Inflation') || d.name.includes('debt') ? ' pp' : '%'}</td>
        <td>${d.unit}</td><td>${d.source}</td></tr>`;
    }).join('') || '<tr><td colspan="5">No indicator matches that search.</td></tr>';
    document.getElementById('ind-count').textContent = rows.length + ' of ' + INDICATORS.length + ' shown';
    document.querySelectorAll('#ind-table th[data-k]').forEach((th) => {
      th.textContent = th.dataset.k === 'name' ? 'Indicator' : th.dataset.k === 'value' ? '2025' : 'Change';
      if (th.dataset.k === sortKey) th.textContent += sortDir === 1 ? ' ▲' : ' ▼';
    });
  }
  return {
    html,
    mount() {
      draw();
      document.getElementById('ind-search').addEventListener('input', (e) => { query = e.target.value; draw(); });
      document.querySelectorAll('#ind-table th[data-k]').forEach((th) => {
        th.addEventListener('click', () => {
          if (sortKey === th.dataset.k) sortDir *= -1; else { sortKey = th.dataset.k; sortDir = 1; }
          draw();
        });
      });
    },
  };
}

export function renderCompare() {
  const html = `
  <header class="page-head">
    <p class="eyebrow">Compare · 8 countries</p>
    <h1>Compare countries</h1>
    <p class="lede">Pick a measure and see Meridia against seven neighbours. Meridia is highlighted in amber in every chart.</p>
  </header>
  <article class="card">
    <div class="toolbar">
      <label>Measure
        <select id="cmp-metric">${COMPARE_METRICS.map((m, i) => `<option value="${i}">${m.label}</option>`).join('')}</select>
      </label>
    </div>
    <canvas id="chart-compare" role="img" aria-label="Horizontal bar chart comparing the selected measure across eight countries"></canvas>
    <p class="src-line">${SRC}, Statistical Yearbook 2025 · peer table P.1. Figures are 2025 unless noted.</p>
  </article>
  <section class="grid-2" id="cmp-cards"></section>`;
  function draw() {
    const metric = COMPARE_METRICS[+document.getElementById('cmp-metric').value];
    const rows = [...PEERS].sort((a, b) => b[metric.key] - a[metric.key])
      .map((p) => ({ label: p.name, value: p[metric.key], highlight: p.name === 'Meridia' }));
    hbarChart(document.getElementById('chart-compare'), rows, { height: 320, format: metric.format });
    const m = PEERS.find((p) => p.name === 'Meridia');
    document.getElementById('cmp-cards').innerHTML = `
      <article class="card"><h2>Meridia</h2>
        <p>GDP per capita <strong>$21,480</strong> · population <strong>8.42 M</strong> · life expectancy <strong>78.9 yrs</strong> · unemployment <strong>4.6%</strong>.</p>
        <p>Meridia sits mid-pack on income, above the peer median on longevity, and below it on unemployment.</p></article>
      <article class="card"><h2>Top of the peer group</h2>
        <p>Voss leads on income ($31,260) and longevity (81.2 years) and has the lowest unemployment (2.9%). Norvann is second on all three.</p>
        <p>Pellin is the largest peer (21.3 M people) and the poorest per head ($12,460); Tarnwick has the highest unemployment (7.4%).</p></article>`;
  }
  return {
    html,
    mount() {
      draw();
      document.getElementById('cmp-metric').addEventListener('change', draw);
      window.addEventListener('resize', draw);
    },
  };
}

export function renderReleases() {
  const html = `
  <header class="page-head">
    <p class="eyebrow">Newsroom · 6 releases</p>
    <h1>Releases</h1>
    <p class="lede">The latest statistical releases. Open any item for its headline summary; full tables sit in the Yearbook.</p>
  </header>
  <article class="card">
    <ul class="release-list full">
      ${RELEASES.map((r, i) => `<li>
        <button class="rel-toggle" data-i="${i}" aria-expanded="false"><span class="rel-date">${r.date}</span> ${r.title}</button>
        <p class="rel-body" hidden>${r.summary}</p>
      </li>`).join('')}
    </ul>
    <p class="src-line">Meridia NSO newsroom. Releases go out at 09:00 local time on the announced date.</p>
  </article>`;
  return {
    html,
    mount() {
      document.querySelectorAll('.rel-toggle').forEach((btn) => {
        btn.addEventListener('click', () => {
          const body = btn.parentElement.querySelector('.rel-body');
          const open = body.hidden;
          body.hidden = !open;
          btn.setAttribute('aria-expanded', String(open));
        });
      });
    },
  };
}

export function renderAbout() {
  return {
    html: `
  <header class="page-head">
    <p class="eyebrow">About this office</p>
    <h1>About &amp; methods</h1>
    <p class="lede">What the Meridia National Statistics Office does, how the figures are made, and what this site is.</p>
  </header>
  <article class="card">
    <h2>The office</h2>
    <p>The Meridia National Statistics Office (NSO) is the country's independent statistics agency. It runs the census, the labour force survey, the price survey and the national accounts, and publishes the results free for everyone — households, businesses, researchers and government.</p>
    <h2>How the figures are made</h2>
    <p>Population figures come from the civil register, adjusted by the 2024 census. GDP follows the System of National Accounts 2008. Prices come from a monthly basket of 412 items in 38 towns. Unemployment follows the ILO definition: without work, available to start, and actively seeking.</p>
    <h2>About this site</h2>
    <p>This is a demonstration site built for a competition. <strong>Meridia is fictional and every figure on this site is an illustrative dataset</strong>, compiled to look and behave like real official statistics — consistent across years, sourced, and dated — without claiming to describe any real country. No data is fetched from anywhere: the whole site runs from its own files.</p>
    <p class="src-line">Meridia NSO · Caerwyn · Statistical Yearbook 2025 · Illustrative dataset</p>
  </article>`,
    mount() {},
  };
}

export const VIEWS = {
  '/': renderOverview,
  '/indicators': renderIndicators,
  '/compare': renderCompare,
  '/releases': renderReleases,
  '/about': renderAbout,
};
