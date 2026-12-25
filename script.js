
// ========================================
// 1. GET HTML ELEMENTS
// ========================================

const loginPage = document.getElementById("loginPage");
const signupPage = document.getElementById("signupPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");


// ========================================
// 2. LOGIN AND SIGNUP PAGE SWITCHING
// ========================================

document.getElementById("showSignup").addEventListener("click", function(event) {
    event.preventDefault();

    loginPage.classList.add("hidden");
    signupPage.classList.remove("hidden");
});

document.getElementById("showLogin").addEventListener("click", function(event) {
    event.preventDefault();

    signupPage.classList.add("hidden");
    loginPage.classList.remove("hidden");
});



// ========================================
// 3. SIGNUP FUNCTIONALITY - BACKEND
// ========================================

signupForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const mobile = document.getElementById("signupMobile").value.trim();
    const dob = document.getElementById("signupDOB").value;
    const department = document.getElementById("signupDepartment").value;
    const gender = document.getElementById("signupGender").value;
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const message = document.getElementById("signupMessage");
    const signupButton = signupForm.querySelector('button[type="submit"]');

    // Check password confirmation

    if (password !== confirmPassword) {

        message.textContent = "Passwords do not match!";
        message.style.color = "red";

        return;
    }

    // Check mobile number

    if (!/^[0-9]{10}$/.test(mobile)) {

        message.textContent = "Enter a valid 10-digit mobile number!";
        message.style.color = "red";

        return;
    }

    // Disable button while request is processing

    signupButton.disabled = true;
    signupButton.textContent = "Creating Account...";

    message.textContent = "Please wait...";
    message.style.color = "blue";

    try {

        // Send student details to backend

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/register", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                name: name,
                mobile: mobile,
                dob: dob,
                department: department,
                gender: gender,
                email: email,
                password: password

            })

        });

        // Receive backend response

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Registration failed!");

        }

        // Display success message

        message.textContent = data.message + " Please login after login integration.";
        message.style.color = "green";

        signupForm.reset();

    } catch (error) {

        console.error("Signup Error:", error);

        message.textContent =
            error.message === "Failed to fetch"
                ? "Cannot connect to backend. Please check whether the server is running."
                : error.message;

        message.style.color = "red";

    } finally {

        // Enable button again

        signupButton.disabled = false;
        signupButton.textContent = "Create Account";

    }

});



// ========================================
// 4. LOGIN FUNCTIONALITY - BACKEND
// ========================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("loginMessage");
    const loginButton = loginForm.querySelector('button[type="submit"]');

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    message.textContent = "Please wait...";
    message.style.color = "blue";

    try {

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed!");
        }

        // Save authentication token

        localStorage.setItem("token", data.token);

        // Convert relative photo path into full URL

      const photoURL = data.student.photo || "";

        // Save logged-in student details

       const currentUser = {

    id: data.student.id,
    name: data.student.name,
    email: data.student.email,
    mobile: data.student.mobile,
    dob: data.student.dob,
    department: data.student.department,
    gender: data.student.gender,
    photo: photoURL,
    rollNumber: data.student.rollNumber

};

        localStorage.setItem(
            "currentUser",
            JSON.stringify(currentUser)
        );

        // Open dashboard

        showDashboard(currentUser);

        loginForm.reset();

        message.textContent = "";

    } catch (error) {

        console.error("Login Error:", error);

        message.textContent =
            error.message === "Failed to fetch"
                ? "Cannot connect to backend. Check your server."
                : error.message;

        message.style.color = "red";

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login";

    }

});


// ========================================
// 5. SHOW DASHBOARD AND PROFILE
// ========================================

function showDashboard(user) {

    loginPage.classList.add("hidden");
    signupPage.classList.add("hidden");
    dashboardPage.classList.remove("hidden");

    document.getElementById("studentName").textContent = user.name;
    document.getElementById("welcomeName").textContent = user.name;

    const rollNumber = user.rollNumber || user.email.split("@")[0];

    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileRoll").textContent = rollNumber;

    document.getElementById("displayName").textContent = user.name;
    document.getElementById("displayRoll").textContent = rollNumber;
    document.getElementById("displayEmail").textContent = user.email;

    document.getElementById("displayMobile").textContent =
        user.mobile || "Not provided";

   if (user.dob) {
    const date = user.dob.substring(0, 10);
    const [year, month, day] = date.split("-");

    document.getElementById("displayDOB").textContent =
        `${day}-${month}-${year}`;
} else {
    document.getElementById("displayDOB").textContent =
        "Not provided";
}

    document.getElementById("displayDepartment").textContent =
        user.department || "Not provided";

    document.getElementById("displayGender").textContent =
        user.gender || "Not provided";

    document.getElementById("displayCollege").textContent =
        "National Institute of Technology Rourkela";


    // PROFILE PHOTO AND DEFAULT INITIAL

    const profileAvatar = document.getElementById("profileAvatar");
    const navProfileImage = document.getElementById("navProfileImage");
    const navProfileInitial = document.getElementById("navProfileInitial");

    const initial = user.name
        ? user.name.charAt(0).toUpperCase()
        : "S";

    if (user.photo) {

        profileAvatar.textContent = "";
        profileAvatar.style.backgroundImage = `url("${user.photo}")`;

        navProfileImage.src = user.photo;
        navProfileImage.classList.remove("hidden");

        navProfileInitial.classList.add("hidden");

    } else {

        profileAvatar.style.backgroundImage = "none";
        profileAvatar.textContent = initial;

        navProfileImage.src = "";
        navProfileImage.classList.add("hidden");

        navProfileInitial.textContent = initial;
        navProfileInitial.classList.remove("hidden");

    }

   // Reset previous student's results
studentResults = null;

// Load all student data
updateDashboardCounts();
loadTasks();
loadNotes();
loadLostFoundItems();
loadEvents();
loadNotifications();
loadAttendance();
loadStudentResults();
}



