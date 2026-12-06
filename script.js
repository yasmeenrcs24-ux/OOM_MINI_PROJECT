
/* =====================================
   PAGE NAVIGATION
===================================== */

function showPage(pageId) {

    const pages = document.querySelectorAll(".page");

    pages.forEach(function(page) {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");

    const titles = {
        dashboard: "Dashboard",
        mood: "Mood Tracker",
        assessment: "Self Assessment",
        resources: "Wellness Resources",
        booking: "Book Counselling"
    };

    document.getElementById("pageTitle").textContent = titles[pageId];

    window.scrollTo(0, 0);
}


/* =====================================
   MOOD TRACKER
===================================== */

let selectedMood = "";

function selectMood(mood, button) {

    selectedMood = mood;

    const moodButtons = document.querySelectorAll(".moods button");

    moodButtons.forEach(function(btn) {
        btn.style.background = "white";
        btn.style.borderColor = "#e2eae4";
    });

    button.style.background = "#eaf3ed";
    button.style.borderColor = "#7fa18a";
}


function saveMood() {

    if (selectedMood === "") {
        document.getElementById("moodResult").textContent =
            "Please select your mood first.";
        return;
    }

    const note = document.getElementById("moodNote").value;

    const moodEntry = {
        mood: selectedMood,
        note: note,
        date: new Date().toLocaleDateString()
    };

    let moodHistory = JSON.parse(
        localStorage.getItem("moodHistory") || "[]"
    );

    moodHistory.push(moodEntry);

    localStorage.setItem(
        "moodHistory",
        JSON.stringify(moodHistory)
    );

    document.getElementById("moodResult").innerHTML =
        "<span style='color:green;font-weight:bold'>" +
        "Your mood check-in has been saved successfully! ♡" +
        "</span>";

    document.getElementById("moodNote").value = "";

    selectedMood = "";

    displayMoodHistory();
}


/* Display Saved Mood History */

function displayMoodHistory() {

    const moodHistory = JSON.parse(
        localStorage.getItem("moodHistory") || "[]"
    );

    const historySection = document.querySelector(".history");

    if (!historySection) return;

    if (moodHistory.length === 0) {
        historySection.innerHTML = `
            <h3>Your Recent Check-ins</h3>
            <p>Your mood history will appear here.</p>
            <button class="secondary" onclick="showPage('mood')">
                Add First Check-in
            </button>
        `;
        return;
    }

    const latestMood = moodHistory[moodHistory.length - 1];

    historySection.innerHTML = `
        <h3>Your Recent Check-ins</h3>

        <p>
            Latest Mood: <strong>${latestMood.mood}</strong>
        </p>

        <p>Date: ${latestMood.date}</p>

        <button class="secondary" onclick="showPage('mood')">
            Add Another Check-in
        </button>
    `;
}


/* =====================================
   SELF ASSESSMENT
===================================== */

function assessmentResult() {

    const stress = document.getElementById("stress").value;

    const relax = document.getElementById("relax").value;

    const support = document.getElementById("support").value;

    const result = document.getElementById("assessmentResultText");

    if (stress === "" || relax === "" || support === "") {

        result.innerHTML =
            "<p style='color:red'>Please answer all questions.</p>";

        return;
    }

    const score =
        Number(stress) +
        Number(relax) +
        Number(support);

    let message = "";

    if (score <= 5) {

        message =
            "Your responses suggest things may feel manageable. " +
            "Continue making time for rest and activities you enjoy.";

    } else if (score <= 8) {

        message =
            "You may be experiencing some stress. " +
            "Try taking a break, maintaining a healthy routine, " +
            "and talking to someone you trust.";

    } else {

        message =
            "You may be feeling quite overwhelmed. " +
            "Consider reaching out to a trusted person " +
            "or a qualified counsellor for support.";
    }

    result.innerHTML = `
        <div class="notice">
            <h3>Your Wellness Reflection</h3>
            <p>${message}</p>
            <br>
            <small>
                This reflection is not a medical diagnosis.
                If you need support, consider speaking with
                a qualified mental health professional.
            </small>
        </div>
    `;
}


/* =====================================
   COUNSELLING APPOINTMENT BOOKING
===================================== */

function bookAppointment(event) {

    event.preventDefault();

    const name = document.getElementById("studentName").value;

    const counsellor = document.getElementById("counsellor").value;

    const date = document.getElementById("date").value;

    const time = document.getElementById("time").value;

    const reason = document.getElementById("reason").value;

    const appointment = {
        studentName: name,
        counsellor: counsellor,
        date: date,
        time: time,
        reason: reason
    };

    let appointments = JSON.parse(
        localStorage.getItem("appointments") || "[]"
    );

    appointments.push(appointment);

    localStorage.setItem(
        "appointments",
        JSON.stringify(appointments)
    );

    document.getElementById("bookingResult").innerHTML = `
        <div class="notice">
            <h3>Appointment Request Saved! ✓</h3>

            <p>Your demo appointment request has been recorded.</p>

            <p><strong>Counsellor:</strong> ${counsellor}</p>

            <p><strong>Date:</strong> ${date}</p>

            <p><strong>Time:</strong> ${time}</p>

            <p>
                Note: This prototype saves information only
                in your browser. It does not send a real
                appointment request to a counsellor.
            </p>
        </div>
    `;

    document.querySelector("#booking form").reset();
}


/* =====================================
   INITIALIZE WEBSITE
===================================== */

document.addEventListener("DOMContentLoaded", function() {

    displayMoodHistory();

    showPage("dashboard");

});

