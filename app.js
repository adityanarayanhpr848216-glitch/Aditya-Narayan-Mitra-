const STORAGE_KEY = "campusly.students.v1";

const starterStudents = [
  { id: "s-001", name: "Olivia Chen", studentId: "STU-2025-001", email: "olivia.chen@school.edu", course: "Computer Science", year: "3rd Year", gpa: 3.92, status: "Active" },
  { id: "s-002", name: "Noah Williams", studentId: "STU-2025-002", email: "noah.williams@school.edu", course: "Business Administration", year: "2nd Year", gpa: 3.65, status: "Active" },
  { id: "s-003", name: "Amara Okafor", studentId: "STU-2025-003", email: "amara.okafor@school.edu", course: "Psychology", year: "4th Year", gpa: 3.81, status: "Active" },
  { id: "s-004", name: "Ethan Patel", studentId: "STU-2025-004", email: "ethan.patel@school.edu", course: "Computer Science", year: "1st Year", gpa: 3.48, status: "On leave" },
  { id: "s-005", name: "Sofia Ramirez", studentId: "STU-2025-005", email: "sofia.ramirez@school.edu", course: "Biology", year: "3rd Year", gpa: 3.74, status: "Active" },
  { id: "s-006", name: "Liam O'Connor", studentId: "STU-2025-006", email: "liam.oconnor@school.edu", course: "Business Administration", year: "Graduate", gpa: 3.88, status: "Graduated" },
  { id: "s-007", name: "Maya Johnson", studentId: "STU-2025-007", email: "maya.johnson@school.edu", course: "Psychology", year: "2nd Year", gpa: 3.56, status: "Active" },
  { id: "s-008", name: "Lucas Kim", studentId: "STU-2025-008", email: "lucas.kim@school.edu", course: "Biology", year: "4th Year", gpa: 3.97, status: "Active" }
];

const avatarColors = [
  ["#e8edff", "#596bc7"],
  ["#fcece5", "#c4775e"],
  ["#e5f4ed", "#4d9479"],
  ["#f0eafa", "#866bb1"],
  ["#fff1dc", "#b6823e"],
  ["#e5f1f5", "#538498"]
];

const rows = document.querySelector("#student-rows");
const searchInput = document.querySelector("#search-input");
const courseFilter = document.querySelector("#course-filter");
const statusFilter = document.querySelector("#status-filter");
const studentDialog = document.querySelector("#student-dialog");
const studentForm = document.querySelector("#student-form");
const toastRegion = document.querySelector("#toast-region");
let students = loadStudents();
let editingId = null;

function loadStudents() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return starterStudents.map((student) => ({ ...student }));
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Saved student data is not a list.");
    return parsed;
  } catch (error) {
    console.error("Could not load student records from browser storage.", error);
    return starterStudents.map((student) => ({ ...student }));
  }
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    return true;
  } catch (error) {
    console.error("Could not save student records to browser storage.", error);
    showToast("Couldn't save changes in this browser.", true);
    return false;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
}

function avatarStyle(name) {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  const [background, foreground] = avatarColors[Math.abs(hash) % avatarColors.length];
  return `background:${background};color:${foreground}`;
}

function getVisibleStudents() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const course = courseFilter.value;
  const status = statusFilter.value;
  return students.filter((student) => {
    const matchesSearch = !query || [student.name, student.studentId, student.email, student.course]
      .some((value) => String(value).toLocaleLowerCase().includes(query));
    return matchesSearch && (!course || student.course === course) && (!status || student.status === status);
  }).sort((a, b) => a.name.localeCompare(b.name));
}