// ========================================
// 6. EDIT PROFILE FUNCTIONALITY - BACKEND
// ========================================

const editProfileButton = document.getElementById("editProfileButton");
const editProfileForm = document.getElementById("editProfileForm");
const cancelEditButton = document.getElementById("cancelEditButton");
const editProfileMessage = document.getElementById("editProfileMessage");


// OPEN EDIT PROFILE

editProfileButton.addEventListener("click", function() {

    const user = JSON.parse(localStorage.getItem("currentUser"));

    if (!user) {
        alert("Please login first!");
        return;
    }

    document.getElementById("editName").value = user.name || "";
    document.getElementById("editMobile").value = user.mobile || "";

    document.getElementById("editDOB").value =
        user.dob ? user.dob.substring(0, 10) : "";

    document.getElementById("editDepartment").value = user.department || "";
    document.getElementById("editGender").value = user.gender || "";

    editProfileForm.classList.remove("hidden");
    editProfileButton.classList.add("hidden");

    editProfileMessage.textContent = "";

});


// UPDATE PROFILE USING BACKEND

editProfileForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const token = localStorage.getItem("token");

    if (!currentUser || !token) {
        alert("Please login first!");
        return;
    }

    const updatedName = document.getElementById("editName").value.trim();
    const updatedMobile = document.getElementById("editMobile").value.trim();
    const updatedDOB = document.getElementById("editDOB").value;
    const updatedDepartment = document.getElementById("editDepartment").value;
    const updatedGender = document.getElementById("editGender").value;

    // Mobile Number Validation

    if (!/^[0-9]{10}$/.test(updatedMobile)) {

        editProfileMessage.textContent =
            "Enter a valid 10-digit mobile number!";

        editProfileMessage.style.color = "red";

        return;
    }

    const submitButton = editProfileForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    submitButton.textContent = "Updating...";

    editProfileMessage.textContent = "Please wait...";
    editProfileMessage.style.color = "blue";

    try {

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/profile", {

            method: "PUT",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({

                name: updatedName,
                mobile: updatedMobile,
                dob: updatedDOB,
                department: updatedDepartment,
                gender: updatedGender

            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Profile update failed!");
        }

        // Store Updated User Details

        const updatedUser = {

            ...currentUser,

            name: data.student.name,
            email: data.student.email,
            mobile: data.student.mobile,
            dob: data.student.dob,
            department: data.student.department,
            gender: data.student.gender,
            photo: data.student.photo || "",
            rollNumber: data.student.rollNumber

        };

        localStorage.setItem(
            "currentUser",
            JSON.stringify(updatedUser)
        );

        // Refresh Dashboard

        showDashboard(updatedUser);

        editProfileForm.classList.add("hidden");
        editProfileButton.classList.remove("hidden");

        alert("Profile updated successfully!");

    } catch (error) {

        console.error("Profile Update Error:", error);

        editProfileMessage.textContent = error.message;
        editProfileMessage.style.color = "red";

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Update Profile";

    }

});


// CANCEL EDIT PROFILE

cancelEditButton.addEventListener("click", function() {

    editProfileForm.classList.add("hidden");
    editProfileButton.classList.remove("hidden");

    editProfileForm.reset();

    editProfileMessage.textContent = "";

});



// ========================================
// 7. PROFILE PHOTO UPLOAD - BACKEND
// ========================================

const profilePhotoInput = document.getElementById("profilePhotoInput");

profilePhotoInput.addEventListener("change", async function() {

    const file = this.files[0];

    if (!file) {
        return;
    }

    // Check file type

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {

        alert("Please upload a JPG, PNG or WebP image!");

        this.value = "";

        return;

    }

    // Check file size

    if (file.size > 2 * 1024 * 1024) {

        alert("Image size should be less than 2 MB!");

        this.value = "";

        return;

    }

    // Get current user and token

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    const token = localStorage.getItem("token");

    if (!currentUser || !token) {

        alert("Please login first!");

        this.value = "";

        return;

    }

    // Create FormData

    const formData = new FormData();

    formData.append("photo", file);

    try {

        alert("Uploading profile photo. Please wait...");

        // Send photo to backend

        const response = await fetch(
            "https://campusconnect-o3yf.onrender.com/api/profile/photo",
            {

                method: "POST",

                headers: {
                    "Authorization": "Bearer " + token
                },

                body: formData

            }
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Photo upload failed!");

        }

        // Update current user

        const updatedUser = {

            ...currentUser,

            photo: data.student.photo

        };

        // Save updated user details

        localStorage.setItem(
            "currentUser",
            JSON.stringify(updatedUser)
        );

        // Refresh dashboard

        showDashboard(updatedUser);

        alert("Profile photo updated successfully!");

    } catch (error) {

        console.error("Photo Upload Error:", error);

        alert(error.message || "Unable to upload profile photo.");

    } finally {

        this.value = "";

    }

});

