// ======================================
// 1. GET HTML ELEMENTS
// ======================================

const taskForm = document.getElementById("taskForm");

const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");

const categoryFilter = document.getElementById("categoryFilter");

const statusFilter = document.getElementById("statusFilter");

const submitButton = document.getElementById("submitButton");

const cancelButton = document.getElementById("cancelButton");

const clearSearch = document.getElementById("clearSearch");

// ======================================
// 2. STORE TASKS
// ======================================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let editingTaskId = null;


// ======================================
// 3. NAVIGATION
// ======================================

function showSection(sectionId) {

    const sections = document.querySelectorAll("main section");

    sections.forEach(function(section) {

        section.classList.add("hidden");

    });

    document.getElementById(sectionId).classList.remove("hidden");

}


// ======================================
// 4. SAVE TASKS
// ======================================

function saveTasks() {

    localStorage.setItem("tasks", JSON.stringify(tasks));

}



// ======================================
// 5. ADD AND EDIT TASKS (MYSQL)
// ======================================

taskForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const taskData = {

        title: document.getElementById("taskTitle").value.trim(),

        description: document.getElementById("description").value.trim(),

        category: document.getElementById("category").value,

        priority: document.getElementById("priority").value,

        dueDate: document.getElementById("dueDate").value

    };

    // Validate title

    if (taskData.title === "") {
        alert("Please enter a task title!");
        return;
    }

    // Validate due date

    const selectedDate = new Date(taskData.dueDate + "T00:00:00");

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        alert("Due date cannot be in the past!");
        return;
    }

    try {

        let url;
        let requestData;

        if (editingTaskId !== null) {

            // EDIT EXISTING TASK

            url = "../backend/edit_task.php";

            requestData = {
                id: editingTaskId,
                ...taskData
            };

        } else {

            // ADD NEW TASK

            url = "../backend/add_task.php";

            requestData = {
                ...taskData,
                status: "Pending"
            };

        }

        const response = await fetch(url, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(requestData)

        });

        const result = await response.json();

        if (result.success) {

            alert(editingTaskId !== null
                ? "Task updated successfully!"
                : "Task added successfully!");

            editingTaskId = null;

            taskForm.reset();

            submitButton.textContent = "Add Task";

            cancelButton.classList.add("hidden");

            await loadTasks();

            showSection("my-tasks");

        } else {

            alert(result.message);

        }

    } catch (error) {

        console.error("Error:", error);

        alert("Database connection failed!");

    }

});
// ======================================
// 6. DISPLAY TASKS
// ======================================

