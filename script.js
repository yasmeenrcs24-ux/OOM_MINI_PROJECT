
let currentUser = null;
let selectedMood = "";

// DEMO COUNSELLOR CREDENTIALS
const counsellorEmail = "counsellor@mindease.demo";
const counsellorPassword = "mindease123";

// Show Login or Registration
function showAuth(type) {
    document.getElementById("loginForm").classList.toggle("hidden", type !== "login");
    document.getElementById("registerForm").classList.toggle("hidden", type !== "register");
}

// Student Registration
document.getElementById("registerForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let users = JSON.parse(localStorage.getItem("mindeaseUsers")) || [];

    const user = {
        name: document.getElementById("regName").value,
        email: document.getElementById("regEmail").value.toLowerCase(),
        password: document.getElementById("regPassword").value,
        department: document.getElementById("regDepartment").value,
        semester: document.getElementById("regSemester").value,
        role: "student"
    };

    if (users.some(u => u.email === user.email)) {
        document.getElementById("registerMessage").textContent =
            "An account with this email already exists.";
        return;
    }

    users.push(user);
    localStorage.setItem("mindeaseUsers", JSON.stringify(users));

    document.getElementById("registerMessage").textContent =
        "Registration successful! Please login.";

    document.getElementById("registerForm").reset();

    setTimeout(() => showAuth("login"), 1200);
});

// Login
document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const role = document.getElementById("loginRole").value;

    // Demo counsellor account
    if (role === "counsellor") {
        if (email === counsellorEmail && password === counsellorPassword) {
            currentUser = {
                name: "Demo Counsellor",
                email: email,
                role: "counsellor"
            };

            openApplication();
            showPage("counsellor");
        } else {
            document.getElementById("loginMessage").textContent =
                "Invalid demo counsellor credentials.";
        }

        return;
    }

    // Student account
    const users = JSON.parse(localStorage.getItem("mindeaseUsers")) || [];

    const user = users.find(u =>
        u.email === email && u.password === password && u.role === "student"
    );

    if (user) {
        currentUser = user;
        openApplication();
        showPage("dashboard");
    } else {
        document.getElementById("loginMessage").textContent =
            "Invalid email or password. Please register first.";
    }
});

// Open Application
function openApplication() {
    document.getElementById("authPage").classList.add("hidden");
    document.getElementById("appPage").classList.remove("hidden");

    document.getElementById("userWelcome").textContent =
        "Welcome, " + currentUser.name + "!";

    loadLatestMood();
}

// Navigation
function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");
}

// Logout
function logout() {
    currentUser = null;

    document.getElementById("appPage").classList.add("hidden");
    document.getElementById("authPage").classList.remove("hidden");

    document.getElementById("loginForm").reset();
    document.getElementById("loginMessage").textContent = "";

    showAuth("login");
}

// Mood Selection
function selectMood(mood) {
    selectedMood = mood;

    document.getElementById("selectedMood").textContent =
        "Your selected mood: " + mood;
}

// Save Mood
function saveMood() {
    if (!selectedMood) {
        document.getElementById("moodMessage").textContent =
            "Please select a mood first.";
        return;
    }

    let moods = JSON.parse(localStorage.getItem("mindeaseMoods")) || {};

    moods[currentUser.email] = {
        mood: selectedMood,
        date: new Date().toLocaleDateString()
    };

    localStorage.setItem("mindeaseMoods", JSON.stringify(moods));

    document.getElementById("moodMessage").textContent =
        "Your mood has been saved successfully.";

    loadLatestMood();
}

// Load Latest Mood
function loadLatestMood() {
    let moods = JSON.parse(localStorage.getItem("mindeaseMoods")) || {};

    if (moods[currentUser.email]) {
        document.getElementById("latestMood").textContent =
            moods[currentUser.email].mood + " recorded on " +
            moods[currentUser.email].date;
    } else {
        document.getElementById("latestMood").textContent =
            "No mood recorded yet.";
    }
}

// Self Assessment
document.getElementById("assessmentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const answers = document.querySelectorAll(".answer");
    let score = 0;

    answers.forEach(answer => {
        score += Number(answer.value);
    });

    let result = "";

    if (score <= 2) {
        result = "Your responses suggest relatively low stress at the moment. " +
                 "Continue maintaining healthy routines and taking care of yourself.";
    } else if (score <= 5) {
        result = "Your responses suggest you may be experiencing some stress. " +
                 "Consider taking breaks, talking to someone you trust, " +
                 "and exploring the wellness resources.";
    } else {
        result = "Your responses suggest you may be feeling overwhelmed. " +
                 "Consider reaching out to a trusted person or qualified counsellor " +
                 "for additional support.";
    }

    document.getElementById("assessmentResult").innerHTML =
        "<h3>Your Reflection</h3><p>" + result + "</p>" +
        "<p><small>This is a simple educational reflection, not a diagnosis.</small></p>";
});

// Counselling Booking
document.getElementById("bookingForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let appointments =
        JSON.parse(localStorage.getItem("mindeaseAppointments")) || [];

    const appointment = {
        student: currentUser.name,
        email: currentUser.email,
        date: document.getElementById("bookingDate").value,
        time: document.getElementById("bookingTime").value,
        reason: document.getElementById("bookingReason").value,
        note: document.getElementById("bookingNote").value,
        status: "Pending"
    };

    appointments.push(appointment);

    localStorage.setItem(
        "mindeaseAppointments",
        JSON.stringify(appointments)
    );

    document.getElementById("bookingMessage").textContent =
        "Appointment request submitted successfully! Status: Pending.";

    document.getElementById("bookingForm").reset();
});

// Demo counsellor appointment view
function loadCounsellorAppointments() {
    const appointments =
        JSON.parse(localStorage.getItem("mindeaseAppointments")) || [];

    if (appointments.length === 0) {
        document.getElementById("demoAppointments").textContent =
            "No appointments have been requested in this browser.";
        return;
    }

    document.getElementById("demoAppointments").innerHTML =
        appointments.map(a =>
            `<p><strong>${a.student}</strong> | ${a.date} | ${a.time} | ${a.reason} | ${a.status}</p>`
        ).join("");
}
