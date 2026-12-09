import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Heart,
  MapPin,
  Music,
  Phone,
  Quote,
  Share2,
  ShieldCheck,
  Star,
  Utensils,
  Users,
  X,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getVendorById } from "../data/vendors";
import {
  getVendorListingBySlug,
  vendorListings,
} from "../data/vendorListings";
import "./VendorProfile.css";

/* ------------------------------------------------------------------ */
/*  Data helpers                                                       */
/* ------------------------------------------------------------------ */

function toVendorProfile(listing) {
  if (!listing) return null;

  return {
    ...listing,
    fullName: listing.fullName || listing.businessName,
    startingPrice:
      listing.startingPrice ||
      [listing.priceFrom, listing.priceNote].filter(Boolean).join(" "),
    rating: listing.rating ?? "New",
    reviewCount: listing.reviewCount ?? 0,
    primaryMarket:
      listing.primaryMarket ||
      listing.cities?.join(", ") ||
      listing.location,
    about: listing.about || listing.description,
    filterCategory:
      listing.filterCategory || listing.serviceType || listing.category,
    services: listing.services?.length
      ? listing.services
      : [listing.serviceType || listing.category],
  };
}

const serviceIcons = [Camera, Music, Flower2, Utensils, Users, Star];

const tierFeatures = [
  ["Dedicated vendor contact", "Customisable inclusions", "Event-day coordination"],
  ["Everything in Basic", "Extended coverage hours", "Priority scheduling"],
  ["Everything in Standard", "Multi-day support", "Dedicated on-site team"],
];

const tierBlurbs = [
  "A focused package for intimate celebrations.",
  "Our most flexible package for full-scale events.",
  "Premium coverage with priority planning.",
];

const reviews = [
  {
    name: "Priya & Rohit",
    title: "Wedding",
    text: "The team was professional, creative and very easy to coordinate with. We loved the final result.",
  },
  {
    name: "Ananya Sharma",
    title: "Engagement",
    text: "Great communication and beautiful work. Everything was handled smoothly from start to finish.",
  },
  {
    name: "Rahul Mehta",
    title: "Reception",
    text: "Very good service and attention to detail. Would definitely recommend this vendor.",
  },
];

const eventTypeOptions = [
  "Wedding",
  "Reception",
  "Engagement",
  "Pre-Wedding",
  "Birthday",
  "Corporate Event",
  "Other",
];

const guestOptions = [
  "Below 50",
  "50 - 100",
  "100 - 250",
  "250 - 500",
  "500 - 1000",
  "1000+",
];

const budgetOptions = [
  "Below ₹50,000",
  "₹50,000 - ₹1 Lakh",
  "₹1 Lakh - ₹3 Lakh",
  "₹3 Lakh - ₹5 Lakh",
  "Above ₹5 Lakh",
];

/* ------------------------------------------------------------------ */
/*  Custom select                                                      */
/* ------------------------------------------------------------------ */