// ========================================
// 8. NAVBAR PROFILE ICON
// ========================================

document.getElementById("navProfileButton").addEventListener("click", function() {

    const profileMenu = document.querySelector(
        '.menu-item[data-page="profile"]'
    );

    if (profileMenu) {
        profileMenu.click();
    }

});


// ========================================
// 9. SIDEBAR NAVIGATION
// ========================================

const menuItems = document.querySelectorAll(".menu-item");
const pages = document.querySelectorAll(".page");

menuItems.forEach(function(item) {

    item.addEventListener("click", function() {

        const pageName = item.getAttribute("data-page");
        const selectedPage = document.getElementById(pageName);

        if (!selectedPage) {
            return;
        }

        pages.forEach(function(page) {
            page.classList.remove("active-page");
        });

        menuItems.forEach(function(menu) {
            menu.classList.remove("active");
        });

        selectedPage.classList.add("active-page");
        item.classList.add("active");

    });

});



// ========================================
// 10. LOGOUT FUNCTIONALITY
// ========================================

document.getElementById("logoutButton").addEventListener("click", function() {

    localStorage.removeItem("currentUser");

    // Remove previous student's authentication token
    localStorage.removeItem("token");

    // Clear results from memory
    studentResults = null;

    dashboardPage.classList.add("hidden");
    loginPage.classList.remove("hidden");

    signupPage.classList.add("hidden");

    loginForm.reset();

});



// ========================================
// 11. TASK FUNCTIONALITY - BACKEND
// ========================================

const taskInput = document.getElementById("taskInput");
const addTaskButton = document.getElementById("addTask");
const taskList = document.getElementById("taskList");

let tasks = [];


// ========================================
// LOAD TASKS FROM MONGODB
// ========================================

async function loadTasks() {

    const token = localStorage.getItem("token");

    if (!token) {
        tasks = [];
        displayTasks();
        return;
    }

    try {

        const response = await fetch(
            "https://campusconnect-o3yf.onrender.com/api/tasks",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

      const data = await response.json();

if (!response.ok) {
    throw new Error(data.message || "Unable to load tasks.");
}

tasks = data.tasks || [];

displayTasks();
updateDashboardCounts();
        tasks = data.tasks;

    } catch (error) {

        console.error("Load Tasks Error:", error);
        alert(error.message);

    }

}


// ========================================
// DISPLAY TASKS
// ========================================


function displayTasks() {

    taskList.innerHTML = "";

    tasks.forEach(function(task) {

        const li = document.createElement("li");
        li.className = "task-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;

        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.title;

        if (task.completed) {
            li.classList.add("completed");
        }

        // MARK TASK AS COMPLETED

        checkbox.addEventListener("change", async function() {

            const token = localStorage.getItem("token");

            checkbox.disabled = true;

            try {

                const response = await fetch(
                    `https://campusconnect-o3yf.onrender.com/api/tasks/${task._id}`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Bearer " + token
                        },
                        body: JSON.stringify({
                            completed: checkbox.checked
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to update task.");
                }

                const index = tasks.findIndex(function(item) {
                    return item._id === task._id;
                });

                if (index !== -1) {
                    tasks[index] = data.task;
                }

                displayTasks();
                updateDashboardCounts();

            } catch (error) {

                console.error("Update Task Error:", error);
                alert(error.message);

                checkbox.checked = task.completed;
                checkbox.disabled = false;

            }

        });


        // DELETE TASK BUTTON

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "task-delete-button";

        deleteButton.addEventListener("click", async function() {

            const token = localStorage.getItem("token");

            deleteButton.disabled = true;

            try {

                const response = await fetch(
                    `https://campusconnect-o3yf.onrender.com/api/tasks/${task._id}`,
                    {
                        method: "DELETE",
                        headers: {
                            "Authorization": "Bearer " + token
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to delete task.");
                }

                tasks = tasks.filter(function(item) {
                    return item._id !== task._id;
                });

                displayTasks();
                updateDashboardCounts();

            } catch (error) {

                console.error("Delete Task Error:", error);
                alert(error.message);

                deleteButton.disabled = false;

            }

        });

        li.appendChild(checkbox);
        li.appendChild(taskText);
        li.appendChild(deleteButton);

        taskList.appendChild(li);

    });

}




// ========================================
// ADD NEW TASK
// ========================================

addTaskButton.addEventListener("click", async function() {

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        return;
    }

    addTaskButton.disabled = true;

    try {

        const response = await fetch(
            "https://campusconnect-o3yf.onrender.com/api/tasks",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },

                body: JSON.stringify({
                    title: title
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to add task.");
        }

        tasks.unshift(data.task);

        displayTasks();
        updateDashboardCounts();

        addNotification(
            "New Task Added",
            "Your task '" + title + "' has been added successfully."
        );

        taskInput.value = "";

    } catch (error) {

        console.error("Add Task Error:", error);
        alert(error.message);

    } finally {

        addTaskButton.disabled = false;

    }

});


// ========================================
// LOAD TASKS AFTER LOGIN
// ========================================

// Tasks will be loaded when showDashboard() is called.


// ========================================
// 12. EVENTS FUNCTIONALITY - BACKEND
// ========================================

const eventForm = document.getElementById("eventForm");
const eventName = document.getElementById("eventName");
const eventDate = document.getElementById("eventDate");
const eventDescription = document.getElementById("eventDescription");
const eventList = document.getElementById("eventList");

let events = [];


// TODAY'S DATE
function getTodayDate() {

    const today = new Date();

    return today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

}

eventDate.min = getTodayDate();


// LOAD EVENTS FROM MONGODB
async function loadEvents() {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/events", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load events.");
        }

        events = data.events;

        displayEvents();

    } catch (error) {

        console.error("Load Events Error:", error);
        alert(error.message);

    }

}


// DISPLAY EVENTS
function displayEvents() {

    eventList.innerHTML = "";

    if (events.length === 0) {

        eventList.innerHTML = "<p>No events added yet.</p>";

        updateDashboardCounts();

        return;

    }

    events.forEach(function(event) {

        const eventCard = document.createElement("div");
        eventCard.className = "section-card";

        const heading = document.createElement("h3");
        heading.textContent = event.name;

        const date = document.createElement("p");

        const eventDateValue = event.date.substring(0, 10);

        date.textContent = "Date: " +
            new Date(eventDateValue + "T00:00:00").toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );

        const description = document.createElement("p");
        description.textContent = event.description;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Event";
        deleteButton.className = "delete-event-button";

        deleteButton.addEventListener("click", async function() {

            const confirmDelete = confirm(
                "Are you sure you want to delete this event?"
            );

            if (confirmDelete) {

                await deleteEvent(event._id);

            }

        });

        eventCard.appendChild(heading);
        eventCard.appendChild(date);
        eventCard.appendChild(description);
        eventCard.appendChild(deleteButton);

        eventList.appendChild(eventCard);

    });

    updateDashboardCounts();

}


