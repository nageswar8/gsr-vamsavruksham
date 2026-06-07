const STORAGE_KEY = "vamsavruksham-members";
const APP_KEY = "vamsavruksham-application";
const PAYMENT_KEY = "vamsavruksham-payment";

const form = document.querySelector("#familyForm");
const editId = document.querySelector("#editId");
const applicationNo = document.querySelector("#applicationNo");
const mobile = document.querySelector("#mobile");
const saveButton = document.querySelector("#saveButton");
const clearForm = document.querySelector("#clearForm");
const resetAll = document.querySelector("#resetAll");
const finalSubmit = document.querySelector("#finalSubmit");
const linkedTo = document.querySelector("#linkedTo");
const memberList = document.querySelector("#memberList");
const memberCount = document.querySelector("#memberCount");
const familyChart = document.querySelector("#familyChart");

let currentApplication = loadApplication();
let members = loadMembers();

applicationNo.value = currentApplication.applicationNo;
mobile.value = currentApplication.mobile || "";

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  currentApplication = {
    applicationNo: applicationNo.value,
    mobile: formData.get("mobile").trim(),
  };
  saveApplication();

  const id = editId.value || crypto.randomUUID();
  const member = {
    id,
    applicationNo: currentApplication.applicationNo,
    mobile: currentApplication.mobile,
    name: formData.get("name").trim(),
    age: formData.get("age"),
    gender: formData.get("gender"),
    status: formData.get("status"),
    relation: formData.get("relation"),
    generation: Number(formData.get("generation")),
    linkedTo: formData.get("linkedTo"),
  };

  if (!member.name) {
    return;
  }

  if (editId.value) {
    members = members.map((item) => item.id === id ? member : item);
  } else {
    members.push(member);
  }

  saveMembers();
  clearPayment();
  resetForm();
  render();
});

clearForm.addEventListener("click", resetForm);

resetAll.addEventListener("click", () => {
  if (!members.length || confirm("TOTAL NEW RESET cheyyala? All members delete avutharu.")) {
    members = [];
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(APP_KEY);
    localStorage.removeItem(PAYMENT_KEY);
    currentApplication = createApplication();
    saveApplication();
    resetForm();
    render();
  }
});

finalSubmit.addEventListener("click", () => {
  currentApplication.mobile = mobile.value.trim();
  saveApplication();

  if (!members.length) {
    alert("ముందుగా కనీసం ఒక family member add చేయండి.");
    return;
  }

  if (!/^\d{10}$/.test(currentApplication.mobile)) {
    alert("Please enter valid 10 digit mobile number.");
    mobile.focus();
    return;
  }

  window.location.href = "payment.html";
});

memberList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) {
    return;
  }

  if (button.dataset.action === "edit") {
    editMember(button.dataset.id);
  }

  if (button.dataset.action === "delete") {
    deleteMember(button.dataset.id);
  }
});

render();

function loadMembers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveMembers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
}

function resetForm() {
  form.reset();
  editId.value = "";
  applicationNo.value = currentApplication.applicationNo;
  mobile.value = currentApplication.mobile || "";
  saveButton.textContent = "ADD MEMBER";
  renderLinkOptions();
}

function render() {
  renderLinkOptions();
  renderMembers();
  renderChart(familyChart);
  memberCount.textContent = `${members.length} MEMBER${members.length === 1 ? "" : "S"}`;
}

function renderLinkOptions() {
  const currentValue = linkedTo.value;
  linkedTo.innerHTML = `<option value="">NO LINK</option>`;

  getSortedMembers()
    .filter((member) => member.id !== editId.value)
    .forEach((member) => {
      const option = document.createElement("option");
      option.value = member.id;
      option.textContent = `${member.name} - Generation ${member.generation}`;
      linkedTo.appendChild(option);
    });

  linkedTo.value = members.some((member) => member.id === currentValue) ? currentValue : "";
}

function renderMembers() {
  if (!members.length) {
    memberList.innerHTML = `<div class="empty-state">No members added. Application form lo first member add cheyyandi.</div>`;
    return;
  }

  memberList.innerHTML = "";
  getSortedMembers().forEach((member) => {
    memberList.appendChild(createMemberCard(member));
  });
}