function ProfileSelect({
  label,
  value,
  options,
  onChange,
  placeholder,
  error,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointer = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div
      className={`he-field he-select ${error ? "has-error" : ""}`}
      ref={rootRef}
    >
      <span className="he-field-label">{label}</span>

      <button
        type="button"
        className={`he-select-trigger ${open ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={value ? undefined : "is-placeholder"}>
          {value || placeholder}
        </span>
        <ChevronDown size={15} className="he-select-chevron" />
      </button>

      {open && (
        <ul className="he-select-menu" role="listbox" aria-label={label}>
          {options.map((option) => (
            <li key={option} role="none">
              <button
                type="button"
                role="option"
                aria-selected={value === option}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
              >
                <span>{option}</span>
                {value === option && <Check size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <small className="he-error">{error}</small>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Enquiry form                                                       */
/* ------------------------------------------------------------------ */

function EnquiryForm({ vendor, onSubmit }) {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    eventType: "Wedding",
    guests: "",
    budget: "",
    details: "",
  });

  const [errors, setErrors] = useState({});

  const update = (key, value) => {
    setData((old) => ({ ...old, [key]: value }));

    setErrors((old) => {
      if (!old[key]) return old;
      const next = { ...old };
      delete next[key];
      return next;
    });
  };

  const submit = (event) => {
    event.preventDefault();

    const next = {};

    if (!data.name.trim()) next.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      next.email = "Enter a valid email.";
    }
    if (!/^[6-9]\d{9}$/.test(data.phone)) {
      next.phone = "Enter a valid 10-digit mobile number.";
    }
    if (!data.date) next.date = "Select event date.";
    if (!data.guests) next.guests = "Select guests.";

    setErrors(next);

    if (Object.keys(next).length === 0) onSubmit(data);
  };

  return (
    <form className="he-form" onSubmit={submit} noValidate>
      <div className="he-form-head">
        <span className="he-overline">
          Free quote
        </span>

        <span className="he-form-tag">
          <ShieldCheck size={13} />
          No obligation
        </span>
      </div>

      <h3>Tell us about your event</h3>

      <div className="he-form-grid">
        <label className={`he-field ${errors.name ? "has-error" : ""}`}>
          <span className="he-field-label">Name</span>
          <input
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={data.name}
            onChange={(event) => update("name", event.target.value)}
          />
          {errors.name && <small className="he-error">{errors.name}</small>}
        </label>

        <label className={`he-field ${errors.phone ? "has-error" : ""}`}>
          <span className="he-field-label">Mobile number</span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength="10"
            placeholder="10-digit number"
            value={data.phone}
            onChange={(event) =>
              update("phone", event.target.value.replace(/\D/g, "").slice(0, 10))
            }
          />
          {errors.phone && <small className="he-error">{errors.phone}</small>}
        </label>

        <label className={`he-field ${errors.email ? "has-error" : ""}`}>
          <span className="he-field-label">Email</span>
          <input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={data.email}
            onChange={(event) => update("email", event.target.value)}
          />
          {errors.email && <small className="he-error">{errors.email}</small>}
        </label>

        <label className={`he-field ${errors.date ? "has-error" : ""}`}>
          <span className="he-field-label">Event date</span>
          <div className="he-input-icon">
            <CalendarDays size={15} />
            <input
              type="date"
              min={new Date().toISOString().split("T")[0]}
              value={data.date}
              onChange={(event) => update("date", event.target.value)}
            />
          </div>
          {errors.date && <small className="he-error">{errors.date}</small>}
        </label>

        <ProfileSelect
          label="Event type"
          value={data.eventType}
          options={eventTypeOptions}
          onChange={(value) => update("eventType", value)}
        />

        <ProfileSelect
          label="Guests"
          value={data.guests}
          options={guestOptions}
          placeholder="Select guests"
          onChange={(value) => update("guests", value)}
          error={errors.guests}
        />
      </div>

      <ProfileSelect
        label="Budget"
        value={data.budget}
        options={budgetOptions}
        placeholder="Select budget"
        onChange={(value) => update("budget", value)}
      />

      <label className="he-field he-field--wide">
        <span className="he-field-label">Your brief</span>
        <textarea
          rows="3"
          placeholder="Venue, must-haves, special requests..."
          value={data.details}
          onChange={(event) => update("details", event.target.value)}
        />
      </label>

      <button className="he-btn he-btn--gradient he-form-submit" type="submit">
        Send enquiry
        <ArrowRight size={16} />
      </button>

      <p className="he-form-note">
        <ShieldCheck size={13} />
        Your details stay private and go only to {vendor.fullName}.
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/*  Section heading                                                    */
/* ------------------------------------------------------------------ */

function SectionHeading({ label, title, description, action, light }) {
  return (
    <header className={`he-head he-reveal${light ? " he-head--light" : ""}`}>
      <span className="he-overline">
        {label}
      </span>

      <div className="he-head-row">
        <h2 className="he-title">{title}</h2>
        {action}
      </div>

      {description && <p className="he-sub">{description}</p>}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function VendorProfile() {
  const { vendorId } = useParams();
  const navigate = useNavigate();

  const listing = getVendorListingBySlug(vendorId);
  const profileVendor = getVendorById(vendorId);
  const vendor = useMemo(
    () => toVendorProfile(profileVendor || listing),
    [profileVendor, listing],
  );

  const [activeImage, setActiveImage] = useState(0);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState("");
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (vendor) {
      document.title = `${vendor.fullName} | HarEvent`;
    }
  }, [vendor]);

  /* Map old tab links (#photos, #pricing-packages) to the new sections */
  useEffect(() => {
    const legacy = {
      overview: "about",
      "pricing-packages": "packages",
      photos: "portfolio",
    };

    const hash = window.location.hash.replace("#", "");

    if (hash && legacy[hash]) {
      window.history.replaceState(null, "", `#${legacy[hash]}`);
    }
  }, []);

  /* Reveal sections on scroll */
  useEffect(() => {
    if (!vendor) return undefined;

    const nodes = document.querySelectorAll(".he-reveal");

    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    nodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, [vendor]);

  const gallery = useMemo(() => {
    if (!vendor) return [];

    const images = [vendor.portfolioImage, ...(vendor.gallery || [])];

    return [...new Set(images.filter(Boolean))];
  }, [vendor]);

  const similarVendors = useMemo(() => {
    if (!vendor) return [];

    const key = String(
      vendor.filterCategory || vendor.category || "",
    ).toLowerCase();

    const stems = [key, key.replace(/(ies|ing|ers|er|y|s)$/, "")].filter(
      (stem) => stem.length >= 4,
    );

    return vendorListings
      .filter((item) => item.id !== vendor.id && item.slug !== vendorId)
      .map((item) => {
        const profile = toVendorProfile(getVendorById(item.id) || item);

        const haystack = `${profile.filterCategory || ""} ${
          profile.serviceType || ""
        } ${profile.category || ""}`.toLowerCase();

        const categoryMatch = stems.some((stem) => haystack.includes(stem));

        const cityMatch =
          String(profile.location || profile.primaryMarket || "").toLowerCase() ===
          String(vendor.location || "").toLowerCase();

        return {
          item,
          profile,
          duplicate: profile.fullName === vendor.fullName,
          score: (categoryMatch ? 2 : 0) + (cityMatch ? 1 : 0),
        };
      })
      .filter((entry) => !entry.duplicate && entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => ({ ...entry.profile, slug: entry.item.slug }));
  }, [vendor, vendorId]);

  /* Close the lightbox with Escape / arrow keys */
  useEffect(() => {
    if (!lightbox) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setLightbox(false);

      if (event.key === "ArrowLeft") {
        setActiveImage(
          (current) => (current - 1 + gallery.length) % gallery.length,
        );
      }

      if (event.key === "ArrowRight") {
        setActiveImage((current) => (current + 1) % gallery.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightbox, gallery.length]);

  const showNotice = (message) => {
    setNotice(message);

    window.setTimeout(() => {
      setNotice("");
    }, 2800);
  };

  const requireLogin = (action) => {
    showNotice(`${action} requires login. Redirecting...`);

    window.setTimeout(() => {
      navigate("/?form=customer");
    }, 1000);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: vendor.fullName,
          text: `Check out ${vendor.fullName} on HarEvent.`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showNotice("Profile link copied.");
      }
    } catch {
      showNotice("Profile link is ready to share.");
    }
  };

  const toggleSaved = () => {
    if (!saved) {
      requireLogin("Shortlisting this vendor");
    }

    setSaved((current) => !current);
  };

  const goToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    window.history.replaceState(null, "", `#${id}`);
  };

  const scrollToQuote = () => goToSection("enquire");

  const handleQuoteSubmit = () => {
    requireLogin("Sending your enquiry");
  };

  const handleCall = () => {
    window.location.href = "tel:+917448181396";
  };

  const openLightbox = (index) => {
    setActiveImage(index);
    setLightbox(true);
  };

  if (!vendor) {
    return (
      <>
        <Navbar />

        <div className="he-not-found">
          <span className="he-not-found-icon">
            <Camera size={26} />
          </span>
          <h1>Vendor not found</h1>
          <p>The vendor you are looking for does not exist or has moved.</p>
          <Link to="/" className="he-btn he-btn--gradient">
            Back to home
            <ArrowRight size={16} />
          </Link>
        </div>

        <Footer />
      </>
    );
  }

  const priceRows =
    vendor.filterCategory === "Photography"
      ? [
          ["Candid Photography", "Included"],
          ["Cinematic Wedding Films", "Custom"],
          ["Pre-Wedding Shoot", "Custom"],
          ["Traditional Photography", "Custom"],
          ["Full Event Package", vendor.startingPrice],
        ]
      : [
          ["Basic Package", vendor.startingPrice],
          ["Standard Package", "Custom"],
          ["Premium Package", "Custom"],
          ["Custom Package", "Contact Vendor"],
        ];

  const packages = priceRows.slice(0, 3).map(([name, price], index) => ({
    name,
    price,
    blurb: tierBlurbs[index],
    features: tierFeatures[index],
    tag: index === 1 ? "Most booked" : null,
  }));

  const serviceList = vendor.services?.length
    ? vendor.services
    : [vendor.category];

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${vendor.fullName}, ${vendor.location}`,
  )}`;

  const galleryCount = Math.min(gallery.length, 5);

  return (
    <div className="he-profile-page">
      <Navbar />

      <main>
        <div className="he-shell">
          {/* ---------------------------------------------------------- */}
          {/*  Breadcrumb                                                 */}
          {/* ---------------------------------------------------------- */}
          <nav className="he-crumbs" aria-label="Breadcrumb">
            <Link to="/vendor-categories" className="he-crumbs-back">
              <ArrowLeft size={14} />
              All vendors
            </Link>

            <span className="he-crumbs-sep">/</span>

            <Link to="/vendor-categories">{vendor.category}</Link>

            <span className="he-crumbs-sep">/</span>

            <span aria-current="page">{vendor.fullName}</span>
          </nav>

          {/* ---------------------------------------------------------- */}
          {/*  Cinematic hero                                             */}
          {/* ---------------------------------------------------------- */}
          <section className="he-hero" aria-label={`${vendor.fullName} gallery`}>
            <img
              className="he-hero-photo"
              src={gallery[activeImage]}
              alt={vendor.imageAlt || `${vendor.fullName} photo`}
              onError={(event) => {
                event.currentTarget.src = "/preview.png";
              }}
            />

            <span className="he-hero-shade" aria-hidden="true" />

            <div className="he-hero-layer">
              <div className="he-hero-top">
                <span className="he-badge-verified">
                  <BadgeCheck size={16} />
                  HarEvent Verified
                </span>

                <div className="he-hero-tools">
                  <button
                    type="button"
                    className={`he-tool ${saved ? "is-saved" : ""}`}
                    onClick={toggleSaved}
                    aria-label="Shortlist vendor"
                    aria-pressed={saved}
                  >
                    <Heart size={18} fill={saved ? "currentColor" : "none"} />
                  </button>

                  <button
                    type="button"
                    className="he-tool"
                    onClick={handleShare}
                    aria-label="Share profile"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
              </div>

              <div className="he-hero-content">
                <div className="he-hero-rail" aria-label="Gallery thumbnails">
                  {gallery.map((image, index) => (
                    <button
                      type="button"
                      key={image}
                      className={`he-rail-thumb ${
                        activeImage === index ? "is-active" : ""
                      }`}
                      onClick={() => setActiveImage(index)}
                      aria-label={`Show photo ${index + 1} of ${gallery.length}`}
                      aria-pressed={activeImage === index}
                    >
                      <img
                        src={image}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.src = "/preview.png";
                        }}
                      />
                    </button>
                  ))}

                  <button
                    type="button"
                    className="he-rail-all"
                    onClick={() => goToSection("portfolio")}
                    aria-label="View all photos"
                  >
                    <Camera size={16} />
                    <span>All</span>
                  </button>
                </div>

                <div className="he-hero-copy">
                  <span className="he-hero-eyebrow">
                    <span>{vendor.category}</span>
                    <i aria-hidden="true" />
                    <span>{vendor.location}</span>
                  </span>

                  <h1>{vendor.fullName}</h1>

                  <div className="he-hero-meta">
                    <span className="he-hero-rating">
                      <Star size={15} fill="currentColor" />
                      <strong>{vendor.rating}</strong>
                      <em>
                        {vendor.reviewCount
                          ? `${vendor.reviewCount} reviews`
                          : "New vendor"}
                      </em>
                    </span>

                    <a
                      className="he-hero-map"
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={15} />
                      {vendor.primaryMarket || vendor.location}
                      <ArrowUpRight size={13} />
                    </a>

                    <span className="he-hero-from">
                      <small>Starting from</small>
                      <strong>{vendor.startingPrice || "On request"}</strong>
                    </span>
                  </div>

                  <div className="he-hero-cta">
                    <button
                      type="button"
                      className="he-btn he-btn--gradient"
                      onClick={scrollToQuote}
                    >
                      Request pricing
                      <ArrowRight size={16} />
                    </button>

                    <button
                      type="button"
                      className="he-btn he-btn--glass"
                      onClick={() => requireLogin("Hiring this vendor")}
                    >
                      <CheckCircle2 size={16} />
                      Hire vendor
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ---------------------------------------------------------- */}
        {/*  Story                                                    */}
        {/* ---------------------------------------------------------- */}
        <section id="about" className="he-band he-band--cream">
          <div className="he-band-inner he-story">
            <div className="he-story-head he-reveal">
              <span className="he-overline">
                The story
              </span>

              <h2 className="he-title">
                Made for moments
                <br />
                that <em>matter.</em>
              </h2>
            </div>

            <div className="he-story-body he-reveal">
              <p className="he-story-lead">{vendor.about}</p>

              <dl className="he-facts">
                <div>
                  <dt>Category</dt>
                  <dd>{vendor.category}</dd>
                </div>
                <div>
                  <dt>Based in</dt>
                  <dd>{vendor.location}</dd>
                </div>
                <div>
                  <dt>Starting from</dt>
                  <dd>{vendor.startingPrice || "On request"}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/*  02 — Packages                                              */}
        {/* ---------------------------------------------------------- */}
        <section id="packages" className="he-band he-band--paper">
          <div className="he-band-inner">
            <SectionHeading
              label="Packages"
              title={
                <>
                  Ways to <em>work together</em>
                </>
              }
              description="Starting prices. Final quotes depend on your date, guest count and inclusions."
              action={
                <div className="he-head-price">
                  <span>Starting from</span>
                  <strong>{vendor.startingPrice || "On request"}</strong>
                </div>
              }
            />

            <div className="he-menu">
              {packages.map((tier, index) => (
                <article
                  key={tier.name}
                  className={`he-menu-row he-reveal ${
                    tier.tag ? "he-menu-row--featured" : ""
                  }`}
                  style={{ transitionDelay: `${index * 70}ms` }}
                >
                  <span className="he-menu-num">0{index + 1}</span>

                  <div className="he-menu-main">
                    <h3>
                      {tier.name}
                      {tier.tag && (
                        <span className="he-menu-tag">{tier.tag}</span>
                      )}
                    </h3>

                    <p>{tier.blurb}</p>

                    <ul>
                      {tier.features.map((feature) => (
                        <li key={feature}>
                          <Check size={13} />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="he-menu-side">
                    <strong>{tier.price}</strong>

                    <button
                      type="button"
                      className="he-menu-btn"
                      onClick={scrollToQuote}
                    >
                      Enquire
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="he-custom-brief he-reveal">
              <div>
                <span className="he-overline">
                  Something bespoke
                </span>
                <h3>Build a package around your brief.</h3>
              </div>

              <button
                type="button"
                className="he-btn he-btn--gradient"
                onClick={scrollToQuote}
              >
                Start a conversation
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/*  03 — Services                                              */}
        {/* ---------------------------------------------------------- */}
        <section id="services" className="he-band he-band--tint">
          <div className="he-band-inner">
            <SectionHeading
              label="Services"
              title={
                <>
                  Everything they bring
                  <br />
                  to the <em>day.</em>
                </>
              }
              action={
                <span className="he-count">
                  {serviceList.length}{" "}
                  {serviceList.length === 1 ? "service" : "services"}
                </span>
              }
            />

            <ul className="he-services">
              {serviceList.map((service, index) => {
                const Icon = serviceIcons[index % serviceIcons.length];

                return (
                  <li
                    className="he-service he-reveal"
                    key={service}
                    style={{ transitionDelay: `${index * 60}ms` }}
                  >
                    <span className="he-service-num">0{index + 1}</span>
                    <span className="he-service-icon">
                      <Icon size={20} />
                    </span>
                    <span className="he-service-name">{service}</span>
                    <span className="he-service-note">
                      Tailored to your event
                    </span>
                    <CheckCircle2 size={18} className="he-service-check" />
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/*  04 — Portfolio                                             */}
        {/* ---------------------------------------------------------- */}
        <section id="portfolio" className="he-band he-band--paper">
          <div className="he-band-inner">
            <SectionHeading
              label="Portfolio"
              title={
                <>
                  Selected <em>work</em>
                </>
              }
              action={
                <button
                  type="button"
                  className="he-link-arrow"
                  onClick={() => openLightbox(0)}
                >
                  Open full gallery
                  <ArrowUpRight size={15} />
                </button>
              }
            />

            <div className={`he-collage he-collage--${galleryCount}`}>
              {gallery.map((image, index) => (
                <button
                  type="button"
                  key={image}
                  className="he-collage-tile"
                  onClick={() => openLightbox(index)}
                  aria-label={`Open photo ${index + 1} of ${gallery.length}`}
                >
                  <img
                    src={image}
                    alt={`${vendor.fullName} portfolio ${index + 1}`}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.src = "/preview.png";
                    }}
                  />

                  <span className="he-collage-cap">
                    <span>0{index + 1}</span>
                    <ArrowUpRight size={15} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/*  05 — Reviews                                               */}
        {/* ---------------------------------------------------------- */}
        <section id="reviews" className="he-band he-band--cream">
          <div className="he-band-inner he-reviews">
            <div className="he-reviews-lead he-reveal">
              <span className="he-overline">
                Reviews
              </span>

              <h2 className="he-title">
                Loved by
                <br />
                <em>couples.</em>
              </h2>

              <div className="he-score">
                <strong>{vendor.rating}</strong>
                <span className="he-score-stars" aria-hidden="true">
                  ★★★★★
                </span>
                <small>
                  {vendor.reviewCount
                    ? `${vendor.reviewCount} verified reviews`
                    : "New on HarEvent"}
                </small>
              </div>

              <button
                type="button"
                className="he-btn he-btn--ghost"
                onClick={() => requireLogin("Writing a review")}
              >
                Write a review
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="he-review-stack">
              {reviews.map((review, index) => (
                <article
                  className="he-review he-reveal"
                  key={review.name}
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <Quote size={22} className="he-review-mark" />

                  <p>{review.text}</p>

                  <footer>
                    <span className="he-avatar">
                      {review.name.charAt(0)}
                    </span>

                    <div>
                      <strong>{review.name}</strong>
                      <span>{review.title} · Verified</span>
                    </div>

                    <span className="he-review-stars" aria-hidden="true">
                      ★★★★★
                    </span>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/*  Enquire                                                    */}
        {/* ---------------------------------------------------------- */}
        <section id="enquire" className="he-band">
          <div className="he-band-inner he-enquire">
            <div className="he-enquire-copy he-reveal">
              <span className="he-overline he-overline--light">
                Let&apos;s talk
              </span>

              <h2 className="he-title he-title--light">
                Plan something
                <br />
                <em>unforgettable.</em>
              </h2>

              <p>
                Share your date and guest count. You&apos;ll get a tailored
                response from {vendor.fullName}, usually within one working day.
              </p>

              <dl className="he-enquire-stats">
                <div>
                  <dt>Starting from</dt>
                  <dd>{vendor.startingPrice || "On request"}</dd>
                </div>
                <div>
                  <dt>Based in</dt>
                  <dd>{vendor.location}</dd>
                </div>
              </dl>

              <div className="he-enquire-links">
                <button type="button" onClick={handleCall}>
                  <Phone size={15} />
                  Prefer to talk? Call HarEvent
                </button>

                <a href={mapsUrl} target="_blank" rel="noreferrer">
                  <MapPin size={15} />
                  Get directions
                </a>
              </div>
            </div>

            <div className="he-enquire-card he-reveal">
              <EnquiryForm vendor={vendor} onSubmit={handleQuoteSubmit} />
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/*  Similar vendors                                            */}
        {/* ---------------------------------------------------------- */}
        {similarVendors.length > 0 && (
          <section id="similar" className="he-band he-band--cream">
            <div className="he-band-inner">
              <SectionHeading
                label="Keep exploring"
                title={
                  <>
                    You may also <em>love</em>
                  </>
                }
                action={
                  <Link to="/vendor-categories" className="he-link-arrow">
                    Browse all vendors
                    <ArrowUpRight size={15} />
                  </Link>
                }
              />

              <div className="he-vendors">
                {similarVendors.map((item, index) => (
                  <Link
                    to={`/vendors/${item.slug}`}
                    key={item.id}
                    className="he-vendor he-reveal"
                    style={{ transitionDelay: `${index * 80}ms` }}
                  >
                    <div className="he-vendor-media">
                      <img
                        src={item.portfolioImage}
                        alt={item.fullName}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.src = "/preview.png";
                        }}
                      />

                      <span className="he-vendor-price">
                        {item.startingPrice || "On request"}
                      </span>

                      <span className="he-vendor-go" aria-hidden="true">
                        <ArrowUpRight size={16} />
                      </span>
                    </div>

                    <div className="he-vendor-body">
                      <span className="he-vendor-cat">{item.category}</span>
                      <h3>{item.fullName}</h3>

                      <div className="he-vendor-meta">
                        <span className="he-vendor-star">★ {item.rating}</span>
                        <span>
                          <MapPin size={13} />
                          {item.location}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />

      {/* LIGHTBOX */}
      {lightbox && gallery[activeImage] && (
        <div
          className="he-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${vendor.fullName} photo ${activeImage + 1}`}
          onClick={() => setLightbox(false)}
        >
          <button
            className="he-lightbox-close"
            onClick={() => setLightbox(false)}
            aria-label="Close image"
          >
            <X />
          </button>

          {gallery.length > 1 && (
            <button
              className="he-lightbox-prev"
              onClick={(event) => {
                event.stopPropagation();
                setActiveImage(
                  (activeImage - 1 + gallery.length) % gallery.length,
                );
              }}
              aria-label="Previous image"
            >
              <ChevronLeft />
            </button>
          )}

          <img
            src={gallery[activeImage]}
            alt={`${vendor.fullName} photo ${activeImage + 1}`}
            onClick={(event) => event.stopPropagation()}
          />

          {gallery.length > 1 && (
            <button
              className="he-lightbox-next"
              onClick={(event) => {
                event.stopPropagation();
                setActiveImage((activeImage + 1) % gallery.length);
              }}
              aria-label="Next image"
            >
              <ChevronRight />
            </button>
          )}
        </div>
      )}

      {/* NOTICE */}
      {notice && (
        <div className="he-notice" role="status" aria-live="polite">
          <CheckCircle2 size={17} />
          <span>{notice}</span>

          <button onClick={() => setNotice("")} aria-label="Dismiss message">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