// ADD NEW EVENT
eventForm.addEventListener("submit", async function(e) {

    e.preventDefault();

    const name = eventName.value.trim();
    const date = eventDate.value;
    const description = eventDescription.value.trim();

    if (!name || !date || !description) {

        alert("Please fill in all event details.");
        return;

    }

    if (date < getTodayDate()) {

        alert("Please select today or a future date.");
        return;

    }

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/events", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({
                name: name,
                date: date,
                description: description
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to add event.");
        }

        events.push(data.event);

        displayEvents();

        addNotification(
            "New College Event",
            name + " has been scheduled for " + date + "."
        );

        alert("Event added successfully!");

        eventForm.reset();

        eventDate.min = getTodayDate();

    } catch (error) {

        console.error("Add Event Error:", error);
        alert(error.message);

    }

});


// DELETE EVENT
async function deleteEvent(eventId) {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(
            "https://campusconnect-o3yf.onrender.com/api/events/" + eventId,
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete event.");
        }

        events = events.filter(function(event) {
            return event._id !== eventId;
        });

        displayEvents();

        alert("Event deleted successfully!");

    } catch (error) {

        console.error("Delete Event Error:", error);
        alert(error.message);

    }

}


// ========================================
// 13. DASHBOARD COUNT FUNCTIONALITY
// ========================================

function updateDashboardCounts() {

    // TOTAL TASKS

    document.getElementById("totalTasksCount").textContent =
        tasks.length;


    // COMPLETED TASKS

    const completedTasks = tasks.filter(function(task) {
        return task.completed;
    }).length;

    document.getElementById("completedTasksCount").textContent =
        completedTasks;


    // UPCOMING EVENTS

    const today = getTodayDate();

    const upcomingEvents = events.filter(function(event) {
        return event.date >= today;
    }).length;

    document.getElementById("upcomingEventsCount").textContent =
        upcomingEvents;

}



// ========================================
// 14. NOTES FUNCTIONALITY - BACKEND
// ========================================

const noteInput = document.getElementById("noteInput");
const saveNoteButton = document.getElementById("saveNote");
const noteList = document.getElementById("noteList");

let notes = [];

// LOAD NOTES FROM MONGODB
async function loadNotes() {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/notes", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load notes.");
        }

        notes = data.notes;
        displayNotes();

    } catch (error) {

        console.error("Load Notes Error:", error);
        alert(error.message);

    }

}

