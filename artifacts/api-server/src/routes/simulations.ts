import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, simulations } from "@workspace/db";
import { GetSimulationParams, DeleteSimulationParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/simulations", async (_req, res) => {
  const all = await db.select().from(simulations).orderBy(simulations.createdAt);
  res.json(all);
});

router.get("/simulations/:id", async (req, res) => {
  const { id } = GetSimulationParams.parse({ id: Number(req.params.id) });
  const sim = await db.select().from(simulations).where(eq(simulations.id, id));
  if (!sim.length) {
    res.status(404).json({ error: "Simulation not found" });
    return;
  }
  res.json(sim[0]);
});

router.delete("/simulations/:id", async (req, res) => {
  const { id } = DeleteSimulationParams.parse({ id: Number(req.params.id) });
  const [deleted] = await db.delete(simulations).where(eq(simulations.id, id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Simulation not found" });
    return;
  }
  res.status(204).send();
});

export default router;
