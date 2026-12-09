
const KEY = "mindeasePrototype";

let db = JSON.parse(localStorage.getItem(KEY)) || {
    users: [],
    moods: [],
    assessments: [],
    appointments: [],
    notifications: [],
    resources: [
        {
            title: "Breathing Exercise",
            category: "Relaxation",
            description: "Breathe in gently for 4 counts and breathe out for 6. Repeat comfortably for one minute."
        },
        {
            title: "Study-Life Balance",
            category: "Academic Stress",
            description: "Break large tasks into smaller steps. Study for 25 minutes and take a short break."
        },
        {
            title: "Healthy Sleep",
            category: "Sleep",
            description: "Try maintaining a regular sleep schedule and reducing screen time before bedtime."
        },
        {
            title: "Reach Out",
            category: "Support",
            description: "Talk to a trusted friend, family member, mentor or qualified counsellor when you need support."
        },
        {
            title: "Grounding Exercise",
            category: "Relaxation",
            description: "Notice five things you see, four things you feel, three things you hear, two things you smell and one thing you taste."
        },
        {
            title: "Managing Exam Pressure",
            category: "Academic Stress",
            description: "Make a realistic study plan and focus on one manageable task at a time."
        }
    ]
};

let currentUser = null;
let activePage = "dashboard";
let selectedMood = "";

const moods = [
    { name: "Happy", emoji: "😊" },
    { name: "Calm", emoji: "😌" },
    { name: "Okay", emoji: "😐" },
    { name: "Stressed", emoji: "😟" },
    { name: "Sad", emoji: "😔" }
];