// DISPLAY NOTES
function displayNotes() {

    noteList.innerHTML = "";

    notes.forEach(function(note) {

        const noteBox = document.createElement("div");
        noteBox.classList.add("note-item");

        const noteText = document.createElement("p");
        noteText.classList.add("note-text");
        noteText.textContent = note.content;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("note-delete-button");

        deleteButton.addEventListener("click", async function() {
            deleteButton.disabled = true;
            await deleteNote(note._id);
        });

        noteBox.appendChild(noteText);
        noteBox.appendChild(deleteButton);

        noteList.appendChild(noteBox);

    });

}



// SAVE NEW NOTE
saveNoteButton.addEventListener("click", async function() {

    const content = noteInput.value.trim();

    if (content === "") {
        alert("Please write something!");
        return;
    }

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/notes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                content: content
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save note.");
        }

        notes.unshift(data.note);

        displayNotes();

        noteInput.value = "";

        alert("Note saved successfully!");

    } catch (error) {

        console.error("Add Note Error:", error);
        alert(error.message);

    }

});


// DELETE NOTE
async function deleteNote(noteId) {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(
            "https://campusconnect-o3yf.onrender.com/api/notes/" + noteId,
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete note.");
        }

        notes = notes.filter(function(note) {
            return note._id !== noteId;
        });

        displayNotes();

        alert("Note deleted successfully!");

    } catch (error) {

        console.error("Delete Note Error:", error);
        alert(error.message);

    }

};


// ========================================
// 15. LOST AND FOUND FUNCTIONALITY - BACKEND
// ========================================

const itemInput = document.getElementById("itemInput");
const addItemButton = document.getElementById("addItem");
const itemList = document.getElementById("itemList");

let lostFoundItems = [];


// LOAD ITEMS FROM MONGODB
async function loadLostFoundItems() {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/lost-found", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load items.");
        }

        lostFoundItems = data.items;

        displayLostFoundItems();

    } catch (error) {

        console.error("Load Lost & Found Error:", error);
        alert(error.message);

    }

}


// DISPLAY ITEMS
function displayLostFoundItems() {

    itemList.innerHTML = "";

   const currentUser = JSON.parse(localStorage.getItem("currentUser"));
const currentStudentId = currentUser ? currentUser.id : null;

    lostFoundItems.forEach(function(item) {

        const li = document.createElement("li");

        li.style.display = "flex";
        li.style.alignItems = "center";
        li.style.gap = "12px";
        li.style.padding = "12px";
        li.style.marginBottom = "10px";

        const details = document.createElement("div");

        details.style.flex = "1";
        details.style.minWidth = "0";

        const complaint = document.createElement("div");
        complaint.textContent = item.item;

        complaint.style.fontWeight = "600";

        const studentName = document.createElement("div");

        studentName.textContent = "Reported by: " +
            (item.studentId?.name || "Unknown student");

        studentName.style.fontSize = "13px";
        studentName.style.color = "#777";

        const status = document.createElement("div");

        status.textContent = "Status: " + (item.status || "Recorded");

        status.style.fontSize = "13px";
        status.style.marginTop = "5px";
        status.style.color =
            item.status === "Returned to Owner" ? "green" :
            item.status === "Found" ? "#2563eb" : "#b45309";

        details.appendChild(complaint);
        details.appendChild(studentName);
        details.appendChild(status);

        li.appendChild(details);

        if (item.studentId?._id === currentStudentId) {

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async function() {
                await deleteLostFoundItem(item._id);
            });

            li.appendChild(deleteButton);

        }

        itemList.appendChild(li);

    });

}


// ADD NEW ITEM
addItemButton.addEventListener("click", async function() {

    const item = itemInput.value.trim();

    if (item === "") {
        alert("Please enter an item name!");
        return;
    }

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/lost-found", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({
                item: item
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to add item.");
        }

        await loadLostFoundItems();

        itemInput.value = "";

        alert("Complaint recorded successfully!");

    } catch (error) {

        console.error("Add Lost & Found Error:", error);
        alert(error.message);

    }

});


// DELETE ITEM
async function deleteLostFoundItem(itemId) {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(
            "https://campusconnect-o3yf.onrender.com/api/lost-found/" + itemId,
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete item.");
        }

        lostFoundItems = lostFoundItems.filter(function(item) {
            return item._id !== itemId;
        });

        displayLostFoundItems();

        alert("Complaint deleted successfully!");

    } catch (error) {

        console.error("Delete Lost & Found Error:", error);
        alert(error.message);

    }

}

// ========================================
// EXAMINATION RESULTS - MONGODB
// ========================================

let studentResults = null;


// LOAD STUDENT RESULTS

async function loadStudentResults() {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(
       "https://campusconnect-o3yf.onrender.com/api/results",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load results.");
        }

        studentResults = data.result;

        displaySemesterCards();

        return true;

    } catch (error) {

        console.error("Results loading error:", error);

        alert(error.message);

        return false;

    }

}


// DISPLAY ALL EIGHT SEMESTER CARDS

