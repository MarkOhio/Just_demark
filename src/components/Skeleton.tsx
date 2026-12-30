export const SkeletonBlock = ({ h = 120, w = '100%', r = 14 }: { h?: number; w?: string; r?: number }) =>
  <div className="skel" style={{ height: h, width: w, borderRadius: r }} aria-hidden="true" />;

export const SkeletonCard = () => (
  <article className="product-card skel-card" aria-hidden="true"><div className="product-inner"><div className="product-face product-front skel" /></div></article>
);
export const SkeletonGrid = ({ n = 6 }: { n?: number }) => (
  <div className="product-grid" aria-busy="true" aria-label="Loading projects">{Array.from({ length: n }, (_, i) => <SkeletonCard key={i} />)}</div>
);
export function NetError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div className="net-error" role="alert"><p>{message}</p><button className="btn small" onClick={onRetry}>Try again</button></div>;
}
