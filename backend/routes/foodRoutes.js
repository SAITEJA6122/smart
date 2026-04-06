import { Router } from "express";
import {
  listFoods,
  getFood,
  createFood,
  updateFood,
  deleteFood,
} from "../controllers/foodController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", listFoods);
router.get("/:id", getFood);
router.post("/", protect, adminOnly, createFood);
router.put("/:id", protect, adminOnly, updateFood);
router.delete("/:id", protect, adminOnly, deleteFood);

export default router;
