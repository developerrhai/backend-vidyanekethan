const express = require("express");
const router = express.Router();
const courseBatchesController = require("../controllers/courseBatchesController");

// /api/course-batches
router.get("/", courseBatchesController.getCourseBatches);
router.post("/", courseBatchesController.createCourseBatch);
router.put("/:id", courseBatchesController.updateCourseBatch);
router.delete("/:id", courseBatchesController.deleteCourseBatch);

module.exports = router;
