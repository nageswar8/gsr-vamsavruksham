const { FamilyMember } = require("../models");

async function bulkCreateMembers(members, options = {}) {
  return FamilyMember.bulkCreate(members, options);
}

async function replaceMembers(applicationId, members, options = {}) {
  await FamilyMember.destroy({
    where: { application_id: applicationId },
    ...options,
  });
  return bulkCreateMembers(members, options);
}

module.exports = {
  bulkCreateMembers,
  replaceMembers,
};
