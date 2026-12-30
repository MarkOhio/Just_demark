const COVERS = ['cover-green', 'cover-blue', 'cover-purple', 'cover-orange', 'cover-pink', 'cover-cyan', 'cover-slate'];
export function coverClass(slug: string) {
  let h = 0; for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COVERS[h % COVERS.length];
}
export const shortDate = (s: string | null) => (s ? s.slice(0, 10) : '');
export const coverStyle = (url: string | null) =>
  url ? { backgroundImage: `linear-gradient(180deg,transparent,#0F1F17e8),url('${url}')`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined;
