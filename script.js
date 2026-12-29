
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const taskCount = document.getElementById("task-count");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// Save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";
        li.dataset.id = task.id;

        li.innerHTML = `
            <span class="${task.completed ? "completed" : ""}">
                ${escapeHTML(task.text)}
            </span>

            <div class="task-actions">
                <button class="complete-btn" data-action="complete">
                    ${task.completed ? "Undo" : "Done"}
                </button>

                <button class="edit-btn" data-action="edit">
                    Edit
                </button>

                <button class="delete-btn" data-action="delete">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(li);
    });

    const remaining = tasks.filter(task => !task.completed).length;
    taskCount.textContent = `${remaining} tasks remaining`;
}

// Prevent HTML injection
function escapeHTML(text) {
    return text.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Add new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") return;

    tasks.push({
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        text: text,
        completed: false
    });

    taskInput.value = "";

    saveTasks();
    displayTasks();
});

// Handle task actions using Event Delegation
taskList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const li = button.closest(".task-item");
    if (!li) return;

    const taskId = li.dataset.id;
    const task = tasks.find(item => item.id === taskId);

    if (!task) return;

    const action = button.dataset.action;

    if (action === "complete") {
        task.completed = !task.completed;
    }

    else if (action === "edit") {
        const updatedText = prompt("Edit your task:", task.text);

        if (updatedText !== null && updatedText.trim() !== "") {
            task.text = updatedText.trim();
        }
    }

    else if (action === "delete") {
        const confirmDelete = confirm("Delete this task?");

        if (confirmDelete) {
            tasks = tasks.filter(item => item.id !== taskId);
        }
    }

    saveTasks();
    displayTasks();
});

// Filter tasks
document.querySelector(".task-filters").addEventListener("click", function(event) {
    const button = event.target.closest(".filter-btn");

    if (!button) return;

    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    displayTasks();
});

// Initial display
displayTasks();
