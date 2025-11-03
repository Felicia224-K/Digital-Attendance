// Daily attendance log with date selector (each day saved separately)

const nameInput = document.getElementById('nameInput');
const clockInBtn = document.getElementById('clockInBtn');
const clockOutBtn = document.getElementById('clockOutBtn');
const recordsBody = document.getElementById('recordsBody');
const daySelector = document.getElementById('daySelector');



// Get today's date (YYYY-MM-DD)
const today = new Date().toISOString().split('T')[0];

// Load stored data or empty object
let allDays = JSON.parse(localStorage.getItem('dailyWorkerRecords')) || {};
function saveAll() {
  localStorage.setItem("dailyWorkerRecords", JSON.stringify(allDays));
}


// Ensure today's array exists
if (!allDays[today]) allDays[today] = [];

// Active date to display
let currentDate = today;

const toggleDeleteBtn = document.getElementById("toggleDeleteBtn");
let showDelete = false; // by default, hide delete buttons

// --- Functions ---

function renderTable() {
  const records = allDays[currentDate] || [];
  recordsBody.innerHTML = "";
  if (records.length === 0) {
    recordsBody.innerHTML = `<tr><td colspan="4">No records for ${currentDate}.</td></tr>`;
    return;
  }

  records.forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(r.name)}</td>
      <td>${r.timeIn || "-"}</td>
      <td>${r.timeOut || "-"}</td>
      <td>
  ${
    showDelete
      ? `<button type="button" data-index="${i}" class="deleteBtn">Delete</button>`
      : ""
  }
  ${
    !r.timeOut
      ? `<button type="button" class="clockOutBtn" data-index="${i}">Clock Out</button>`
      : `<button disabled style="background:#ccc;color:#333;">Done</button>`
  }
</td>
    `;
    recordsBody.appendChild(tr);
  });

  // Add delete actions
  document.querySelectorAll('.deleteBtn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = Number(e.currentTarget.dataset.index);
      if (confirm("Delete this record?")) {
        allDays[currentDate].splice(i, 1);
        saveAll();
        renderTable();
      }
    });
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Clock In
clockInBtn.addEventListener('click', () => {
  const name = nameInput.value.trim();
  if (!name) return alert("Please enter your name!");

 const records = allDays[today];
  const existing = records.find(r => r.name === name && !r.timeOut);
  if (existing) return alert(`${name} is already clocked in!`); 

  const time = new Date().toLocaleTimeString();
  records.push({ name, timeIn: time, timeOut: null });
  saveAll();
  renderDayOptions();
  renderTable();
  alert(`${name} clocked in at ${time}`);
  nameInput.value = "";
});

// Clock Out
clockOutBtn.addEventListener('click', () => {
  const name = nameInput.value.trim();
  if (!name) return alert("Please enter your name!");

  const records = allDays[today];
  const rec = records.find(r => r.name === name && !r.timeOut);
  if (!rec) return alert(`${name} has not clocked in yet today!`);

  rec.timeOut = new Date().toLocaleTimeString();
  saveAll();
  renderTable();
  alert(`${name} clocked out at ${rec.timeOut}`);
  nameInput.value = "";
});

// Change selected day
daySelector.addEventListener('change', () => {
  currentDate = daySelector.value;
  renderTable();
});


function renderDayOptions() {
  const dates = Object.keys(allDays).sort((a, b) => b.localeCompare(a));
  daySelector.innerHTML = "";

  const todayDate = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  dates.forEach(d => {
    const opt = document.createElement("option");
    opt.value = d;

    if (d === todayDate) opt.textContent = `${d} (Today)`;
    else if (d === yesterday) opt.textContent = `${d} (Yesterday)`;
    else opt.textContent = d;

    daySelector.appendChild(opt);
  });

  daySelector.value = currentDate;
}

// --- Exporting to Excel---
const exportCsvBtn = document.getElementById("exportCsvBtn");

exportCsvBtn.addEventListener("click", () => {
  if (!daySelector) {
    alert("Date selector not found");
    return;
  }

  const selectedDate = daySelector.value;
  const records = allDays[selectedDate] || [];

  if (!records.length ) {
    alert(`No attendance records found for ${selectedDate}!`);
    return;
  }

//Excel header
  let csvContent = "Name,Time In,Time Out\n";

  //record for the day selected
  records.forEach(r => {
    const name = r.name ? r.name.replace(/,/g," ") : "" ;
    const timeIn = r.timeIn || "";
    const timeOut =r.timeOut || "";
    csvContent += `${name},${timeIn},${timeOut}\n`;
  });

  // Downloader and creation of the day selected
  const blob = new Blob([csvContent], {type : "text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `workers_attendance_${selectedDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
);


// --- Initialize ---
renderDayOptions();
renderTable();
toggleDeleteBtn.addEventListener("click", () => {
  showDelete = !showDelete;
  toggleDeleteBtn.textContent = showDelete ? "Disable Editing" : "Enable Editing";
  renderTable();
});

