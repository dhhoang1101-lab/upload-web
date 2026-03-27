const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const upload = multer({ dest: "uploads/" });

// ===== LOAD DATA =====
function loadData() {
    if (!fs.existsSync("data.json")) return {};
    return JSON.parse(fs.readFileSync("data.json"));
}

// ===== SAVE DATA =====
function saveData(data) {
    fs.writeFileSync("data.json", JSON.stringify(data, null, 2));
}

// ===== STATUS =====
app.get("/status", (req, res) => {
    res.json(loadData());
});

// ===== UPLOAD =====
app.post("/upload", upload.single("file"), (req, res) => {
    const { folder } = req.body;
    const file = req.file;

    if (!file || !folder) {
        return res.send({ error: "Thiếu file hoặc folder" });
    }

    let data = loadData();

    if (!data[folder]) data[folder] = [];

    data[folder].push({
        name: file.originalname,
        path: file.filename
    });

    saveData(data);

    res.send({ success: true });
});

// ===== DOWNLOAD (GIỮ TÊN FILE GỐC) =====
app.get("/download/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, "uploads", filename);

    const data = loadData();

    let originalName = "file.doc";

    for (let folder in data) {
        const file = data[folder].find(f => f.path === filename);
        if (file) {
            originalName = file.name;
            break;
        }
    }

    res.download(filePath, originalName);
});

// ===== DELETE FILE =====
app.post("/delete", (req, res) => {
    const { folder, index } = req.body;

    let data = loadData();

    if (data[folder] && data[folder][index]) {
        const file = data[folder][index];

        try {
            fs.unlinkSync(path.join(__dirname, "uploads", file.path));
        } catch (err) {
            console.log("Lỗi xóa file:", err.message);
        }

        data[folder].splice(index, 1);

        
        

        saveData(data);
    }

    res.send({ success: true });
});

// ===== ADD FOLDER =====
app.post("/add-folder", (req, res) => {
    const { name } = req.body;

    let data = loadData();

    if (!data[name]) {
        data[name] = [];
    }

    saveData(data);

    res.send({ success: true });
});

// ===== RENAME FOLDER =====
app.post("/rename-folder", (req, res) => {
    const { oldName, newName } = req.body;

    let data = loadData();

    if (data[oldName]) {
        data[newName] = data[oldName];
        delete data[oldName];
    }

    saveData(data);

    res.send({ success: true });
});

// ===== RENAME FILE =====
app.post("/rename-file", (req, res) => {
    const { folder, index, newName } = req.body;

    let data = loadData();

    if (data[folder] && data[folder][index]) {
        data[folder][index].name = newName;
    }

    saveData(data);

    res.send({ success: true });
});

// ===== START SERVER =====
const PORT = 3000;
app.listen(PORT, () => {
    console.log("Server chạy tại http://localhost:" + PORT);
});