'use strict';

(function () {
  const status = document.getElementById('levels-status');
  const content = document.getElementById('levels-content');
  const tradesLink = document.getElementById('trades-link');
  const disclaimer = document.getElementById('levels-disclaimer');
  const todayInNewYork = () => {
    const parts = new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
    const date = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${date.year}-${date.month}-${date.day}`;
  };
  function validDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return false;
    const value = new Date(date + 'T00:00:00Z');
    return !Number.isNaN(value.getTime()) && value.toISOString().slice(0, 10) === date;
  }
  function add(parent, tag, value, className) {
    const element = document.createElement(tag);
    element.textContent = value;
    if (className) element.className = className;
    parent.append(element);
    return element;
  }
  function display(data) {
    content.replaceChildren();
    tradesLink.hidden = true;
    tradesLink.removeAttribute('href');
    disclaimer.textContent = '';
    delete content.dataset.snapshotId;
    const values = data && data.fields;
    if (!Array.isArray(values) || values.length !== 12 || values.some(v => typeof v !== 'string') || !validDate(values[0]) || [2,4,6].some(i => !/^\d+(?:\.\d+)?$/.test(values[i]) || Number(values[i]) <= 0)) {
      status.textContent = 'Today’s approved levels are not available yet. Please check back later.';
      return;
    }
    let today;
    try { today = todayInNewYork(); } catch (_) { status.textContent = 'The market date could not be verified. Please check back later.'; return; }
    if (values[0] !== today) {
      status.textContent = `The latest update is dated ${values[0]}; today’s approved levels are not available yet.`;
      return;
    }
    status.textContent = `Market date: ${values[0]}`;
    if (typeof data.snapshotId === 'string') content.dataset.snapshotId = data.snapshotId;
    add(content, 'h2', values[1]);
    [['Buyers\u2019 Line',2,3,'buyers'], ['The Pivot',4,5,'pivot'], ['Sellers\u2019 Line',6,7,'sellers']].forEach(([label, number, description, color]) => {
      const section = add(content, 'section', '', `level-block ${color}`);
      add(section, 'h3', `${label}: ${values[number]}`);
      add(section, 'p', values[description]);
    });
    add(content, 'h3', 'A Note from Ike:', 'note-heading');
    add(content, 'p', values[8]);
    add(content, 'p', values[9]);
    try { const url = new URL(values[10]); if (url.protocol === 'https:') { tradesLink.href = url.href; tradesLink.rel = 'noopener noreferrer'; tradesLink.hidden = false; } } catch (_) {}
    disclaimer.textContent = values[11];
  }
  async function load() {
    try { const response = await fetch('./levels-data.json', {cache:'no-store'}); if (!response.ok) throw new Error('unavailable'); display(await response.json()); }
    catch (_) { content.replaceChildren(); tradesLink.hidden = true; tradesLink.removeAttribute('href'); disclaimer.textContent = ''; delete content.dataset.snapshotId; status.textContent = 'Today’s approved levels are not available yet. Please check back later.'; }
  }
  load();
  // Recheck the market date even if a visitor keeps the page open overnight.
  setInterval(load, 60000);
}());
