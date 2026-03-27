const express = require("express");
const router = express.Router();
const db = require("../../common/db");
const { compare, merge } = require("../../common/vectorClock");

router.post("/replicate", async (req, res) => {
  const incoming = req.body;

  const result = await db.query("SELECT * FROM incidents WHERE id=$1", [incoming.id]);

  if (!result.rows.length) {
    await db.query(
      `INSERT INTO incidents VALUES ($1,$2,$3,$4,$5,$6,$7,false,NOW())`,
      [
        incoming.id,
        incoming.title,
        incoming.description,
        incoming.status,
        incoming.severity,
        incoming.assigned_team,
        incoming.vector_clock
      ]
    );
    return res.sendStatus(200);
  }

  const existing = result.rows[0];
  const cmp = compare(incoming.vector_clock, existing.vector_clock);

  if (cmp === "AFTER") {
    await db.query(
      `UPDATE incidents SET vector_clock=$1 WHERE id=$2`,
      [merge(incoming.vector_clock, existing.vector_clock), incoming.id]
    );
  }

  if (cmp === "CONCURRENT") {
    await db.query(
      `UPDATE incidents SET version_conflict=true WHERE id=$1`,
      [incoming.id]
    );
  }

  res.sendStatus(200);
});

module.exports = router;