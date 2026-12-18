import "bootstrap/dist/css/bootstrap.css";
import "../styles/style.css";
import "../styles/breaking-news-2.css";
import "../styles/times-magazine.css";
import Script from 'next/script'
import ConsentFooter, { getConsentPreferences } from "../components/consentFooter";
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

function MyApp({ Component, pageProps }) {
	const [hasConsent, setHasConsent] = useState(false);
	useEffect(() => {
		const consent = getConsentPreferences();
		setHasConsent(Boolean(consent?.analytics && consent?.marketing));
	}, []);
	const router = useRouter();

	useEffect(() => {
		document.body.classList.add('bn2-theme');
		return () => document.body.classList.remove('bn2-theme');
	}, []);

	useEffect(() => {
		const loadLink = (href) => {
			const link = document.createElement('link');
			link.rel = 'stylesheet';
			link.href = href;
			document.head.appendChild(link);
		};
		loadLink('/css/fontawesome-all.min.css');
		loadLink('/css/iconfont.css');
		loadLink('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,300;1,400;1,500;1,600;1,700;1,800&display=swap');
	}, []);

	useEffect(() => {
		const handleRouteChange = (url) => {
			if ((hasConsent || document.getElementById("consent-analytics-script")) && typeof window.gtag === "function") window.gtag('config', 'G-HY8QSX61C4', { page_path: url });
		};
		router.events.on('routeChangeComplete', handleRouteChange);
		return () => router.events.off('routeChangeComplete', handleRouteChange);
	}, [router.events, hasConsent]);

	return (
		<>
			{/*  Global site tag (gtag.js) - Google Analytics */}
			{hasConsent && (<>
<Script
				src="https://www.googletagmanager.com/gtag/js?id=G-HY8QSX61C4"
				strategy="afterInteractive"
			/>
			<Script
			src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8393185642530610"
			strategy="lazyOnload"
			crossOrigin="anonymous"
			/>
			<Script id="google-analytics" strategy="afterInteractive">
				{`
					window.dataLayer = window.dataLayer || [];
					function gtag(){dataLayer.push(arguments);}
					gtag('js', new Date());
					gtag('consent', 'default', {
						'ad_storage': 'granted',
						'analytics_storage': 'granted',
						'functionality_storage': 'granted',
						'personalization_storage': 'granted',
						'security_storage': 'granted'
					});

					gtag('config', 'G-HY8QSX61C4', { page_path: window.location.pathname });
				`}
			</Script>
			</>)}
			<ConsentFooter onAccept={() => setHasConsent(true)} />
			<Component {...pageProps} />
		</>
	)
}

export default MyApp
