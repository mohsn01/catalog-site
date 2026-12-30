// Copies the local catalog (dev.db + public/uploads) into Supabase.
// It only reads the local files. Rows are written in one transaction, so a
// failure leaves the online database empty and the script can be run again.
import "dotenv/config";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import pg from "pg";
import sharp from "sharp";

const UPLOADS = path.join("public", "uploads");
// Parents before children. Session is left out: logins belong to the old address.
const TABLES = [
  "User", "GuestSession", "Category", "Product", "ProductImage",
  "Comment", "Like", "CartItem", "QuoteRequest",
];
const BOOLEANS = new Set(["published", "featured"]);
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", pdf: "application/pdf" };

function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing from .env. See .env.example.`);
  return value;
}

const local = new DatabaseSync(process.env.SOURCE_DB ?? "dev.db", { readOnly: true });
const rows = Object.fromEntries(TABLES.map((t) => [t, local.prepare(`SELECT * FROM "${t}"`).all()]));

// Never put an account with the published default password online.
const weak = rows.User.filter((u) => u.role !== "CUSTOMER" && bcrypt.compareSync("admin123", u.passwordHash));
if (weak.length > 0) {
  const password = process.env.NEW_ADMIN_PASSWORD ?? "";
  if (password.length < 12) {
    throw new Error(
      `These accounts still use admin123: ${weak.map((u) => u.email).join(", ")}. ` +
        "Set NEW_ADMIN_PASSWORD (at least 12 characters) in .env, then run this again.",
    );
  }
  for (const user of weak) user.passwordHash = bcrypt.hashSync(password, 10);
}

const files = [];
for (const folder of await readdir(UPLOADS, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  for (const name of await readdir(path.join(UPLOADS, folder.name))) files.push({ folder: folder.name, name });
}

// Stop before copying anything if the catalog points at a missing picture.
const attachments = rows.QuoteRequest.flatMap((q) => (q.attachments ? JSON.parse(q.attachments) : []));
const missing = [...rows.ProductImage.map((i) => i.path), ...rows.Category.map((c) => c.imagePath), ...attachments]
  .filter((p) => p?.startsWith("/uploads/"))
  .filter((p) => !existsSync(path.join("public", p)));
if (missing.length > 0) throw new Error(`Missing picture files:\n${missing.join("\n")}`);

const url = env("SUPABASE_URL");
const { storage } = createClient(url, env("SUPABASE_SECRET_KEY"), { auth: { persistSession: false } });
const connectionString = env("DATABASE_URL");
const isLocal = ["localhost", "127.0.0.1"].includes(new URL(connectionString).hostname);
const db = new pg.Client({ connectionString, ssl: isLocal ? undefined : { rejectUnauthorized: false } });
await db.connect();

try {
  const { rows: existing } = await db.query('SELECT (SELECT count(*) FROM "Product") + (SELECT count(*) FROM "User") AS n');
  if (Number(existing[0].n) > 0) throw new Error("The online database already has data, so nothing was copied.");

  const { data: buckets, error: bucketError } = await storage.listBuckets();
  if (bucketError) throw new Error(`Could not reach Supabase Storage: ${bucketError.message}`);
  for (const [name, isPublic] of [["catalog", true], ["inquiries", false]]) {
    if (buckets.some((b) => b.name === name)) continue;
    const { error } = await storage.createBucket(name, { public: isPublic });
    if (error) throw new Error(`Could not create the ${name} bucket: ${error.message}`);
  }

  let before = 0;
  let after = 0;
  let done = 0;
  const queue = [...files];
  async function worker() {
    for (let file = queue.shift(); file; file = queue.shift()) {
      const original = await readFile(path.join(UPLOADS, file.folder, file.name));
      let body = original;
      const isAttachment = file.folder === "inquiries";
      const extension = path.extname(file.name).slice(1).toLowerCase();
      if (!isAttachment && ["jpg", "jpeg", "png", "webp"].includes(extension)) {
        const image = sharp(original).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true });
        const smaller = await (extension === "png" ? image.png() : extension === "webp" ? image.webp({ quality: 82 }) : image.jpeg({ quality: 82 })).toBuffer();
        if (smaller.length < original.length) body = smaller;
      }
      const { error } = await storage
        .from(isAttachment ? "inquiries" : "catalog")
        .upload(isAttachment ? file.name : `${file.folder}/${file.name}`, body, {
          contentType: TYPES[extension] ?? "application/octet-stream",
          cacheControl: "31536000",
          upsert: true,
        });
      if (error) throw new Error(`Could not upload ${file.folder}/${file.name}: ${error.message}`);
      before += original.length;
      after += body.length;
      done += 1;
      if (done % 50 === 0) console.log(`Pictures: ${done} of ${files.length}`);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  console.log(`Files copied: ${done} (${(before / 1e6).toFixed(0)} MB, now ${(after / 1e6).toFixed(0)} MB)`);

  const online = (p) =>
    p?.startsWith("/uploads/") ? storage.from("catalog").getPublicUrl(p.slice("/uploads/".length)).data.publicUrl : p;
  for (const image of rows.ProductImage) image.path = online(image.path);
  for (const category of rows.Category) category.imagePath = online(category.imagePath);

  await db.query("BEGIN");
  await db.query("SET LOCAL TIME ZONE 'UTC'");
  for (const table of TABLES) {
    for (const row of rows[table]) {
      const columns = Object.keys(row);
      await db.query(
        `INSERT INTO "${table}" (${columns.map((c) => `"${c}"`).join(", ")}) VALUES (${columns.map((_, i) => `$${i + 1}`).join(", ")})`,
        columns.map((c) => (BOOLEANS.has(c) ? Boolean(row[c]) : row[c])),
      );
    }
    const { rows: counted } = await db.query(`SELECT count(*)::int AS n FROM "${table}"`);
    if (counted[0].n !== rows[table].length) throw new Error(`${table}: expected ${rows[table].length}, found ${counted[0].n}`);
    console.log(`${table}: ${counted[0].n} of ${rows[table].length}`);
  }
  await db.query("COMMIT");
  console.log("Done. Every count matches. Your local files were not changed.");
} catch (error) {
  await db.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  await db.end();
}
