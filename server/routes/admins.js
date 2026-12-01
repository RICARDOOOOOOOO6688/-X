import { Router } from "express";
import { requireAuth, requireSuper } from "../middleware/auth.js";
import {
  createAdmin,
  deleteAdmin,
  listAdmins,
  updateAdmin,
} from "../services/adminService.js";

const router = Router();

router.use(requireAuth, requireSuper);

router.get("/", (req, res) => {
  res.json({ items: listAdmins() });
});

router.post("/", (req, res, next) => {
  try {
    res.status(201).json({ admin: createAdmin(req.body || {}) });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", (req, res, next) => {
  try {
    res.json({ admin: updateAdmin(Number(req.params.id), req.body || {}, req.admin) });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", (req, res, next) => {
  try {
    deleteAdmin(Number(req.params.id), req.admin);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