function saveDB() {
    localStorage.setItem(KEY, JSON.stringify(db));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function toast(message) {
    const box = document.getElementById("toast");
    box.textContent = message;
    box.classList.add("show");

    setTimeout(() => {
        box.classList.remove("show");
    }, 2500);
}

// ---------------- HOME ----------------

function showHome() {
    currentUser = null;

    document.getElementById("header-actions").innerHTML = `
        <button class="btn secondary" onclick="showAuth('login')">Login</button>
        <button class="btn primary" onclick="showAuth('register')">Register</button>
    `;

    document.getElementById("app").innerHTML = `
        <section class="welcome">
            <div>
                <span class="eyebrow">YOUR WELLNESS MATTERS</span>
                <h1>A calmer mind.<br><span>A stronger you.</span></h1>
                <p>
                    A supportive space to check in with yourself,
                    explore wellness resources and connect with a counsellor.
                </p>
                <button class="btn primary" onclick="showAuth('register')">Create Account</button>
                <button class="btn secondary" onclick="showAuth('login')">Login</button>
            </div>

            <div class="welcome-art">
                <div class="art-card">
                    <span style="font-size:45px">☁️</span>
                    <h2>Take a moment</h2>
                    <p>You don't have to figure everything out today.</p>
                </div>
            </div>
        </section>

        <section class="features">
            <article><h3>♡ Mood Tracking</h3><p>Notice how you're feeling over time.</p></article>
            <article><h3>✧ Self Assessment</h3><p>Reflect on your emotional well-being.</p></article>
            <article><h3>☘ Wellness Resources</h3><p>Explore helpful wellness techniques.</p></article>
            <article><h3>☏ Counselling</h3><p>Request a session with a counsellor.</p></article>
        </section>

        <section class="disclaimer">
            MindEase is an academic wellness prototype.
            Its self-assessments and suggestions are not a clinical diagnosis.
        </section>
    `;
}

// ---------------- AUTHENTICATION ----------------

function showAuth(mode) {
    document.getElementById("header-actions").innerHTML = `
        <button class="btn secondary" onclick="showHome()">Home</button>
    `;

    document.getElementById("app").innerHTML = `
        <div class="auth-wrap">
            <div class="auth-card">
                <h2>${mode === "register" ? "Create Account" : "Welcome Back"}</h2>
                <p>${mode === "register" ? "Join MindEase." : "Login to your account."}</p>

                <form onsubmit="${mode === "register" ? "registerUser(event)" : "loginUser(event)"}">

                    ${mode === "register" ? `
                        <div class="field">
                            <label>Full Name</label>
                            <input name="name" required>
                        </div>
                    ` : ""}

                    <div class="field">
                        <label>Email</label>
                        <input name="email" type="email" required>
                    </div>

                    <div class="field">
                        <label>Password</label>
                        <input name="password" type="password" required>
                    </div>

                    <div class="field">
                        <label>Role</label>
                        <select name="role" required>
                            <option value="Student">Student</option>
                            <option value="Counsellor">Counsellor</option>
                            <option value="Administrator">Administrator</option>
                        </select>
                    </div>

                    ${mode === "register" ? `
                        <div class="field">
                            <label>Department / Specialization</label>
                            <input name="department" placeholder="e.g. CSE or Counselling">
                        </div>

                        <div class="field">
                            <label>Semester / Qualification</label>
                            <input name="details" placeholder="e.g. 5th semester">
                        </div>
                    ` : ""}

                    <button class="btn primary" style="width:100%">
                        ${mode === "register" ? "Create Account" : "Login"}
                    </button>
                </form>

                <p>
                    ${mode === "register" ? "Already registered?" : "New to MindEase?"}
                    <button class="link-btn" onclick="showAuth('${mode === "register" ? "login" : "register"}')">
                        ${mode === "register" ? "Login" : "Register"}
                    </button>
                </p>

                <p class="small-note">
                    Demo prototype only. Do not use real or sensitive passwords.
                </p>
            </div>
        </div>
    `;
}

function registerUser(event) {
    event.preventDefault();

    const form = new FormData(event.target);
    const email = form.get("email").trim().toLowerCase();

    if (db.users.some(user => user.email === email)) {
        toast("This email is already registered.");
        return;
    }

    const user = {
        id: Date.now().toString(),
        name: form.get("name").trim(),
        email,
        password: form.get("password"),
        role: form.get("role"),
        department: form.get("department") || "",
        details: form.get("details") || "",
        availability: "Available"
    };

    db.users.push(user);
    saveDB();

    currentUser = user;
    activePage = "dashboard";

    toast("Account created successfully.");
    renderApp();
}

function loginUser(event) {
    event.preventDefault();

    const form = new FormData(event.target);

    const email = form.get("email").trim().toLowerCase();
    const password = form.get("password");
    const role = form.get("role");

    const user = db.users.find(u =>
        u.email === email &&
        u.password === password &&
        u.role === role
    );

    if (!user) {
        toast("Incorrect login details. Please register or try again.");
        return;
    }

    currentUser = user;
    activePage = "dashboard";

    renderApp();
}

function logout() {
    currentUser = null;
    showHome();
    toast("Logged out successfully.");
}

// ---------------- NAVIGATION ----------------

function getNavigation() {
    if (currentUser.role === "Student") {
        return [
            ["dashboard", "⌂ Dashboard"],
            ["mood", "♡ Mood Tracker"],
            ["assessment", "✧ Self Assessment"],
            ["resources", "☘ Wellness Resources"],
            ["booking", "☏ Counselling"],
            ["appointments", "▤ My Appointments"],
            ["notifications", "◉ Notifications"],
            ["profile", "⚙ My Profile"]
        ];
    }

    if (currentUser.role === "Counsellor") {
        return [
            ["dashboard", "⌂ Dashboard"],
            ["counsellorAppointments", "▤ Appointment Requests"],
            ["availability", "◷ Availability"],
            ["profile", "⚙ My Profile"]
        ];
    }

    return [
        ["dashboard", "⌂ Dashboard"],
        ["adminUsers", "♙ User Management"],
        ["adminResources", "☘ Resource Management"],
        ["adminActivity", "▤ System Activity"],
        ["profile", "⚙ My Profile"]
    ];
}

function renderApp() {
    document.getElementById("header-actions").innerHTML = `
        <span>${escapeHTML(currentUser.role)}</span>
        <button class="btn secondary" onclick="logout()">Logout</button>
    `;

    document.getElementById("app").innerHTML = `
        <div class="app-layout">
            <aside class="sidebar">
                <div class="user-mini">
                    <div class="avatar">${escapeHTML(currentUser.name[0].toUpperCase())}</div>
                    <b>${escapeHTML(currentUser.name)}</b>
                    <p>${escapeHTML(currentUser.role)}</p>
                </div>

                <nav>
                    ${getNavigation().map(([page, label]) => `
                        <button class="nav-btn" onclick="go('${page}')">
                            ${label}
                        </button>
                    `).join("")}
                </nav>
            </aside>

            <section class="content" id="content"></section>
        </div>

        <div class="footer-note">
            MindEase • Academic Prototype • Not a Clinical Diagnosis
        </div>
    `;

    go("dashboard");
}

function go(page) {
    activePage = page;

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.getAttribute("onclick") === `go('${page}')`
        );
    });

    const content = document.getElementById("content");

    if (content) {
        content.innerHTML = pageMarkup(page);
    }
}

