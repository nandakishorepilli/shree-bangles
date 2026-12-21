import crypto from "crypto";

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function sign(params: Record<string, string>) {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return crypto
    .createHash("sha1")
    .update(payload + process.env.CLOUDINARY_API_SECRET)
    .digest("hex");
}

export async function uploadImageToCloudinary(
  buffer: Buffer,
  filename: string,
  folder = process.env.CLOUDINARY_FOLDER || "shree-bangles"
) {
  if (!isCloudinaryConfigured()) throw new Error("Cloudinary is not configured");
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const publicId = filename.replace(/\.[^.]+$/, "");
  const params = { folder, public_id: publicId, timestamp };
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buffer)]), filename);
  form.append("api_key", process.env.CLOUDINARY_API_KEY!);
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  form.append("public_id", publicId);
  form.append("signature", sign(params));

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: form }
  );
  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };
  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message || "Cloudinary upload failed");
  }
  return { url: data.secure_url, publicId: data.public_id };
}
