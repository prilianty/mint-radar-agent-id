'use strict';

var DATA_URL = 'data/mints.json';

var STATUS_LABELS = {
  free: 'Free available',
  exhausted: 'Free quota used',
  paid: 'Paid only',
  unverified: 'Unverified'
};

var SOURCIFY_LABELS = {
  exact: '\u2713 Sourcify exact match',
  verified: '\u2713 Sourcify verified',
  none: '\u26A0 Not on Sourcify'
};

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shortAddress(addr) {
  return addr.slice(0, 6) + '\u2026' + addr.slice(-4);
}

function bscscanUrl(addr) {
  return 'https://bscscan.com/address/' + addr;
}

function sourcifyUrl(addr) {
  return 'https://sourcify.dev/server/v2/contract/56/' + addr;
}

/* Pure filter — also unit-tested in Node (see module.exports below). */
function filterMints(mints, opts) {
  var query = (opts.query || '').trim().toLowerCase();
  var status = opts.status || 'all';
  var verifiedOnly = !!opts.verifiedOnly;
  return mints.filter(function (m) {
    if (status !== 'all' && m.status !== status) return false;
    if (verifiedOnly && m.sourcify === 'none') return false;
    if (!query) return true;
    var hay = [m.name, m.contract, m.contractLabel, m.type, m.quota, m.cost, m.notes]
      .join(' ').toLowerCase();
    return hay.indexOf(query) !== -1;
  });
}

function cardHtml(m) {
  return '' +
    '<article class="card' + (m.status === 'unverified' ? ' unverified-card' : '') + '" data-id="' + escapeHtml(m.id) + '" tabindex="0">' +
      '<div class="card-head"><h2>' + escapeHtml(m.name) + '</h2><span class="type">' + escapeHtml(m.type) + '</span></div>' +
      '<span class="badge ' + escapeHtml(m.status) + '">' + escapeHtml(STATUS_LABELS[m.status] || m.status) + '</span>' +
      '<span class="sourcify ' + escapeHtml(m.sourcify) + '">' + escapeHtml(SOURCIFY_LABELS[m.sourcify] || m.sourcify) + '</span>' +
      '<div class="contract-row">' +
        '<span class="addr" title="' + escapeHtml(m.contract) + '">' + escapeHtml(shortAddress(m.contract)) + '</span>' +
        '<button type="button" class="copy-btn" data-copy="' + escapeHtml(m.contract) + '" aria-label="Copy contract address">Copy</button>' +
        '<a href="' + escapeHtml(bscscanUrl(m.contract)) + '" target="_blank" rel="noopener">BscScan &#8599;</a>' +
      '</div>' +
      '<dl class="kv">' +
        '<dt>Quota</dt><dd>' + escapeHtml(m.quota) + '</dd>' +
        '<dt>Cost</dt><dd>' + escapeHtml(m.cost) + '</dd>' +
      '</dl>' +
      '<p class="notes">' + escapeHtml(m.notes) + '</p>' +
      '<span class="checked">Last checked ' + escapeHtml(m.lastChecked) + ' &middot; <span class="details-link">Details &rsaquo;</span></span>' +
    '</article>';
}

function modalHtml(m) {
  return '' +
    '<h2 id="modalTitle">' + escapeHtml(m.name) + '</h2>' +
    '<span class="badge ' + escapeHtml(m.status) + '">' + escapeHtml(STATUS_LABELS[m.status] || m.status) + '</span> ' +
    '<span class="sourcify ' + escapeHtml(m.sourcify) + '">' + escapeHtml(SOURCIFY_LABELS[m.sourcify] || m.sourcify) + '</span>' +
    '<div class="links">' +
      '<a href="' + escapeHtml(bscscanUrl(m.contract)) + '" target="_blank" rel="noopener">View on BscScan &#8599;</a>' +
      '<a href="' + escapeHtml(sourcifyUrl(m.contract)) + '" target="_blank" rel="noopener">Sourcify verification (API) &#8599;</a>' +
    '</div>' +
    '<dl>' +
      '<dt>Type</dt><dd>' + escapeHtml(m.type) + '</dd>' +
      '<dt>Contract</dt><dd class="full-addr"><code>' + escapeHtml(m.contract) + '</code></dd>' +
      '<dt>Contract label</dt><dd>' + escapeHtml(m.contractLabel) + '</dd>' +
      '<dt>Function</dt><dd><code>' + escapeHtml(m.function) + '</code></dd>' +
      '<dt>Quota</dt><dd>' + escapeHtml(m.quota) + '</dd>' +
      '<dt>Cost</dt><dd>' + escapeHtml(m.cost) + '</dd>' +
      '<dt>Notes</dt><dd>' + escapeHtml(m.notes) + '</dd>' +
      '<dt>Last checked</dt><dd>' + escapeHtml(m.lastChecked) + '</dd>' +
    '</dl>';
}

