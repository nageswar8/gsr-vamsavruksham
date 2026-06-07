function assertMobile(mobileNo) {
  if (!/^\d{10}$/.test(String(mobileNo || ""))) {
    const error = new Error("Mobile number must be 10 digits");
    error.statusCode = 400;
    throw error;
  }
}

function assertMembers(members) {
  if (!Array.isArray(members) || members.length < 1) {
    const error = new Error("At least one family member is required");
    error.statusCode = 400;
    throw error;
  }
}

module.exports = {
  assertMembers,
  assertMobile,
};
