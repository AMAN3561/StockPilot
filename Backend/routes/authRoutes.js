const express = require("express");
const router = express.Router();


const {login, signup, changePassword} = require("../controllers/auth");
const {auth} = require("../middlewares/auth");

const {authorizedroles} = require("../middlewares/authorizedroles");

router.post("/login", login);

router.post("/signup", auth, authorizedroles("Admin"), signup);

router.patch("/changepassword", auth,changePassword);

module.exports = router;