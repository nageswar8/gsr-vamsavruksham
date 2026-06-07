const { sequelize } = require("../models");
const applicationRepository = require("../repositories/applicationRepository");
const familyMemberRepository = require("../repositories/familyMemberRepository");
const { buildApplicationNo } = require("../utils/applicationNumber");
const { toClientApplication } = require("../utils/mapper");
const { assertMembers, assertMobile } = require("../middleware/validators");

async function createApplication(payload) {
  const mobileNo = payload.mobileNo || payload.mobile;
  const members = payload.members || [];

  assertMobile(mobileNo);
  assertMembers(members);

  return sequelize.transaction(async (transaction) => {
    const application = await applicationRepository.createApplication({
      application_no: temporaryApplicationNo(),
      mobile_no: mobileNo,
      status: "PENDING_PAYMENT",
    }, { transaction });

    const applicationNo = buildApplicationNo(application.id);
    application.application_no = applicationNo;
    await application.save({ transaction });

    await familyMemberRepository.bulkCreateMembers(
      normalizeMembers(application.id, members),
      { transaction },
    );

    return {
      applicationId: application.id,
      applicationNo,
    };
  });
}

async function updateApplication(applicationNo, payload) {
  const application = await applicationRepository.findByApplicationNo(applicationNo);
  if (!application) {
    const error = new Error("Application not found");
    error.statusCode = 404;
    throw error;
  }

  const mobileNo = payload.mobileNo || payload.mobile || application.mobile_no;
  const members = payload.members || [];
  assertMobile(mobileNo);
  assertMembers(members);

  await sequelize.transaction(async (transaction) => {
    await applicationRepository.updateApplication(application.id, {
      mobile_no: mobileNo,
      status: application.status === "PAID" ? "PAID" : "PENDING_PAYMENT",
    }, { transaction });
    await familyMemberRepository.replaceMembers(
      application.id,
      normalizeMembers(application.id, members),
      { transaction },
    );
  });

  return getApplication(applicationNo);
}

async function getApplication(applicationNo) {
  const application = await applicationRepository.findByApplicationNo(applicationNo);
  if (!application) {
    const error = new Error("Application not found");
    error.statusCode = 404;
    throw error;
  }
  return toClientApplication(application);
}

async function searchByMobile(mobileNo) {
  assertMobile(mobileNo);
  const applications = await applicationRepository.findByMobile(mobileNo);
  return applications.map(toClientApplication);
}

function normalizeMembers(applicationId, members) {
  return members.map((member) => {
    const normalized = {
      application_id: applicationId,
      member_uuid: member.id || member.memberUuid,
      member_name: String(member.name || member.memberName || "").trim(),
      age: member.age === "" || member.age == null ? null : Number(member.age),
      gender: member.gender,
      status: member.status || "",
      relation_name: member.relation || member.relationName,
      generation_no: Number(member.generation || member.generationNo),
      linked_member_uuid: member.linkedTo || member.linkedMemberUuid || null,
    };

    if (!normalized.member_uuid || !normalized.member_name || !normalized.gender || !normalized.relation_name || !normalized.generation_no) {
      const error = new Error("Each family member requires id, name, gender, relation and generation");
      error.statusCode = 400;
      throw error;
    }

    return normalized;
  });
}

function temporaryApplicationNo() {
  return `TMP${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

module.exports = {
  createApplication,
  getApplication,
  searchByMobile,
  updateApplication,
};
