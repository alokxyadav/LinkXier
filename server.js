import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Generate random shortcode
function generateCode(length = 6) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

// 🟢 Create Short Link
app.post("/shorten", async (req, res) => {
  const { longurl, customCode } = req.body;
  const code = customCode && customCode.trim() !== "" ? customCode : generateCode();

  const { data, error } = await supabase
    .from("links")
    .insert([{ shortcode: code, longurl }]);

  if (error) return res.status(400).json({ error: error.message });

  res.json({ short: `${req.protocol}://${req.get("host")}/${code}` });
});

// 🔁 Redirect Short Link
app.get("/:code", async (req, res) => {
  const { code } = req.params;
  const { data, error } = await supabase
    .from("links")
    .select("longurl")
    .eq("shortcode", code)
    .single();

  if (error || !data) return res.status(404).send("Link not found");
  res.redirect(data.longurl);
});

// Start local server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
