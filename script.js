// 简单的本地存储 key
const STORAGE_KEY = "simple_todo_items_v1";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const listEl = document.getElementById("todo-list");
const leftCountEl = document.getElementById("left-count");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

let todos = [];
let currentFilter = "all";

function formatTodoDate(todo) {
  try {
    const value = todo.createdAt || todo.created_at;
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const dateStr = date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const timeStr = date.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `创建于 ${dateStr} ${timeStr}`;
  } catch {
    return "";
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      todos = parsed;
    }
  } catch (e) {
    console.error("读取本地数据失败:", e);
  }
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (e) {
    console.error("保存本地数据失败:", e);
  }
}

function createTodoItemElement(todo) {
  const li = document.createElement("li");
  li.className = "todo-item";
  if (todo.completed) {
    li.classList.add("completed");
  }
  li.dataset.id = String(todo.id);

  const main = document.createElement("div");
  main.className = "todo-item-main";

  const checkbox = document.createElement("button");
  checkbox.className = "checkbox";
  checkbox.type = "button";

  const checkboxIcon = document.createElement("span");
  checkboxIcon.className = "checkbox-icon";
  checkbox.appendChild(checkboxIcon);

  const textWrapper = document.createElement("div");

  const text = document.createElement("div");
  text.className = "todo-text";
  text.textContent = todo.text;

  const meta = document.createElement("div");
  meta.className = "todo-meta";
  meta.textContent = formatTodoDate(todo);

  textWrapper.appendChild(text);
  textWrapper.appendChild(meta);

  main.appendChild(checkbox);
  main.appendChild(textWrapper);

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "icon-btn delete";
  deleteBtn.type = "button";
  deleteBtn.title = "删除";
  deleteBtn.textContent = "×";

  actions.appendChild(deleteBtn);

  li.appendChild(main);
  li.appendChild(actions);

  checkbox.addEventListener("click", () => toggleTodo(todo.id));
  deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

  return li;
}

function render() {
  listEl.innerHTML = "";

  let visibleTodos = todos;
  if (currentFilter === "active") {
    visibleTodos = todos.filter((t) => !t.completed);
  } else if (currentFilter === "completed") {
    visibleTodos = todos.filter((t) => t.completed);
  }

  visibleTodos.forEach((todo) => {
    const itemEl = createTodoItemElement(todo);
    listEl.appendChild(itemEl);
  });

  const leftCount = todos.filter((t) => !t.completed).length;
  leftCountEl.textContent = `${leftCount} 个任务未完成`;
}

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const todo = {
    id: Date.now(),
    text: trimmed,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  todos.unshift(todo);
  saveToStorage();
  render();
}

function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveToStorage();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveToStorage();
  render();
}

function clearCompleted() {
  const hasCompleted = todos.some((t) => t.completed);
  if (!hasCompleted) return;
  todos = todos.filter((todo) => !todo.completed);
  saveToStorage();
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

clearCompletedBtn.addEventListener("click", () => {
  clearCompleted();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter || "all";
    render();
  });
});

// 初始化
loadFromStorage();
render();

