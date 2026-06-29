const productService = require("../services/product.service");

async function createProduct(req, res, next) {
  try {
    const body = req.validated.body;
    const result = await productService.createProduct(body);

    res.status(201).json({
      success: true,
      message: "Product created",
      data: {
        product: result.product,
        computed: result.computed,
      },
    });
  } catch (err) {
    next(err);
  }
}
async function getAnalytics(req, res, next) {
  try {
    const data = await productService.getAnalytics();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}


async function getProducts(req, res, next) {
  try {
    const result = await productService.listProducts(req.query);

    res.json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}


module.exports = { createProduct, getProducts, getAnalytics };
