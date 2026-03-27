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

  let aLess = false, aGreater = false;

  for (let r of REGIONS) {
    if (a[r] < b[r]) aLess = true;
    if (a[r] > b[r]) aGreater = true;
  }

  if (!aLess && !aGreater) return "EQUAL";
  if (aLess && !aGreater) return "BEFORE";
  if (!aLess && aGreater) return "AFTER";
  return "CONCURRENT";
}

function merge(a, b) {
  a = normalize(a);
  b = normalize(b);

  let res = {};
  REGIONS.forEach(r => {
    res[r] = Math.max(a[r], b[r]);
  });
  return res;
}

module.exports = { increment, compare, merge, normalize };