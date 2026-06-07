const { Application, FamilyMember, Payment } = require("../models");

async function createApplication(data, options = {}) {
  return Application.create(data, options);
}

async function updateApplication(id, data, options = {}) {
  await Application.update(data, {
    where: { id },
    ...options,
  });
  return Application.findByPk(id, options);
}

async function findById(id, options = {}) {
  return Application.findByPk(id, {
    include: includeAll(),
    ...options,
  });
}

async function findByApplicationNo(applicationNo) {
  return Application.findOne({
    where: { application_no: applicationNo },
    include: includeAll(),
  });
}

async function findByMobile(mobileNo) {
  return Application.findAll({
    where: { mobile_no: mobileNo },
    include: includeAll(),
    order: [["created_at", "DESC"]],
  });
}

function includeAll() {
  return [
    {
      model: FamilyMember,
      as: "familyMembers",
      separate: true,
      order: [["generation_no", "ASC"], ["member_name", "ASC"]],
    },
    {
      model: Payment,
      as: "payments",
      separate: true,
      order: [["created_at", "DESC"]],
    },
  ];
}

module.exports = {
  createApplication,
  findByApplicationNo,
  findById,
  findByMobile,
  updateApplication,
};
