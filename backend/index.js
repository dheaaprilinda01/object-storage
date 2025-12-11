const express = require("express");
const multer = require("multer");
const dotenv = require("dotenv");
const { minioClient } = require("./minio");
const { db } = require("./db");

dotenv.config();
const app = express();
app.use(express.json());

const upload = multer({ dest: "uploads/" });

// route index agar http://localhost:3000/ tidak error
app.get("/", (req, res) => {
    res.json({
        message: "Backend Object Storage berjalan 🔥",
        endpoints: {
            upload: "POST /upload",
            listPhotos: "GET /photos",
            search: "GET /photos?search=keyword"
        }
    });
});

app.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "File not found" });

  const filename = Date.now() + "-" + req.file.originalname;
  const bucket = process.env.MINIO_BUCKET;

  await minioClient.fPutObject(bucket, filename, req.file.path);
  const fileUrl = `http://${process.env.MINIO_ENDPOINT}:9000/${bucket}/${filename}`;

  await db.query(
    `INSERT INTO photos(filename,url) VALUES ($1,$2)`,
    [filename, fileUrl]
  );

  res.json({ uploaded: true, url: fileUrl });
});

app.get("/photos", async (req, res) => {
  const data = await db.query("SELECT * FROM photos ORDER BY uploaded_at DESC");
  res.json(data.rows);
});

app.get("/photos/:id", async (req, res) => {
  const data = await db.query("SELECT * FROM photos WHERE id=$1", [req.params.id]);
  res.json(data.rows[0]);
});

app.delete("/photos/:id", async (req, res) => {
  const find = await db.query("SELECT * FROM photos WHERE id=$1", [req.params.id]);
  if (!find.rowCount) return res.json({ message: "Not found" });

  const foto = find.rows[0];
  await minioClient.removeObject(process.env.MINIO_BUCKET, foto.filename);
  await db.query("DELETE FROM photos WHERE id=$1", [req.params.id]);

  res.json({ deleted: true });
});

app.get("/photos", async (req, res) => {
  const search = req.query.search || "";

  const result = await pool.query(
    `SELECT * FROM photos 
     WHERE description ILIKE $1 
        OR $1 = ''`,
    [`%${search}%`]
  );

  res.json(result.rows);
});

app.listen(3000, () => console.log("Backend running on http://localhost:3000"));
