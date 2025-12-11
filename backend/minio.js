const Minio = require("minio");
require("dotenv").config();

const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT,
  port: Number(process.env.MINIO_PORT),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
  region: "us-east-1"
});

const bucket = process.env.MINIO_BUCKET;

// Cek bucket & buat jika belum ada
minioClient.bucketExists(bucket, (err, exists) => {
  if (err) return console.log("❌ ERROR:", err);
  
  if (!exists) {
    minioClient.makeBucket(bucket, "us-east-1")
      .then(() => console.log("✔ Bucket created:", bucket))
      .catch(err => console.log("❌ Bucket create fail:", err));
  } else {
    console.log("✔ Bucket exists:", bucket);
  }
});

module.exports = { minioClient };
