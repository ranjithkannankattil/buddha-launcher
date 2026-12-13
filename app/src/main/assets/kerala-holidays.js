/* Kerala state public holidays.
   Official lists: 2026 — G.O. (P) No. 15/2025/GAD; 2027 — G.O. (P) No. 22/2026/GAD.
   Days that fall on a Sunday are kept (the festival is still that day). * = depends on the moon.
   Updated once a year by a scheduled task when the government publishes the next list. */
const KERALA_OFFICIAL = {
  2026: [
    ['01-02', 'Mannam Jayanthi'], ['01-26', 'Republic Day'], ['02-15', 'Mahasivarathri'], ['03-20', 'Id-ul-Fitr (Ramzan)*'],
    ['04-02', 'Maundy Thursday'], ['04-03', 'Good Friday'], ['04-05', 'Easter'], ['04-14', 'Dr B.R. Ambedkar Jayanthi'], ['04-15', 'Vishu'],
    ['05-01', 'May Day'], ['05-27', 'Id-ul-Adha (Bakrid)*'], ['06-25', 'Muharram*'], ['08-12', 'Karkidaka Vavu'], ['08-15', 'Independence Day'],
    ['08-25', 'First Onam · Milad-i-Sherif*'], ['08-26', 'Thiruvonam'], ['08-27', 'Third Onam'], ['08-28', 'Fourth Onam · Sree Narayana Guru Jayanthi · Ayyankali Jayanthi'],
    ['09-04', 'Sreekrishna Jayanthi'], ['09-21', 'Sree Narayana Guru Samadhi'], ['10-02', 'Gandhi Jayanthi'], ['10-20', 'Mahanavami'],
    ['10-21', 'Vijayadasami'], ['11-08', 'Deepavali'], ['12-25', 'Christmas']
  ],
  2027: [
    ['01-02', 'Mannam Jayanthi'], ['01-26', 'Republic Day'], ['03-06', 'Mahasivarathri'], ['03-10', 'Id-ul-Fitr (Ramzan)*'],
    ['03-25', 'Maundy Thursday'], ['03-26', 'Good Friday'], ['03-28', 'Easter'], ['04-14', 'Dr B.R. Ambedkar Jayanthi'], ['04-15', 'Vishu'],
    ['05-01', 'May Day'], ['05-17', 'Id-ul-Adha (Bakrid)*'], ['06-15', 'Muharram*'], ['08-02', 'Karkidaka Vavu'], ['08-14', 'Milad-i-Sherif*'],
    ['08-15', 'Independence Day'], ['08-24', 'Sreekrishna Jayanthi'], ['08-28', 'Ayyankali Jayanthi'], ['09-11', 'First Onam'], ['09-12', 'Thiruvonam'],
    ['09-13', 'Third Onam'], ['09-14', 'Fourth Onam'], ['09-15', 'Sree Narayana Guru Jayanthi'], ['09-22', 'Sree Narayana Guru Samadhi'],
    ['10-02', 'Gandhi Jayanthi'], ['10-09', 'Mahanavami'], ['10-10', 'Vijayadasami'], ['10-28', 'Deepavali'], ['12-25', 'Christmas']
  ]
};

/* For a year with no official list yet: fixed-date holidays plus the festivals that follow the Malayalam
   calendar (checked against the 2026 and 2027 lists). Moon-sighting days (Eid, Muharram) can't be worked out. */
function keralaEstimate(y) {
  const out = [], ymd = d => d.toISOString().slice(0, 10), p = n => String(n).padStart(2, '0');
  const add = (m, d, n) => out.push({ date: `${y}-${p(m)}-${p(d)}`, name: n });
  add(1, 2, 'Mannam Jayanthi'); add(1, 26, 'Republic Day'); add(4, 14, 'Dr B.R. Ambedkar Jayanthi'); add(5, 1, 'May Day');
  add(8, 15, 'Independence Day'); add(8, 28, 'Ayyankali Jayanthi'); add(10, 2, 'Gandhi Jayanthi'); add(12, 25, 'Christmas');
  const has = n => out.some(x => x.name === n);
  for (let t = Date.UTC(y, 0, 1, 12); t < Date.UTC(y + 1, 0, 1); t += 864e5) {
    const d = new Date(t), local = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), m = malayalamDate(local);
    // Vishu: the first morning the sun is already in Medam at sunrise
    if (m.idx === 0 && m.day <= 2 && !has('Vishu') && Math.floor(sunSidereal(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 50)) / 30) === 0) out.push({ date: ymd(d), name: 'Vishu' });
    if (m.idx === 5 && m.day === 5) out.push({ date: ymd(d), name: 'Sree Narayana Guru Samadhi' });
    if (m.idx === 4) {
      const n = naalOfDay(local).index;
      if (n === 21 && !has('Thiruvonam')) {
        out.push({ date: ymd(new Date(t - 864e5)), name: 'First Onam' }, { date: ymd(d), name: 'Thiruvonam' },
          { date: ymd(new Date(t + 864e5)), name: 'Third Onam' }, { date: ymd(new Date(t + 2 * 864e5)), name: 'Fourth Onam' });
      }
      if (n === 23 && has('Thiruvonam') && !has('Sree Narayana Guru Jayanthi')) out.push({ date: ymd(d), name: 'Sree Narayana Guru Jayanthi' });
    }
  }
  return out.map(x => ({ date: x.date, name: x.name + ' (est.)' }));
}
function keralaHolidays() {
  const y = new Date().getFullYear(), list = [];
  [y, y + 1].forEach(yy => {
    const off = KERALA_OFFICIAL[yy];
    if (off) off.forEach(([md, n]) => list.push({ date: yy + '-' + md, name: n }));
    else list.push(...keralaEstimate(yy));
  });
  return list;
}
