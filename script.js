
let data = {};

async function loadData() {

    try {
        const response = await fetch("results.json");
        data = await response.json();

        document.getElementById("modeLabel").textContent =
            data.mode;

        const selector = document.getElementById("faultSelect");

        data.results.forEach((item, index) => {

            let option = document.createElement("option");

            option.value = index;
            option.textContent = item.actualCondition;

            selector.appendChild(option);

        });

        displayTable();
        updateDashboard();

        selector.addEventListener("change", updateDashboard);

    } catch (error) {

        document.getElementById("waveformMessage").textContent =
            "Unable to load results.json. Open using VS Code Live Server.";

        console.error(error);
    }
}


function updateDashboard() {

    const index =
        document.getElementById("faultSelect").value;

    const item = data.results[index];

    document.getElementById("faultType").textContent =
        item.detectedCondition;

    document.getElementById("gammaValue").textContent =
        Number(item.gamma).toFixed(4);

    document.getElementById("voltageValue").textContent =
        item.measuredVoltage.toFixed(2) + " V";

    document.getElementById("distanceValue").textContent =
        item.illustrativeDistanceM === null
        ? "N/A"
        : item.illustrativeDistanceM + " m";

    document.getElementById("statusBadge").textContent =
        item.detectedCondition === "Healthy Cable"
        ? "HEALTHY CABLE"
        : "FAULT DETECTED";

    displayWaveform(item);
}


function displayTable() {

    const tbody = document.getElementById("resultsTable");

    data.results.forEach(item => {

        const row = document.createElement("tr");

        const values = [
            item.actualCondition,
            item.measuredVoltage.toFixed(2),
            item.gamma.toFixed(4),
            item.detectedCondition,
            item.illustrativeDistanceM === null
                ? "N/A"
                : item.illustrativeDistanceM
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        tbody.appendChild(row);

    });

}


function displayWaveform(item) {

    const waveform = data.waveforms?.[item.actualCondition];

    if (!waveform || !waveform.time?.length) {

        document.getElementById("waveformChart").innerHTML = "";

        document.getElementById("waveformMessage").textContent =
            "Import actual LTspice waveform data from Python to display the graph.";

        return;
    }

    document.getElementById("waveformMessage").textContent = "";

    Plotly.newPlot("waveformChart", [{
        x: waveform.time,
        y: waveform.voltage,
        type: "scatter",
        mode: "lines",
        name: item.actualCondition
    }], {

        title: item.actualCondition + " Waveform",

        xaxis: {
            title: "Time (ns)"
        },

        yaxis: {
            title: "Voltage (V)"
        },

        paper_bgcolor: "#172d46",
        plot_bgcolor: "#172d46",
        font: {
            color: "white"
        }

    }, {
        responsive: true
    });

}


loadData();
