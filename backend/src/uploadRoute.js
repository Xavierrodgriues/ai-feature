import express from "express";
import multer from "multer";
import mammoth from "mammoth";
import fs from "fs";
import path from "path";
import { extractResumeWithGemini } from "./geminiClient.js";

// ⭐ FIX FOR PDF-PARSE IN NODE 18–20–22–24 (ESM SAFE)
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");
// -----------------------------------------------------

const router = express.Router();
const upload = multer({ dest: "tmp/" });

router.post("/upload-resume", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const filePath = path.resolve(req.file.path);
    const mime = req.file.mimetype;
    const fileName = req.file.originalname;

    console.log("Received file:", fileName, mime);

    let textContent = "";

    /* ========================================================
       PDF FILE HANDLING
       ======================================================== */
    if (mime === "application/pdf") {
      const buffer = fs.readFileSync(filePath);
      const parsed = await pdfParse(buffer);
      textContent = parsed.text;

    /* ========================================================
       DOCX FILE HANDLING
       ======================================================== */
    } else if (
      mime ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mime === "application/msword"
    ) {
      const buffer = fs.readFileSync(filePath);
      const doc = await mammoth.extractRawText({ buffer });
      textContent = doc.value;

    } else {
      fs.unlinkSync(filePath);
      return res.status(400).json({
        error: "Unsupported file type. Upload PDF or DOCX.",
      });
    }

    // remove temp file
    fs.unlinkSync(filePath);

    if (!textContent.trim()) {
      return res.status(400).json({
        error: "Could not extract text from file",
      });
    }

    console.log("Raw text length:", textContent.length);

    /* ========================================================
       CALL GEMINI 2.0 FLASH
       ======================================================== */
    const parsed = await extractResumeWithGemini(textContent);

    console.log("==== Parsed Resume (Gemini) ====");
    console.dir(parsed, { depth: null });
    console.log("================================");

    /* ========================================================
       SEND TO FRONTEND
       parsedPreview = ALWAYS STRING → prevents React crash!
       ======================================================== */
    return res.json({
      ok: true,
      parsedData: parsed,                        // full resume JSON
      parsedPreview: parsed?.name || "Resume",   // always a string
    });

  } catch (err) {
    console.error("Upload error:", err);
    return res.status(500).json({
      error: "Failed to process resume",
    });
  }
});

export default router;