function renderStats(mints) {
  var counts = { free: 0, exhausted: 0, paid: 0, unverified: 0 };
  mints.forEach(function (m) { if (counts[m.status] !== undefined) counts[m.status]++; });
  document.getElementById('stats').innerHTML =
    '<div class="stat free"><b>' + counts.free + '</b><span>Free available</span></div>' +
    '<div class="stat exhausted"><b>' + counts.exhausted + '</b><span>Free quota used</span></div>' +
    '<div class="stat paid"><b>' + counts.paid + '</b><span>Paid only</span></div>' +
    '<div class="stat unverified"><b>' + counts.unverified + '</b><span>Unverified</span></div>';
}

function renderList(list, total, lastChecked) {
  var grid = document.getElementById('grid');
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  grid.innerHTML = list.map(cardHtml).join('');
  empty.hidden = list.length > 0;
  count.textContent = 'Showing ' + list.length + ' of ' + total + ' mints \u00B7 Data last checked ' + lastChecked;
}

function openModal(m) {
  document.getElementById('modalBody').innerHTML = modalHtml(m);
  document.getElementById('modalBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalBackdrop').hidden = true;
  document.body.style.overflow = '';
}

function copyText(text, btn) {
  function done() { btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = 'Copy'; }, 1200); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
  } else {
    fallbackCopy(text);
    done();
  }
}

function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) { /* clipboard unavailable */ }
  document.body.removeChild(ta);
}

function init(mints, lastChecked) {
  var state = { query: '', status: 'all', verifiedOnly: false };

  function apply() {
    renderList(filterMints(mints, state), mints.length, lastChecked);
  }

  renderStats(mints);
  apply();

  document.getElementById('search').addEventListener('input', function (e) {
    state.query = e.target.value;
    apply();
  });

  document.getElementById('statusChips').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-status]');
    if (!btn) return;
    state.status = btn.getAttribute('data-status');
    document.querySelectorAll('#statusChips .chip').forEach(function (c) {
      c.classList.toggle('active', c === btn);
    });
    apply();
  });

  document.getElementById('verifiedOnly').addEventListener('change', function (e) {
    state.verifiedOnly = e.target.checked;
    apply();
  });
  document.getElementById('resetFilters').addEventListener('click', function () {
    state.query = '';
    state.status = 'all';
    state.verifiedOnly = false;
    document.getElementById('search').value = '';
    document.getElementById('verifiedOnly').checked = false;
    document.querySelectorAll('#statusChips .chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-status') === 'all');
    });
    apply();
  });


  document.getElementById('grid').addEventListener('click', function (e) {
    var copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      e.stopPropagation();
      copyText(copyBtn.getAttribute('data-copy'), copyBtn);
      return;
    }
    if (e.target.closest('a')) return; /* let BscScan links work */
    var card = e.target.closest('.card');
    if (!card) return;
    var m = mints.find(function (x) { return x.id === card.getAttribute('data-id'); });
    if (m) openModal(m);
  });

  document.getElementById('grid').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target.closest('.card');
    if (!card) return;
    e.preventDefault();
    var m = mints.find(function (x) { return x.id === card.getAttribute('data-id'); });
    if (m) openModal(m);
  });

  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalBackdrop').addEventListener('click', function (e) {
    if (e.target === e.currentTarget) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });
}

async function boot() {
  var res = await fetch(DATA_URL);
  if (!res.ok) throw new Error('Failed to load ' + DATA_URL + ' (HTTP ' + res.status + ')');
  var data = await res.json();
  init(data.mints || [], (data.meta && data.meta.lastChecked) || '');
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    boot().catch(function (err) {
      var grid = document.getElementById('grid');
      if (grid) {
        grid.innerHTML = '<p class="empty">Could not load mint data (' + escapeHtml(err.message) + '). ' +
          'If you opened this file directly, serve it over HTTP instead — see README.md.</p>';
      }
    });
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { filterMints: filterMints, STATUS_LABELS: STATUS_LABELS };
}
