// Phone edit page. Runs on a modern phone browser, so modern JavaScript is fine here.
const $ = (id) => document.getElementById(id);
const statusEl = $('status');
const tokenInput = $('token');

tokenInput.value = localStorage.getItem('kd-token') || '';
tokenInput.addEventListener('change', () => {
  localStorage.setItem('kd-token', tokenInput.value);
  run(loadAll, 'Token saved ✓');
});

function showStatus(text, isError) {
  statusEl.textContent = text;
  statusEl.className = 'status' + (isError ? ' error' : '');
  if (!isError) setTimeout(() => { if (statusEl.textContent === text) statusEl.textContent = ''; }, 2000);
}

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Token': tokenInput.value },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {
    $('settings').open = true;
    throw new Error('Enter the access token in Settings');
  }
  if (!res.ok) throw new Error('Server error ' + res.status);
  return res.status === 204 ? null : res.json();
}

function renderTasks(tasks) {
  const list = $('tasks');
  list.innerHTML = '';
  if (tasks.length === 0) {
    list.innerHTML = '<li class="empty">No tasks yet.</li>';
    return;
  }
  for (const task of tasks) {
    const li = document.createElement('li');
    if (task.done) li.className = 'done';

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = task.done;
    box.addEventListener('change', () => run(async () => {
      await api('PATCH', '/api/tasks/' + task.id, { done: box.checked });
      await loadTasks();
    }));

    const text = document.createElement('span');
    text.className = 'text';
    text.textContent = task.text;

    const del = document.createElement('button');
    del.className = 'delete';
    del.setAttribute('aria-label', 'Delete task');
    del.textContent = '×';
    del.addEventListener('click', () => run(async () => {
      await api('DELETE', '/api/tasks/' + task.id);
      await loadTasks();
    }));

    li.append(box, text, del);
    list.append(li);
  }
}

async function loadTasks() {
  renderTasks(await api('GET', '/api/tasks'));
}

async function loadAll() {
  const data = await api('GET', '/api/today');
  $('note').value = data.note.text;
  renderTasks(data.tasks);
  const w = data.word;
  $('word').innerHTML = '';
  const strong = document.createElement('strong');
  strong.textContent = w.word;
  const em = document.createElement('em');
  em.textContent = '"' + w.example + '"';
  $('word').append(strong, document.createElement('br'), w.meaning, document.createElement('br'), em);
}

// Runs an action and shows errors at the top.
async function run(action, okMessage) {
  try {
    await action();
    if (okMessage) showStatus(okMessage);
  } catch (err) {
    showStatus(err.message, true);
  }
}

$('save-note').addEventListener('click', () => run(
  () => api('PUT', '/api/note', { text: $('note').value }),
  'Note saved ✓'
));

$('add-task').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('task-text');
  const text = input.value.trim();
  if (!text) return;
  run(async () => {
    await api('POST', '/api/tasks', { text });
    input.value = '';
    await loadTasks();
  }, 'Task added ✓');
});

$('clear-done').addEventListener('click', () => run(async () => {
  await api('POST', '/api/tasks/clear-done');
  await loadTasks();
}));

run(loadAll);
