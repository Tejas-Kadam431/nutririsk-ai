const express = require("express");
const productRoutes = require("./product.routes");
const analyzeRoute = require("../analyze");

const router = express.Router();

router.use("/products", productRoutes);
router.use("/analyze", analyzeRoute);

module.exports = router;
