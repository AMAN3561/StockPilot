const express = require("express");
const router = express.Router();

const {
    CreateWareHouse,
    getWareHouse,
    getAllwarehouse,
    UpdateWareHouse,
    DeactivateWareHouse,
    ActivateWareHouse,
    PauseWareHouse
} = require("../controllers/Warehouse");
const {auth} = require("../middlewares/auth");
const {authorizedroles} = require("../middlewares/authorizedroles");
const {authorizeWarehouse} = require("../middlewares/wareHouse");

const { getWarehouseInventory,
    getWarehouseProductInventory} = require("../controllers/Inventory");


router.post("/createwarehouse", auth, authorizedroles("Admin"), CreateWareHouse);

router.get("/all", auth, getAllwarehouse);

router.get("/:warehouseId", auth, authorizeWarehouse, getWareHouse);

router.patch("/:warehouseId", auth, authorizedroles("Admin"), UpdateWareHouse);

router.patch(
    "/:warehouseId/deactivate",
    auth,
    authorizedroles("Admin"),
    DeactivateWareHouse
);

router.patch(
    "/:warehouseId/activate",
    auth,
    authorizedroles("Admin"),
    ActivateWareHouse
);
router.patch(
    "/:warehouseId/pause",
    auth,
    authorizedroles("Admin"),
    PauseWareHouse
);

router.get("/:warehouseId/inventory", auth, authorizeWarehouse, getWarehouseInventory);

router.get(
    "/:warehouseId/inventory/:productId",
    auth,
    authorizeWarehouse,
    getWarehouseProductInventory
);

module.exports = router;