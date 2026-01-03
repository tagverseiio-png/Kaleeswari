const express = require("express");
const router = express.Router();
const lockfile = require('proper-lockfile');
const path = require('path');
const fs = require('fs/promises');
const authenticateToken = require("../middleware/auth");


const SiteContent = "./routes/site.json";

async function writeJsonFileLocked(path, data) {
    let release;

    try {
        release = await lockfile.lock(path, {
            retries: {
                retries: 5,
                factor: 2,
                minTimeout: 50,
                maxTimeout: 500
            }
        });

        const json = JSON.stringify(data, null, 2);
        await fs.writeFile(path, json, 'utf8');
    } finally {
        if (release) {
            await release();
        }
    }
}

router.get("/", async (req, res) => {
    try{
        const data = await fs.readFile(SiteContent, 'utf8');
        return res.json(JSON.parse(data));
    } catch (err){
        return res.status(500).json({message: err.message});
    }
})


router.post("/", authenticateToken, async (req, res) => {
    try {
        await writeJsonFileLocked(SiteContent, req.body);
        res.json({ status: 'ok' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})

module.exports = router;