function displaySemesterCards() {

    const semesterCards = document.getElementById("semesterCards");

    const cgpaElement = document.getElementById("studentCGPA");

    if (!semesterCards || !studentResults) {
        return;
    }

    semesterCards.innerHTML = "";

    for (let number = 1; number <= 8; number++) {

        const semesterData = studentResults.semesters.find(
            function(item) {
                return item.semester === number;
            }
        );

        const card = document.createElement("div");

        card.className = "semester-grade-card";

        const heading = document.createElement("h2");

        heading.textContent = "Semester " + number;

        card.appendChild(heading);

        const table = document.createElement("table");

        table.innerHTML = `
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Credits</th>
                    <th>Grade</th>
                </tr>
            </thead>
        `;

        const tbody = document.createElement("tbody");

        if (semesterData && semesterData.subjects.length > 0) {

            semesterData.subjects.forEach(function(subject) {

                const row = document.createElement("tr");

                const subjectCell = document.createElement("td");
                subjectCell.textContent = subject.subject;

                const creditsCell = document.createElement("td");
                creditsCell.textContent = subject.credits;

                const gradeCell = document.createElement("td");
                gradeCell.textContent = subject.grade || "Not Applicable";

                row.appendChild(subjectCell);
                row.appendChild(creditsCell);
                row.appendChild(gradeCell);

                tbody.appendChild(row);

            });

        } else {

            const row = document.createElement("tr");

            const cell = document.createElement("td");

            cell.colSpan = 3;
            cell.textContent = "Subjects will be added later.";

            row.appendChild(cell);

            tbody.appendChild(row);

        }

        table.appendChild(tbody);

        card.appendChild(table);

     
const sgpaLabel = document.createElement("p");

sgpaLabel.className = "semester-sgpa";

const sgpa = semesterData && Number.isFinite(semesterData.sgpa)
    ? semesterData.sgpa.toFixed(2)
    : "Not Applicable";
sgpaLabel.textContent = "SGPA: " + sgpa;

card.appendChild(sgpaLabel);


const cgpaLabel = document.createElement("p");

cgpaLabel.className = "semester-cgpa";

const cgpa = semesterData && Number.isFinite(semesterData.cgpa)
    ? semesterData.cgpa.toFixed(2)
    : "Not Applicable";

cgpaLabel.textContent = "CGPA: " + cgpa;

card.appendChild(cgpaLabel);

        semesterCards.appendChild(card);

    }

    if (cgpaElement) {

        cgpaElement.textContent =
           Number.isFinite(studentResults.cgpa)
    ? studentResults.cgpa.toFixed(2)
    : "Not Applicable";
    }

}


// ========================================
// 17. DELETE ACCOUNT FUNCTIONALITY
// ========================================

const deleteButton = document.getElementById("deleteAccountButton");

deleteButton.addEventListener("click", function() {

    const confirmDelete = confirm(
        "Are you sure you want to permanently delete your account?"
    );

    if (!confirmDelete) {
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) {
        alert("No logged-in account found!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("campusUsers")) || [];

    users = users.filter(function(user) {
        return user.email !== currentUser.email;
    });

    localStorage.setItem("campusUsers", JSON.stringify(users));

    localStorage.removeItem("currentUser");

    dashboardPage.classList.add("hidden");
    signupPage.classList.add("hidden");
    loginPage.classList.remove("hidden");

    loginForm.reset();

    alert("Your account has been deleted successfully!");

});



// ========================================
// 18. ATTENDANCE TRACKER - BACKEND
// ========================================

let attendanceRecords = [];

let attendanceSubjects = [];


// LOAD ATTENDANCE FROM DATABASE

async function loadAttendance() {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/attendance", {

            method: "GET",

            headers: {
                "Authorization": "Bearer " + token
            }

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Unable to load attendance.");

        }

        attendanceRecords = data.attendance;

        calculateAttendance();

    } catch (error) {

        console.error("Load Attendance Error:", error);

    }

}


// CALCULATE SUBJECT ATTENDANCE

function calculateAttendance() {

    attendanceSubjects = [];

    attendanceRecords.forEach(function(record) {

        let subject = attendanceSubjects.find(function(item) {

            return item.name === record.subject;

        });

        if (!subject) {

            subject = {
                name: record.subject,
                attended: 0,
                total: 0
            };

            attendanceSubjects.push(subject);

        }

        subject.total++;

        if (record.status === "Present") {

            subject.attended++;

        }

    });


    let totalAttended = 0;

    let totalClasses = 0;

    attendanceSubjects.forEach(function(subject) {

        totalAttended += subject.attended;

        totalClasses += subject.total;

    });


    const totalMissed = totalClasses - totalAttended;

    const overallPercentage = totalClasses === 0
        ? 0
        : (totalAttended / totalClasses) * 100;


    document.getElementById("overallPercentage").textContent =
        overallPercentage.toFixed(1) + "%";

    document.getElementById("classesAttended").textContent =
        totalAttended;

    document.getElementById("totalClasses").textContent =
        totalClasses;

    document.getElementById("classesMissed").textContent =
        totalMissed;


    displaySubjectAttendance();

}


