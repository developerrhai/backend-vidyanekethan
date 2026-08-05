const db = require("../config/db");

// GET /api/course-batches
exports.getCourseBatches = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM course_batches ORDER BY id ASC");
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Error fetching course batches:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// POST /api/course-batches
exports.createCourseBatch = async (req, res) => {
  try {
    const { batch_name, category } = req.body;
    if (!batch_name || !category) {
      return res.status(400).json({ success: false, message: "Batch name and category are required" });
    }
    
    // Check if batch name already exists
    const [existing] = await db.query("SELECT * FROM course_batches WHERE batch_name = ?", [batch_name.trim()]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: "A batch with this name already exists" });
    }

    const [result] = await db.query(
      "INSERT INTO course_batches (batch_name, category) VALUES (?, ?)",
      [batch_name.trim(), category]
    );

    res.status(201).json({
      success: true,
      message: "Batch created successfully",
      data: { id: result.insertId, batch_name: batch_name.trim(), category }
    });
  } catch (error) {
    console.error("Error creating course batch:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// PUT /api/course-batches/:id
exports.updateCourseBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const { batch_name, category } = req.body;
    
    if (!batch_name || !category) {
      return res.status(400).json({ success: false, message: "Batch name and category are required" });
    }

    // Check if another batch has this name
    const [existing] = await db.query("SELECT * FROM course_batches WHERE batch_name = ? AND id != ?", [batch_name.trim(), id]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: "Another batch with this name already exists" });
    }

    const [result] = await db.query(
      "UPDATE course_batches SET batch_name = ?, category = ? WHERE id = ?",
      [batch_name.trim(), category, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Batch not found" });
    }

    res.json({ success: true, message: "Batch updated successfully" });
  } catch (error) {
    console.error("Error updating course batch:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// DELETE /api/course-batches/:id
exports.deleteCourseBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM course_batches WHERE id = ?", [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Batch not found" });
    }

    res.json({ success: true, message: "Batch deleted successfully" });
  } catch (error) {
    console.error("Error deleting course batch:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
