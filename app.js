
const APP_VERSION = "1.0.1";

const timerDisplay = document.getElementById("timer");
const startBtn = document.getElementById("start");
const resetBtn = document.getElementById("reset");
const skipBtn = document.getElementById("skip");
const statusText = document.getElementById("status");
const progress = document.getElementById("progress");

const CIRCLE_LENGTH = 2 * Math.PI * 105;

let selectedMinutes = 25;
let remainingSeconds = selectedMinutes * 60;
let timerInterval = null;
let isRunning = false;
let sessions = 0;
let focusedMinutes = 0;

const taskInput = document.getElementById("task");
const taskList = document.getElementById("task-list");

function updateDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    const totalSeconds = selectedMinutes * 60;
    const elapsed = totalSeconds - remainingSeconds;

    progress.style.strokeDasharray = CIRCLE_LENGTH;
    progress.style.strokeDashoffset =
        CIRCLE_LENGTH * (elapsed / totalSeconds);

    document.title = `${timerDisplay.textContent} - FocusFlow`;
}

function updateButton() {
    startBtn.textContent = isRunning ? "Ⅱ Pause" : "▶ Start Focus";
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
    updateButton();
}

function startTimer() {
    if (isRunning) {
        stopTimer();
        statusText.textContent = "Timer paused.";
        return;
    }

    if (remainingSeconds <= 0) {
        statusText.textContent = "Choose a timer mode to start again.";
        return;
    }

    isRunning = true;
    updateButton();
    statusText.textContent = "Stay focused. You've got this!";

    timerInterval = setInterval(() => {
        remainingSeconds--;

        updateDisplay();

        if (remainingSeconds <= 0) {
            stopTimer();

            if (selectedMinutes === 25) {
                sessions++;
                focusedMinutes += 25;
                document.getElementById("sessions").textContent = sessions;
                document.getElementById("minutes").textContent = focusedMinutes;
            }

            statusText.textContent = "Session completed! Great work ✨";
            document.getElementById("timer-label").textContent = "COMPLETED";
        }
    }, 1000);
}

function resetTimer() {
    stopTimer();
    remainingSeconds = selectedMinutes * 60;
    document.getElementById("timer-label").textContent = "TIME TO FOCUS";
    statusText.textContent = "Timer reset. Ready when you are!";
    updateDisplay();
}

startBtn.addEventListener("click", startTimer);
resetBtn.addEventListener("click", resetTimer);

skipBtn.addEventListener("click", () => {
    stopTimer();
    remainingSeconds = 0;
    updateDisplay();
    statusText.textContent = "Session skipped.";
});

document.querySelectorAll(".mode").forEach(button => {
    button.addEventListener("click", () => {
        stopTimer();

        document.querySelectorAll(".mode").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedMinutes = Number(button.dataset.time);
        remainingSeconds = selectedMinutes * 60;

        document.getElementById("timer-label").textContent =
            button.textContent.toUpperCase();

        statusText.textContent = "New timer selected.";
        updateDisplay();
    });
});

function addTask() {
    const value = taskInput.value.trim();

    if (!value) {
        statusText.textContent = "Please enter a task first.";
        taskInput.focus();
        return;
    }

    const item = document.createElement("div");
    item.className = "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.setAttribute("aria-label", "Complete task");

    const taskText = document.createElement("span");
    taskText.textContent = value;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-task";
    deleteBtn.textContent = "×";
    deleteBtn.setAttribute("aria-label", "Delete task");

    checkbox.addEventListener("change", () => {
        item.classList.toggle("done", checkbox.checked);
    });

    deleteBtn.addEventListener("click", () => {
        item.remove();
    });

    item.append(checkbox, taskText, deleteBtn);
    taskList.appendChild(item);

    taskInput.value = "";
    taskInput.focus();
}

document.getElementById("save-task")
    .addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

updateDisplay();
updateButton();