function heading(title, subtitle) {
    return `
        <div class="page-head">
            <h1>${title}</h1>
            <p>${subtitle}</p>
        </div>
    `;
}

// ---------------- STUDENT DASHBOARD ----------------

function studentDashboard() {
    const myMoods = db.moods.filter(m => m.userId === currentUser.id);
    const lastMood = myMoods[myMoods.length - 1];

    const myAppointments = db.appointments.filter(
        a => a.studentId === currentUser.id
    );

    return `
        ${heading(
            "Welcome, " + escapeHTML(currentUser.name.split(" ")[0]) + " 🌿",
            "Take a moment to check in with yourself."
        )}

        <div class="grid-3">
            <div class="card">
                <p>Latest Mood</p>
                <div class="stat">${lastMood ? moods.find(m => m.name === lastMood.mood)?.emoji : "—"}</div>
                <b>${lastMood ? escapeHTML(lastMood.mood) : "No mood recorded"}</b>
            </div>

            <div class="card">
                <p>Mood Check-ins</p>
                <div class="stat">${myMoods.length}</div>
                <b>Total Entries</b>
            </div>

            <div class="card">
                <p>Appointments</p>
                <div class="stat">${myAppointments.length}</div>
                <b>Requests</b>
            </div>
        </div>

        <div class="grid-2" style="margin-top:20px">
            <div class="card">
                <h3>Daily Mood Check-in</h3>
                <p>How are you feeling today?</p>

                ${moodPicker()}

                <button class="btn primary" onclick="saveMood()">
                    Save Mood
                </button>
            </div>

            <div class="card">
                <h3>A Gentle Reminder</h3>
                <p>
                    You don't need to feel positive all the time.
                    Notice how you feel and choose one small supportive action.
                </p>

                <button class="btn secondary" onclick="go('resources')">
                    Explore Resources
                </button>

                <button class="btn primary" onclick="go('booking')">
                    Request Counselling
                </button>
            </div>
        </div>
    `;
}

// ---------------- MOOD TRACKING ----------------

function moodPicker() {
    return `
        <div class="mood-options">
            ${moods.map(m => `
                <button class="mood-option ${selectedMood === m.name ? "selected" : ""}"
                        onclick="selectMood('${m.name}')">
                    <span>${m.emoji}</span>
                    <small>${m.name}</small>
                </button>
            `).join("")}
        </div>
    `;
}

function selectMood(mood) {
    selectedMood = mood;
    go(activePage);
}

function saveMood() {
    if (!selectedMood) {
        toast("Please select a mood.");
        return;
    }

    db.moods.push({
        id: Date.now().toString(),
        userId: currentUser.id,
        mood: selectedMood,
        note: document.getElementById("mood-note")?.value || "",
        date: new Date().toLocaleString()
    });

    addNotification(
        currentUser.id,
        "Mood Check-in Saved",
        "Your mood entry has been added to your history."
    );

    saveDB();

    selectedMood = "";

    toast("Mood saved successfully.");
    go("mood");
}

