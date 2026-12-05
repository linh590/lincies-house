import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStayListing, stayListings } from "../stayData";

type StayPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return stayListings.map((listing) => ({ slug: listing.slug }));
}

export async function generateMetadata({ params }: StayPageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = getStayListing(slug);
  if (!listing) return { title: "Home not found | Lincies House" };
  return {
    title: `${listing.title} | Lincies House Stays`,
    description: listing.description,
    openGraph: {
      title: `${listing.title} | Lincies House Stays`,
      description: listing.description,
      images: [{ url: listing.images[0], width: 1200, height: 900, alt: listing.title }],
    },
  };
}

export default async function StayDetailPage({ params }: StayPageProps) {
  const { slug } = await params;
  const listing = getStayListing(slug);
  if (!listing) notFound();

  const quickHighlights = [
    ["🏠", listing.type],
    ["👥", listing.sleeps],
    ["🛏", listing.bedrooms],
    ["🚿", listing.bathrooms],
    ["🚗", listing.parking],
    ["📶", listing.wifi],
    ["🔑", listing.checkIn],
  ];
  const houseOptions = listing.airbnbOptions?.filter((option) => option.kind === "House") ?? [];
  const roomOptions = listing.airbnbOptions?.filter((option) => option.kind === "Room") ?? [];

  return (
    <main className="stay-detail-page">
      <nav className="stays-nav detail-nav">
        <Link className="stays-logo" href="/">
          <img src="/assets/lincies-house-logo-transparent.png" alt="Lincies House" />
        </Link>
        <div>
          <Link href="/stays">All Stays</Link>
          <Link href="/#contact">Contact</Link>
        </div>
      </nav>

      <section className="stay-detail-shell">
        <div className="stay-gallery-layout">
          <img className="stay-hero-photo" src={listing.images[0]} alt={`${listing.title} hero`} />
          <div className="stay-thumb-grid">
            {listing.images.slice(1, 7).map((image, index) => (
              <img src={image} alt={`${listing.title} preview ${index + 2}`} key={image} />
            ))}
          </div>
        </div>

        <div className="stay-title-block">
          <div>
            <div className="kicker">Lincies House Stays</div>
            <h1>{listing.title}</h1>
            <p className="stay-location">Location: {listing.location}</p>
            <p>{listing.description}</p>
          </div>
          <a className="stay-airbnb-pill" href={listing.bookUrl} target="_blank" rel="noreferrer">
            Book on Airbnb →
          </a>
        </div>

        {listing.airbnbOptions && listing.airbnbOptions.length > 0 && (
          <section className="stay-info-section stay-booking-options" id="stay-options">
            <div className="stay-section-head">
              <div>
                <div className="kicker">Verified on Airbnb</div>
                <h2>Choose your stay</h2>
                <p>Each option opens the matching public Airbnb listing so guests can verify the property and booking details.</p>
              </div>
            </div>
            <nav className="stay-option-switch" aria-label="Choose house or room">
              {houseOptions.length > 0 && <a href="#house-options">Entire House</a>}
              {roomOptions.length > 0 && <a href="#room-options">Private Rooms</a>}
            </nav>
            {houseOptions.length > 0 && <div className="stay-booking-option-group" id="house-options">
              <h3>Entire House</h3>
              <div className="stay-booking-option-grid">
                {houseOptions.map((option) => (
                  <a className="stay-booking-option-card" href={option.url} target="_blank" rel="noreferrer" key={option.url}>
                    <img src={option.image} alt={`${option.title} on Airbnb`} />
                    <div>
                      <span>{option.kind}</span>
                      <h3>{option.title}</h3>
                      <p>{option.meta}</p>
                      <b>View public Airbnb listing →</b>
                    </div>
                  </a>
                ))}
              </div>
            </div>}
            {roomOptions.length > 0 && <div className="stay-booking-option-group" id="room-options">
              <h3>Private Rooms</h3>
              <div className="stay-booking-option-grid">
                {roomOptions.map((option) => (
                  <a className="stay-booking-option-card" href={option.url} target="_blank" rel="noreferrer" key={option.url}>
                    <img src={option.image} alt={`${option.title} on Airbnb`} />
                    <div>
                      <span>{option.kind}</span>
                      <h3>{option.title}</h3>
                      <p>{option.meta}</p>
                      <b>View public Airbnb listing →</b>
                    </div>
                  </a>
                ))}
              </div>
            </div>}
          </section>
        )}

        <section className="stay-info-section">
          <h2>Quick Highlights</h2>
          <div className="stay-highlight-grid">
            {quickHighlights.map(([icon, label]) => (
              <div className="stay-highlight-card" key={label}>
                <span>{icon}</span>
                <b>{label}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="stay-two-column">
          <div className="stay-info-section">
            <h2>Why Guests Love This Home</h2>
            <ul className="stay-check-list">
              {listing.love.map((item) => (
                <li key={item}>✨ {item}</li>
              ))}
            </ul>
          </div>
          <div className="stay-info-section">
            <h2>Location Highlights</h2>
            <ul className="stay-check-list location-list">
              {listing.locationHighlights.map((item) => (
                <li key={item}>📍 {item}</li>
              ))}
            </ul>
          </div>
        </section>

        {!["el-sereno-two-bedroom-home", "west-covina-four-bedroom-monthly-home"].includes(listing.slug) && <section className="stay-info-section stay-review-section">
          <div className="stay-section-head">
            <div>
              <div className="kicker">Airbnb Guest Reviews</div>
              <h2>Real guest notes that build trust.</h2>
            </div>
            <a href={listing.reviewUrl} target="_blank" rel="noreferrer">See more reviews on Airbnb →</a>
          </div>
          {listing.reviews.length > 0 ? (
            <div className="stay-review-grid">
              {listing.reviews.map((review) => (
                <blockquote key={review}>
                  <span>★★★★★</span>
                  “{review}”
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="stay-review-empty">
              <span>★★★★★</span>
              <p>Guest reviews for this home are available on the Airbnb listing.</p>
              <a className="stay-airbnb-pill" href={listing.reviewUrl} target="_blank" rel="noreferrer">
                View guest reviews on Airbnb →
              </a>
            </div>
          )}
        </section>}

        <section className="stay-extra-photos">
          {listing.images.slice(7, 10).map((image, index) => (
            <img src={image} alt={`${listing.title} extra preview ${index + 8}`} key={image} />
          ))}
        </section>

        <section className="stay-cta-panel">
          <div>
            <div className="kicker">Ready to stay?</div>
            <h2>Book this home or contact us for a longer stay.</h2>
            <p>Great for travel nurses, business trips, insurance relocation and mid-term stays.</p>
          </div>
          <div className="stay-cta-actions">
            <a className="btn primary" href={listing.bookUrl} target="_blank" rel="noreferrer">Book on Airbnb →</a>
            <Link className="btn secondary" href="/stays">View All Stays</Link>
            <Link className="btn secondary" href="/#contact">Contact us for Longer Stay</Link>
          </div>
        </section>
      </section>
    </main>
  );
}