// DISPLAY SUBJECT ATTENDANCE

function displaySubjectAttendance() {

    const subjectList = document.getElementById("subjectAttendanceList");

    subjectList.innerHTML = "";


    if (attendanceSubjects.length === 0) {

        subjectList.innerHTML = "<p>No attendance records available yet.</p>";

        return;

    }


    attendanceSubjects.forEach(function(subject) {

        const percentage = subject.total === 0
            ? 0
            : (subject.attended / subject.total) * 100;


        const subjectBox = document.createElement("div");

        subjectBox.classList.add("attendance-subject");


        const header = document.createElement("div");

        header.classList.add("attendance-subject-header");


        const subjectName = document.createElement("h4");

        subjectName.textContent = subject.name;


        const percentageText = document.createElement("span");

        percentageText.classList.add("attendance-percentage");

        percentageText.textContent = percentage.toFixed(1) + "%";


        header.appendChild(subjectName);

        header.appendChild(percentageText);


        const progress = document.createElement("div");

        progress.classList.add("attendance-progress");


        const progressFill = document.createElement("div");

        progressFill.classList.add("attendance-progress-fill");

        progressFill.style.width = percentage + "%";


        if (percentage < 75) {

            progressFill.classList.add("low-attendance");

        }


        progress.appendChild(progressFill);


        const record = document.createElement("p");

        record.classList.add("attendance-record");

        record.textContent =
            subject.attended + " classes attended out of " +
            subject.total + " classes";


        subjectBox.appendChild(header);

        subjectBox.appendChild(progress);

        subjectBox.appendChild(record);


        if (percentage < 75) {

            const warning = document.createElement("p");

            warning.classList.add("attendance-warning");

            warning.textContent =
                "Warning: Attendance is below 75%!";

            subjectBox.appendChild(warning);

        }


        subjectList.appendChild(subjectBox);

    });

}

// ========================================
// ADD ATTENDANCE RECORD
// ========================================

const attendanceForm = document.getElementById("attendanceForm");

const attendanceSubject = document.getElementById("attendanceSubject");

const attendanceDate = document.getElementById("attendanceDate");

const attendanceStatus = document.getElementById("attendanceStatus");


// PREVENT FUTURE DATES

const today = new Date();

const todayString =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

attendanceDate.max = todayString;


// SAVE ATTENDANCE

attendanceForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const subject = attendanceSubject.value.trim();

    const date = attendanceDate.value;

    const status = attendanceStatus.value;


    if (!subject || !date || !status) {

        alert("Please fill in all attendance details.");

        return;

    }


    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/attendance", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({

                subject: subject,
                date: date,
                status: status

            })

        });


        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Unable to save attendance.");

        }


        attendanceRecords.unshift(data.attendance);

        calculateAttendance();

        attendanceForm.reset();

        alert("Attendance saved successfully!");

    } catch (error) {

        console.error("Save Attendance Error:", error);

        alert(error.message);

    }

});



// ========================================
// 19. CAMPUSCONNECT CALENDAR
// ========================================

const calendarButton = document.getElementById("calendarButton");
const calendarPopup = document.getElementById("calendarPopup");

const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");
const closeCalendarButton = document.getElementById("closeCalendar");

const calendarMonthYear = document.getElementById("calendarMonthYear");
const calendarDates = document.getElementById("calendarDates");

let calendarDate = new Date();

let publicHolidays = [];

let loadedHolidayYear = null;


// OPEN CALENDAR

calendarButton.addEventListener("click", function() {

    calendarPopup.classList.toggle("hidden");

    if (!calendarPopup.classList.contains("hidden")) {
        renderCalendar();
    }

});


// CLOSE CALENDAR

closeCalendarButton.addEventListener("click", function() {
    calendarPopup.classList.add("hidden");
});


// PREVIOUS MONTH

prevMonthButton.addEventListener("click", function() {

    calendarDate.setMonth(calendarDate.getMonth() - 1);

    renderCalendar();

});


// NEXT MONTH

nextMonthButton.addEventListener("click", function() {

    calendarDate.setMonth(calendarDate.getMonth() + 1);

    renderCalendar();

});


// LOAD INDIAN PUBLIC HOLIDAYS

async function loadPublicHolidays(year) {

    if (loadedHolidayYear === year) {
        return;
    }

    try {

        const response = await fetch(
            `https://date.nager.at/api/v3/PublicHolidays/${year}/IN`
        );

        if (!response.ok) {
            throw new Error("Holiday data unavailable");
        }

        const holidays = await response.json();

        publicHolidays = holidays.map(function(holiday) {
            return holiday.date;
        });

        loadedHolidayYear = year;

    } catch (error) {

        console.log("Could not load public holidays:", error);

        publicHolidays = [];
        loadedHolidayYear = null;

    }

}


// RENDER CALENDAR

