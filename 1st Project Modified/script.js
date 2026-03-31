const applianceData = {
    "Fan": 75,
    "LED Bulb": 10,
    "Tube Light": 40,
    "LED TV": 100,
    "Refrigerator": 200,
    "Air Conditioner": 1500,
    "Washing Machine": 500,
    "Laptop": 65,
    "Desktop Computer": 200,
    "Mobile Charger": 5,
    "Microwave Oven": 1200,
    "Electric Kettle": 1500,
    "Geyser (Water Heater)": 2000,
    "Iron": 1000,
    "Mixer Grinder": 750,
    "Ceiling Light": 20,
    "Water Pump": 750
};

// ─── Saving tips rules: per appliance ────────────────────────────────────────
// Each entry: { condition(hours, qty) => bool, tip(hours, qty, cost) => string }
const tipRules = {
    "Air Conditioner": [
        {
            condition: (h) => h > 6,
            tip: (h, q, cost) => {
                let saving = ((h - 6) * 1500 * q / 1000) * 8 * 30;
                return `🌡️ Your AC runs <b>${h} hrs/day</b>. Reducing to 6 hrs saves approx <b>₹${saving.toFixed(0)}/month</b>. Set thermostat to 24–26°C instead of 18°C.`;
            }
        },
        {
            condition: (h) => h > 0,
            tip: () => `🌡️ Use AC fan mode or ceiling fan for the last hour before sleeping — same comfort, fraction of cost.`
        }
    ],
    "Geyser (Water Heater)": [
        {
            condition: (h) => h > 1,
            tip: (h, q, cost) => {
                let saving = ((h - 1) * 2000 * q / 1000) * 8 * 30;
                return `🚿 Geyser running <b>${h} hrs/day</b> is high. Reducing to 1 hr saves <b>₹${saving.toFixed(0)}/month</b>. Turn it on 15 mins before use, not hours before.`;
            }
        }
    ],
    "Refrigerator": [
        {
            condition: (h, q) => q > 1,
            tip: (h, q) => `🧊 You have <b>${q} refrigerators</b>. Consolidating to 1 can cut this appliance's cost by ${Math.round((1 - 1 / q) * 100)}%.`
        },
        {
            condition: () => true,
            tip: () => `🧊 Keep refrigerator coils clean & away from walls — reduces energy use by up to 15%. Don't put hot food directly inside.`
        }
    ],
    "Washing Machine": [
        {
            condition: (h) => h > 1,
            tip: (h, q, cost) => {
                let saving = ((h - 1) * 500 * q / 1000) * 8 * 30;
                return `🫧 Running washing machine <b>${h} hrs/day</b> is a lot. Reducing to 1 hr saves <b>₹${saving.toFixed(0)}/month</b>. Use full loads only.`;
            }
        }
    ],
    "Microwave Oven": [
        {
            condition: (h) => h > 1,
            tip: () => `🍽️ Use microwave for reheating (5–10 mins) rather than cooking full meals — it uses 3× less energy than a gas/electric stove for the same task.`
        }
    ],
    "Electric Kettle": [
        {
            condition: (h) => h > 0.5,
            tip: (h, q, cost) => {
                let saving = (h * 1500 * q / 1000) * 8 * 30 * 0.4;
                return `☕ Electric kettle is surprisingly heavy. Boiling only the water you need (not a full kettle) can reduce its cost by ~40%, saving <b>₹${saving.toFixed(0)}/month</b>.`;
            }
        }
    ],
    "Iron": [
        {
            condition: (h) => h > 0.5,
            tip: () => `👔 Iron clothes in one batch per week instead of daily. Less warm-up cycles = up to 50% less energy for ironing.`
        }
    ],
    "Desktop Computer": [
        {
            condition: (h) => h > 6,
            tip: (h, q, cost) => {
                let saving = ((h - 6) * 200 * q / 1000) * 8 * 30;
                return `💻 Desktop running <b>${h} hrs/day</b>. Switching to a laptop for lighter tasks saves <b>₹${saving.toFixed(0)}/month</b> — laptops use ~65W vs 200W.`;
            }
        }
    ],
    "LED TV": [
        {
            condition: (h) => h > 5,
            tip: (h, q, cost) => {
                let saving = ((h - 5) * 100 * q / 1000) * 8 * 30;
                return `📺 TV running <b>${h} hrs/day</b>. Reducing by 2 hrs saves <b>₹${saving.toFixed(0)}/month</b>. Use sleep timer so it doesn't run overnight.`;
            }
        }
    ],
    "Fan": [
        {
            condition: (h, q) => q > 4,
            tip: (h, q) => `🌀 You have <b>${q} fans</b> running. Make sure fans are switched off in unoccupied rooms — each fan left on unnecessarily costs ~₹${(75 * h / 1000 * 8 * 30).toFixed(0)}/month.`
        }
    ],
    "LED Bulb": [
        {
            condition: (h, q) => q > 6 && h > 8,
            tip: (h, q) => `💡 <b>${q} LED bulbs × ${h} hrs/day</b> is still significant. Use motion sensors or timers in corridors/bathrooms to avoid lights being left on.`
        }
    ],
    "Water Pump": [
        {
            condition: (h) => h > 2,
            tip: (h, q, cost) => {
                let saving = ((h - 2) * 750 * q / 1000) * 8 * 30;
                return `💧 Water pump running <b>${h} hrs/day</b>. Installing an automatic float valve cuts runtime to ~1–2 hrs, saving <b>₹${saving.toFixed(0)}/month</b>.`;
            }
        }
    ]
};