function moodPage() {
    const entries = db.moods
        .filter(m => m.userId === currentUser.id)
        .reverse();

    return `
        ${heading("Mood Tracker", "Record your feelings and reflect on your mood history.")}

        <div class="card">
            <h3>How are you feeling?</h3>

            ${moodPicker()}

            <div class="field">
                <label>Optional Note</label>
                <textarea id="mood-note" placeholder="Write a short note about today..."></textarea>
            </div>

            <button class="btn primary" onclick="saveMood()">Save Mood</button>
        </div>

        <div class="card" style="margin-top:20px">
            <h3>Your Mood History</h3>

            ${entries.length ? `
                <table>
                    <tr><th>Mood</th><th>Note</th><th>Date</th></tr>
                    ${entries.map(m => `
                        <tr>
                            <td>${moods.find(x => x.name === m.mood)?.emoji || ""} ${escapeHTML(m.mood)}</td>
                            <td>${escapeHTML(m.note || "—")}</td>
                            <td>${escapeHTML(m.date)}</td>
                        </tr>
                    `).join("")}
                </table>
            ` : `<div class="empty">Your mood entries will appear here.</div>`}
        </div>
    `;
}

// ---------------- SELF ASSESSMENT ----------------

function assessmentPage() {
    const questions = [
        "Felt overwhelmed by studies or daily responsibilities?",
        "Found it difficult to relax?",
        "Had trouble sleeping or felt tired?",
        "Felt low, worried or less interested in usual activities?",
        "Felt you had someone you could talk to for support?"
    ];

    return `
        ${heading("Wellness Self-Assessment", "A brief reflective check-in. This is not a diagnosis.")}

        <div class="card">
            <h3>Over the past two weeks, how often have you...</h3>

            <form onsubmit="submitAssessment(event)">
                ${questions.map((q, i) => `
                    <div class="field">
                        <label>${i + 1}. ${q}</label>
                        <select name="q${i}" required>
                            <option value="">Choose an answer</option>
                            <option value="0">Never / Rarely</option>
                            <option value="1">Sometimes</option>
                            <option value="2">Often</option>
                            <option value="3">Very Often</option>
                        </select>
                    </div>
                `).join("")}

                <button class="btn primary">View Reflection</button>
            </form>
        </div>

        <div id="assessment-result"></div>

        <div class="notice">
            This is a simple academic prototype questionnaire, not a validated
            clinical assessment. If concerns persist, consider seeking
            professional support.
        </div>
    `;
}

function submitAssessment(event) {
    event.preventDefault();

    const values = [...new FormData(event.target).values()].map(Number);
    const score = values.reduce((sum, value) => sum + value, 0);

    let feedback;

    if (score <= 4) {
        feedback = "You may be managing some of these areas at the moment. Keep checking in with yourself and using supportive habits.";
    } else if (score <= 9) {
        feedback = "You may be experiencing some pressure. Consider exploring wellness resources or talking to someone you trust.";
    } else {
        feedback = "You may be carrying a lot right now. Consider reaching out to a counsellor or trusted support person.";
    }

    db.assessments.push({
        id: Date.now().toString(),
        userId: currentUser.id,
        score,
        date: new Date().toLocaleString()
    });

    addNotification(
        currentUser.id,
        "Assessment Completed",
        "Your self-assessment reflection is ready."
    );

    saveDB();

    document.getElementById("assessment-result").innerHTML = `
        <div class="card" style="margin-top:20px">
            <span class="pill">Reflection Result</span>
            <h3>Your Score: ${score}/15</h3>
            <p>${feedback}</p>

            <p>
                Remember: this score is for general awareness only
                and does not diagnose a mental health condition.
            </p>

            <button class="btn secondary" onclick="go('resources')">
                Explore Resources
            </button>

            <button class="btn primary" onclick="go('booking')">
                Request Counselling
            </button>
        </div>
    `;
}

// ---------------- WELLNESS RESOURCES ----------------

function resourcePage() {
    return `
        ${heading("Wellness Resources", "Explore helpful ideas for everyday well-being.")}

        <div class="field">
            <label>Filter by Category</label>
            <select id="resource-filter" onchange="filterResources()">
                <option value="All">All Categories</option>
                ${[...new Set(db.resources.map(r => r.category))].map(c => `
                    <option>${escapeHTML(c)}</option>
                `).join("")}
            </select>
        </div>

        <div id="resource-list" class="grid-3">
            ${resourceCards(db.resources)}
        </div>
    `;
}

