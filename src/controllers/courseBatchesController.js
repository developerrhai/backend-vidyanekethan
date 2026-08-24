const db = require("../config/db");

/* ── GET /api/course-batches (Read all) ─────────────────────────── */
exports.getAllBatches = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM course_batches ORDER BY id DESC");
    return res.status(200).json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error("Get Course Batches Error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ── POST /api/course-batches (Create) ─────────────────────────── */
exports.createBatch = async (req, res) => {
  try {
    const { batch_name, category } = req.body;

    if (!batch_name || !category) {
      return res.status(400).json({ success: false, message: "Batch name and category are required" });
    }

    const [result] = await db.query(
      "INSERT INTO course_batches (batch_name, category) VALUES (?, ?)",
      [batch_name, category]
    );

    return res.status(201).json({
      success: true,
      message: "Course batch created successfully",
      batchId: result.insertId
    });
  } catch (err) {
    console.error("Create Course Batch Error:", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ success: false, message: "Batch name already exists" });
    }
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ── PUT /api/course-batches/:id (Update) ──────────────────────── */
exports.updateBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const { batch_name, category } = req.body;

    const [result] = await db.query(
      "UPDATE course_batches SET batch_name = ?, category = ? WHERE id = ?",
      [batch_name, category, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Course batch not found" });
    }

    return res.status(200).json({ success: true, message: "Course batch updated successfully" });
  } catch (err) {
    console.error("Update Course Batch Error:", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ success: false, message: "Batch name already exists" });
    }
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ── DELETE /api/course-batches/:id (Delete) ───────────────────── */
exports.deleteBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM course_batches WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Course batch not found" });
    }

    return res.status(200).json({ success: true, message: "Course batch deleted successfully" });
  } catch (err) {
    console.error("Delete Course Batch Error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
