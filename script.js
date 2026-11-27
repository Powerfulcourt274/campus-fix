/* Campus Fix - script.js (used by all 5 pages)
   All issues are kept in one array, saved in localStorage,
   and the page is redrawn after every change. */

// ---------- DATA ----------
var KEY = "campusFixIssues_v2";
localStorage.removeItem("campusFixIssues"); // removes old demo data

// Load saved issues, or use these 4 the first time
var issues = JSON.parse(localStorage.getItem(KEY)) || [
  { id: 4, name: "Neeraj Kumar", rollNo: "", location: "C11 Hostel", category: "Plumbing", priority: "High", status: "Pending", date: "2026-11-26", description: "Water leakage reported in C11 Hostel." },
  { id: 3, name: "Ayush Dey", rollNo: "", location: "Whole campus", category: "Internet/Wi-Fi", priority: "High", status: "Pending", date: "2026-11-26", description: "Wi-Fi is not working properly across the whole campus." },
  { id: 2, name: "Ayushman Kumar", rollNo: "", location: "Mess", category: "Other", priority: "Medium", status: "Pending", date: "2026-11-26", description: "Food is being wasted in the mess." },
  { id: 1, name: "Kartik", rollNo: "", location: "Campus", category: "Other", priority: "Low", status: "Pending", date: "2026-11-26", description: "Cleaning is needed across the campus." }
];

function save() {
  localStorage.setItem(KEY, JSON.stringify(issues)); // array -> text
}

// ---------- HELPERS ----------
function get(id) { return document.getElementById(id); }

function setText(id, text) { if (get(id)) get(id).textContent = text; }

// Stops typed text from being treated as HTML
function safe(text) { return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

// "In Progress" -> "in-progress" (for CSS class names)
function cssName(text) { return text.toLowerCase().replace(" ", "-"); }

// How many issues have this value? Example: count("status", "Pending")
function count(field, value) {
  return issues.filter(function (i) { return i[field] == value; }).length;
}

// Issues sorted newest first
function newest() {
  return issues.slice().sort(function (a, b) { return b.id - a.id; });
}

// ---------- ICONS (small SVG drawings for each category) ----------
var paths = {
  "Electrical": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  "Plumbing": '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  "Internet/Wi-Fi": '<path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1"/>',
  "Furniture": '<path d="M7 3h10v8H7z"/><path d="M5 11h14v3H5z"/><path d="M7 14v7M17 14v7"/>',
  "Other": '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>'
};

function getIcon(category) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths[category] + '</svg>';
}

// ---------- ISSUE CARD ----------
// Builds one card. buttons = true adds the status dropdown and Delete button
function makeCard(issue, buttons) {
  var statuses = ["Pending", "In Progress", "Resolved"];
  var stage = statuses.indexOf(issue.status); // 0, 1 or 2

  // Progress bars: the first (stage + 1) are filled
  var steps = ["Reported", "In progress", "Resolved"];
  var tracker = "";
  for (var i = 0; i < 3; i++) {
    tracker += '<li class="' + (i <= stage ? "done" : "") + '">' + steps[i] + '</li>';
  }

  var controls = "";
  if (buttons) {
    var options = "";
    for (var j = 0; j < 3; j++) {
      options += "<option" + (statuses[j] == issue.status ? " selected" : "") + ">" + statuses[j] + "</option>";
    }
    controls = '<div class="card-actions"><select onchange="changeStatus(' + issue.id + ', this.value)">' + options + '</select>' +
               '<button class="btn-delete" onclick="deleteIssue(' + issue.id + ')">Delete</button></div>';
  }

  var roll = issue.rollNo ? " (" + safe(issue.rollNo) + ")" : ""; // show roll no. only if typed

  return '<article class="card issue-card card-' + cssName(issue.status) + '">' +
    '<div class="card-top">' +
      '<div class="card-title"><span class="icon">' + getIcon(issue.category) + '</span><h3>' + safe(issue.location) + '</h3></div>' +
      '<div class="badges"><span class="badge priority-' + cssName(issue.priority) + '">' + issue.priority + ' priority</span>' +
      '<span class="badge status-' + cssName(issue.status) + '">' + issue.status + '</span></div>' +
    '</div>' +
    '<span class="badge badge-category">' + safe(issue.category) + '</span>' +
    '<p>' + safe(issue.description) + '</p>' +
    '<ol class="tracker">' + tracker + '</ol>' +
    '<p class="meta">Reported by <strong>' + safe(issue.name) + '</strong>' + roll + ' on ' + issue.date + '</p>' +
    controls + '</article>';
}

// ---------- ADMIN LOGIN ----------
// Only the admin can change a status or delete an issue. Everyone else can only view.
var ADMIN_PASSWORD = "campusfix@2026"; // CHANGE THIS to your own password

// Is the admin logged in? (remembered until the browser tab is closed)
function isAdmin() {
  try { return sessionStorage.getItem("campusFixAdmin") == "yes"; } catch (e) { return false; }
}

function login() {
  if (get("admin-password").value != ADMIN_PASSWORD) {
    get("admin-error").textContent = "Wrong password";
    return;
  }
  try { sessionStorage.setItem("campusFixAdmin", "yes"); } catch (e) {}
  showPage();
}

function logout() {
  try { sessionStorage.removeItem("campusFixAdmin"); } catch (e) {}
  showPage();
}

