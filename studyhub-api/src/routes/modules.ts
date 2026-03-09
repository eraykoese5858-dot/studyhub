import { Router } from "express";
import { prisma } from "../prisma";

const router = Router();

// GET /modules
router.get("/", async (_req, res) => {
    const modules = await prisma.module.findMany({ orderBy: { createdAt: "desc" } });
    res.json(modules);
});

// GET /modules/:id
router.get("/:id", async (req, res) => {
    const id = req.params.id;

    const module = await prisma.module.findUnique({
        where: { id }
    });

    if (!module) {
        return res.status(404).json({ message: "Module not found" });
    }

    res.json(module);
});

// DELETE /modules/:id
router.delete("/:id", async (req, res) => {
    const id = req.params.id;

    const existing = await prisma.module.findUnique({
        where: { id },
    });

    if (!existing) {
        return res.status(404).json({ message: "Module not found" });
    }

    await prisma.module.delete({
        where: { id },
    });

    // 204 = erfolgreich gelöscht, aber kein Inhalt zurück
    res.status(204).send();
});

// PUT /modules/:id
router.put("/:id", async (req, res) => {
    const id = req.params.id;
    const { title, semester } = req.body ?? {};

    // Prüfen: existiert das Modul?
    const existing = await prisma.module.findUnique({
        where: { id },
    });

    if (!existing) {
        return res.status(404).json({ message: "Module not found" });
    }

    if (title !== undefined && typeof title !== "string") {
        return res.status(400).json({ message: "title must be a string" });
    }

    if (semester !== undefined && typeof semester !== "number") {
        return res.status(400).json({ message: "semester must be a number" });
    }

    const updated = await prisma.module.update({
        where: { id },
        data: {
            ...(title !== undefined ? { title } : {}),
            ...(semester !== undefined ? { semester } : {}),
        },
    });

    res.json(updated);
});

// POST /modules
router.post("/", async (req, res) => {
    const { title, semester } = req.body ?? {};

    if (!title || typeof title !== "string") {
        return res.status(400).json({ message: "title is required (string)" });
    }

    const created = await prisma.module.create({
        data: {
            title,
            semester: typeof semester === "number" ? semester : null,
        },
    });

    res.status(201).json(created);
});

export default router;