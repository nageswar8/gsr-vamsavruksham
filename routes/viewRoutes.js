const path = require("node:path");
const express = require("express");

const router = express.Router();

router.get("/:applicationNo", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "view.html"));
});

module.exports = router;
