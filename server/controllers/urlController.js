const { customAlphabet } = require("nanoid");
const validator = require("validator");
const urlStore = require("../utils/urlStore");

const nanoid = customAlphabet("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 8);

exports.createShortUrl = async (req, res) => {
  const { originalUrl } = req.body;

  if (!originalUrl || !validator.isURL(originalUrl, { require_protocol: true })) {
    return res.status(400).json({
      message: "A valid URL including http:// or https:// is required",
    });
  }

  try {
    let url = await urlStore.findByOriginalUrl(originalUrl);

    if (url) {
      return res.json({
        originalUrl: url.originalUrl,
        shortId: url.shortId,
        shortUrl: `${req.protocol}://${req.get("host")}/${url.shortId}`,
        clicks: url.clicks,
      });
    }

    const shortId = nanoid();
    url = await urlStore.createUrl(originalUrl, shortId);

    res.status(201).json({
      originalUrl: url.originalUrl,
      shortId: url.shortId,
      shortUrl: `${req.protocol}://${req.get("host")}/${shortId}`,
      clicks: url.clicks,
    });
  } catch (error) {
    console.error("createShortUrl error", error);
    res.status(500).json({ message: "Server error creating short URL" });
  }
};

exports.redirectShortUrl = async (req, res) => {
  const { shortId } = req.params;

  try {
    let url = await urlStore.findByShortId(shortId);

    if (!url) {
      return res.status(404).json({ message: "Short URL not found" });
    }

    url = await urlStore.incrementClicks(shortId);
    res.redirect(url.originalUrl);
  } catch (error) {
    console.error("redirectShortUrl error", error);
    res.status(500).json({ message: "Server error redirecting to original URL" });
  }
};

exports.getUrlStats = async (req, res) => {
  const { shortId } = req.params;

  try {
    const url = await urlStore.findByShortId(shortId);

    if (!url) {
      return res.status(404).json({ message: "Short URL not found" });
    }

    res.json({
      originalUrl: url.originalUrl,
      shortId: url.shortId,
      shortUrl: `${req.protocol}://${req.get("host")}/${url.shortId}`,
      clicks: url.clicks,
      createdAt: url.createdAt,
    });
  } catch (error) {
    console.error("getUrlStats error", error);
    res.status(500).json({ message: "Server error fetching URL stats" });
  }
};

exports.listUrls = async (req, res) => {
  try {
    const urls = await urlStore.listUrls();
    res.json(
      urls.map((url) => ({
        originalUrl: url.originalUrl,
        shortId: url.shortId,
        shortUrl: `${req.protocol}://${req.get("host")}/${url.shortId}`,
        clicks: url.clicks,
        createdAt: url.createdAt,
      }))
    );
  } catch (error) {
    console.error("listUrls error", error);
    res.status(500).json({ message: "Server error listing short URLs" });
  }
};
