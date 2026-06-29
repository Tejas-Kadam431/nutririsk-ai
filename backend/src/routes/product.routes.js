const express = require("express");
const { z } = require("zod");
const validate = require("../middleware/validate");
const controller = require("../controllers/product.controller");


const router = express.Router();

const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Name must be at least 2 characters").max(120),
    energy: z.number().min(0),
    sugar: z.number().min(0),
    satFat: z.number().min(0),
    sodium: z.number().min(0),
    fiber: z.number().min(0),
    protein: z.number().min(0),
    fruitPercent: z.number().min(0).max(100),
  }),
  params: z.object({}),
  query: z.object({}),
});
router.get("/analytics", controller.getAnalytics);

router.post("/", validate(createProductSchema), controller.createProduct);
router.get("/", controller.getProducts);

module.exports = router;
