const express = require("express");
const router = express.Router();
const urlController = require("../controllers/urlController");

router.post("/shorten", urlController.createShortUrl);
router.get("/stats/:shortId", urlController.getUrlStats);
router.get("/", urlController.listUrls);

module.exports = router;
