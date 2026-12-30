const o = require('./escenas.js'); const F = [[14, 1.3], [29, -1.1], [46, .6]], K = [[0, .1, 1.5, -5.4, 0, 1.0, 9, 60], [57, .1, 1.5, -5.4, 0, 1.0, 9, 60]], b = { n: 1, pre: 60, form: F, K, sinLente: 1 };
Object.assign(o, {
  dia: { ...b, t: 'montreal', tod: 1, f: .74, v: 270 }, llu: { ...b, t: 'spa', tod: 1, ag: 1, ll: .9, f: .15, v: 250 },
  cre: { ...b, t: 'abudhabi', tod: 2, f: .985, v: 260 }, crm: { ...b, t: 'abudhabi', tod: 2, f: .5, v: 250 },
  kar: { t: 'lonato', tod: 1, ci: 2, f: .22, v: 90, l: null, gcam: 0, laps: 9 },
  noc: { ...b, t: 'singapur', tod: 3, ag: 1, ll: .7, f: .985, v: 230 }, nos: { ...b, t: 'abudhabi', tod: 3, f: .985, v: 260 },
  tar: { ...b, t: 'monza', tod: 2, f: .6, v: 270 }, bos: { ...b, t: 'monza', tod: 1, f: .35, v: 260 } });
module.exports = o;