function resourceCards(list) {
    return list.map((r, i) => `
        <div class="resource-card">
            <span class="pill">${escapeHTML(r.category)}</span>
            <h3>${escapeHTML(r.title)}</h3>
            <p>${escapeHTML(r.description)}</p>
            <button class="btn secondary" onclick="readResource(${i})">Read Resource</button>
        </div>
    `).join("");
}

function filterResources() {
    const category = document.getElementById("resource-filter").value;

    const filtered = db.resources.filter(r =>
        category === "All" || r.category === category
    );

    document.getElementById("resource-list").innerHTML =
        resourceCards(filtered);
}

function readResource(index) {
    const resource = db.resources[index];

    alert(resource.title + "\n\n" + resource.description);
}

// ---------------- COUNSELLING BOOKING ----------------

function bookingPage() {
    const counsellors = db.users.filter(
        u => u.role === "Counsellor" && u.availability !== "Unavailable"
    );

    return `
        ${heading("Request Counselling", "Choose a counsellor and preferred time.")}

        <div class="card">
            <form onsubmit="bookAppointment(event)">

                <div class="field">
                    <label>Counsellor</label>
                    <select name="counsellorId" required>
                        <option value="">Select Counsellor</option>

                        ${counsellors.map(c => `
                            <option value="${c.id}">
                                ${escapeHTML(c.name)} — ${escapeHTML(c.department || "Counsellor")}
                            </option>
                        `).join("")}
                    </select>

                    ${counsellors.length === 0 ?
                        "<p>No counsellors are registered in this browser demo yet.</p>" : ""}
                </div>

                <div class="field">
                    <label>Preferred Date</label>
                    <input type="date" name="date"
                           min="${new Date().toISOString().slice(0, 10)}" required>
                </div>

                <div class="field">
                    <label>Preferred Time</label>
                    <select name="time" required>
                        <option value="">Choose a slot</option>
                        <option>10:00 AM</option>
                        <option>11:30 AM</option>
                        <option>1:30 PM</option>
                        <option>3:00 PM</option>
                        <option>4:30 PM</option>
                    </select>
                </div>

                <div class="field">
                    <label>Reason for Appointment</label>
                    <select name="reason" required>
                        <option value="">Choose Reason</option>
                        <option>Academic Stress</option>
                        <option>Anxiety or Worry</option>
                        <option>Emotional Wellbeing</option>
                        <option>Sleep or Routine</option>
                        <option>Personal or Social Concern</option>
                        <option>Other</option>
                    </select>
                </div>

                <div class="field">
                    <label>Optional Note</label>
                    <textarea name="note" placeholder="Brief note about your concern..."></textarea>
                </div>

                <button class="btn primary" ${counsellors.length ? "" : "disabled"}>
                    Submit Request
                </button>
            </form>
        </div>

        <div class="notice">
            This creates a demo appointment request. The counsellor must
            approve it before it is considered confirmed.
        </div>
    `;
}

function bookAppointment(event) {
    event.preventDefault();

    const form = new FormData(event.target);
    const counsellorId = form.get("counsellorId");
    const date = form.get("date");
    const time = form.get("time");

    const counsellor = db.users.find(u => u.id === counsellorId);

    if (!counsellor) {
        toast("Please select a counsellor.");
        return;
    }

    const conflict = db.appointments.some(a =>
        a.counsellorId === counsellorId &&
        a.date === date &&
        a.time === time &&
        ["Pending", "Approved"].includes(a.status)
    );

    if (conflict) {
        toast("This slot already has a request. Please select another.");
        return;
    }

    const appointment = {
        id: Date.now().toString(),
        studentId: currentUser.id,
        counsellorId,
        date,
        time,
        reason: form.get("reason"),
        note: form.get("note"),
        status: "Pending"
    };

    db.appointments.push(appointment);

    addNotification(
        counsellorId,
        "New Counselling Request",
        `${currentUser.name} requested an appointment on ${date} at ${time}.`
    );

    addNotification(
        currentUser.id,
        "Request Submitted",
        "Your counselling request is pending counsellor response."
    );

    saveDB();

    toast("Appointment request submitted.");
    go("appointments");
}

