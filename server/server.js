const path = require("path");
const express = require("express");
const cors = require("cors");
const urlRoutes = require("./routes/urlRoutes");
const { redirectShortUrl } = require("./controllers/urlController");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../client")));

app.use("/api/url", urlRoutes);
app.get("/:shortId", redirectShortUrl);
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/index.html"));
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});