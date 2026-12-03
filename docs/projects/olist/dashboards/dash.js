/* Rebuilt Olist dashboards: shared data + chart layer.
 *
 * The JSON cubes hold additive components (numerator/denominator pairs) rather
 * than finished rates, so every KPI is recomputed here with the same arithmetic
 * the Databricks metric view uses. That is what lets a filter change any number
 * on the page and still agree with the original dashboard.
 */
(function (global) {
  'use strict';

  var PALETTE = {
    kept: '#7FB8B0',
    broken: '#E8907E',
    alt1: '#A8C5A0',
    alt2: '#E6D3A3',
    alt3: '#9DB4CF'
  };
  var SERIES = [PALETTE.kept, PALETTE.broken, PALETTE.alt1, PALETTE.alt2, PALETTE.alt3];
  var FONT = "Inter, 'Helvetica Neue', sans-serif";
  var NAVY = '#2c3e50';
  var MUTED = '#5a5a5a';
  var GRID = 'rgba(44,62,80,0.10)';

  /* ---------- cube helpers ---------- */

  // Sum the component columns of the given rows into a named object.
  function sum(rows, nDims, keys) {
    var out = {}, i, k;
    for (k = 0; k < keys.length; k++) out[keys[k]] = 0;
    for (i = 0; i < rows.length; i++) {
      var r = rows[i];
      for (k = 0; k < keys.length; k++) out[keys[k]] += r[nDims + k];
    }
    return out;
  }

  // Keep rows whose dimension index is in the selected set.
  // `sel` maps dimension position -> Set of allowed indices (empty/absent = all).
  function filter(rows, sel) {
    var positions = Object.keys(sel).map(Number).filter(function (p) {
      return sel[p] && sel[p].size > 0;
    });
    if (!positions.length) return rows;
    return rows.filter(function (r) {
      for (var i = 0; i < positions.length; i++) {
        var p = positions[i];
        if (!sel[p].has(r[p])) return false;
      }
      return true;
    });
  }

  // Group rows by one dimension position, summing components.
  function groupBy(rows, pos, nDims, keys) {
    var map = Object.create(null), order = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], key = r[pos];
      if (!(key in map)) { map[key] = { _key: key }; order.push(key);
        for (var k = 0; k < keys.length; k++) map[key][keys[k]] = 0; }
      for (var k2 = 0; k2 < keys.length; k2++) map[key][keys[k2]] += r[nDims + k2];
    }
    return order.map(function (k) { return map[k]; });
  }

  function ratio(a, b) { return b ? a / b : null; }

  // Exact median from a day-count histogram: [day, n] pairs.
  function medianFromHist(pairs) {
    if (!pairs.length) return null;
    pairs.sort(function (a, b) { return a[0] - b[0]; });
    var total = 0, i;
    for (i = 0; i < pairs.length; i++) total += pairs[i][1];
    if (!total) return null;
    // Spark PERCENTILE(x, 0.5) interpolates; match that for even counts.
    var target = (total - 1) * 0.5;
    var lo = Math.floor(target), hi = Math.ceil(target);
    var seen = 0, loVal = null, hiVal = null;
    for (i = 0; i < pairs.length; i++) {
      var next = seen + pairs[i][1];
      if (loVal === null && next > lo) loVal = pairs[i][0];
      if (hiVal === null && next > hi) { hiVal = pairs[i][0]; break; }
      seen = next;
    }
    if (loVal === null) loVal = pairs[pairs.length - 1][0];
    if (hiVal === null) hiVal = loVal;
    return loVal + (hiVal - loVal) * (target - lo);
  }

  /* ---------- formatting ---------- */

  function pct(v, places) {
    if (v === null || v === undefined || isNaN(v)) return '--';
    return (v * 100).toFixed(places === undefined ? 1 : places) + '%';
  }
  function dec(v, places) {
    if (v === null || v === undefined || isNaN(v)) return '--';
    return Number(v).toFixed(places === undefined ? 2 : places);
  }
  function int(v) {
    if (v === null || v === undefined || isNaN(v)) return '--';
    return Math.round(v).toLocaleString('en-US');
  }
  function monthLabel(iso) {
    if (!iso) return 'Unknown';
    var p = String(iso).slice(0, 10).split('-');
    if (p.length < 2) return String(iso);
    var names = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return names[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }
  function dimLabel(v) { return v === null || v === undefined ? 'Not set' : String(v); }

  /* ---------- Vega-Lite ---------- */

  // Shared look so every chart reads as one system.
  function config() {
    return {
      background: 'transparent',
      font: FONT,
      axis: {
        labelFont: FONT, labelFontSize: 11, labelColor: MUTED,
        titleFont: FONT, titleFontSize: 11, titleColor: MUTED, titleFontWeight: 600,
        gridColor: GRID, domainColor: GRID, tickColor: GRID, labelLimit: 160
      },
      legend: {
        labelFont: FONT, labelFontSize: 11, labelColor: MUTED,
        titleFont: FONT, titleFontSize: 11, titleColor: MUTED, symbolType: 'square'
      },
      view: { stroke: null },
      range: { category: SERIES }
    };
  }

  function render(el, spec) {
    var node = typeof el === 'string' ? document.getElementById(el) : el;
    if (!node) return Promise.resolve();
    spec.config = spec.config || config();
    spec.width = spec.width || 'container';
    spec.autosize = spec.autosize || { type: 'fit', contains: 'padding', resize: true };
    return global.vegaEmbed(node, spec, { actions: false, renderer: 'svg' })
      .catch(function (err) {
        node.innerHTML = '<p style="font-size:.8rem;color:#c9644f">Chart failed to render: '
          + String(err && err.message ? err.message : err) + '</p>';
      });
  }

  /* ---------- small DOM helpers ---------- */

  function fillSelect(select, values, labelFn) {
    select.innerHTML = '';
    values.forEach(function (v, i) {
      var o = document.createElement('option');
      o.value = String(i);
      o.textContent = labelFn ? labelFn(v) : dimLabel(v);
      select.appendChild(o);
    });
  }
  function selectedSet(select) {
    var s = new Set();
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].selected) s.add(Number(select.options[i].value));
    }
    return s;
  }
  function kpi(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function load(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('could not load ' + url + ' (' + r.status + ')');
      return r.json();
    });
  }

  function fail(message) {
    var host = document.getElementById('d-error');
    if (!host) return;
    host.style.display = 'block';
    host.textContent = message;
  }

  global.Dash = {
    PALETTE: PALETTE, SERIES: SERIES, FONT: FONT, NAVY: NAVY, MUTED: MUTED,
    sum: sum, filter: filter, groupBy: groupBy, ratio: ratio,
    medianFromHist: medianFromHist,
    pct: pct, dec: dec, int: int, monthLabel: monthLabel, dimLabel: dimLabel,
    config: config, render: render,
    fillSelect: fillSelect, selectedSet: selectedSet, kpi: kpi,
    load: load, fail: fail
  };
})(window);
