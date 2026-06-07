const modelTree = document.querySelector("#modelTree");
const printResult = document.querySelector("#printResult");
const downloadPdf = document.querySelector("#downloadPdf");
const resultMeta = document.querySelector("#resultMeta");

let application = null;
let members = [];

printResult.addEventListener("click", () => window.print());
downloadPdf.addEventListener("click", () => window.print());

init();

async function init() {
  const applicationNo = window.location.pathname.split("/").filter(Boolean).pop();
  if (!applicationNo) {
    modelTree.innerHTML = `<div class="empty-state">Application number missing.</div>`;
    return;
  }

  try {
    const response = await fetch(`/api/applications/${encodeURIComponent(applicationNo)}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Application not found");
    }
    application = data;
    members = getUniqueMembers(data.members || []);
    renderResultMeta();

    if (application.status !== "PAID") {
      modelTree.innerHTML = `<div class="empty-state">Payment complete ayyaka result print open avuthundi.</div>`;
      printResult.disabled = true;
      downloadPdf.disabled = true;
      return;
    }

    if (!members.length) {
      modelTree.innerHTML = `<div class="empty-state">Family details levu.</div>`;
      return;
    }

    renderModelTree();
    autoPrintAfterPayment();
  } catch (error) {
    modelTree.innerHTML = `<div class="empty-state">${escapeHtml(error.message || "Unable to load result.")}</div>`;
  }
}

function autoPrintAfterPayment() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("print") === "1") {
    setTimeout(() => window.print(), 600);
  }
}

function renderResultMeta() {
  resultMeta.innerHTML = `
    <span>Application No: <strong>${escapeHtml(application.applicationNo || "-")}</strong></span>
    <span>Mobile No: <strong>${escapeHtml(application.mobileNo || "-")}</strong></span>
  `;
}

function renderModelTree() {
  const roots = findRoots();
  const tree = document.createElement("ul");
  tree.className = "pedigree-root";
  const rendered = new Set();

  roots.forEach((root) => {
    if (!rendered.has(root.id)) {
      tree.appendChild(createTreeNode(root, new Set(), rendered));
    }
  });

  modelTree.replaceChildren(tree);
}

function findRoots() {
  const spouseRoots = sortMembers(members.filter((member) => ["Husband", "Wife"].includes(member.relation)));
  if (spouseRoots.length) {
    return [choosePairRoot(spouseRoots, ["Husband", "Wife"])];
  }

  const sideRelationIds = new Set(members.filter((member) => isSideRelation(member)).map((member) => member.id));
  const roots = members.filter((member) => !member.linkedTo && !sideRelationIds.has(member.id));

  if (roots.length) {
    return sortMembers(roots);
  }

  return sortMembers(members.filter((member) => !sideRelationIds.has(member.id))).slice(0, 1);
}

function createTreeNode(member, visited, rendered) {
  const item = document.createElement("li");
  item.className = "pedigree-node";

  if (visited.has(member.id)) {
    item.appendChild(createPersonBox(member));
    return item;
  }

  const nextVisited = new Set(visited);
  nextVisited.add(member.id);
  rendered.add(member.id);

  const sideRelations = sortMembers(members.filter((candidate) => {
    return candidate.id !== member.id
      && !rendered.has(candidate.id)
      && isSideRelation(candidate)
      && (candidate.linkedTo === member.id || member.linkedTo === candidate.id);
  }));
  const familyUnit = document.createElement("div");
  familyUnit.className = "family-unit-model";
  familyUnit.appendChild(createPersonBox(member));
  sideRelations.forEach((relation) => {
    rendered.add(relation.id);
    nextVisited.add(relation.id);
    familyUnit.appendChild(createPersonBox(relation));
  });
  item.appendChild(familyUnit);

  const parentIds = new Set([member.id, ...sideRelations.map((relation) => relation.id)]);
  const children = sortMembers(members.filter((candidate) => {
    return parentIds.has(candidate.linkedTo)
      && !rendered.has(candidate.id)
      && !isSideRelation(candidate);
  }));

  if (children.length) {
    const childList = document.createElement("ul");
    childList.className = "pedigree-children";
    children.forEach((child) => {
      if (!rendered.has(child.id)) {
        childList.appendChild(createTreeNode(child, nextVisited, rendered));
      }
    });
    item.appendChild(childList);
  }

  return item;
}

function createPersonBox(member) {
  const box = document.createElement("div");
  box.className = "person-box-model";
  const ageText = member.age ? ` (${escapeHtml(member.age)} yrs)` : "";
  const relation = relationLabel(member.relation);
  box.innerHTML = `
    <strong>${escapeHtml(member.name)}${ageText}</strong>
    ${relation ? `<span>${escapeHtml(relation)}</span>` : ""}
    <span>${escapeHtml(member.status)}</span>
  `;

  return box;
}

function isSideRelation(member) {
  return ["Husband", "Wife", "Father", "Mother"].includes(member.relation);
}

function choosePairRoot(items, preferredRelations) {
  const sorted = sortMembers(items);
  return preferredRelations
    .map((relation) => sorted.find((member) => member.relation === relation))
    .find(Boolean) || sorted[0];
}

function relationLabel(relation) {
  const labels = {
    Root: "",
    Father: "Father",
    Mother: "Mother",
    Husband: "Husband",
    Wife: "Wife",
    Son: "Son",
    Daughter: "Daughter",
    Brother: "Brother",
    Sister: "Sister",
    Grandson: "Grandson",
    Granddaughter: "Granddaughter",
  };

  return labels[relation] || relation;
}

function sortMembers(items) {
  return getUniqueMembers(items)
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
