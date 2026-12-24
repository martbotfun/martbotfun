import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const MAX_FILE_SIZE = 3 * 1024 * 1024;
const allowedTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);

type ImageSignature = {
  extension: 'png' | 'jpg' | 'webp';
  contentType: string;
};

function detectImage(bytes: Uint8Array): ImageSignature | null {
  const isPng = [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value);
  if (isPng) return { extension: 'png', contentType: 'image/png' };

  const isJpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (isJpeg) return { extension: 'jpg', contentType: 'image/jpeg' };

  const riff = String.fromCharCode(...Array.from(bytes.slice(0, 4))) === 'RIFF';
  const webp = String.fromCharCode(...Array.from(bytes.slice(8, 12))) === 'WEBP';
  if (riff && webp) return { extension: 'webp', contentType: 'image/webp' };

  return null;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Choose an image to upload.' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'Token logos must be 3 MB or smaller.' }, { status: 413 });
    }
    if (!allowedTypes.has(file.type)) {
      return NextResponse.json({ error: 'Use a PNG, JPEG, or WebP image.' }, { status: 415 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const image = detectImage(bytes);
    if (!image || image.contentType !== file.type) {
      return NextResponse.json({ error: 'That file is not a supported image.' }, { status: 415 });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json({ error: 'Logo uploads are temporarily unavailable.' }, { status: 503 });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
    const path = `${crypto.randomUUID()}.${image.extension}`;
    const { error } = await supabase.storage.from('token-logos').upload(path, bytes, {
      contentType: image.contentType,
      cacheControl: '31536000',
      upsert: false,
    });

    if (error) {
      console.error('token logo upload failed', error);
      return NextResponse.json({ error: 'The logo could not be uploaded.' }, { status: 500 });
    }

    const { data } = supabase.storage.from('token-logos').getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl });
  } catch (error) {
    console.error('token logo request failed', error);
    return NextResponse.json({ error: 'The logo could not be uploaded.' }, { status: 500 });
  }
}
