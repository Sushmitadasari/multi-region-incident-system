const axios = require("axios");
const db = require("../../common/db");

setInterval(async () => {
  const peers = process.env.PEERS.split(",");
  const data = await db.query("SELECT * FROM incidents");

  for (let peer of peers) {
    for (let inc of data.rows) {
      try {
        await axios.post(`${peer}/internal/replicate`, inc);
      } catch (e) {
        console.log("Replication failed:", peer);
      }
    }
  }
}, 5000);