function renderRows() {
  const visibleStudents = getVisibleStudents();
  rows.innerHTML = visibleStudents.map((student) => {
    const statusClass = student.status === "Active" ? "status-active" : student.status === "On leave" ? "status-leave" : "status-graduated";
    return `<tr>
      <td><div class="student-cell"><span class="avatar student-avatar" style="${avatarStyle(student.name)}">${escapeHtml(initials(student.name))}</span><span class="student-name"><strong>${escapeHtml(student.name)}</strong><small>${escapeHtml(student.email)}</small></span></div></td>
      <td class="student-id">${escapeHtml(student.studentId)}</td>
      <td class="course-name">${escapeHtml(student.course)}</td>
      <td class="year-label">${escapeHtml(student.year)}</td>
      <td class="gpa">${Number(student.gpa).toFixed(2)}</td>
      <td><span class="status-badge ${statusClass}">${escapeHtml(student.status)}</span></td>
      <td><div class="row-actions">
        <button class="row-action" type="button" data-action="edit" data-id="${escapeHtml(student.id)}" aria-label="Edit ${escapeHtml(student.name)}" title="Edit student"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20Z"/></svg></button>
        <button class="row-action delete" type="button" data-action="delete" data-id="${escapeHtml(student.id)}" aria-label="Delete ${escapeHtml(student.name)}" title="Delete student"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 13h11l1-13M9 7V4h6v3"/></svg></button>
      </div></td>
    </tr>`;
  }).join("");

  const isEmpty = visibleStudents.length === 0;
  document.querySelector("#empty-state").hidden = !isEmpty;
  document.querySelector("table").hidden = isEmpty;
  document.querySelector("#total-students").textContent = students.length;
  document.querySelector("#active-students").textContent = students.filter((student) => student.status === "Active").length;
  document.querySelector("#program-count").textContent = new Set(students.map((student) => student.course)).size;
  const average = students.length ? students.reduce((sum, student) => sum + Number(student.gpa), 0) / students.length : null;
  document.querySelector("#average-gpa").textContent = average === null ? "—" : average.toFixed(2);
  document.querySelector("#nav-count").textContent = students.length;
  document.querySelector("#record-count").textContent = `${visibleStudents.length} ${visibleStudents.length === 1 ? "student" : "students"}`;
  document.querySelector("#results-label").textContent = isEmpty
    ? "No students to show"
    : `Showing ${visibleStudents.length} of ${students.length} ${students.length === 1 ? "student" : "students"}`;
}

function refreshCourses() {
  const currentValue = courseFilter.value;
  const courses = [...new Set(students.map((student) => student.course))].sort((a, b) => a.localeCompare(b));
  courseFilter.innerHTML = `<option value="">All courses</option>${courses.map((course) => `<option value="${escapeHtml(course)}">${escapeHtml(course)}</option>`).join("")}`;
  if (courses.includes(currentValue)) courseFilter.value = currentValue;
  document.querySelector("#course-suggestions").innerHTML = courses.map((course) => `<option value="${escapeHtml(course)}"></option>`).join("");
}

function render() {
  refreshCourses();
  renderRows();
}

function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", isError ? "alert" : "status");
  toast.innerHTML = `<span class="toast-mark" style="${isError ? "background:#fff0ef;color:#d36d66" : ""}">${isError ? "!" : "✓"}</span><span>${escapeHtml(message)}</span>`;
  toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function clearErrors() {
  studentForm.querySelectorAll(".field-error").forEach((error) => { error.textContent = ""; });
  studentForm.querySelectorAll("[aria-invalid='true']").forEach((field) => field.removeAttribute("aria-invalid"));
}

function openDialog(student = null) {
  editingId = student ? student.id : null;
  studentForm.reset();
  clearErrors();
  document.querySelector("#dialog-title").textContent = student ? "Edit student" : "Add a student";
  document.querySelector("#save-student-button").textContent = student ? "Save changes" : "Add student";
  if (student) {
    for (const [field, value] of Object.entries(student)) {
      if (field !== "id" && studentForm.elements[field]) studentForm.elements[field].value = value;
    }
  } else {
    studentForm.elements.status.value = "Active";
  }
  studentDialog.showModal();
  studentForm.elements.name.focus();
}

