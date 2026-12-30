/** Ảnh không tải được (mất mạng, liên kết hỏng) sẽ được thay bằng ô màu có chữ viết tắt. */
export function installImageFallback(): void {
  window.addEventListener(
    'error',
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement) || img.dataset.fallback) return;
      img.dataset.fallback = 'true';
      const words = (img.alt || 'BV').replace(/^.*\.\s*/, '').replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/);
      const initials = `${words[0]?.[0] || 'B'}${words.length > 1 ? words[words.length - 1][0] : ''}`.toUpperCase();
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ccfbf1"/><text x="200" y="150" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif" font-size="96" font-weight="700" fill="#0f766e">${initials}</text></svg>`;
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    },
    true
  );
}