// ---------------- APPOINTMENT MANAGEMENT ----------------

function myAppointments() {
    const list = db.appointments.filter(
        a => a.studentId === currentUser.id
    );

    return `
        ${heading("My Appointments", "View your counselling request status.")}
        <div class="card">
            ${appointmentTable(list, true)}
        </div>
    `;
}

function counsellorDashboard() {
    const list = db.appointments.filter(
        a => a.counsellorId === currentUser.id
    );

    const pending = list.filter(a => a.status === "Pending").length;
    const approved = list.filter(a => a.status === "Approved").length;

    return `
        ${heading("Counsellor Dashboard", "Manage requests and availability.")}

        <div class="grid-3">
            <div class="card"><p>Total Requests</p><div class="stat">${list.length}</div></div>
            <div class="card"><p>Pending</p><div class="stat">${pending}</div></div>
            <div class="card"><p>Approved</p><div class="stat">${approved}</div></div>
        </div>

        <div class="card" style="margin-top:20px">
            <h3>Recent Requests</h3>
            ${appointmentTable(list, false)}
        </div>
    `;
}

function counsellorAppointments() {
    const list = db.appointments.filter(
        a => a.counsellorId === currentUser.id
    );

    return `
        ${heading("Appointment Requests", "Review and update counselling requests.")}
        <div class="card">
            ${appointmentTable(list, false)}
        </div>
    `;
}

function appointmentTable(list, studentView) {
    if (!list.length) {
        return `<div class="empty">No appointment records found.</div>`;
    }

    return `
        <table>
            <tr>
                <th>${studentView ? "Counsellor" : "Student"}</th>
                <th>Date / Time</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Action</th>
            </tr>

            ${list.map(a => {
                const person = db.users.find(
                    u => u.id === (studentView ? a.counsellorId : a.studentId)
                );

                return `
                    <tr>
                        <td>${escapeHTML(person?.name || "User")}</td>
                        <td>${escapeHTML(a.date)}<br>${escapeHTML(a.time)}</td>
                        <td>${escapeHTML(a.reason)}</td>
                        <td><span class="status ${a.status.toLowerCase()}">${escapeHTML(a.status)}</span></td>

                        <td>
                            ${studentView
                                ? (a.status === "Pending"
                                    ? `<button class="btn secondary" onclick="cancelAppointment('${a.id}')">Cancel</button>`
                                    : "—")
                                : `
                                    <button class="btn primary" onclick="updateAppointment('${a.id}','Approved')">Accept</button>
                                    <button class="btn secondary" onclick="updateAppointment('${a.id}','Rejected')">Reject</button>
                                    <button class="btn secondary" onclick="updateAppointment('${a.id}','Completed')">Complete</button>
                                `
                            }
                        </td>
                    </tr>
                `;
            }).join("")}
        </table>
    `;
}

function cancelAppointment(id) {
    const appointment = db.appointments.find(a => a.id === id);

    if (!appointment) return;

    appointment.status = "Cancelled";

    addNotification(
        appointment.counsellorId,
        "Appointment Cancelled",
        "A student cancelled an appointment request."
    );

    saveDB();
    go("appointments");
    toast("Appointment cancelled.");
}

function updateAppointment(id, status) {
    const appointment = db.appointments.find(a => a.id === id);

    if (!appointment) return;

    appointment.status = status;

    addNotification(
        appointment.studentId,
        "Appointment Updated",
        "Your counselling request status is now " + status + "."
    );

    saveDB();

    go("counsellorAppointments");
    toast("Appointment status updated.");
}

// ---------------- COUNSELLOR AVAILABILITY ----------------

function availabilityPage() {
    return `
        ${heading("Availability", "Set your demo availability status.")}

        <div class="card">
            <div class="field">
                <label>Availability</label>
                <select id="availability">
                    <option ${currentUser.availability === "Available" ? "selected" : ""}>Available</option>
                    <option ${currentUser.availability === "Unavailable" ? "selected" : ""}>Unavailable</option>
                </select>
            </div>

            <button class="btn primary" onclick="saveAvailability()">Save</button>

            <p>This prototype uses a simple availability status, not a live calendar.</p>
        </div>
    `;
}

