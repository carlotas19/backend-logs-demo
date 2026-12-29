import { Hono } from "hono";
import { createPool } from "../lib/db";
import { getObject, putObject } from "../lib/storage";
import { page } from "./ui";

const pool = createPool("profiles-app");
const app = new Hono();

const MAX_BYTES = 8 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

app.get("/", (c) => c.html(page));

app.get("/api/profiles", async (c) => {
  const { rows } = await pool.query(
    `SELECT id, name, role, avatar_key, avatar_status, updated_at
       FROM profiles ORDER BY name`
  );
  return c.json(rows);
});

app.post("/api/profiles/:id/avatar", async (c) => {
  const id = c.req.param("id");
  const form = await c.req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return c.json({ error: "Attach an image as `file`." }, 400);

  const ext = EXTENSIONS[file.type];
  if (!ext) return c.json({ error: "Upload a PNG, JPEG, WebP or GIF." }, 400);
  if (file.size > MAX_BYTES) return c.json({ error: "Images can be up to 8 MB." }, 400);

  const { rowCount } = await pool.query(
    `UPDATE profiles SET avatar_status = 'processing', updated_at = now() WHERE id = $1`,
    [id]
  );
  if (!rowCount) return c.json({ error: "Profile not found." }, 404);

  const key = `uploads/${id}/${crypto.randomUUID()}.${ext}`;
  await putObject(key, new Uint8Array(await file.arrayBuffer()), file.type);
  console.log(`uploaded ${key} (${file.size} bytes)`);

  return c.json({ ok: true, key }, 202);
});

app.get("/media/*", async (c) => {
  const key = c.req.path.slice("/media/".length);
  if (!key.startsWith("avatars/")) return c.notFound();
  try {
    const { bytes, contentType } = await getObject(key);
    return new Response(Buffer.from(bytes), {
      status: 200,
      headers: {
      "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return c.notFound();
  }
});

export default app;
