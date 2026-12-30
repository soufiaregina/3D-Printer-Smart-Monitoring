// =====================================
// THINGSPEAK CONFIGURATION
// =====================================

const CHANNEL_ID = "3632212";

// Paste your ThingSpeak READ API KEY here.
// For a public channel, keep it empty.
const READ_API_KEY = "CR5OM5VUJU2ZNV18";

const API_URL =
    `https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds.json?results=20`;


// =====================================
// CHART CONFIGURATION
// =====================================

let temperatureChart;
let humidityChart;


// =====================================
// CREATE CHARTS
// =====================================

function createCharts() {

    if (typeof Chart === "undefined") {
        throw new Error("Chart.js failed to load. Check your internet connection.");
    }

    temperatureChart = new Chart(
        document.getElementById("temperatureChart"),
        {
            type: "line",

            data: {
                labels: [],

                datasets: [{
                    label: "Temperature °C",
                    data: [],
                    borderColor: "#f87171",
                    backgroundColor: "rgba(248,113,113,0.15)",
                    fill: true,
                    tension: 0.3
                }]
            },

            options: {
                responsive: true,

                scales: {
                    x: {
                        ticks: {
                            color: "white"
                        }
                    },

                    y: {
                        ticks: {
                            color: "white"
                        }
                    }
                }
            }
        }
    );


    humidityChart = new Chart(
        document.getElementById("humidityChart"),
        {
            type: "line",

            data: {
                labels: [],

                datasets: [{
                    label: "Humidity %",
                    data: [],
                    borderColor: "#38bdf8",
                    backgroundColor: "rgba(56,189,248,0.15)",
                    fill: true,
                    tension: 0.3
                }]
            },

            options: {
                responsive: true,

                scales: {
                    x: {
                        ticks: {
                            color: "white"
                        }
                    },

                    y: {
                        ticks: {
                            color: "white"
                        }
                    }
                }
            }
        }
    );

}


// =====================================
// SYSTEM STATUS
// =====================================

function getSystemStatus(status) {

    switch (Number(status)) {

        case 0:
            return "NORMAL";

        case 1:
            return "HIGH TEMPERATURE";

        case 2:
            return "OBJECT MISSING";

        case 3:
            return "BOTH ALERTS";

        default:
            return "UNKNOWN";
    }

}


// =====================================
// UPDATE DASHBOARD
// =====================================

async function updateDashboard() {

    const connection = document.getElementById("connectionStatus");

    try {

        let url = API_URL;

        // CORRECTED API KEY CONDITION

        if (READ_API_KEY.trim() !== "" &&
            READ_API_KEY !== "PASTE_YOUR_READ_API_KEY_HERE") {

            url += `&api_key=${encodeURIComponent(READ_API_KEY.trim())}`;
        }


        // FETCH DATA FROM THINGSPEAK

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `ThingSpeak HTTP Error: ${response.status}`
            );
        }

        const data = await response.json();

        if (!data.feeds || data.feeds.length === 0) {
            throw new Error("No sensor data available in ThingSpeak.");
        }


        const feeds = data.feeds;

        const latest = feeds[feeds.length - 1];


        // =================================
        // SENSOR VALUES
        // =================================

        const temperature = Number(latest.field1);
        const humidity = Number(latest.field2);

        const ir = Number(latest.field3);

        const magneticX = latest.field4;
        const magneticY = latest.field5;
        const magneticZ = latest.field6;

        const tempAlert = Number(latest.field7);
        const systemStatus = Number(latest.field8);


        // =================================
        // TEMPERATURE
        // =================================

        document.getElementById("temperature").innerText =
            Number.isFinite(temperature)
                ? temperature.toFixed(1)
                : "--";

        document.getElementById("tempStatus").innerText =
            tempAlert === 1
                ? "HIGH TEMPERATURE!"
                : "NORMAL";


        // =================================
        // HUMIDITY
        // =================================

        document.getElementById("humidity").innerText =
            Number.isFinite(humidity)
                ? humidity.toFixed(1)
                : "--";


        // =================================
        // IR DETECTION
        // =================================

        document.getElementById("irStatus").innerText =
            ir === 1
                ? "DETECTED"
                : "NOT DETECTED";


        // =================================
        // LED STATUS
        // =================================

        document.getElementById("ledStatus").innerText =
            tempAlert === 1
                ? "ON"
                : "OFF";


        // =================================
        // BUZZER STATUS
        // =================================

        document.getElementById("buzzerStatus").innerText =
            ir === 0
                ? "ON"
                : "OFF";


        // =================================
        // SYSTEM STATUS
        // =================================

        document.getElementById("systemStatus").innerText =
            getSystemStatus(systemStatus);


        // =================================
        // MAGNETIC SENSOR VALUES
        // =================================

        document.getElementById("magX").innerText =
            magneticX ?? "--";

        document.getElementById("magY").innerText =
            magneticY ?? "--";

        document.getElementById("magZ").innerText =
            magneticZ ?? "--";


        // =================================
        // TEMPERATURE GRAPH
        // =================================

        const timeLabels = feeds.map(feed =>
            new Date(feed.created_at).toLocaleTimeString()
        );

        temperatureChart.data.labels = timeLabels;

        temperatureChart.data.datasets[0].data =
            feeds.map(feed =>
                feed.field1 === null ? null : Number(feed.field1)
            );

        temperatureChart.update();


        // =================================
        // HUMIDITY GRAPH
        // =================================

        humidityChart.data.labels = timeLabels;

        humidityChart.data.datasets[0].data =
            feeds.map(feed =>
                feed.field2 === null ? null : Number(feed.field2)
            );

        humidityChart.update();


        // =================================
        // LAST UPDATED
        // =================================

        document.getElementById("lastUpdated").innerText =
            new Date(latest.created_at).toLocaleString();


        // =================================
        // CONNECTION STATUS
        // =================================

        connection.innerText =
            "● CONNECTED TO THINGSPEAK";

        connection.style.color = "#4ade80";

        console.log("Dashboard updated successfully!");
        console.log("Latest sensor data:", latest);

    }

    catch (error) {

        console.error("Dashboard Error:", error);

        connection.innerText =
            "● CONNECTION ERROR: " + error.message;

        connection.style.color = "#f87171";

    }

}


// =====================================
// START DASHBOARD
// =====================================

try {

    createCharts();

    updateDashboard();

    // Refresh every 20 seconds

    setInterval(updateDashboard, 20000);

}
catch (error) {

    console.error("Dashboard Initialization Error:", error);

    document.getElementById("connectionStatus").innerText =
        "Dashboard initialization failed: " + error.message;

}