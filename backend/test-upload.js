const fs = require("fs");
const fetch = require("node-fetch");
const FormData = require("form-data");

const form = new FormData();
form.append("file", fs.createReadStream("C:/path/to/file.png"));
form.append("description", "Test foto");

fetch("http://localhost:3000/upload", { method: "POST", body: form })
  .then(res => res.json())
  .then(console.log)
  .catch(console.error);
