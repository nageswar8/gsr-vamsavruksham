const applicationService = require("../services/applicationService");

async function createApplication(req, res) {
  const result = await applicationService.createApplication(req.body);
  res.status(201).json(result);
}

async function updateApplication(req, res) {
  const result = await applicationService.updateApplication(req.params.applicationNo, req.body);
  res.json(result);
}

async function getApplication(req, res) {
  const result = await applicationService.getApplication(req.params.applicationNo);
  res.json(result);
}

async function searchByMobile(req, res) {
  const result = await applicationService.searchByMobile(req.params.mobile);
  res.json({
    mobileNo: req.params.mobile,
    applications: result,
  });
}

module.exports = {
  createApplication,
  getApplication,
  searchByMobile,
  updateApplication,
};
