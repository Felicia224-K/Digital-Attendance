// visitors.js — Visitor time log with Clock Out and Edit Mode (safe delete)

const nameInput = document.getElementById("visitorName");
const companyInput = document.getElementById("companyName");
const personInput = document.getElementById("personToVisit");
const contactInput = document.getElementById("contactNumber");

const clockInBtn = document.getElementById("clockInBtn");
const recordsBody = document.getElementById("recordsBody");
const daySelector = document.getElementById("daySelector");
const toggleDeleteBtn = document.getElementById("toggleDeleteBtn"); // Button from HTML

// ===== Setup daily storage =====
const today = new Date().toISOString().split("T")[0];
let allDays = JSON.parse(localStorage.getItem("dailyVisitorRecords")) || {};
if (!allDays[today]) allDays[today] = [];
let currentDate = today;

let showDelete = false; // hides delete buttons by default

// ===== Helpers =====
function saveAll() {
  localStorage.setItem("dailyVisitorRecords", JSON.stringify(allDays));
}

function escapeHTML(s) {
  return String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
}

function renderDayOptions() {
  const dates = Object.keys(allDays).sort((a, b) => b.localeCompare(a));
  daySelector.innerHTML = "";
  dates.forEach(d => {
    const opt = document.createElement("option");
    opt.value = d;
    opt.textContent = d === today ? `${d} (Today)` : d;
    daySelector.appendChild(opt);
  });
  daySelector.value = currentDate;
}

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
      <td>${escapeHTML(r.name)}</td>
      <td>${escapeHTML(r.phone)}</td>
      <td>${escapeHTML(r.company)}</td>
      <td>${escapeHTML(r.person)}</td>
      <td>${r.timeIn || "-"}</td>
      <td>${r.timeOut || "-"}</td>
      <td id="action-${i}">
        ${
          !r.timeOut
            ? `<button type="button" class="clockOutBtn" data-index="${i}">Clock Out</button>`
            : `<button disabled style="background:#ccc;color:#333;">Done</button>`
        }
        ${
          showDelete
            ? `<button type="button" class="deleteBtn" data-index="${i}" style="margin-left:6px;">Delete</button>`
            : ""
        }
      </td> `;
    recordsBody.appendChild(tr);
  });

  // Attach clock-out buttons
  document.querySelectorAll(".clockOutBtn").forEach(btn => {
    btn.addEventListener("click", e => {
      const index = Number(e.currentTarget.dataset.index);
      const record = allDays[currentDate][index];
      record.timeOut = new Date().toLocaleTimeString();
      saveAll();
      renderTable();
      alert(`${record.name} clocked out at ${record.timeOut}`);
    });
  });

  // Attach delete buttons (only visible in edit mode)
  document.querySelectorAll(".deleteBtn").forEach(btn => {
    btn.addEventListener("click", e => {
      const index = Number(e.currentTarget.dataset.index);
      const record = allDays[currentDate][index];
      const confirmDelete = confirm(`Delete record for ${record.name}?`);
      if (confirmDelete) {
        allDays[currentDate].splice(index, 1);
        saveAll();
        renderTable();
      }
    });
  });
}

// ===== Clock In =====
clockInBtn.addEventListener("click", () => {
  const name = nameInput.value.trim();
  const company = companyInput.value.trim();
  const person = personInput.value.trim();
  const phone = contactInput.value.trim();

  if (!name || !company || !person || !phone) {
    alert("Please fill all fields before clocking in!");
    return;
  }

  const records = allDays[today];
  const existing = records.find(r => r.name === name && !r.timeOut);
  if (existing) {
    alert(`${name} is already clocked in!`);
    return;
  }

  const time = new Date().toLocaleTimeString();
  records.push({ name, company, person, phone, timeIn: time, timeOut: null });
  saveAll();
  renderDayOptions();
  renderTable();
  alert(`${name} clocked in at ${time}`);
  nameInput.value = companyInput.value = personInput.value = contactInput.value = "";
});

// ===== Change viewed date =====
daySelector.addEventListener("change", () => {
  currentDate = daySelector.value;
  renderTable();
});

// ===== Toggle Delete Mode =====
toggleDeleteBtn.addEventListener("click", () => {
  showDelete = !showDelete;
  toggleDeleteBtn.textContent = showDelete ? "Disable Edit Mode" : "Enable Edit Mode";
  renderTable();
});

// === Export Selected Date to Excel / CSV ===
const exportCsvBtn = document.getElementById("exportCsvBtn");

exportCsvBtn.addEventListener("click", () => {
  if (!daySelector) {
    alert("Date selector not found!");
    return;
  }

  const selectedDate = daySelector.value;
  const records = allDays[selectedDate] || [];

  if (!records.length) {
    alert(`No visitor records found for ${selectedDate}!`);
    return;
  }

  // Create CSV header
  let csvContent = "Name,Phone,Company,Person To Visit,Time In,Time Out\n";

  // Add each record for the selected date
  records.forEach(r => {
    const name = r.name ? r.name.replace(/,/g, " ") : "";
    const phone = r.phone || "";
    const company = r.company ? r.company.replace(/,/g, " ") : "";
    const person = r.person ? r.person.replace(/,/g, " ") : "";
    const timeIn = r.timeIn || "";
    const timeOut = r.timeOut || "";
    csvContent += `${name},${phone},${company},${person},${timeIn},${timeOut}\n`;
  });

  // Create and download CSV file
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `visitors_records_${selectedDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});


// ===== Initialize =====
renderDayOptions();
renderTable();
