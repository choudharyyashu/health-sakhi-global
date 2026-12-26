import React, { useState } from 'react';
import { ImagePlus } from 'lucide-react';

const TILE_WIDTH = 600;

/** Shrinks the chosen photo in the browser so the landing page stays fast. */
async function toTilePhoto(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, TILE_WIDTH / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.85);
}

export default function TilePhotoInput({ src, onChange }) {
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      onChange(await toTilePhoto(file));
      setError('');
    } catch {
      setError('This photo could not be opened. Please choose a JPG, PNG or WebP image.');
    }
  };

  return (
    <div>
      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tile Photo</span>
      <label className="flex items-center gap-3 p-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 cursor-pointer hover:border-[#059669] focus-within:border-[#059669]">
        {src ? (
          <img src={src} alt="" className="w-[84px] h-14 rounded-lg object-cover object-top shrink-0" />
        ) : (
          <span className="w-[84px] h-14 rounded-lg bg-[#059669]/10 text-[#059669] grid place-items-center shrink-0">
            <ImagePlus className="w-5 h-5" />
          </span>
        )}
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {src ? 'Change photo' : 'Choose photo'}
          <span className="block font-normal text-slate-500 dark:text-slate-400">JPG, PNG or WebP. Wide photos fit best.</span>
        </span>
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} aria-label="Tile Photo" className="sr-only" />
      </label>
      {error && <p role="alert" className="mt-1 text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
}