// ─── General tips (always shown if no specific tip covers everything) ─────────
const generalTips = [
    `🔌 Unplug chargers, TVs, and set-top boxes when not in use — <b>standby power</b> can add ₹200–400/month to your bill invisibly.`,
    `🌿 Switch all remaining non-LED bulbs to LED — they use 80% less energy and last 10× longer.`,
    `🌞 Use natural light during the day. Open curtains instead of turning on lights between 8AM–5PM.`,
    `⏰ Run heavy appliances (washing machine, dishwasher) during off-peak hours (late night) if your tariff allows.`
];

// ─── Core calculation ─────────────────────────────────────────────────────────

function addRow() {
    let table = document.getElementById("applianceTable");
    let row = table.insertRow();
    let options = Object.keys(applianceData)
        .map(item => `<option value="${item}">${item}</option>`)
        .join("");
    row.innerHTML = `
      <td><select onchange="updatePower(this)"><option>Select</option>${options}</select></td>
      <td><input type="number" readonly></td>
      <td><input type="number" min="0" placeholder="Hours"></td>
      <td><input type="number" min="1" placeholder="Qty"></td>
      <td><button onclick="deleteRow(this)">❌</button></td>
    `;
}

function updatePower(select) {
    let selectedValue = select.value;
    let allSelects = document.querySelectorAll("#applianceTable select");
    let count = 0;
    allSelects.forEach(s => { if (s.value === selectedValue) count++; });
    if (count > 1) {
        alert("⚠️ This appliance is already selected!");
        select.value = "Select";
        let row = select.parentElement.parentElement;
        row.querySelector("input").value = "";
        return;
    }
    let row = select.parentElement.parentElement;
    let powerInput = row.querySelector("input");
    powerInput.value = applianceData[selectedValue] || "";
}

function deleteRow(btn) {
    btn.parentElement.parentElement.remove();
}

function resetApp() {
    if (!confirm("⚠️ This will clear all data. Continue?")) return;
    let table = document.getElementById("applianceTable");
    table.innerHTML = `
      <tr>
        <th>Appliance</th><th>Power (W)</th><th>Hours/Day</th><th>Quantity</th><th>Action</th>
      </tr>`;
    document.getElementById("unitsCard").innerHTML = "⚡ <b>Total Units</b><br> 0 kWh";
    document.getElementById("costCard").innerHTML = "💰 <b>Total Cost</b><br> ₹0";
    document.getElementById("percentageBox").innerHTML = "<h3>Energy Usage Breakdown</h3>";
    if (chart) { chart.destroy(); chart = null; }
    document.getElementById("tipsSection").style.display = "none";
    document.getElementById("reportSection").style.display = "none";
    localStorage.removeItem("energyData");
}

