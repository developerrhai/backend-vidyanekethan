const db = require("../config/db");

async function migrate() {
  try {
    console.log("Checking for deleted_at column in teacher_student_assessments table...");

    const [columns] = await db.query(
      "SHOW COLUMNS FROM `teacher_student_assessments` LIKE 'deleted_at'"
    );

    if (columns.length === 0) {
      console.log("Column 'deleted_at' not found. Adding it now...");
      await db.query(
        "ALTER TABLE `teacher_student_assessments` ADD COLUMN `deleted_at` datetime DEFAULT NULL"
      );
      console.log("Successfully added 'deleted_at' column.");
    } else {
      console.log("Column 'deleted_at' already exists.");
    }
  } catch (err) {
    console.error("Migration failed:", err.message);
  } finally {
    process.exit();
  }
}

migrate();