async function renderCalendar() {

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    calendarMonthYear.textContent =
        calendarDate.toLocaleString("en-IN", {
            month: "long",
            year: "numeric"
        });

    await loadPublicHolidays(year);

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(year, month + 1, 0).getDate();

    const today = new Date();

    const todayString = getTodayDate();

    calendarDates.innerHTML = "";

    for (let i = 0; i < firstDay; i++) {

        const emptyCell = document.createElement("span");

        calendarDates.appendChild(emptyCell);

    }

    for (let day = 1; day <= totalDays; day++) {

        const dateButton = document.createElement("button");

        dateButton.type = "button";
        dateButton.textContent = day;

        const dateString =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const currentDate = new Date(year, month, day);

        if (
            currentDate.getDay() === 0 ||
            currentDate.getDay() === 6
        ) {
            dateButton.classList.add("weekend");
        }

        if (publicHolidays.includes(dateString)) {
            dateButton.classList.add("public-holiday");
        }

        if (dateString === todayString) {
            dateButton.classList.add("today");
        }

        calendarDates.appendChild(dateButton);

    }

}



// ========================================
// 20. NOTIFICATION SYSTEM - BACKEND
// ========================================

const notificationButton = document.getElementById("notificationButton");
const notificationPanel = document.getElementById("notificationPanel");

const notificationList = document.getElementById("notificationList");
const notificationCount = document.getElementById("notificationCount");

const clearNotificationsButton = document.getElementById("clearNotifications");

let notifications = [];


// OPEN AND CLOSE NOTIFICATION PANEL

notificationButton.addEventListener("click", function(event) {

    event.stopPropagation();

    notificationPanel.classList.toggle("hidden");

});


document.addEventListener("click", function(event) {

    if (
        !notificationButton.contains(event.target) &&
        !notificationPanel.contains(event.target)
    ) {

        notificationPanel.classList.add("hidden");

    }

});


// LOAD NOTIFICATIONS FROM DATABASE

async function loadNotifications() {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/notifications", {

            method: "GET",

            headers: {
                "Authorization": "Bearer " + token
            }

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Unable to load notifications.");

        }

        notifications = data.notifications;

        displayNotifications();

    } catch (error) {

        console.error("Load Notifications Error:", error);

    }

}


// ADD NEW NOTIFICATION TO DATABASE

async function addNotification(title, message) {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/notifications", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({
                title: title,
                message: message
            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Unable to add notification.");

        }

        notifications.unshift(data.notification);

        displayNotifications();

    } catch (error) {

        console.error("Add Notification Error:", error);

    }

}


// DISPLAY NOTIFICATIONS

function displayNotifications() {

    notificationList.innerHTML = "";

    const unreadCount = notifications.filter(function(notification) {

        return !notification.read;

    }).length;


    if (unreadCount > 0) {

        notificationCount.textContent = unreadCount;

        notificationCount.classList.remove("hidden");

    } else {

        notificationCount.classList.add("hidden");

    }


    if (notifications.length === 0) {

        notificationList.innerHTML = "<p>No notifications yet.</p>";

        return;

    }


    notifications.forEach(function(notification) {

        const notificationItem = document.createElement("div");

        notificationItem.classList.add("notification-item");

        const title = document.createElement("h4");

        title.textContent = notification.title;

        const message = document.createElement("p");

        message.textContent = notification.message;

        notificationItem.appendChild(title);

        notificationItem.appendChild(message);


        if (!notification.read) {

            const unreadLabel = document.createElement("span");

            unreadLabel.textContent = "New";

            notificationItem.appendChild(unreadLabel);

        }


        notificationItem.addEventListener("click", function() {

            if (!notification.read) {

                markNotificationAsRead(notification._id);

            }

        });


        notificationList.appendChild(notificationItem);

    });

}


// MARK NOTIFICATION AS READ

async function markNotificationAsRead(notificationId) {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(
            "https://campusconnect-o3yf.onrender.com/api/notifications/" + notificationId + "/read",
            {
                method: "PUT",

                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Unable to update notification.");

        }

        notifications = notifications.map(function(notification) {

            if (notification._id === notificationId) {

                return data.notification;

            }

            return notification;

        });

        displayNotifications();

    } catch (error) {

        console.error("Mark Notification Error:", error);

    }

}


// CLEAR ALL NOTIFICATIONS

clearNotificationsButton.addEventListener("click", async function() {

    const confirmClear = confirm("Are you sure you want to clear all notifications?");

    if (!confirmClear) {

        return;

    }

    try {

        const token = localStorage.getItem("token");

        const response = await fetch("https://campusconnect-o3yf.onrender.com/api/notifications", {

            method: "DELETE",

            headers: {
                "Authorization": "Bearer " + token
            }

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Unable to clear notifications.");

        }

        notifications = [];

        displayNotifications();

        alert("All notifications cleared successfully!");

    } catch (error) {

        console.error("Clear Notifications Error:", error);

        alert(error.message);

    }

});


// ========================================
// 21. INITIAL DASHBOARD COUNTS
// ========================================

updateDashboardCounts();


// ========================================
// 22. AUTOMATIC LOGIN AFTER REFRESH
// ========================================

const savedUser = JSON.parse(localStorage.getItem("currentUser"));

if (savedUser) {
    showDashboard(savedUser);
}