function displayTasks(searchText = "") {

    taskList.innerHTML = "";

   let filteredTasks = tasks.filter(function(task) {

        const taskTitle = task.title || "";

const matchesSearch = taskTitle.toLowerCase()
    .includes(searchText.toLowerCase());

        const matchesCategory =
            categoryFilter.value === "All" ||
            task.category === categoryFilter.value;

        const matchesStatus =
            statusFilter.value === "All" ||
            task.status === statusFilter.value;

        return matchesSearch && matchesCategory && matchesStatus;

    });

    const sortFilter = document.getElementById("sortFilter");

if (sortFilter && sortFilter.value === "date") {
    filteredTasks.sort((a, b) =>
        new Date(a.dueDate) - new Date(b.dueDate)
    );
}

else if (sortFilter && sortFilter.value === "priority") {
    const priorityRank = {
        High: 1,
        Medium: 2,
        Low: 3
    };

    filteredTasks.sort((a, b) =>
        priorityRank[a.priority] - priorityRank[b.priority]
    );
}

else if (sortFilter && sortFilter.value === "title") {
    filteredTasks.sort((a, b) =>
        a.title.localeCompare(b.title)
    );
}

   if (filteredTasks.length === 0) {

    const emptyMessage = document.createElement("div");

    emptyMessage.className = "empty-state";

    const heading = document.createElement("h3");

    const message = document.createElement("p");

    if (tasks.length === 0) {

        heading.textContent = "No Tasks Yet";

        message.textContent =
            "Start organizing your academic life by adding your first task.";

    } else {

        heading.textContent = "No Matching Tasks";

        message.textContent =
            "No tasks match your current search or filters. Try changing them.";

    }

    emptyMessage.appendChild(heading);

    emptyMessage.appendChild(message);

    taskList.appendChild(emptyMessage);

    return;

}

    filteredTasks.forEach(function(task) {

        const card = document.createElement("div");

        card.className = "task-card";

        // Task Title

        const title = document.createElement("h3");

        title.textContent = task.title;

        card.appendChild(title);

        // Description

        const description = document.createElement("p");

        description.textContent = "Description: " + task.description;

        card.appendChild(description);

        // Category

        const category = document.createElement("p");

        category.textContent = "Category: " + task.category;

        card.appendChild(category);

        // Priority

        const priority = document.createElement("p");

priority.innerHTML = "Priority: ";

const priorityBadge = document.createElement("span");

priorityBadge.textContent = task.priority;

priorityBadge.className =
    "priority-" + task.priority.toLowerCase();

priority.appendChild(priorityBadge);
priority.className = "priority-" + task.priority.toLowerCase();

card.appendChild(priority);

        // Due Date

       const dueDate = document.createElement("p");

dueDate.textContent = "Due Date: " + task.dueDate;

const currentDate = new Date();

currentDate.setHours(0, 0, 0, 0);

const taskDate = new Date(task.dueDate + "T00:00:00");

if (taskDate < currentDate && task.status !== "Completed") {

    dueDate.textContent += " - OVERDUE";

    dueDate.style.color = "red";

    dueDate.style.fontWeight = "bold";

}

card.appendChild(dueDate);

        // Status

       const status = document.createElement("p");

status.textContent = "Status: " + task.status;

if (task.status === "Pending") {

    status.className = "status-pending";

} else if (task.status === "In Progress") {

    status.className = "status-progress";

} else if (task.status === "Completed") {

    status.className = "status-completed";

}
        card.appendChild(status);


        // ======================================
        // STATUS DROPDOWN
        // ======================================

        const statusSelect = document.createElement("select");

        const statuses = ["Pending", "In Progress", "Completed"];

        statuses.forEach(function(value) {

            const option = document.createElement("option");

            option.value = value;

            option.textContent = value;

            if (task.status === value) {

                option.selected = true;

            }

            statusSelect.appendChild(option);

        });

        statusSelect.addEventListener("change", async function() {

    const newStatus = statusSelect.value;

    try {

        const response = await fetch("../backend/update_status.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: task.id,
                status: newStatus
            })
        });

        const result = await response.json();

        if (result.success) {

            await loadTasks();

            console.log("Task status updated successfully!");

        } else {

            alert(result.message);

        }

    } catch (error) {

        console.error("Status update error:", error);

        alert("Unable to update task status.");

    }

});

        card.appendChild(statusSelect);


        // ======================================
        // EDIT BUTTON
        // ======================================

        const editButton = document.createElement("button");
editButton.textContent = "Edit";
editButton.className = "edit-button";

        editButton.addEventListener("click", function() {

            document.getElementById("taskTitle").value = task.title;

            document.getElementById("description").value = task.description;

            document.getElementById("category").value = task.category;

            document.getElementById("priority").value = task.priority;

            document.getElementById("dueDate").value = task.dueDate;

            editingTaskId = task.id;
submitButton.textContent = "Update Task";

cancelButton.classList.remove("hidden");

showSection("add-task");

        });

        card.appendChild(editButton);


        // ======================================
        // DELETE BUTTON
        // ======================================

        const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete";
deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", async function() {

    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) return;

    try {

        const response = await fetch("../backend/delete_task.php", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                id: task.id
            })

        });

        const result = await response.json();

        if (result.success) {

            await loadTasks();

            alert("Task deleted successfully!");

        } else {

            alert(result.message);

        }

    } catch (error) {

        console.error("Delete error:", error);

        alert("Unable to delete task.");

    }

});

        card.appendChild(deleteButton);

        taskList.appendChild(card);

    });

}


// ======================================
// 7. DASHBOARD STATISTICS
// ======================================

function updateDashboard() {

    const total = tasks.length;

    const pending = tasks.filter(function(task) {

        return task.status === "Pending";

    }).length;

    const completed = tasks.filter(function(task) {

        return task.status === "Completed";

    }).length;

    const completionPercentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const upcoming = tasks.filter(function(task) {

        const dueDate = new Date(task.dueDate + "T00:00:00");

        return dueDate >= today &&
            task.status !== "Completed";

    }).length;

    // Calculate overdue tasks

const overdue = tasks.filter(function(task) {

    const dueDate = new Date(task.dueDate + "T00:00:00");

    return dueDate < today &&
           task.status !== "Completed";

}).length;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("upcomingTasks").textContent = upcoming;

    document.getElementById("overdueTasks").textContent = overdue;

    document.getElementById("progressFill").style.width =
    completionPercentage + "%";

document.getElementById("progressText").textContent =
    completionPercentage + "% Completed";

}


// ======================================
// 8. SEARCH FUNCTION
// ======================================

searchInput.addEventListener("input", function() {

    displayTasks(searchInput.value);

});


// ======================================
// 9. CATEGORY FILTER
// ======================================

categoryFilter.addEventListener("change", function() {

    displayTasks(searchInput.value);

});


