const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const ExcelJS = require("exceljs");
const archiver = require("archiver");

const app = express();
const port = 3000;

mongoose
  .connect("mongodb://127.0.0.1:27017/files", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

const ImageSchema = new mongoose.Schema(
  {
    data: Buffer,
    contentType: String,
  },
  { collection: "images" }
);

const ImageModel = mongoose.model("Images", ImageSchema);

app.post("/upload", upload.single("file"), async function (req, res) {
  const fs = require("fs");

  const newImage = new ImageModel({
    data: fs.readFileSync(req.file.path),
    contentType: req.file.mimetype,
  });

  await newImage.save();

  res.json(req.file);
});

app.get("/images/:id", async (req, res) => {
  try {
    const image = await ImageModel.findById(req.params.id);

    if (!image) return res.status(404).send("Image not found");

    res.contentType(image.contentType);
    res.send(image.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/", (req, res) => {
  res.send('<a href="/download-all">Download</a>');
});

app.get("/download-all", async (req, res) => {
  try {
    const files = await ImageModel.find();

    // Set response headers
    res.setHeader("Content-Disposition", "attachment; filename=all_files.zip");
    res.setHeader("Content-Type", "application/zip");

    // Create zip stream
    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.pipe(res);

    files.forEach((file, index) => {
      const ext = file.contentType.split("/")[1] || "bin";
      archive.append(file.data, { name: `file_${index}.${ext}` });
    });

    archive.finalize();
  } catch (err) {
    console.error(err);
    res.status(500).send("Error downloading files");
  }
});

app.get("/download-excel", async (req, res) => {
  try {
    const files = await ImageModel.find();

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Files Data");

    worksheet.columns = [
      { header: "ID", key: "_id", width: 30 },
      { header: "Content Type", key: "contentType", width: 20 },
      { header: "Size (bytes)", key: "size", width: 20 },
    ];

    files.forEach((file) => {
      worksheet.addRow({
        _id: file._id.toString(),
        contentType: file.contentType,
        size: file.data.length,
      });
    });

    const buffer = await workbook.xlsx.writeBuffer(); // generate buffer

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=files_data.xlsx"
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.send(buffer); // ✅ send buffer directly
  } catch (err) {
    console.error(err);
    res.status(500).send("Error exporting Excel");
  }
});

app.listen(port, () =>
  console.log(`Server running on http://localhost:${port}`)
);
