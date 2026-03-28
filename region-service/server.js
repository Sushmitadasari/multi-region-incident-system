const express = require("express");
const app = express();

app.use(express.json());

app.use("/incidents", require("./routes/incidents"));
app.use("/internal", require("./routes/internal"));

require("./services/replicationService");

app.listen(3000, () => {
  console.log("Server running:", process.env.REGION);
});
app.get("/", (req, res) => {
  res.send(`Region ${process.env.REGION} is running 🚀`);
});