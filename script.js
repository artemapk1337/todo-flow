// TO-DO — задачи, фильтры, редактирование и прогресс

const STORAGE_KEY = "todo-tasks-v2";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const error = document.getElementById("form-error");
const list = document.getElementById("tasks");
const empty = document.getElementById("empty");
const counter = document.getElementById("counter");
const percent = document.getElementById("percent");
const progress = document.getElementById("progress");
const progressBar = document.getElementById("progress-bar");
const clearDone = document.getElementById("clear-done");
const template = document.getElementById("task-template");

let tasks = load();
let filter = "all";
let editingId = null;

/* Дата в шапке */

const dateNode = document.getElementById("today-date");
dateNode.textContent = new Intl.DateTimeFormat("ru-RU", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

/* Хранилище */

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((item) => item && typeof item.text === "string")
      .map((item) => ({
        id: String(item.id ?? crypto.randomUUID()),
        text: item.text,
        done: Boolean(item.done),
      }));
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    /* приватный режим */
  }
}

/* Рендер */

function visibleTasks() {
  if (filter === "active") return tasks.filter((task) => !task.done);
  if (filter === "done") return tasks.filter((task) => task.done);
  return tasks;
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  const active = total - done;
  const ratio = total === 0 ? 0 : Math.round((done / total) * 100);

  if (total === 0) {
    counter.textContent = "Задач нет";
  } else {
    counter.textContent = `Активных: ${active} · Сделанных: ${done}`;
  }

  percent.textContent = `${ratio}%`;
  progressBar.style.width = `${ratio}%`;
  progress.setAttribute("aria-valuenow", String(ratio));
  clearDone.disabled = done === 0;
}

function render() {
  const visible = visibleTasks();
  list.replaceChildren(...visible.map(createTaskNode));

  const isEmpty = visible.length === 0;
  empty.hidden = !isEmpty;
  if (isEmpty) {
    empty.querySelector(".empty__text").textContent =
      tasks.length === 0
        ? "Пока пусто. Добавьте первую задачу — и начнём."
        : filter === "active"
          ? "Активных задач нет. Можно выдохнуть."
          : "Сделанных задач пока нет.";
  }

  document.querySelectorAll(".filter").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });

  updateStats();
}

function startEdit(task, node, textNode) {
  if (editingId) return;
  editingId = task.id;

  const editor = document.createElement("input");
  editor.className = "task__edit-input";
  editor.type = "text";
  editor.maxLength = 160;
  editor.value = task.text;
  editor.setAttribute("aria-label", "Редактирование задачи");

  textNode.replaceWith(editor);
  editor.focus();
  editor.select();

  const finish = (saveChange) => {
    const nextText = editor.value.trim();
    if (saveChange && nextText.length > 0) {
      task.text = nextText;
      save();
    }
    editingId = null;
    render();
  };

  editor.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      finish(true);
    }
    if (event.key === "Escape") {
      event.preventDefault();
      finish(false);
    }
  });

  editor.addEventListener("blur", () => finish(true));
}

function createTaskNode(task) {
  const node = template.content.firstElementChild.cloneNode(true);
  const checkbox = node.querySelector(".task__checkbox");
  const text = node.querySelector(".task__text");
  const edit = node.querySelector(".task__edit");
  const remove = node.querySelector(".task__delete");

  node.dataset.id = task.id;
  text.textContent = task.text;
  checkbox.checked = task.done;
  node.classList.toggle("task--done", task.done);
  checkbox.setAttribute("aria-label", `${task.done ? "Снять отметку" : "Отметить"} «${task.text}»`);

  checkbox.addEventListener("change", () => {
    task.done = checkbox.checked;
    save();
    render();
  });

  edit.addEventListener("click", () => startEdit(task, node, text));

  text.addEventListener("dblclick", () => startEdit(task, node, text));

  text.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      startEdit(task, node, text);
    }
  });

  remove.addEventListener("click", () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    save();
    render();
  });

  return node;
}

/* Форма */

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (text.length < 1) {
    error.hidden = false;
    error.textContent = "Введите текст задачи.";
    input.focus();
    return;
  }

  if (text.length > 160) {
    error.hidden = false;
    error.textContent = "Слишком длинно: максимум 160 символов.";
    return;
  }

  error.hidden = true;
  tasks.unshift({ id: crypto.randomUUID(), text, done: false });
  input.value = "";
  save();
  filter = "all";
  render();
  input.focus();
});

input.addEventListener("input", () => {
  if (!error.hidden) error.hidden = true;
});

/* Фильтры и очистка */

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    render();
  });
});

clearDone.addEventListener("click", () => {
  const doneCount = tasks.filter((task) => task.done).length;
  if (doneCount === 0) return;
  tasks = tasks.filter((task) => !task.done);
  save();
  render();
});

render();
