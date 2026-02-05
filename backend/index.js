import express from "express";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;

app.get("/", (req, res) => {
  res.send("Kidz Sphere Backend is running");
});

app.listen(PORT, () => {
  console.log(`Backend running on ${PORT}`);
});
