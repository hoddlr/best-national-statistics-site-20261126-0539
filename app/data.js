// Meridia National Statistics Office — illustrative dataset.
// Every figure is invented for this demo site and internally consistent;
// nothing here claims to be real-world official data. Each figure carries
// its source and year on the page that shows it.

export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

export const COUNTRY = {
  name: 'Meridia',
  fullName: 'Republic of Meridia',
  capital: 'Caerwyn',
  currency: 'merid (MRD)',
  region: 'Northern Meridian Coast',
  updated: '18 November 2025',
};

export const SERIES = {
  population: [7.61, 7.69, 7.78, 7.86, 7.95, 8.02, 8.09, 8.17, 8.25, 8.33, 8.42],
  gdpPerCapita: [14820, 15410, 16180, 16930, 17640, 17120, 18460, 19780, 20590, 21150, 21480],
  lifeExpectancy: [76.4, 76.7, 77.0, 77.2, 77.5, 77.3, 77.8, 78.1, 78.4, 78.7, 78.9],
  unemployment: [7.9, 7.4, 6.9, 6.3, 5.8, 6.7, 6.1, 5.5, 5.1, 4.9, 4.6],
};

export const SECTORS = [
  { label: 'Services', value: 71.2, color: '#0f4c4c' },
  { label: 'Industry', value: 22.6, color: '#2e7d6b' },
  { label: 'Agriculture', value: 6.2, color: '#d9930d' },
];

// Indicator table: value for 2025, change vs 2024, unit, source.
export const INDICATORS = [
  { name: 'Population', value: 8.42, change: 1.1, unit: 'million', source: 'Population Estimates 2025' },
  { name: 'GDP per capita', value: 21480, change: 1.6, unit: 'USD', source: 'National Accounts 2025' },
  { name: 'GDP growth (real)', value: 2.8, change: 0.4, unit: '% per year', source: 'National Accounts, Q2 2025' },
  { name: 'Unemployment rate', value: 4.6, change: -0.3, unit: '% of labour force', source: 'Labour Force Survey, Q3 2025' },
  { name: 'Inflation (CPI)', value: 2.4, change: -0.7, unit: '% year on year', source: 'Consumer Price Index, Oct 2025' },
  { name: 'Life expectancy at birth', value: 78.9, change: 0.2, unit: 'years', source: 'Vital Statistics 2025' },
  { name: 'Median household income', value: 38900, change: 3.3, unit: 'USD per year', source: 'Income Survey 2025' },
  { name: 'Tertiary education attainment', value: 41.2, change: 1.1, unit: '% of adults 25–64', source: 'Education Attainment 2025' },
  { name: 'Households with internet', value: 93.4, change: 1.3, unit: '% of households', source: 'ICT Survey 2025' },
  { name: 'Public debt', value: 54.8, change: -1.2, unit: '% of GDP', source: 'Government Finance 2025' },
  { name: 'Exports of goods', value: 41.2, change: 4.1, unit: 'USD billion', source: 'Trade Statistics 2025' },
  { name: 'Median age', value: 39.4, change: 0.3, unit: 'years', source: 'Population Estimates 2025' },
];

export const PEERS = [
  { name: 'Meridia', gdp: 21480, pop: 8.42, life: 78.9, unemp: 4.6 },
  { name: 'Alden', gdp: 24130, pop: 5.18, life: 79.6, unemp: 3.9 },
  { name: 'Kestria', gdp: 19870, pop: 12.74, life: 77.8, unemp: 5.2 },
  { name: 'Norvann', gdp: 27540, pop: 4.06, life: 80.4, unemp: 3.4 },
  { name: 'Pellin', gdp: 12460, pop: 21.3, life: 74.2, unemp: 6.8 },
  { name: 'Sorvath', gdp: 17930, pop: 9.87, life: 76.9, unemp: 5.7 },
  { name: 'Tarnwick', gdp: 9810, pop: 16.42, life: 73.5, unemp: 7.4 },
  { name: 'Voss', gdp: 31260, pop: 2.95, life: 81.2, unemp: 2.9 },
];

export const COMPARE_METRICS = [
  { key: 'gdp', label: 'GDP per capita (USD)', format: (v) => '$' + v.toLocaleString('en-US') },
  { key: 'pop', label: 'Population (million)', format: (v) => v.toFixed(2) + ' M' },
  { key: 'life', label: 'Life expectancy (years)', format: (v) => v.toFixed(1) + ' yrs' },
  { key: 'unemp', label: 'Unemployment (% of labour force)', format: (v) => v.toFixed(1) + '%' },
];

export const RELEASES = [
  {
    date: '18 Nov 2025', title: 'Labour Force Survey, Q3 2025',
    summary: 'Unemployment fell to 4.6%, the lowest since the survey began in 2015. Employment rose in services (+1.9%) and held steady in industry.',
  },
  {
    date: '4 Nov 2025', title: 'Consumer Price Index, October 2025',
    summary: 'Consumer prices rose 2.4% over the year, down from 3.1% in September. Food prices eased; housing costs remain the largest upward driver.',
  },
  {
    date: '21 Oct 2025', title: 'Statistical Yearbook 2025',
    summary: 'The full yearbook: 312 tables covering population, economy, health, education and the environment, 2015–2025.',
  },
  {
    date: '7 Oct 2025', title: 'National Accounts, Q2 2025',
    summary: 'Real GDP grew 2.8% year on year. Household spending and exports drove the quarter; investment in machinery picked up.',
  },
  {
    date: '23 Sep 2025', title: 'Population Estimates, mid-2025',
    summary: 'Meridia had 8.42 million residents at mid-year, up 1.1% on a year earlier. Median age reached 39.4 years.',
  },
  {
    date: '9 Sep 2025', title: 'Education Attainment 2025',
    summary: '41.2% of adults aged 25–64 hold a tertiary qualification, up from 40.1% a year earlier. The gap between regions narrowed.',
  },
];
