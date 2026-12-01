import express from "express";
import { addReview, getProductReviews } from "../controllers/reviewController.js";
import { protect } from "../middleware/auth.js";
import{ getReview } from "../controllers/get_Review.js";

const router = express.Router();
router.post("/", protect, addReview);
router.get("/product/:productId", getProductReviews);
router.get("/get_reviews", getReview);

export default router;