function calculate() {
    let rows = document.querySelectorAll("#applianceTable tr");
    let applianceList = [];
    let total = 0;

    // Validation
    let hasError = false;
    rows.forEach((row, index) => {
        if (index === 0) return;
        let select = row.querySelector("select");
        let inputs = row.querySelectorAll("input");
        if (select?.value === "Select" || !select?.value) {
            hasError = true;
        } else if (!inputs[1].value || !inputs[2].value) {
            hasError = true;
        }
    });

    if (hasError) {
        alert("⚠️ Please fill in all fields before analyzing!\n\nMake sure every row has:\n✅ Appliance selected\n✅ Hours/Day entered\n✅ Quantity entered");
        return;
    }

    if (rows.length <= 1) {
        alert("⚠️ Please add at least one appliance first!");
        return;
    }

    rows.forEach((row, index) => {
        if (index === 0) return;
        let inputs = row.querySelectorAll("input");
        if (inputs.length < 3) return;
        let appliance = row.querySelector("select")?.value || "Unknown";
        let power = Math.max(0, Number(inputs[0].value));
        let hours = Math.max(0, Number(inputs[1].value));
        let qty = Math.max(1, Number(inputs[2].value));
        let energy = (power * hours * qty) / 1000;
        total += energy;
        applianceList.push({ appliance, power, hours, qty, energy });
    });

    let cost = total * 8;

    document.getElementById("unitsCard").innerHTML = `⚡ <b>Total Units</b><br>${total.toFixed(2)} kWh`;
    document.getElementById("costCard").innerHTML = `💰 <b>Total Cost</b><br>₹${cost.toFixed(2)}`;

    // Sort for ranking
    applianceList.sort((a, b) => b.energy - a.energy);

    // Percentage breakdown
    let percentageHTML = "<h3>Energy Usage Breakdown</h3>";
    applianceList.forEach((item, index) => {
        let percent = (item.energy / total) * 100;
        percentageHTML += `
          <div style="margin:10px 0;">
            <div style="display:flex; justify-content:space-between;">
              <span><b>#${index + 1} ${item.appliance}</b></span>
              <span>${percent.toFixed(1)}%</span>
            </div>
            <div style="background:#ddd;border-radius:8px;overflow:hidden;height:10px;">
              <div class="bar" data-width="${percent}" style="width:0%;height:100%;background:${index === 0 ? "#ff9800" : "#667eea"};"></div>
            </div>
          </div>`;
    });
    document.getElementById("percentageBox").innerHTML = percentageHTML;

    setTimeout(() => {
        document.querySelectorAll(".bar").forEach((bar, i) => {
            setTimeout(() => { bar.style.width = bar.getAttribute("data-width") + "%"; }, i * 150);
        });
    }, 100);

    generateChart(applianceList.map(a => a.appliance), applianceList.map(a => a.energy));
    generateTips(applianceList, total, cost);
    saveData();

    let summaryTop = document.getElementById("unitsCard").getBoundingClientRect().top + window.scrollY - 20;
    window.scrollTo({ top: summaryTop, behavior: "smooth" });
}

// ─── SAVING TIPS ──────────────────────────────────────────────────────────────