// ======================================
// 10. STATUS FILTER
// ======================================

statusFilter.addEventListener("change", function() {

    displayTasks(searchInput.value);

});


// ======================================
// 11. INITIAL PAGE LOAD
// ======================================

loadTasks();

cancelButton.addEventListener("click", function() {

    editingTaskId = null;

    taskForm.reset();

    submitButton.textContent = "Add Task";

    cancelButton.classList.add("hidden");

    showSection("my-tasks");

});
clearSearch.addEventListener("click", function() {

    searchInput.value = "";

    categoryFilter.value = "All";

    statusFilter.value = "All";

    displayTasks();

});

// ======================================
// LOAD TASKS FROM MYSQL
// ======================================

async function loadTasks() {

    console.log("LOAD TASKS FUNCTION STARTED");

    try {

        const response = await fetch("../backend/get_tasks.php");

        if (!response.ok) {
            throw new Error("Failed to retrieve tasks");
        }

        const data = await response.json();

        console.log("MYSQL TASKS:", data);

        tasks = data.map(function(task) {

            return {

                id: Number(task.id),

                title: task.title || "",

                description: task.description || "",

                category: task.category,

                priority: task.priority,

                dueDate: task.due_date,

                status: task.status

            };

        });

        displayTasks(searchInput.value);

        updateDashboard();

    } catch (error) {

        console.error("Loading tasks failed:", error);

        alert("Unable to load tasks from MySQL.");

    }

}
// ======================================
// STUDENT PROFILE - SAVE
// ======================================

const profileForm = document.getElementById("profileForm");

profileForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const profileData = {

        studentName: document.getElementById("studentName").value.trim(),

        studentId: document.getElementById("studentId").value.trim(),

        studentEmail: document.getElementById("studentEmail").value.trim(),

        studentDegree: document.getElementById("studentDegree").value.trim(),

        academicYear: document.getElementById("academicYear").value

    };

    try {

        const response = await fetch("../backend/save_profile.php", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(profileData)

        });

        const result = await response.json();

        if (result.success) {

             await loadProfile();

            alert("Profile saved successfully!");

        } else {

            alert(result.message);

        }

    } catch (error) {

        console.error("Profile save error:", error);

        alert("Unable to save profile.");

    }

});

// ======================================
// LOAD STUDENT PROFILE
// ======================================

async function loadProfile() {

    try {

        const response = await fetch("../backend/get_profile.php");

        const result = await response.json();
        console.log("PROFILE DATA:", result);

        if (result.success && result.profile) {

            profileForm.classList.add("hidden");

document.getElementById("profileDisplay").classList.remove("hidden");

document.getElementById("editProfileButton").classList.remove("hidden");

document.getElementById("cancelProfileButton").classList.add("hidden");

document.getElementById("profileSubmitButton").textContent = "Save Profile";

            document.getElementById("displayName").textContent =
    result.profile.student_name;

document.getElementById("displayStudentId").textContent =
    result.profile.student_id;

document.getElementById("displayEmail").textContent =
    result.profile.email;

document.getElementById("displayDegree").textContent =
    result.profile.degree;

document.getElementById("displayYear").textContent =
    result.profile.academic_year;

            document.getElementById("studentName").value =
                result.profile.student_name;

            document.getElementById("studentId").value =
                result.profile.student_id;

            document.getElementById("studentEmail").value =
                result.profile.email;

            document.getElementById("studentDegree").value =
                result.profile.degree;

            document.getElementById("academicYear").value =
                result.profile.academic_year;

                console.log("DISPLAY NAME:", document.getElementById("displayName").textContent);
console.log("DISPLAY STUDENT ID:", document.getElementById("displayStudentId").textContent);
console.log("DISPLAY EMAIL:", document.getElementById("displayEmail").textContent);

        }

        else {
    profileForm.classList.remove("hidden");

    document.getElementById("profileDisplay").classList.add("hidden");

    document.getElementById("editProfileButton").classList.add("hidden");
}

    } catch (error) {

        console.error("Profile loading error:", error);

    }

}

// Edit Profile Button
document.getElementById("editProfileButton").addEventListener("click", function() {

    profileForm.classList.remove("hidden");

    document.getElementById("profileDisplay").classList.add("hidden");

    this.classList.add("hidden");

    document.getElementById("cancelProfileButton").classList.remove("hidden");

    document.getElementById("profileSubmitButton").textContent = "Update Profile";

});


// Cancel Button
document.getElementById("cancelProfileButton").addEventListener("click", async function() {

    await loadProfile();

});

loadProfile();

document.getElementById("sortFilter").addEventListener("change", function() {
    displayTasks(searchInput.value);
});