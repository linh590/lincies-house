import type { Metadata } from "next";
import Link from "next/link";
import { stayListings } from "./stayData";

type StaysPageProps = {
  searchParams: Promise<{ area?: string | string[]; type?: string | string[]; stay?: string | string[] }>;
};

const shareAreaLabels: Record<string, string> = {
  "monterey-park": "Monterey Park",
  rosemead: "Rosemead",
  "west-covina": "West Covina",
  "los-angeles": "Los Angeles",
};

export async function generateMetadata({ searchParams }: StaysPageProps): Promise<Metadata> {
  const params = await searchParams;
  const requestedType = Array.isArray(params.type) ? params.type[0] : params.type;
  const requestedArea = Array.isArray(params.area) ? params.area[0] : params.area;
  const requestedStay = Array.isArray(params.stay) ? params.stay[0] : params.stay;
  const selectedType = requestedType === "house" || requestedType === "room" ? requestedType : undefined;
  const selectedStay = requestedStay === "vacation" || requestedStay === "monthly" ? requestedStay : undefined;
  const areaLabel = requestedArea ? shareAreaLabels[requestedArea] : undefined;
  const subject = selectedStay === "vacation"
    ? selectedType === "house" ? "Vacation Houses" : selectedType === "room" ? "Vacation Rooms" : "Vacation Stays"
    : selectedStay === "monthly"
      ? selectedType === "house" ? "Monthly Furnished Houses" : selectedType === "room" ? "Monthly Furnished Rooms" : "Monthly Furnished Stays"
      : selectedType === "house" ? "Furnished Houses" : selectedType === "room" ? "Private Rooms" : "Furnished Stays";
  const location = areaLabel ?? "Los Angeles & San Gabriel Valley";
  const title = `${subject} in ${location} | Lincies House`;
  const description = selectedStay === "vacation"
    ? `Browse ${selectedType === "room" ? "private rooms" : "furnished houses"} in ${location} for vacations, family visits and short stays. View details and verify each stay on Airbnb.`
    : selectedStay === "monthly"
      ? `Browse ${selectedType === "room" ? "private rooms" : "furnished houses"} in ${location} for monthly stays, business travel, relocation and healthcare assignments.`
      : selectedType === "room"
        ? `Browse furnished private rooms in ${location} for short visits and monthly stays. View details and verify each stay on Airbnb.`
        : selectedType === "house"
          ? `Browse furnished houses in ${location} for vacations, family visits, business travel and monthly stays. View details and verify each home on Airbnb.`
          : "Browse furnished houses and private rooms for vacations, family visits, business travel and extended stays with Lincies House.";
  const listingsInArea = areaLabel
    ? stayListings.filter((listing) => listing.location.startsWith(areaLabel))
    : stayListings;
  const roomImage = listingsInArea
    .flatMap((listing) => listing.airbnbOptions?.filter((option) => option.kind === "Room") ?? [])
    .at(0)?.image;
  const houseListing = listingsInArea.at(0);
  const houseImage = houseListing?.airbnbOptions?.find((option) => option.kind === "House")?.image
    ?? houseListing?.images[0];
  const image = selectedType === "room"
    ? roomImage ?? "/assets/stays/sunrise-studio/01.jpg"
    : houseImage ?? "/assets/stays/luxury-pool-jacuzzi/01.jpg";
  const canonical = new URL("https://lincieshouse.com/stays");
  if (selectedStay) canonical.searchParams.set("stay", selectedStay);
  if (selectedType) canonical.searchParams.set("type", selectedType);
  if (areaLabel && requestedArea) canonical.searchParams.set("area", requestedArea);

  return {
    title,
    description,
    alternates: { canonical: canonical.toString() },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonical.toString(),
      siteName: "Lincies House",
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function StaysPage({ searchParams }: StaysPageProps) {
  const params = await searchParams;
  const requestedArea = Array.isArray(params.area) ? params.area[0] : params.area;
  const requestedType = Array.isArray(params.type) ? params.type[0] : params.type;
  const requestedStay = Array.isArray(params.stay) ? params.stay[0] : params.stay;
  const selectedType = requestedType === "house" || requestedType === "room" ? requestedType : undefined;
  const selectedStay = requestedStay === "vacation" || requestedStay === "monthly" ? requestedStay : undefined;

  const listingPriority = new Map([
    ["el-sereno-2br-home", 0],
    ["rosemead-ev-home-private-rooms", 1],
    ["pink-cute-house", 2],
    ["rosemead-house-private-rooms", 3],
    ["monterey-park-house-private-rooms", 4],
    ["monterey-park-front-back-houses", 5],
    ["dallas-spacious-4br-home", 6],
    ["plano-spacious-4br-home", 7],
  ]);
  const orderedListings = [...stayListings].sort((a, b) => {
    const aPriority = listingPriority.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
    const bPriority = listingPriority.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
    return aPriority - bPriority;
  });
  const houseCards = orderedListings.flatMap((listing) => {
    const options = listing.airbnbOptions?.filter((option) => option.kind === "House") ?? [];
    if (options.length === 0) {
      return [{
        key: listing.slug,
        title: listing.title,
        image: listing.images[0],
        description: listing.description,
        location: listing.location,
        href: `/stays/${listing.slug}`,
        airbnbUrl: listing.bookUrl,
      }];
    }
    return options.map((option, index) => ({
      key: `${listing.slug}-house-${index}`,
      title: option.title,
      image: option.image,
      description: option.meta,
      location: listing.location,
      href: `/stays/${listing.slug}#house-options`,
      airbnbUrl: option.url,
    }));
  });
  const roomCards = orderedListings.flatMap((listing) =>
    (listing.airbnbOptions?.filter((option) => option.kind === "Room") ?? []).map((option, index) => ({
      key: `${listing.slug}-room-${index}`,
      title: option.title,
      image: option.image,
      description: option.meta,
      location: listing.location,
      href: `/stays/${listing.slug}#room-options`,
      airbnbUrl: option.url,
    })),
  );
  const areaOptions = [
    {
      key: "monterey-park",
      label: "Monterey Park",
      matches: (location: string) => location.startsWith("Monterey Park"),
    },
    {
      key: "rosemead",
      label: "Rosemead",
      matches: (location: string) => location.startsWith("Rosemead"),
    },
    {
      key: "west-covina",
      label: "West Covina",
      matches: (location: string) => location.startsWith("West Covina"),
    },
    {
      key: "los-angeles",
      label: "Los Angeles",
      matches: (location: string) => location.startsWith("Los Angeles"),
    },
  ];
  const selectedArea = selectedType ? areaOptions.find((area) => area.key === requestedArea) : undefined;
  const locationGroups = selectedArea ? [selectedArea] : [];
  const groupedHouseCards = locationGroups
    .map((group) => ({ ...group, cards: houseCards.filter((card) => group.matches(card.location)) }))
    .filter((group) => group.cards.length > 0);
  const groupedRoomCards = locationGroups
    .map((group) => ({ ...group, cards: roomCards.filter((card) => group.matches(card.location)) }))
    .filter((group) => group.cards.length > 0);
  const hasVisibleListings = selectedType === "house"
    ? groupedHouseCards.length > 0
    : selectedType === "room" && groupedRoomCards.length > 0;


  return (
    <main className="stays-page">
      <nav className="stays-nav">
        <Link className="stays-logo" href="/">
          <img src="/assets/lincies-house-logo-transparent.png" alt="Lincies House" />
        </Link>
        <div>
          <Link href="/">Course Home</Link>
          <Link href={selectedType ? "#choose-area" : "#stay-options"}>AREA</Link>
          <Link href="/#contact">Contact</Link>
        </div>
      </nav>

      <section className="stays-hero-index">
        <div className="kicker">Lincies House Stays</div>
        <h1>Find Your Stay</h1>
        <p>
          Furnished homes for vacations, family visits, business travel and extended stays in Los Angeles.
          Choose House or Room first, then select an area to see the matching listings.
        </p>
      </section>

      <section className="stay-type-grid" id="stay-options" aria-label="Choose an area and stay type">
        <div className="stay-type-card vacation-stay-card">
          <span>Short stays</span>
          <h2>Vacation &amp; Family Stays</h2>
          <p>Comfortable furnished homes for getaways, family visits and group trips.</p>
          <div className="stay-property-options" aria-label="Vacation and family stay property type">
            <Link className={`stay-property-option house-property-option${selectedStay === "vacation" && selectedType === "house" ? " selected" : ""}`} href="/stays?stay=vacation&type=house#choose-area">
              <small>Entire place</small>
              <strong>House</strong>
              <i>Choose area →</i>
            </Link>
            <Link className={`stay-property-option room-property-option${selectedStay === "vacation" && selectedType === "room" ? " selected" : ""}`} href="/stays?stay=vacation&type=room#choose-area">
              <small>Private stay</small>
              <strong>Room</strong>
              <i>Choose area →</i>
            </Link>
          </div>
        </div>
        <div className="stay-type-card monthly-stay-card">
          <span>30+ day stays</span>
          <h2>Monthly Furnished Stays</h2>
          <p>Flexible furnished housing for business travel, relocation, healthcare and extended visits.</p>
          <div className="stay-property-options" aria-label="Monthly furnished stay property type">
            <Link className={`stay-property-option house-property-option${selectedStay === "monthly" && selectedType === "house" ? " selected" : ""}`} href="/stays?stay=monthly&type=house#choose-area">
              <small>Entire place</small>
              <strong>House</strong>
              <i>Choose area →</i>
            </Link>
            <Link className={`stay-property-option room-property-option${selectedStay === "monthly" && selectedType === "room" ? " selected" : ""}`} href="/stays?stay=monthly&type=room#choose-area">
              <small>Private stay</small>
              <strong>Room</strong>
              <i>Choose area →</i>
            </Link>
          </div>
        </div>
      </section>

      {selectedType && (
        <section className="stays-area-picker" id="choose-area" aria-label={`Choose an area for ${selectedStay ?? "furnished"} ${selectedType}`}>
          <div className="kicker">AREA</div>
          <h2>Choose an area for a {selectedStay === "monthly" ? "monthly" : selectedStay === "vacation" ? "vacation" : "furnished"} {selectedType}</h2>
          <div className="stays-area-picker-grid">
            {areaOptions.map((area) => (
              <Link className={`stays-area-button${selectedArea?.key === area.key ? " active" : ""}`} href={`/stays?${selectedStay ? `stay=${selectedStay}&` : ""}type=${selectedType}&area=${area.key}#available-homes`} key={area.key}>
                <strong>{area.label}</strong>
              </Link>
            ))}
          </div>
        </section>
      )}

      {selectedArea && hasVisibleListings && (
        <div className="stays-inventory" id="available-homes">
        {selectedType === "house" && groupedHouseCards.length > 0 && (
          <section className="stays-listing-section stays-filter-section" id="house-stays">
          <div className="stays-listing-heading">
            <div className="kicker">Entire Places</div>
            <h2>Available Houses</h2>
            <p>Choose a furnished house, guesthouse or private studio.</p>
          </div>
          <div className="stays-area-groups">
            {groupedHouseCards.map((group) => (
              <section className="stays-area-group" key={`house-${group.key}`}>
                <div className="stays-area-heading"><span>Area</span><h3>{group.label}</h3><small>{group.cards.length} house options</small></div>
                <div className="stays-card-grid">
                  {group.cards.map((card) => (
                    <article className="stays-card" key={card.key}>
                      <Link className="stays-card-main" href={card.href}>
                        <img src={card.image} alt={card.title} />
                        <div>
                          <span>{card.location}</span>
                          <h2>{card.title}</h2>
                          <p>{card.description}</p>
                        </div>
                      </Link>
                      <div className="stays-card-actions">
                        <Link href={card.href}>View details</Link>
                        <a href={card.airbnbUrl} target="_blank" rel="noreferrer">View on Airbnb →</a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
          </section>
        )}
        {selectedType === "room" && groupedRoomCards.length > 0 && (
          <section className="stays-listing-section stays-filter-section" id="room-stays">
          <div className="stays-listing-heading">
            <div className="kicker">Private Stays</div>
            <h2>Available Rooms</h2>
            <p>Choose a private room, then open the matching property for its verified Airbnb link.</p>
          </div>
          <div className="stays-area-groups">
            {groupedRoomCards.map((group) => (
              <section className="stays-area-group" key={`room-${group.key}`}>
                <div className="stays-area-heading"><span>Area</span><h3>{group.label}</h3><small>{group.cards.length} room options</small></div>
                <div className="stays-card-grid">
                  {group.cards.map((card) => (
                    <article className="stays-card" key={card.key}>
                      <Link className="stays-card-main" href={card.href}>
                        <img src={card.image} alt={card.title} />
                        <div>
                          <span>{card.location}</span>
                          <h2>{card.title}</h2>
                          <p>{card.description}</p>
                        </div>
                      </Link>
                      <div className="stays-card-actions">
                        <Link href={card.href}>View details</Link>
                        <a href={card.airbnbUrl} target="_blank" rel="noreferrer">View on Airbnb →</a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
          </section>
        )}
        </div>
      )}
      {selectedArea && !hasVisibleListings && (
        <section className="stays-area-empty" id="available-homes">
          <div className="kicker">{selectedArea.label}</div>
          <h2>No listings are available in this area yet.</h2>
          <p>Please choose another area or contact Lincies House for help.</p>
        </section>
      )}
    </main>
  );
}
