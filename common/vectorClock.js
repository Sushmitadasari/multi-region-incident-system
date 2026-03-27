const REGIONS = ["us", "eu", "apac"];

function normalize(vc = {}) {
  let out = {};
  REGIONS.forEach(r => out[r] = vc[r] || 0);
  return out;
}

function increment(vc, region) {
  vc = normalize(vc);
  vc[region]++;
  return vc;
}

function compare(a, b) {
  a = normalize(a);
  b = normalize(b);

  let less = false, greater = false;

  for (let r of REGIONS) {
    if (a[r] < b[r]) less = true;
    if (a[r] > b[r]) greater = true;
  }

  if (!less && !greater) return "EQUAL";
  if (less && !greater) return "BEFORE";
  if (!less && greater) return "AFTER";
  return "CONCURRENT";
}

function merge(a, b) {
  let res = {};
  REGIONS.forEach(r => res[r] = Math.max(a[r] || 0, b[r] || 0));
  return res;
}

module.exports = { increment, compare, merge };