function generateTips(applianceList, totalKwh, totalCost) {
    let tips = [];

    applianceList.forEach(item => {
        let rules = tipRules[item.appliance];
        if (!rules) return;
        rules.forEach(rule => {
            if (rule.condition(item.hours, item.qty, item.energy * 8)) {
                let tipText = rule.tip(item.hours, item.qty, item.energy * 8);
                tips.push(tipText);
            }
        });
    });

    // Add general tips if we have fewer than 3
    let i = 0;
    while (tips.length < 3 && i < generalTips.length) {
        tips.push(generalTips[i++]);
    }

    // Monthly savings potential: assume 20% reduction is achievable
    let monthlySavingPotential = (totalCost * 30 * 0.20).toFixed(0);

    let html = `
      <div class="tips-potential">
        🎯 By following these tips, you could save up to <b>₹${monthlySavingPotential}/month</b>
      </div>`;

    tips.forEach((tip, i) => {
        html += `
          <div class="tip-item">
            <div class="tip-number">${i + 1}</div>
            <div class="tip-text">${tip}</div>
          </div>`;
    });

    html += `<button class="generate-report-btn" onclick="generateReport()">📋 Generate Full Audit Report</button>`;

    document.getElementById("tipsContainer").innerHTML = html;
    document.getElementById("tipsSection").style.display = "block";

    document.getElementById("tipsSection").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ─── AUDIT REPORT ─────────────────────────────────────────────────────────────

function generateReport() {
    let rows = document.querySelectorAll("#applianceTable tr");
    let applianceList = [];
    let total = 0;

    rows.forEach((row, index) => {
        if (index === 0) return;
        let inputs = row.querySelectorAll("input");
        if (inputs.length < 3) return;
        let appliance = row.querySelector("select")?.value || "Unknown";
        let power = Math.max(0, Number(inputs[0].value));
        let hours = Math.max(0, Number(inputs[1].value));
        let qty = Math.max(1, Number(inputs[2].value));
        let energy = (power * hours * qty) / 1000;
        total += energy;
        applianceList.push({ appliance, power, hours, qty, energy });
    });

    applianceList.sort((a, b) => b.energy - a.energy);

    let dailyCost = total * 8;
    let monthlyCost = dailyCost * 30;
    let yearlyCost = dailyCost * 365;

    // Fill summary stats
    document.getElementById("rptUnits").textContent = total.toFixed(2) + " kWh";
    document.getElementById("rptDailyCost").textContent = "₹" + dailyCost.toFixed(2);
    document.getElementById("rptMonthlyCost").textContent = "₹" + monthlyCost.toFixed(0);
    document.getElementById("rptYearlyCost").textContent = "₹" + yearlyCost.toFixed(0);
    document.getElementById("reportDate").textContent = "Generated on: " + new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

    // Build appliance table
    let tableHTML = `
      <tr>
        <th>Rank</th><th>Appliance</th><th>Power (W)</th>
        <th>Hrs/Day</th><th>Qty</th>
        <th>Daily (kWh)</th><th>Daily Cost (₹)</th><th>Monthly Cost (₹)</th>
      </tr>`;

    applianceList.forEach((item, i) => {
        let dailyItemCost = item.energy * 8;
        let monthlyItemCost = dailyItemCost * 30;
        let isTop = i === 0 ? 'style="background:rgba(255,152,0,0.12); font-weight:600;"' : '';
        tableHTML += `
          <tr ${isTop}>
            <td>#${i + 1}</td>
            <td>${item.appliance}</td>
            <td>${item.power}</td>
            <td>${item.hours}</td>
            <td>${item.qty}</td>
            <td>${item.energy.toFixed(3)}</td>
            <td>₹${dailyItemCost.toFixed(2)}</td>
            <td>₹${monthlyItemCost.toFixed(0)}</td>
          </tr>`;
    });

    document.getElementById("reportTable").innerHTML = tableHTML;

    // Top consumer callout
    if (applianceList.length > 0) {
        let top = applianceList[0];
        let topPercent = ((top.energy / total) * 100).toFixed(1);
        let topMonthly = (top.energy * 8 * 30).toFixed(0);
        document.getElementById("rptTopConsumer").innerHTML = `
          <span class="top-icon">⚠️</span>
          <div>
            <b>${top.appliance}</b> is your biggest energy consumer —
            <b>${topPercent}%</b> of total usage, costing approx <b>₹${topMonthly}/month</b>.
            Focus your savings efforts here first.
          </div>`;
    }

    // Top 3 tips in report
    let tips = [];
    applianceList.forEach(item => {
        let rules = tipRules[item.appliance];
        if (!rules) return;
        rules.forEach(rule => {
            if (rule.condition(item.hours, item.qty) && tips.length < 3) {
                tips.push(rule.tip(item.hours, item.qty, item.energy * 8));
            }
        });
    });
    let gi = 0;
    while (tips.length < 3 && gi < generalTips.length) tips.push(generalTips[gi++]);

    document.getElementById("rptTips").innerHTML = tips.slice(0, 3)
        .map((t, i) => `<div class="report-tip-item"><b>${i + 1}.</b> ${t}</div>`)
        .join("");

    document.getElementById("reportSection").style.display = "block";
    document.getElementById("reportSection").scrollIntoView({ behavior: "smooth", block: "start" });
}

function printReport() {
    window.print();
}

// ─── Chart ────────────────────────────────────────────────────────────────────

let chart;

function generateChart(labels, values) {
    if (chart) chart.destroy();
    const ctx = document.getElementById("energyChart");
    chart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{ data: values }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true
        }
    });
}

// ─── LocalStorage ─────────────────────────────────────────────────────────────

function saveData() {
    let rows = document.querySelectorAll("#applianceTable tr");
    let data = [];
    rows.forEach((row, index) => {
        if (index === 0) return;
        let inputs = row.querySelectorAll("input");
        let appliance = row.querySelector("select")?.value;
        if (inputs.length < 3) return;
        data.push({ appliance, power: inputs[0].value, hours: inputs[1].value, qty: inputs[2].value });
    });
    localStorage.setItem("energyData", JSON.stringify(data));
}

window.onload = function () {
    let saved = JSON.parse(localStorage.getItem("energyData")) || [];
    saved.forEach(item => {
        addRow();
        let lastRow = document.querySelector("#applianceTable tr:last-child");
        let select = lastRow.querySelector("select");
        select.value = item.appliance;
        updatePower(select);
        let inputs = lastRow.querySelectorAll("input");
        inputs[1].value = item.hours;
        inputs[2].value = item.qty;
    });
};

// ─── Theme ────────────────────────────────────────────────────────────────────

function toggleTheme() {
    document.body.classList.toggle("dark");
    let btn = document.getElementById("themeBtn");
    btn.innerText = document.body.classList.contains("dark") ? "☀️" : "🌙";
}

// ─── About Tool ────────────────────────────────────────────────────────────────────
function toggleAbout() {
    let section = document.getElementById("aboutSection");
    let isHidden = section.style.display === "none";
    section.style.display = isHidden ? "block" : "none";
    if (isHidden) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}