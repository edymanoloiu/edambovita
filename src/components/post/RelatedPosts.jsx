import Link from 'next/link';

export default function RelatedPosts({ posts = [] }) {
  if (!posts.length) return null;
  return (
    <aside className="container m-b-xs-30" aria-label="Articole pe aceeași temă">
      <h2 className="axil-post-title">Pe aceeași temă</h2>
      <ul>
        {posts.map(post => <li key={post.slug}><Link href={`/post/${post.slug}/`}>{post.title}</Link></li>)}
      </ul>
    </aside>
  );
}
