// letters.js — Letter registration system with daily tracking

const fromInput = document.getElementById("fromWhom");
const letterCountInput = document.getElementById("letterCount");
const companyInput = document.getElementById("companyName");
const receiverInput = document.getElementById("personName");
const phoneInput = document.getElementById("phone");

const clockInBtn = document.getElementById("clockInBtn");
const recordsBody = document.getElementById("recordsBody");
const daySelector = document.getElementById("daySelector");

// Get today's date (YYYY-MM-DD)
const today = new Date().toISOString().split("T")[0];

// Load previous records
let allDays = JSON.parse(localStorage.getItem("dailyLetterRecords")) || {};

const toggleDeleteBtn = document.getElementById("toggleDeleteBtn");
let showDelete = false; // by default, hide delete buttons


// Ensure today's date exists
if (!allDays[today]) allDays[today] = [];
let currentDate = today;

// Save data
function saveAll() {
  localStorage.setItem("dailyLetterRecords", JSON.stringify(allDays));
}

// Escape text safely
function escapeHTML(str) {
  return String(str).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
}

// Render date dropdown
function renderDayOptions() {
  const dates = Object.keys(allDays).sort((a, b) => b.localeCompare(a));
  daySelector.innerHTML = "";

  const todayDate = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  dates.forEach((d) => {
    const opt = document.createElement("option");
    opt.value = d;
    if (d === todayDate) opt.textContent = `${d} (Today)`;
    else if (d === yesterday) opt.textContent = `${d} (Yesterday)`;
    else opt.textContent = d;
    daySelector.appendChild(opt);
  });
  daySelector.value = currentDate;
}

// Render table
function renderTable() {
  const records = allDays[currentDate] || [];
  recordsBody.innerHTML = "";

  if (records.length === 0) {
    recordsBody.innerHTML = `<tr><td colspan="7">No records for ${currentDate}.</td></tr>`;
    return;
  }

  records.forEach((r, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHTML(r.from)}</td>
      <td>${escapeHTML(r.count)}</td>
      <td>${escapeHTML(r.company)}</td>
      <td>${escapeHTML(r.receiver)}</td>
      <td>${escapeHTML(r.phone)}</td>
      <td>${r.timeIn}</td>
      <td>
        ${
          !r.delivered
            ? `<button class="deliverBtn" data-index="${i}">Mark Delivered</button>`
            : `<button disabled style="background:#ccc;color:#333;">Delivered</button>`
        }
        ${
            showDelete
            ? `<button class="deleteBtn" data-index=${i}>Delete </button>`
            : ""
        }
      </td>
    `;
    recordsBody.appendChild(tr);
  });

  // Mark delivered
  document.querySelectorAll(".deliverBtn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const i = Number(e.currentTarget.dataset.index);
      allDays[currentDate][i].delivered = true;
      saveAll();
      renderTable();
      alert(`Letter marked as delivered.`);
    });
  });

  // Delete record
  document.querySelectorAll(".deleteBtn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const i = Number(e.currentTarget.dataset.index);
      if (confirm("Delete this record?")) {
        allDays[currentDate].splice(i, 1);
        saveAll();
        renderTable();
      }
    });
  });
}

// Add new letter
clockInBtn.addEventListener("click", () => {
  const from = fromInput.value.trim();
  const count = letterCountInput.value.trim();
  const company = companyInput.value.trim();
  const receiver = receiverInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!from || !count || !company || !receiver || !phone) {
    alert("Please fill all fields!");
    return;
  }

  const timeIn = new Date().toLocaleTimeString();
  allDays[today].push({
    from,
    count,
    company,
    receiver,
    phone,
    timeIn,
    delivered: false,
  });
  saveAll();
  renderDayOptions();
  renderTable();

  alert("Letter recorded successfully!");
  fromInput.value = companyInput.value = receiverInput.value = phoneInput.value = "";
  letterCountInput.value = "1";
});

// Change viewed day
daySelector.addEventListener("change", () => {
  currentDate = daySelector.value;
  renderTable();
});

//--- Export the selected date ---
const exportCsvBtn = document.getElementById("exportCsvBtn");

exportCsvBtn.addEventListener("click", () => {
  if (!daySelector) {
    alert("Date selector not found");
    return;
  }

  const selectedDate = daySelector.value;
  const records = allDays[selectedDate] || [];

  if (!records.length) {
    alert(`No record found for ${selectedDate}!`);
      return;
    }

// ---- Header-----
let csvContent = "From ,Receiver,Company,Time In,Delivered\n";

// Record for the day selected--
records.forEach(r => {
  const from = r.from ? r.from.replace(/,/g, " ") : "";
  const count = r.count || "";
  const company = r.company ? r.company.replace(/,/g, " ") : "";
  const receiver = r.receiver ? r.receiver.replace(/,/g, " ") : "";
  const phone = r.phone || "";
  const timeIn = r.timeIn || "";
  const delivered = r.delivered ? "Yes" : "No";
  csvContent += `${from},${count},${company},${receiver},${phone},${timeIn},${delivered}\n`;
});

//---Create and Download----
const blob = new Blob([csvContent],{type: "text/csv;charset=utf-8;"});
const url = URL.createObjectURL(blob);
const link = document.createElement("a");
link.href = url;
link.download = `letters_records_${selectedDate}.csv`;
document.body.appendChild(link);
link.click();
document.body.removeChild(link);
});

// Initialize
renderDayOptions();
renderTable();
toggleDeleteBtn.addEventListener("click", () => {
  showDelete = !showDelete;
  toggleDeleteBtn.textContent = showDelete ? "Disable Editing" : "Enable Editing";
  renderTable();
});