function saveAvailability() {
    currentUser.availability = document.getElementById("availability").value;

    const user = db.users.find(u => u.id === currentUser.id);

    if (user) {
        user.availability = currentUser.availability;
    }

    saveDB();
    toast("Availability updated.");
    go("availability");
}

// ---------------- NOTIFICATIONS ----------------

function addNotification(userId, title, message) {
    db.notifications.push({
        id: Date.now().toString() + Math.random(),
        userId,
        title,
        message,
        date: new Date().toLocaleString(),
        read: false
    });
}

function notificationsPage() {
    const list = db.notifications.filter(
        n => n.userId === currentUser.id
    ).reverse();

    return `
        ${heading("Notifications", "Appointment updates and activity messages.")}

        <div class="card">
            ${list.length ? list.map(n => `
                <div style="padding:15px 0;border-bottom:1px solid var(--line)">
                    <b>${escapeHTML(n.title)}</b>
                    <p>${escapeHTML(n.message)}</p>
                    <small>${escapeHTML(n.date)}</small>
                </div>
            `).join("") : `<div class="empty">No notifications yet.</div>`}

            <button class="btn secondary" onclick="markRead()">Mark All as Read</button>
        </div>
    `;
}

function markRead() {
    db.notifications
        .filter(n => n.userId === currentUser.id)
        .forEach(n => n.read = true);

    saveDB();
    toast("Notifications marked as read.");
    go("notifications");
}

// ---------------- PROFILE ----------------

function profilePage() {
    return `
        ${heading("My Profile", "View and update your details.")}

        <div class="card">
            <form onsubmit="updateProfile(event)">
                <div class="field">
                    <label>Name</label>
                    <input name="name" value="${escapeHTML(currentUser.name)}" required>
                </div>

                <div class="field">
                    <label>Email</label>
                    <input value="${escapeHTML(currentUser.email)}" disabled>
                </div>

                <div class="field">
                    <label>Department / Specialization</label>
                    <input name="department" value="${escapeHTML(currentUser.department)}">
                </div>

                <div class="field">
                    <label>Semester / Qualification</label>
                    <input name="details" value="${escapeHTML(currentUser.details)}">
                </div>

                <button class="btn primary">Save Profile</button>
            </form>
        </div>
    `;
}

function updateProfile(event) {
    event.preventDefault();

    const form = new FormData(event.target);

    currentUser.name = form.get("name");
    currentUser.department = form.get("department");
    currentUser.details = form.get("details");

    const user = db.users.find(u => u.id === currentUser.id);

    Object.assign(user, currentUser);

    saveDB();

    toast("Profile updated.");
    renderApp();
}

// ---------------- ADMIN DASHBOARD ----------------

function adminDashboard() {
    return `
        ${heading("Administrator Dashboard", "Manage users, resources and platform activity.")}

        <div class="grid-3">
            <div class="card"><p>Registered Users</p><div class="stat">${db.users.length}</div></div>
            <div class="card"><p>Resources</p><div class="stat">${db.resources.length}</div></div>
            <div class="card"><p>Appointments</p><div class="stat">${db.appointments.length}</div></div>
        </div>

        <div class="grid-3" style="margin-top:20px">
            <div class="card">
                <h3>User Management</h3>
                <p>View or remove demo accounts.</p>
                <button class="btn secondary" onclick="go('adminUsers')">Manage Users</button>
            </div>

            <div class="card">
                <h3>Resources</h3>
                <p>Add or remove wellness content.</p>
                <button class="btn secondary" onclick="go('adminResources')">Manage Resources</button>
            </div>

            <div class="card">
                <h3>System Activity</h3>
                <p>Review basic prototype data counts.</p>
                <button class="btn secondary" onclick="go('adminActivity')">View Activity</button>
            </div>
        </div>
    `;
}

