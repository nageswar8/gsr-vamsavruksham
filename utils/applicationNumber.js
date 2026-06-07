function buildApplicationNo(id, date = new Date()) {
  const year = date.getFullYear();
  return `VV${year}${String(id).padStart(6, "0")}`;
}

module.exports = { buildApplicationNo };
