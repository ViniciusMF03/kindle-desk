// Kindle Desk app for the Kindle's old web engine.
// ES5 only: var (no let/const), no arrow functions, no fetch, no Promises.
(function () {
  'use strict';

  var config = window.KD_CONFIG || {};
  var SERVER = (config.SERVER_URL || '').replace(/\/+$/, '');
  var REFRESH_MS = (config.REFRESH_MINUTES || 5) * 60 * 1000;

  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];

  var state = { tasks: [] };
  var lastRendered = {}; // Only redraw parts that changed, so the e-ink screen flashes less.
  var lastSuccess = null;

  function $(id) { return document.getElementById(id); }

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function setText(el, text) {
    while (el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(document.createTextNode(text));
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.appendChild(document.createTextNode(text));
    return node;
  }

  // ---------- Network ----------

  function request(method, path, callback) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, SERVER + path, true);
    if (config.TOKEN) xhr.setRequestHeader('X-Token', config.TOKEN);
    xhr.timeout = 90000; // A free server can take up to a minute to wake up.
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if (xhr.status >= 200 && xhr.status < 300) {
        var data = null;
        try { data = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch (e) { return callback(e); }
        callback(null, data);
      } else {
        callback(new Error('HTTP ' + xhr.status));
      }
    };
    xhr.send();
  }

  // ---------- Drawing ----------

  function renderClock() {
    var now = new Date();
    var dateText = DAYS[now.getDay()] + ', ' + MONTHS[now.getMonth()] + ' ' + now.getDate();
    var clockText = pad(now.getHours()) + ':' + pad(now.getMinutes());
    if (lastRendered.date !== dateText) { setText($('date'), dateText); lastRendered.date = dateText; }
    if (lastRendered.clock !== clockText) { setText($('clock'), clockText); lastRendered.clock = clockText; }
  }

  function renderNote(note) {
    var text = note && note.text ? note.text : '';
    if (lastRendered.note === text) return;
    lastRendered.note = text;
    var box = $('note');
    if (text) {
      box.className = 'note';
      setText(box, text);
    } else {
      box.className = 'note muted';
      setText(box, 'No note yet. Write one on your phone.');
    }
  }

  function renderTasks() {
    var key = JSON.stringify(state.tasks);
    if (lastRendered.tasks === key) return;
    lastRendered.tasks = key;

    var list = $('tasks');
    while (list.firstChild) list.removeChild(list.firstChild);

    if (state.tasks.length === 0) {
      list.appendChild(el('li', 'muted', 'No tasks.'));
      list.firstChild.style.paddingLeft = '0';
      return;
    }

    for (var i = 0; i < state.tasks.length; i++) {
      var task = state.tasks[i];
      var className = (task.done ? 'done' : '') + (task.pending ? ' pending' : '');
      var li = el('li', className);
      li.setAttribute('data-id', task.id);
      li.appendChild(el('span', 'box', task.done ? '✓' : ''));
      li.appendChild(el('span', 'text', task.text));
      list.appendChild(li);
    }
  }

  function renderWord(word) {
    if (!word) return;
    var key = word.word;
    if (lastRendered.word === key) return;
    lastRendered.word = key;
    var box = $('word');
    while (box.firstChild) box.removeChild(box.firstChild);
    box.appendChild(el('div', 'w', word.word));
    box.appendChild(el('div', 'm', word.meaning));
    box.appendChild(el('div', 'e', '“' + word.example + '”'));
  }

  function renderFooter(offline, err) {
    var text;
    if (err && err.message === 'HTTP 401') {
      text = 'Wrong or missing TOKEN in config.js';
    } else if (!lastSuccess) {
      text = offline ? 'Cannot reach the server' : 'Loading…';
    } else {
      text = (offline ? 'Offline · last update ' : 'Updated ') +
        pad(lastSuccess.getHours()) + ':' + pad(lastSuccess.getMinutes());
    }
    if (lastRendered.footer !== text) { setText($('footer'), text); lastRendered.footer = text; }
  }

  // ---------- Data ----------

  function refresh() {
    request('GET', '/api/today', function (err, data) {
      if (err) { renderFooter(true, err); return; }
      lastSuccess = new Date();
      state.tasks = data.tasks || [];
      renderNote(data.note);
      renderTasks();
      renderWord(data.word);
      renderFooter(false);
    });
  }

  function findTask(id) {
    for (var i = 0; i < state.tasks.length; i++) {
      if (state.tasks[i].id === id) return state.tasks[i];
    }
    return null;
  }

  // Tap a task: check it right away, then tell the server.
  function toggleTask(id) {
    var task = findTask(id);
    if (!task || task.pending) return;
    task.done = !task.done;
    task.pending = true;
    renderTasks();

    request('POST', '/api/tasks/' + id + '/toggle', function (err, updated) {
      var current = findTask(id);
      if (!current) return;
      current.pending = false;
      if (err) {
        current.done = !current.done; // Undo, the server didn't save it.
        renderFooter(true);
      } else {
        current.done = updated.done;
      }
      renderTasks();
    });
  }

  $('tasks').addEventListener('click', function (event) {
    var node = event.target;
    while (node && node.tagName !== 'LI') node = node.parentNode;
    if (!node || !node.getAttribute('data-id')) return;
    toggleTask(Number(node.getAttribute('data-id')));
  }, false);

  // ---------- Start ----------

  renderClock();
  renderFooter(false);
  refresh();

  // Update the clock exactly when the minute changes.
  function scheduleClock() {
    var now = new Date();
    var msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;
    setTimeout(function () { renderClock(); scheduleClock(); }, msToNextMinute);
  }
  scheduleClock();

  setInterval(refresh, REFRESH_MS);
})();
