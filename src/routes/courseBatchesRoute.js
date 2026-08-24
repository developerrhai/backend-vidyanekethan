const express = require("express");
const router = express.Router();
const courseBatchesController = require("../controllers/courseBatchesController");

router.get("/", courseBatchesController.getAllBatches);
router.post("/", courseBatchesController.createBatch);
router.put("/:id", courseBatchesController.updateBatch);
router.delete("/:id", courseBatchesController.deleteBatch);

module.exports = router;
