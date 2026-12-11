//import express & router
const express = require("express")
const router = express.Router()

// Tutte su GET/api/opere
router.get("/", (req, res)=> {})

//Su specifico ID
router.get("/:id", (req, res) => {

})

//export di router
module.exports = router