function adminUsers() {
    return `
        ${heading("User Management", "View registered demo accounts.")}

        <div class="card">
            <table>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Action</th></tr>

                ${db.users.map(u => `
                    <tr>
                        <td>${escapeHTML(u.name)}</td>
                        <td>${escapeHTML(u.email)}</td>
                        <td>${escapeHTML(u.role)}</td>
                        <td>
                            ${u.id === currentUser.id
                                ? "Current Admin"
                                : `<button class="btn secondary" onclick="deleteUser('${u.id}')">Delete</button>`
                            }
                        </td>
                    </tr>
                `).join("")}
            </table>
        </div>

        <div class="notice">This is demo-only user management.</div>
    `;
}

function deleteUser(id) {
    if (!confirm("Delete this demo user and related records?")) return;

    db.users = db.users.filter(u => u.id !== id);
    db.moods = db.moods.filter(m => m.userId !== id);
    db.assessments = db.assessments.filter(a => a.userId !== id);

    db.appointments = db.appointments.filter(
        a => a.studentId !== id && a.counsellorId !== id
    );

    db.notifications = db.notifications.filter(n => n.userId !== id);

    saveDB();
    go("adminUsers");
}

function adminResources() {
    return `
        ${heading("Resource Management", "Add or remove wellness resources.")}

        <div class="card">
            <form onsubmit="addResource(event)">
                <div class="field">
                    <label>Title</label>
                    <input name="title" required>
                </div>

                <div class="field">
                    <label>Category</label>
                    <input name="category" required>
                </div>

                <div class="field">
                    <label>Description</label>
                    <textarea name="description" required></textarea>
                </div>

                <button class="btn primary">Add Resource</button>
            </form>
        </div>

        <div class="card" style="margin-top:20px">
            <h3>Existing Resources</h3>

            ${db.resources.map((r, i) => `
                <p>
                    <b>${escapeHTML(r.title)}</b> — ${escapeHTML(r.category)}
                    <button class="btn secondary" onclick="removeResource(${i})">Remove</button>
                </p>
            `).join("")}
        </div>
    `;
}

function addResource(event) {
    event.preventDefault();

    const form = new FormData(event.target);

    db.resources.push({
        title: form.get("title"),
        category: form.get("category"),
        description: form.get("description")
    });

    saveDB();

    toast("Resource added.");
    go("adminResources");
}

function removeResource(index) {
    db.resources.splice(index, 1);

    saveDB();
    go("adminResources");
}

function adminActivity() {
    return `
        ${heading("System Activity", "Basic counts from the prototype data.")}

        <div class="grid-3">
            <div class="card"><p>Users</p><div class="stat">${db.users.length}</div></div>
            <div class="card"><p>Mood Entries</p><div class="stat">${db.moods.length}</div></div>
            <div class="card"><p>Assessments</p><div class="stat">${db.assessments.length}</div></div>
            <div class="card"><p>Appointments</p><div class="stat">${db.appointments.length}</div></div>
            <div class="card"><p>Resources</p><div class="stat">${db.resources.length}</div></div>
            <div class="card"><p>Notifications</p><div class="stat">${db.notifications.length}</div></div>
        </div>

        <div class="notice">
            These are local demo records, not institution-wide analytics.
        </div>
    `;
}

// ---------------- PAGE ROUTER ----------------

function pageMarkup(page) {
    if (currentUser.role === "Student") {
        const pages = {
            dashboard: studentDashboard,
            mood: moodPage,
            assessment: assessmentPage,
            resources: resourcePage,
            booking: bookingPage,
            appointments: myAppointments,
            notifications: notificationsPage,
            profile: profilePage
        };

        return (pages[page] || studentDashboard)();
    }

    if (currentUser.role === "Counsellor") {
        const pages = {
            dashboard: counsellorDashboard,
            counsellorAppointments,
            availability: availabilityPage,
            profile: profilePage
        };

        return (pages[page] || counsellorDashboard)();
    }

    const pages = {
        dashboard: adminDashboard,
        adminUsers,
        adminResources,
        adminActivity,
        profile: profilePage
    };

    return (pages[page] || adminDashboard)();
}

// Start website
showHome();
