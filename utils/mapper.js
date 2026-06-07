function toClientMember(member) {
  return {
    id: member.member_uuid,
    name: member.member_name,
    age: member.age,
    gender: member.gender,
    status: member.status || "",
    relation: member.relation_name,
    generation: member.generation_no,
    linkedTo: member.linked_member_uuid || "",
  };
}

function toClientApplication(application) {
  const plain = application.toJSON ? application.toJSON() : application;
  return {
    id: plain.id,
    applicationId: plain.id,
    applicationNo: plain.application_no,
    mobileNo: plain.mobile_no,
    mobile: plain.mobile_no,
    status: plain.status,
    createdAt: plain.created_at,
    updatedAt: plain.updated_at,
    payment: latestPayment(plain.payments || []),
    payments: plain.payments || [],
    members: (plain.familyMembers || []).map(toClientMember),
  };
}

function latestPayment(payments) {
  if (!payments.length) {
    return null;
  }
  return [...payments].sort((first, second) => second.id - first.id)[0];
}

module.exports = {
  toClientApplication,
  toClientMember,
};