function validateForm(formData) {
  const values = Object.fromEntries(formData.entries());
  const errors = {};
  for (const field of ["name", "studentId", "email", "course", "year", "gpa", "status"]) {
    if (!String(values[field] || "").trim()) errors[field] = "This field is required.";
  }
  if (values.email && !studentForm.elements.email.validity.valid) errors.email = "Enter a valid email address.";
  if (values.gpa && (!Number.isFinite(Number(values.gpa)) || Number(values.gpa) < 0 || Number(values.gpa) > 4)) {
    errors.gpa = "Enter a GPA between 0.00 and 4.00.";
  }
  const duplicateId = students.some((student) => student.studentId.trim().toLocaleLowerCase() === String(values.studentId).trim().toLocaleLowerCase() && student.id !== editingId);
  if (values.studentId && duplicateId) errors.studentId = "This student ID is already in use.";
  const duplicateEmail = students.some((student) => student.email.trim().toLocaleLowerCase() === String(values.email).trim().toLocaleLowerCase() && student.id !== editingId);
  if (values.email && duplicateEmail) errors.email = "This email address is already in use.";

  for (const [field, message] of Object.entries(errors)) {
    studentForm.elements[field].setAttribute("aria-invalid", "true");
    studentForm.querySelector(`[data-error="${field}"]`).textContent = message;
  }
  if (Object.keys(errors).length) studentForm.querySelector("[aria-invalid='true']").focus();
  return Object.keys(errors).length ? null : values;
}

document.querySelector("#add-student-button").addEventListener("click", () => openDialog());
document.querySelector("#empty-add-button").addEventListener("click", () => openDialog());
document.querySelector("#close-dialog-button").addEventListener("click", () => studentDialog.close());
document.querySelector("#cancel-dialog-button").addEventListener("click", () => studentDialog.close());

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();
  const values = validateForm(new FormData(studentForm));
  if (!values) return;

  const record = {
    id: editingId || (crypto.randomUUID ? crypto.randomUUID() : `student-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    name: values.name.trim(),
    studentId: values.studentId.trim(),
    email: values.email.trim(),
    course: values.course.trim(),
    year: values.year,
    gpa: Number(values.gpa),
    status: values.status
  };
  const nextStudents = editingId
    ? students.map((student) => student.id === editingId ? record : student)
    : [...students, record];
  const previousStudents = students;
  students = nextStudents;
  if (!saveStudents()) {
    students = previousStudents;
    return;
  }
  studentDialog.close();
  render();
  showToast(editingId ? "Student details updated." : "Student added to your directory.");
});

rows.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find((record) => record.id === button.dataset.id);
  if (!student) return;
  if (button.dataset.action === "edit") {
    openDialog(student);
    return;
  }
  if (button.dataset.action === "delete" && window.confirm(`Remove ${student.name} from the student directory?`)) {
    const previousStudents = students;
    students = students.filter((record) => record.id !== student.id);
    if (!saveStudents()) {
      students = previousStudents;
      return;
    }
    render();
    showToast("Student removed from your directory.");
  }
});

searchInput.addEventListener("input", renderRows);
courseFilter.addEventListener("change", renderRows);
statusFilter.addEventListener("change", renderRows);

document.querySelector("#export-button").addEventListener("click", () => {
  if (!students.length) {
    showToast("There are no student records to export.", true);
    return;
  }
  const columns = ["Name", "Student ID", "Email", "Course", "Year", "GPA", "Status"];
  const records = [...students].sort((a, b) => a.name.localeCompare(b.name)).map((student) => [
    student.name, student.studentId, student.email, student.course, student.year, Number(student.gpa).toFixed(2), student.status
  ]);
  const csvCell = (value) => {
    const text = String(value);
    const safeText = /^[\t\r=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safeText.replace(/"/g, '""')}"`;
  };
  const csv = [columns, ...records].map((record) => record.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "campusly-students.csv";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Student directory exported as CSV.");
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLocaleLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && studentDialog.open) studentDialog.close();
});

render();