// Shows the login box (visitors) or the "Admin mode" bar (admin) on the All Issues page
function showAdminBar() {
  var bar = get("admin-bar");
  if (!bar) return;
  if (isAdmin()) {
    bar.innerHTML = '<span>Admin mode is on: you can change the status or delete issues.</span>' +
                    '<button class="btn btn-primary" onclick="logout()">Log out</button>';
  } else {
    bar.innerHTML = '<input type="password" id="admin-password" placeholder="Admin password" onkeydown="if (event.key == \'Enter\') login()">' +
                    '<button class="btn btn-primary" onclick="login()">Admin login</button>' +
                    '<small class="error" id="admin-error"></small>';
  }
}

// ---------- ALL ISSUES PAGE ----------
// Shows the cards that match the search box and both filters
function showAllIssues() {
  var box = get("issue-list");
  if (!box) return; // this page has no issue list

  var word = get("search").value.trim().toLowerCase();
  var category = get("filter-category").value;
  var status = get("filter-status").value;

  var list = newest().filter(function (i) {
    var text = (i.description + " " + i.location + " " + i.name + " " + i.category).toLowerCase();
    return text.indexOf(word) != -1 && (category == "All" || i.category == category) && (status == "All" || i.status == status);
  });

  box.innerHTML = list.map(function (i) { return makeCard(i, isAdmin()); }).join("");
  get("empty-message").hidden = list.length > 0; // show message when nothing matches
}

// Status dropdown on a card
function changeStatus(id, newStatus) {
  if (!isAdmin()) return; // only the admin can do this
  issues.forEach(function (i) { if (i.id == id) i.status = newStatus; });
  save();
  showPage();
}

// Delete button on a card
function deleteIssue(id) {
  if (!isAdmin()) return; // only the admin can do this
  if (!confirm("Delete this issue permanently?")) return;
  issues = issues.filter(function (i) { return i.id != id; }); // keep all except this one
  save();
  showPage();
}

// ---------- REPORT PAGE ----------
var fields = ["name", "rollNo", "location", "category", "priority", "description"];

// Checks every field; returns true only if all are correct
function validate() {
  var ok = true;
  fields.forEach(function (id) {
    var value = get(id).value.trim();
    var message = "";
    if (value == "") message = "This field is required.";
    else if (id == "name" && value.length < 3) message = "Enter at least 3 characters.";
    else if (id == "rollNo" && value.length < 4) message = "Enter at least 4 characters.";
    else if (id == "description" && value.length < 10) message = "Describe the issue in at least 10 characters.";

    get(id + "-error").textContent = message;
    get(id).classList.toggle("invalid", message != ""); // red border if there is an error
    if (message != "") ok = false;
  });
  return ok;
}

// Runs when the form is submitted ("return false" stops the page reload)
function submitReport() {
  if (!validate()) return false;

  var issue = { id: Date.now(), status: "Pending", date: new Date().toISOString().slice(0, 10) };
  fields.forEach(function (id) {
    issue[id] = get(id).value.trim(); // copy each field into the new issue
    get(id).value = "";               // and clear the form
  });

  issues.push(issue);
  save();
  get("form-message").innerHTML = 'Report submitted. <a href="issues.html">See it in All Issues</a>';
  return false;
}

// ---------- STATS PAGE ----------
// Draws one bar chart
function showBars(boxId, labels, field, colours) {
  var box = get(boxId);
  if (!box) return;

  var max = 1; // biggest count = full-width bar
  labels.forEach(function (l) { max = Math.max(max, count(field, l)); });

  box.innerHTML = labels.map(function (l) {
    var n = count(field, l);
    return '<div class="bar-row"><span>' + l + '</span><div class="bar"><i style="width:' + n / max * 100 + '%; background:' + (colours[l] || "#1f5fd6") + '"></i></div><b>' + n + '</b></div>';
  }).join("");
}

function showStats() {
  if (!get("donut")) return;

  // Resolution rate = resolved / total
  var percent = issues.length ? Math.round(count("status", "Resolved") / issues.length * 100) : 0;
  get("donut").style.background = "conic-gradient(#15803d " + percent + "%, #e8f1ff 0)";
  setText("donut-text", percent + "%");

  showBars("bars-status", ["Pending", "In Progress", "Resolved"], "status", { "Pending": "#f5a524", "In Progress": "#1f5fd6", "Resolved": "#15803d" });
  showBars("bars-category", ["Electrical", "Plumbing", "Internet/Wi-Fi", "Furniture", "Other"], "category", {});
  showBars("bars-priority", ["High", "Medium", "Low"], "priority", { "High": "#b91c1c", "Medium": "#ca8a04", "Low": "#16a34a" });
}

// ---------- START ----------
// Redraws everything that exists on the current page
function showPage() {
  // Counters (home and stats pages)
  setText("total", issues.length);
  setText("pending", count("status", "Pending"));
  setText("progress", count("status", "In Progress"));
  setText("resolved", count("status", "Resolved"));

  // Latest 3 issues (home page)
  if (get("recent-list")) {
    get("recent-list").innerHTML = newest().slice(0, 3).map(function (i) { return makeCard(i, false); }).join("");
  }

  showAdminBar();
  showAllIssues();
  showStats();
}

// Fill the icons on the home page (<span data-icon="Plumbing">)
document.querySelectorAll("[data-icon]").forEach(function (span) {
  span.innerHTML = getIcon(span.getAttribute("data-icon"));
});

save();
showPage();
