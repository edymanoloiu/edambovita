import CookieConsent from "react-cookie-consent";

export default function ConsentFooter({ onAccept }) {
	return (
		<>
			<CookieConsent
				acceptOnOverlayClick={false}
				acceptOnScroll={false}
				location="bottom"
				buttonText="Accept"
				enableDeclineButton
				declineButtonText="Refuz"
				declineCookieValue="false"
				cookieName="trConsent"
				style={{ background: "#000", zIndex: 200000 }}
				buttonStyle={{ color: "#fff", fontSize: "16px", background: 'transparent', border: '1px white solid', 'border-radius': '0.5rem', padding: '0.5rem' }}
				expires={365}
				onAccept={onAccept}
				overlay={true}>
				Folosim cookie-uri opționale pentru măsurarea audienței și afișarea reclamelor. Aceste servicii pornesc numai dacă accepți. Poți refuza și continua navigarea.
			</CookieConsent>
		</>
	);
}