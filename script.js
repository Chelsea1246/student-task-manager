
// Get the required HTML elements.
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");
const searchInput = document.getElementById("search-input");

// Load saved tasks from the browser.
let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("studentTasks")) || [];
} catch (error) {
    console.error("Unable to load saved tasks:", error);
    tasks = [];
}

// Save tasks safely in the browser.
function saveTasks() {
    try {
        localStorage.setItem("studentTasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);

        Swal.fire({
            title: "Saving Error",
            text: "Your tasks could not be saved in the browser.",
            icon: "error"
        });
    }
}

// Count pending tasks using recursion.
function countPendingTasks(taskArray, index = 0) {
    if (index >= taskArray.length) {
        return 0;
    }

    const currentCount = taskArray[index].completed ? 0 : 1;

    return currentCount + countPendingTasks(taskArray, index + 1);
}

// Display all tasks on the webpage.
function displayTasks() {
    taskList.innerHTML = "";

    tasks.forEach(function(task) {
        const listItem = document.createElement("li");
        listItem.className = "task-item";
        listItem.dataset.taskId = task.id;

        const taskName = document.createElement("span");
        taskName.textContent = task.text;

        if (task.completed) {
            taskName.classList.add("completed");
        }

        // Create the Complete or Undo button.
        const completeButton = document.createElement("button");
        completeButton.textContent = task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", function() {
            tasks = tasks.map(function(item) {
                if (item.id === task.id) {
                    return {
                        ...item,
                        completed: !item.completed
                    };
                }
                return item;
            });

            saveTasks();
            displayTasks();
        });

        // Create the Delete button.
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            tasks = tasks.filter(function(item) {
                return item.id !== task.id;
            });

            saveTasks();
            displayTasks();
        });

        // Add buttons and task name to the list item.
        listItem.appendChild(taskName);
        listItem.appendChild(completeButton);
        listItem.appendChild(deleteButton);

        taskList.appendChild(listItem);
    });

    // Update the pending task counter.
    const pendingCount = countPendingTasks(tasks);
    taskCounter.textContent = "Pending tasks: " + pendingCount;

    // Reapply the current search after displaying tasks.
    applySearch();
}

// Add a new task when the form is submitted.
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    // Prevent empty tasks.
    if (taskText === "") {
        Swal.fire({
            title: "Empty Task!",
            text: "Please enter a task before continuing.",
            icon: "warning"
        });
        return;
    }

    // Create a new task object.
    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    displayTasks();

    taskInput.value = "";
});


// Remember the currently selected filter.
let currentFilter = "all";

// Filter tasks by their completion status.
function filterTasks(filter) {
    currentFilter = filter;
    applyFilters();
}

// Apply both the selected filter and search text.
function applyFilters() {
    const searchText = searchInput.value.toLowerCase();
    const allTasks = document.querySelectorAll(".task-item");

    allTasks.forEach(function(item) {
        const task = tasks.find(function(task) {
            return String(task.id) === item.dataset.taskId;
        });

        if (!task) {
            item.style.display = "none";
            return;
        }

        const matchesSearch = task.text.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "completed" && task.completed) ||
            (currentFilter === "pending" && !task.completed);

        item.style.display =
            matchesSearch && matchesFilter ? "flex" : "none";
    });
}

// Connect the filter buttons to JavaScript.
document.querySelectorAll(".filter-button").forEach(function(button) {
    button.addEventListener("click", function() {
        filterTasks(button.dataset.filter);
    });
});

// Listen for searches.
searchInput.addEventListener("input", function() {
    applyFilters();
});


// Listen for changes in the search field.
searchInput.addEventListener("input", function() {
    applyFilters();
});

// Display saved tasks when the page opens.
displayTasks();
