import { useEffect, useState } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';

/** Tile color behind each tool's logo, shared by the hero and the skills keyboard. */
export const keyColors: Record<string, string> = {
  Claude: '#ff7a45', Codex: '#7ed957', Framer: '#3046FF', 'VS Code': '#1fa2ff', Cursor: '#F6C445',
  Figma: '#a259ff', Photoshop: '#31a8ff', Illustrator: '#ff9a00', Notion: '#ff7eb3',
};

/** Draws an SVG logo onto a canvas texture so it stays crisp in WebGL. */
export function useLogoTexture(src: string) {
  const [tex, setTex] = useState<CanvasTexture | null>(null);
  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      c.getContext('2d')!.drawImage(img, 0, 0, 256, 256);
      const t = new CanvasTexture(c);
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
    };
    img.width = img.height = 256;
    img.src = src;
    return () => { alive = false; };
  }, [src]);
  return tex;
}
