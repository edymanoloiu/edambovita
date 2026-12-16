import { getAllPosts as readGetAllPosts } from "../../lib/api";
import { getHomepagePosts as readGetHomepagePosts } from "../../lib/homepagePostsIndex";
import { fetchPartnerSitemaps } from "../../lib/partnerRssFeeds";
import { isRecomandarePost, dedupePostsBySlug } from "../../lib/recomandarePosts";
import { buildLocalPostsWithPromos, sortPostsByDate } from "../../lib/homepagePosts";
import HeadMeta from "../components/elements/HeadMeta";
import FooterOne from "../components/footer/FooterOne";
import HeaderOne from "../components/header/HeaderOne";
import WeboratoryTimesHome from "../components/weboratory/WeboratoryTimesHome";
import publication from "../data/publication";
import site from "../data/weboratorySite";

// Keep recurring daily filler out of the homepage without removing article URLs.
const hasDailyDate = (title) => /\b\d{1,2}\s+(?:ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie)\s+20\d{2}\b/i.test(title || "");
const isDailyEventsTitle = (title) => hasDailyDate(title) && /(?:^evenimente(?:le)?\b|^activități (?:și evenimente|culturale)\b|^agenda culturală|^calendarul cultural\b|^cele mai importante evenimente\b|^celebrările culturale din\b|^o zi plină de evenimente\b|^zile pline de cultură|^cultur[ăa] (?:în|din)\b|^.+(?:se îmbracă în cultură|o zi plină de cultură)(?=\s|:|$)|:\s*evenimente(?:le)?\b)/i.test(title || "");
const isDailyRecapTitle = (title) => hasDailyDate(title) && /^(?:știri din județul\b|incidente (?:și )?(?:evenimente|majore|notabile)\b)/i.test(title || "");
const isHomepageNews = (post) => {
  const slug = String(post?.slug || "").toLowerCase();
  if (/horoscop/i.test(post?.title || "")) return false;
  if (isDailyEventsTitle(post?.title) || isDailyRecapTitle(post?.title)) return false;
  if (["Horoscop", "Ce s-a întâmplat ieri", "Evenimentele zilei"].includes(post?.cate) || ["horoscop", "ce-s-a-intamplat-ieri", "evenimentele-zilei"].includes(post?.categorySlug)) return false;
  return !/^(?:horoscop(?:ul)?|astrele-azi-horoscop(?:ul)?|ce-spun-astrele-azi-horoscop(?:ul)?|ce-s-a-intamplat-ieri|rezumatul-evenimentelor-din|cele-mai-importante-evenimente-culturale-din|evenimentele-(?:zilei|din|de-pe|relevante|semnificative|notabile|culturale)|evenimente-culturale-de-marca|agenda-culturala|cultura-in-.+-evenimentele-cheie|evenimente-si-(?:noutati-locale|informatii-utile)|activitati-si-evenimente-din)(?:-|$)/.test(slug);
};
const getAllPosts = (...args) => readGetAllPosts(...args).filter(isHomepageNews);
const getHomepagePosts = async (...args) => (await readGetHomepagePosts(...args)).filter(isHomepageNews);

const HomeOne = ({ allPosts, localPosts, culturePosts, sitemaps }) => {
	const nationalPosts = sitemaps?.pc ?? [];

	return (
		<>
			<HeadMeta
				fullPageTitle={publication.seo.title}
				metaDesc={publication.seo.description}
				ogTitle={publication.seo.openGraph.title}
				ogDescription={publication.seo.openGraph.description}
				twitterTitle={publication.seo.twitter.title}
				twitterDescription={publication.seo.twitter.description}
			/>
			<HeaderOne />
			<section className="container" aria-label="Rubrici zilnice" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", paddingTop: "1rem", paddingBottom: "1rem" }}>
				<a href="/categorie/horoscop" style={{ display: "inline-block", padding: "0.55rem 0.9rem", border: "1px solid #d5d9de", borderRadius: "999px", background: "#f8f9fa", color: "#26313d", fontWeight: 600, fontSize: "0.9rem" }}>Horoscop</a>
				<a href="/categorie/ce-s-a-intamplat-ieri" style={{ display: "inline-block", padding: "0.55rem 0.9rem", border: "1px solid #d5d9de", borderRadius: "999px", background: "#f8f9fa", color: "#26313d", fontWeight: 600, fontSize: "0.9rem" }}>Ce s-a întâmplat ieri</a>
				<a href="/categorie/evenimentele-zilei" style={{ display: "inline-block", padding: "0.55rem 0.9rem", border: "1px solid #d5d9de", borderRadius: "999px", background: "#f8f9fa", color: "#26313d", fontWeight: 600, fontSize: "0.9rem" }}>Evenimentele zilei</a>
			</section>
			<WeboratoryTimesHome
				localPosts={localPosts}
				culturePosts={culturePosts}
				nationalPosts={nationalPosts}
				sitemaps={sitemaps}
			/>
			<FooterOne />
		</>
	);
};

export default HomeOne;

const RSS_TIMEOUT_MS = 15000;

function rssItemsFromSettled(settled, maxItems) {
	if (!settled || settled.status !== 'fulfilled') return [];
	const items = settled.value?.items;
	return Array.isArray(items) ? items.slice(0, maxItems) : [];
}



export async function getStaticProps({ res }) {
	if (res) {
		res.setHeader(
			"Cache-Control",
			"public, s-maxage=300, stale-while-revalidate=86400",
		);
		res.setHeader(
			"CDN-Cache-Control",
			"public, s-maxage=300, stale-while-revalidate=86400",
		);
	}


	const posts = (await getHomepagePosts())
		.filter((post) => !isRecomandarePost(post));

	const takeLatest = (predicate, limit = 30) =>
		sortPostsByDate(posts.filter(predicate)).slice(0, limit);

	const uniqueFromAll = dedupePostsBySlug(posts);
	const localPosts = buildLocalPostsWithPromos(uniqueFromAll, site.localCate).slice(0, 60);
	const culturePosts = uniqueFromAll
		.filter((a) => a.cate === 'Evenimente si cultura')
		.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 30);

	const allPosts = [
		...takeLatest((a) => a.cate === 'Evenimente si cultura'),
		...takeLatest((a) => a.cate === site.localCate),
		...takeLatest((a) => a.cate === 'Stiri nationale si internationale'),
		...takeLatest((a) => a.isPromo),
	];

	const sitemaps = await fetchPartnerSitemaps();
return {
		props: {
			allPosts,
			localPosts,
			culturePosts,
			sitemaps,
		},
	};
}
