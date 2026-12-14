import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import publication from "../../data/publication";
import OffcanvasMenu from "./OffcanvasMenu";

const HeaderOne = () => {
    const [show, setShow] = useState(false);

    return (
        <>
            <OffcanvasMenu ofcshow={show} ofcHandleClose={() => setShow(false)} />
            <header className="page-header">
                <nav className="navbar bg-white compact-news-header" aria-label="Navigare principală">
                    <div className="container">
                        <div className="navbar-inner">
<div className="brand-logo-container">
								<Link href="/">
									
										<Image
											src={publication.favicon || "/images/cropped_image.png"}
											alt={publication.publicationName}
											width={56}
											height={56}
										/>
									
								</Link>
							</div>
                            <div className="compact-news-links">
                                <Link href="/categorie/azi-in-targoviste/">Ultimele știri</Link>
                                <Link href="/evenimente/">Evenimente</Link>
                            </div>
                            <div className="navbar-extra-features">
                                <button type="button" className="side-nav-toggler" onClick={() => setShow(true)} aria-label="Deschide meniul" aria-expanded={show}>
                                    <span />
                                    <span />
                                    <span />
                                </button>
                            </div>
                        </div>
                    </div>
                </nav>
            </header>
        </>
    );
};

export default HeaderOne;
