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

let currentApplication = {
  id: null,
  applicationNo: "",
  mobile: "",
  status: "DRAFT",
};
let members = [];

init();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  currentApplication.mobile = formData.get("mobile").trim();

  const id = editId.value || crypto.randomUUID();
  const member = {
    id,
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

  resetForm();
  render();
});

clearForm.addEventListener("click", resetForm);

resetAll.addEventListener("click", () => {
  if (!members.length || confirm("TOTAL NEW RESET cheyyala? All members delete avutharu.")) {
    currentApplication = { id: null, applicationNo: "", mobile: "", status: "DRAFT" };
    members = [];
    resetForm();
    render();
  }
});

finalSubmit.addEventListener("click", async () => {
  currentApplication.mobile = mobile.value.trim();

  if (!members.length) {
    alert("Please add at least one family member.");
    return;
  }

  if (!/^\d{10}$/.test(currentApplication.mobile)) {
    alert("Please enter valid 10 digit mobile number.");
    mobile.focus();
    return;
  }

  finalSubmit.disabled = true;
  finalSubmit.textContent = "SAVING...";

  try {
    const saved = await saveApplicationToServer();
    window.location.href = `payment.html?applicationNo=${encodeURIComponent(saved.applicationNo)}`;
  } catch (error) {
    alert(error.message || "Application save failed.");
    finalSubmit.disabled = false;
    finalSubmit.textContent = "FINAL SUBMIT NEXT";
  }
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

async function init() {
  const params = new URLSearchParams(window.location.search);
  const existingApplicationNo = params.get("applicationNo");

  if (existingApplicationNo) {
    await loadApplication(existingApplicationNo);
  }

  applicationNo.value = currentApplication.applicationNo || "NEW APPLICATION";
  mobile.value = currentApplication.mobile || "";
  render();
}

async function loadApplication(existingApplicationNo) {
  try {
    const response = await fetch(`/api/applications/${encodeURIComponent(existingApplicationNo)}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Application not found");
    }
    currentApplication = {
      id: data.applicationId,
      applicationNo: data.applicationNo,
      mobile: data.mobileNo,
      status: data.status,
    };
    members = data.members || [];
  } catch (error) {
    alert(error.message || "Unable to load application.");
  }
}

async function saveApplicationToServer() {
  const payload = {
    mobileNo: currentApplication.mobile,
    members,
  };
  const isExisting = Boolean(currentApplication.applicationNo);
  const response = await fetch(isExisting
    ? `/api/applications/${encodeURIComponent(currentApplication.applicationNo)}`
    : "/api/applications", {
    method: isExisting ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Application save failed");
  }
  currentApplication.id = data.applicationId || data.id;
  currentApplication.applicationNo = data.applicationNo;
  applicationNo.value = data.applicationNo;
  return data;
}

function resetForm() {
  const currentMobile = mobile.value;
  form.reset();
  editId.value = "";
  applicationNo.value = currentApplication.applicationNo || "NEW APPLICATION";
  mobile.value = currentMobile || currentApplication.mobile || "";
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
    <div class="link-line">${linkedMember ? `${escapeHtml(member.relation)} of ${escapeHtml(linkedMember.name)}` : "No direction link"}</div>
    <div class="card-actions">
      <button type="button" data-action="edit" data-id="${member.id}">EDIT</button>
      <button type="button" data-action="delete" data-id="${member.id}">DELETE</button>
    </div>
  `;

  return card;
}

function renderChart(target) {
  if (!members.length) {
    target.innerHTML = `<div class="empty-state">Family chart members add chesina tarvata ikkada kanipistundi.</div>`;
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
          group.appendChild(createArrow("<->"));
        }
        group.appendChild(createChartPerson(member));
      });

    row.appendChild(group);
    target.appendChild(row);

    if (index < generations.length - 1) {
      const arrow = document.createElement("div");
      arrow.className = "chart-arrow";
      arrow.textContent = "v";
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
    <span>${escapeHtml(member.relation)} ${linkedMember ? `-> ${escapeHtml(linkedMember.name)}` : ""}</span>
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
  applicationNo.value = currentApplication.applicationNo || "NEW APPLICATION";
  mobile.value = currentApplication.mobile || mobile.value || "";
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
  resetForm();
  render();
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
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}
