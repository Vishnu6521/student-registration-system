// Student list saved in the browser (survives refresh)
(function () {
  var STORAGE_KEY = "studentRecords";

  var form = document.getElementById("student-form");
  var submitBtn = document.getElementById("submit-btn");
  var cancelBtn = document.getElementById("cancel-edit-btn");
  var feedback = document.getElementById("form-feedback");
  var nameInput = document.getElementById("student-name");
  var studentIdInput = document.getElementById("student-id");
  var emailInput = document.getElementById("email");
  var contactInput = document.getElementById("contact");
  var tbody = document.getElementById("records-body");
  var emptyState = document.getElementById("records-empty");
  var table = document.querySelector(".records-table");
  var tableWrapper = document.getElementById("records-table-wrapper");

  var records = [];
  var editingId = null;

  function newId() {
    return String(Date.now()) + "-" + Math.floor(Math.random() * 10000);
  }

  function loadRecords() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeRecord).filter(function (r) {
        if (!r || !r.id) return false;
        return Object.keys(validate(r.name, r.studentId, r.email, r.contact)).length === 0;
      });
    } catch (e) {
      return [];
    }
  }

  function normalizeRecord(entry) {
    if (!entry || typeof entry !== "object") return null;
    return {
      id: String(entry.id || ""),
      name: String(entry.name || "").trim(),
      studentId: String(entry.studentId || "").trim(),
      email: String(entry.email || "").trim(),
      contact: String(entry.contact || "").replace(/\D/g, ""),
    };
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }

  function toggleTable() {
    var has = tbody.rows.length > 0;
    emptyState.hidden = has;
    table.hidden = !has;
    table.setAttribute("aria-hidden", String(!has));
    tableWrapper.hidden = !has;
  }

  function clearInvalid() {
    [nameInput, studentIdInput, emailInput, contactInput].forEach(function (el) {
      el.removeAttribute("aria-invalid");
    });
  }

  function hideErrors() {
    feedback.hidden = true;
    feedback.innerHTML = "";
  }

  function showErrors(err) {
    var keys = Object.keys(err);
    if (!keys.length) {
      hideErrors();
      return;
    }

    var ids = {
      studentName: "student-name",
      studentId: "student-id",
      email: "email",
      contact: "contact",
    };

    var ul = document.createElement("ul");
    keys.forEach(function (k) {
      var li = document.createElement("li");
      li.textContent = err[k];
      ul.appendChild(li);
      if (ids[k]) document.getElementById(ids[k]).setAttribute("aria-invalid", "true");
    });
    feedback.innerHTML = "";
    feedback.appendChild(ul);
    feedback.hidden = false;
  }

  function validate(name, studentId, email, contactDigits) {
    var err = {};

    if (!name) err.studentName = "Student name is required.";
    else if (!/^[a-zA-Z\s'-]+$/.test(name)) {
      err.studentName = "Use letters, spaces, apostrophes, or hyphens only.";
    }

    if (!studentId) err.studentId = "Student ID is required.";
    else if (!/^\d+$/.test(studentId)) err.studentId = "Student ID: numbers only.";

    if (!email) err.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) err.email = "Enter a valid email.";

    if (!contactDigits) err.contact = "Contact number is required.";
    else if (!/^\d+$/.test(contactDigits)) err.contact = "Contact: numbers only.";
    else if (contactDigits.length < 10) err.contact = "Contact needs at least 10 digits.";

    return err;
  }

  function addCell(row, label, text) {
    var td = document.createElement("td");
    td.setAttribute("data-label", label);
    td.textContent = text;
    row.appendChild(td);
  }

  function addActions(row, rec) {
    var td = document.createElement("td");
    td.className = "col-actions";
    td.setAttribute("data-label", "Actions");

    var wrap = document.createElement("div");
    wrap.className = "action-group";

    var edit = document.createElement("button");
    edit.type = "button";
    edit.className = "btn-table btn-edit";
    edit.textContent = "Edit";
    edit.addEventListener("click", function () {
      startEdit(rec);
    });

    var del = document.createElement("button");
    del.type = "button";
    del.className = "btn-table btn-delete";
    del.textContent = "Delete";
    del.addEventListener("click", function () {
      remove(rec.id);
    });

    wrap.appendChild(edit);
    wrap.appendChild(del);
    td.appendChild(wrap);
    row.appendChild(td);
  }

  function drawTable() {
    tbody.innerHTML = "";
    records.forEach(function (rec) {
      var tr = document.createElement("tr");
      tr.dataset.recordId = rec.id;
      addCell(tr, "Student name", rec.name);
      addCell(tr, "Student ID", rec.studentId);
      addCell(tr, "Email ID", rec.email);
      addCell(tr, "Contact No.", rec.contact);
      addActions(tr, rec);
      tbody.appendChild(tr);
    });
    toggleTable();
    // Let the browser lay out, then size the scroll area
    requestAnimationFrame(function () {
      requestAnimationFrame(updateScroll);
    });
  }

  function updateScroll() {
    if (!tableWrapper) return;
    if (tableWrapper.hidden) {
      tableWrapper.style.maxHeight = "";
      tableWrapper.style.overflowY = "";
      tableWrapper.classList.remove("records-scroll-active");
      return;
    }

    var cap = Math.min(Math.round(window.innerHeight * 0.5), 400);
    tableWrapper.style.maxHeight = "none";
    tableWrapper.style.overflowY = "visible";

    if (table.offsetHeight > cap) {
      tableWrapper.style.maxHeight = cap + "px";
      tableWrapper.style.overflowY = "auto";
      tableWrapper.classList.add("records-scroll-active");
    } else {
      tableWrapper.style.maxHeight = "";
      tableWrapper.style.overflowY = "";
      tableWrapper.classList.remove("records-scroll-active");
    }
  }

  function refresh() {
    save();
    drawTable();
  }

  function resetForm() {
    form.reset();
    editingId = null;
    submitBtn.textContent = "Submit registration";
    cancelBtn.hidden = true;
    hideErrors();
    clearInvalid();
  }

  function startEdit(rec) {
    editingId = rec.id;
    nameInput.value = rec.name;
    studentIdInput.value = rec.studentId;
    emailInput.value = rec.email;
    contactInput.value = rec.contact;
    submitBtn.textContent = "Update student";
    cancelBtn.hidden = false;
    hideErrors();
    clearInvalid();
    document.getElementById("register").scrollIntoView({ behavior: "smooth", block: "start" });
    nameInput.focus();
  }

  function remove(id) {
    if (!confirm("Delete this student?")) return;
    records = records.filter(function (r) {
      return r.id !== id;
    });
    if (editingId === id) resetForm();
    refresh();
  }

  nameInput.addEventListener("input", function () {
    this.value = this.value.replace(/[^a-zA-Z\s'-]/g, "");
  });
  studentIdInput.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "");
  });
  contactInput.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "");
  });

  cancelBtn.addEventListener("click", function () {
    resetForm();
    nameInput.focus();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearInvalid();

    var name = nameInput.value.trim();
    var studentId = studentIdInput.value.trim();
    var email = emailInput.value.trim().replace(/\s/g, "");
    var contact = contactInput.value.trim();

    var err = validate(name, studentId, email, contact);
    if (Object.keys(err).length) {
      showErrors(err);
      return;
    }
    hideErrors();

    if (editingId) {
      var i = records.findIndex(function (r) {
        return r.id === editingId;
      });
      if (i === -1) {
        resetForm();
        refresh();
        return;
      }
      records[i] = { id: editingId, name: name, studentId: studentId, email: email, contact: contact };
    } else {
      records.push({ id: newId(), name: name, studentId: studentId, email: email, contact: contact });
    }

    refresh();
    resetForm();
    nameInput.focus();
  });

  window.addEventListener("resize", function () {
    requestAnimationFrame(updateScroll);
  });

  records = loadRecords();
  save();
  drawTable();
})();
