import { Hono } from "hono";
import { Jimp } from "jimp";
import { createPool } from "../lib/db";
import { getObject, putObject } from "../lib/storage";

const pool = createPool("onupload");
const app = new Hono();

const SIZE = 256;
const STATEMENT_TIMEOUT = "500ms";

// uploads/<profile-id>/<upload-id>.<ext>
const UPLOAD_KEY = /^uploads\/([a-z0-9-]+)\/([0-9a-f-]{36})\.(png|jpe?g|webp|gif)$/;

app.post("/", async (c) => {
  if (!c.req.header("x-neon-trigger-invocation-id")) {
    return c.json({ error: "not a trigger call" }, 401);
  }

  const { data } = await c.req.json<{ data: { bucket_name: string; object_key: string } }>();
  const match = UPLOAD_KEY.exec(data.object_key);
  if (!match) return c.json({ ignored: true });
  const [, profileId, uploadId] = match;

  console.log(`processing avatar ${data.object_key}`);

  const original = await getObject(data.object_key);
  const image = await Jimp.read(Buffer.from(original.bytes));
  image.cover({ w: SIZE, h: SIZE });
  const resized = await image.getBuffer("image/png");

  const avatarKey = `avatars/${profileId}/${uploadId}-${SIZE}.png`;
  await putObject(avatarKey, resized, "image/png");
  console.log(`resized to ${SIZE}x${SIZE}: ${avatarKey}`);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Trigger retries pile up if a job holds a connection for long, so cap it.
    await client.query(`SET LOCAL statement_timeout = '${STATEMENT_TIMEOUT}'`);
    await client.query(
      `UPDATE profiles
          SET avatar_key = $1, avatar_status = 'ready', updated_at = now()
        WHERE id = $2`,
      [avatarKey, profileId]
    );
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK").catch(() => {});
    console.error(`avatar update failed for profile ${profileId}`);
    return c.json({ ok: false });
  } finally {
    client.release();
  }

  console.log(`avatar ready for profile ${profileId}`);
  return c.json({ ok: true, avatar_key: avatarKey });
});

export default app;
