const fs = require("fs").promises;
const path = require("path");

const filePath = path.join(__dirname, "../data/urls.json");

async function ensureDataFile() {
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.access(filePath);
  } catch (err) {
    if (err.code === "ENOENT") {
      await fs.writeFile(filePath, JSON.stringify([], null, 2), "utf8");
    } else {
      throw err;
    }
  }
}

async function loadUrls() {
  await ensureDataFile();
  const json = await fs.readFile(filePath, "utf8");
  return JSON.parse(json);
}

async function saveUrls(urls) {
  await ensureDataFile();
  await fs.writeFile(filePath, JSON.stringify(urls, null, 2), "utf8");
}

async function findByShortId(shortId) {
  const urls = await loadUrls();
  return urls.find((item) => item.shortId === shortId);
}

async function findByOriginalUrl(originalUrl) {
  const urls = await loadUrls();
  return urls.find((item) => item.originalUrl === originalUrl);
}

async function createUrl(originalUrl, shortId) {
  const urls = await loadUrls();
  const newUrl = {
    originalUrl,
    shortId,
    clicks: 0,
    createdAt: new Date().toISOString(),
  };
  urls.push(newUrl);
  await saveUrls(urls);
  return newUrl;
}

async function incrementClicks(shortId) {
  const urls = await loadUrls();
  const index = urls.findIndex((item) => item.shortId === shortId);
  if (index === -1) return null;
  urls[index].clicks += 1;
  await saveUrls(urls);
  return urls[index];
}

async function listUrls() {
  const urls = await loadUrls();
  return urls.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

module.exports = {
  findByShortId,
  findByOriginalUrl,
  createUrl,
  incrementClicks,
  listUrls,
};
