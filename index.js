const items = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];

const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");

const tasksStorageKey = "tasks";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(tasksStorageKey));
    if (
      Array.isArray(saved) &&
      saved.every((item) => typeof item === "string")
    ) {
      return saved.filter((item) => item.trim());
    }
  } catch {
    // Если хранилище повреждено, используем стартовые задачи.
  }

  return items;
}

const template = document.querySelector("#to-do__item-template");
function createItem(item) {
  const clone = template.content.querySelector(".to-do__item").cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(
    ".to-do__item-button_type_duplicate",
  );
  const editButton = clone.querySelector(".to-do__item-button_type_edit");

  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    const tasks = getTasksFromDOM();
    saveTasks(tasks);
  });

  duplicateButton.addEventListener("click", () => {
    const itemName = textElement.textContent;
    const newItem = createItem(itemName);
    listElement.prepend(newItem);
    const tasks = getTasksFromDOM();
    saveTasks(tasks);
  });

  let previous = item;
  editButton.addEventListener("click", () => {
    previous = textElement.textContent;
    textElement.setAttribute("contenteditable", "true");
    textElement.focus();
  });

  textElement.addEventListener("keydown", (event) => {
    if (event.key === "Escape") textElement.textContent = previous;
    if (["Enter", "Escape"].includes(event.key)) {
      event.preventDefault();
      textElement.blur();
    }
  });
  textElement.addEventListener("blur", () => {
    textElement.textContent = textElement.textContent.trim() || previous;
    textElement.setAttribute("contenteditable", "false");
    const tasks = getTasksFromDOM();
    saveTasks(tasks);
  });

  return clone;
}

function getTasksFromDOM() {
  const itemsNamesElements = listElement.querySelectorAll(".to-do__item-text");
  const tasks = [];

  itemsNamesElements.forEach((element) => {
    tasks.push(element.textContent);
  });

  return tasks;
}

function saveTasks(tasks) {
  localStorage.setItem(tasksStorageKey, JSON.stringify(tasks));
}

loadTasks().forEach((item) => {
  listElement.append(createItem(item));
});

formElement.addEventListener("submit", (event) => {
  event.preventDefault();

  const taskText = inputElement.value.trim();
  if (!taskText) return;
  const newItem = createItem(taskText);

  listElement.prepend(newItem);
  inputElement.value = "";

  const tasks = getTasksFromDOM();
  saveTasks(tasks);
});
