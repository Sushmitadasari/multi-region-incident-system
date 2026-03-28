const express = require("express");
const router = express.Router();
const db = require("../../common/db");
const { v4: uuidv4 } = require("uuid");
const { increment, compare } = require("../../common/vectorClock");

const REGION = process.env.REGION;

router.post("/", async (req, res) => {
  const { title, description, severity } = req.body;

  if (!title || !severity) return res.status(400).json({ error: "Invalid" });

  let vc = { us: 0, eu: 0, apac: 0 };
  vc[REGION] = 1;

  const id = uuidv4();

  await db.query(
    `INSERT INTO incidents VALUES ($1,$2,$3,'OPEN',$4,null,$5,false,NOW())`,
    [id, title, description, severity, vc]
  );

  res.status(201).json({ id, vector_clock: vc });
});

router.put("/:id", async (req, res) => {
  const { vector_clock } = req.body;
  const { id } = req.params;

  if (!vector_clock) return res.status(400).json({ error: "Missing VC" });

  const result = await db.query("SELECT * FROM incidents WHERE id=$1", [id]);
  if (!result.rows.length) return res.status(404).json({ error: "Not found" });

  const existing = result.rows[0];

  const cmp = compare(vector_clock, existing.vector_clock);

  if (cmp === "BEFORE") return res.status(409).json({ error: "Stale" });

  let newVC = increment(existing.vector_clock, REGION);

  await db.query(
    `UPDATE incidents SET status=$1, assigned_team=$2, vector_clock=$3 WHERE id=$4`,
    [req.body.status, req.body.assigned_team, newVC, id]
  );

  res.json({ id, vector_clock: newVC });
});

router.post("/:id/resolve", async (req, res) => {
  const { id } = req.params;

  const result = await db.query("SELECT * FROM incidents WHERE id=$1", [id]);
  const inc = result.rows[0];

  if (!inc.version_conflict) return res.status(400).json({ error: "No conflict" });

  let vc = increment(inc.vector_clock, REGION);

  await db.query(
    `UPDATE incidents SET status=$1, version_conflict=false, vector_clock=$2 WHERE id=$3`,
    [req.body.status, vc, id]
  );

  res.json({ id, vector_clock: vc });
});
router.get("/:id", async (req, res) => {
  const result = await db.query(
    "SELECT * FROM incidents WHERE id=$1",
    [req.params.id]
  );

  if (!result.rows.length) {
    return res.status(404).json({ error: "Not found" });
  }

  res.json(result.rows[0]);
});
module.exports = router;