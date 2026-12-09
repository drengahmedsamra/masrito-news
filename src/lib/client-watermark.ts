export async function compressAndWatermarkImage(
  file: File,
  options: {
    maxWidth?: number;
    quality?: number;
    addLogo?: boolean;
  } = {}
): Promise<string> {
  const maxWidth = options.maxWidth ?? 1200;
  const quality = options.quality ?? 0.82;
  const addLogo = options.addLogo ?? true;

  const readerUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = readerUrl;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return readerUrl;

  ctx.drawImage(img, 0, 0, width, height);

  if (addLogo) {
    try {
      const logo = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = "/images/masrito-logo.jpg";
      });

      const margin = Math.max(12, Math.round(width * 0.022));
      const logoW = Math.max(96, Math.min(220, Math.round(width * 0.18)));
      const ratio = logo.naturalHeight > 0 ? logo.naturalHeight / logo.naturalWidth : 345 / 1024;
      const logoH = Math.round(logoW * ratio);
      const padX = Math.max(8, Math.round(logoW * 0.08));
      const padY = Math.max(5, Math.round(logoH * 0.14));

      const boxW = logoW + padX * 2;
      const boxH = logoH + padY * 2;
      const boxX = width - boxW - margin;
      const boxY = height - boxH - margin;
      const radius = Math.max(8, Math.round(boxH * 0.22));

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, radius);
      ctx.fill();

      ctx.shadowColor = "transparent";
      ctx.lineWidth = Math.max(1.5, Math.round(width * 0.002));
      ctx.strokeStyle = "rgba(217, 4, 4, 0.45)";
      ctx.stroke();

      ctx.drawImage(logo, boxX + padX, boxY + padY, logoW, logoH);
      ctx.restore();
    } catch {
      // If logo fails to load, return compressed photo gracefully
    }
  }

  return canvas.toDataURL("image/jpeg", quality);
}
