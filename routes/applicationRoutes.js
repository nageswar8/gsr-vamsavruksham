const express = require("express");
const applicationController = require("../controllers/applicationController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.post("/", asyncHandler(applicationController.createApplication));
router.put("/:applicationNo", asyncHandler(applicationController.updateApplication));
router.get("/mobile/:mobile", asyncHandler(applicationController.searchByMobile));
router.get("/:applicationNo", asyncHandler(applicationController.getApplication));

module.exports = router;