function createMemberCard(member) {
  const linkedMember = members.find((item) => item.id === member.linkedTo);
  const card = document.createElement("article");
  card.className = "member-card";
  card.innerHTML = `
    <div class="member-title">
      <strong>${escapeHtml(member.name)}</strong>
      <span class="badge">GEN ${member.generation}</span>
    </div>
    <div class="member-meta">
      <span>AGE: ${escapeHtml(member.age)}</span>
      <span>${escapeHtml(member.gender)}</span>
      <span>${escapeHtml(member.status)}</span>
      <span>${escapeHtml(member.relation)}</span>
    </div>
    <div class="link-line">↳ ${linkedMember ? `${escapeHtml(member.relation)} of ${escapeHtml(linkedMember.name)}` : "No direction link"}</div>
    <div class="card-actions">
      <button type="button" data-action="edit" data-id="${member.id}">EDIT</button>
      <button type="button" data-action="delete" data-id="${member.id}">DELETE</button>
    </div>
  `;

  return card;
}

function renderChart(target) {
  if (!members.length) {
    target.innerHTML = `<div class="empty-state">Family chart members add చేసిన తర్వాత ఇక్కడ కనిపిస్తుంది.</div>`;
    return;
  }

  target.innerHTML = "";
  const generations = [...new Set(members.map((member) => member.generation))].sort((a, b) => a - b);

  generations.forEach((generation, index) => {
    const row = document.createElement("section");
    row.className = "generation-row";
    row.innerHTML = `<div class="generation-title">GENERATION ${generation}</div>`;

    const group = document.createElement("div");
    group.className = "generation-members";
    members
      .filter((member) => member.generation === generation)
      .sort((first, second) => first.name.localeCompare(second.name))
      .forEach((member, memberIndex) => {
        if (memberIndex > 0) {
          group.appendChild(createArrow("↔"));
        }
        group.appendChild(createChartPerson(member));
      });

    row.appendChild(group);
    target.appendChild(row);

    if (index < generations.length - 1) {
      const arrow = document.createElement("div");
      arrow.className = "chart-arrow";
      arrow.textContent = "↓";
      target.appendChild(arrow);
    }
  });
}

function createChartPerson(member) {
  const linkedMember = members.find((item) => item.id === member.linkedTo);
  const person = document.createElement("div");
  person.className = "chart-person";
  person.innerHTML = `
    <strong>${escapeHtml(member.name)}</strong>
    <span>${escapeHtml(member.relation)} ${linkedMember ? `→ ${escapeHtml(linkedMember.name)}` : ""}</span>
    <span>Age ${escapeHtml(member.age)} | ${escapeHtml(member.status)}</span>
  `;

  return person;
}

function createArrow(mark) {
  const arrow = document.createElement("span");
  arrow.className = "chart-arrow";
  arrow.textContent = mark;
  return arrow;
}

function editMember(id) {
  const member = members.find((item) => item.id === id);
  if (!member) {
    return;
  }

  editId.value = member.id;
  applicationNo.value = member.applicationNo || currentApplication.applicationNo;
  mobile.value = member.mobile || currentApplication.mobile || "";
  form.elements.name.value = member.name;
  form.elements.age.value = member.age;
  form.elements.gender.value = member.gender;
  form.elements.status.value = member.status;
  form.elements.relation.value = member.relation;
  form.elements.generation.value = member.generation;
  renderLinkOptions();
  form.elements.linkedTo.value = member.linkedTo;
  saveButton.textContent = "UPDATE MEMBER";
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteMember(id) {
  const member = members.find((item) => item.id === id);
  if (!member || !confirm(`${member.name} delete cheyyala?`)) {
    return;
  }

  members = members
    .filter((item) => item.id !== id)
    .map((item) => item.linkedTo === id ? { ...item, linkedTo: "" } : item);
  saveMembers();
  clearPayment();
  resetForm();
  render();
}

function clearPayment() {
  localStorage.removeItem(PAYMENT_KEY);
}

function loadApplication() {
  try {
    return JSON.parse(localStorage.getItem(APP_KEY)) || createApplication();
  } catch {
    return createApplication();
  }
}

function saveApplication() {
  localStorage.setItem(APP_KEY, JSON.stringify(currentApplication));
}

function createApplication() {
  return {
    applicationNo: `APP-${Date.now().toString().slice(-8)}`,
    mobile: "",
  };
}

function getSortedMembers() {
  return getUniqueMembers(members)
    .sort((first, second) => first.generation - second.generation || first.name.localeCompare(second.name));
}

function getUniqueMembers(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (!item.id || seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}
