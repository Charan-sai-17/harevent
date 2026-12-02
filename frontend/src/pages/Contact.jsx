import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  Bot,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Clock3,
  ExternalLink,
  HeartHandshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldAlert,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import {
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
  FaFacebookF,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import useMediaQuery from "../hooks/useMediaQuery";

const EASE_OUT = [0.22, 1, 0.36, 1];

const SUPPORT_EMAIL = "harevent2020@gmail.com";
const SUPPORT_PHONE = "+91 74481 81396";
const WHATSAPP_URL = "https://wa.me/917448181396";
const INSTAGRAM_URL = "https://www.instagram.com/harevent_20/?hl=en";
const YOUTUBE_URL = "https://www.youtube.com/";
const LINKEDIN_URL = "https://www.linkedin.com/in/harevent-company-20772a428/";
const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61593053192328";
const OFFICE_ADDRESS = "Walgaon Road, Amravati, Maharashtra, India";
const WORKING_HOURS = "Mon – Sat: 9:00 AM – 7:00 PM IST";

// Distinct channel desks (ZERO duplicate copy across cards)
const contactWays = [
  {
    tag: "FOR EVENT HOSTS",
    title: "For customers",
    description: "Need help finding vendors or sending an enquiry?",
    icon: HeartHandshake,
    bgAccent: "bg-[#FFF0F5]",
    items: [
      {
        label: "Chat with Customer Concierge",
        href: WHATSAPP_URL,
        icon: MessageCircle,
        external: true,
      },
      {
        label: SUPPORT_EMAIL,
        href: `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
          "Customer Inquiry - HarEvent"
        )}`,
        icon: Mail,
      },
    ],
  },
  {
    tag: "FOR SERVICE ARTISANS",
    title: "For vendors",
    description: "Want to list your business or need help with your profile?",
    icon: Store,
    bgAccent: "bg-[#FFF2E8]",
    items: [
      {
        label: `Vendor Desk: ${SUPPORT_PHONE}`,
        href: `tel:+917448181396`,
        icon: Phone,
      },
      {
        label: "List your business on HarEvent",
        href: "/signup?form=vendor",
        icon: ArrowRight,
      },
    ],
  },
  {
    tag: "STRATEGIC & PRESS",
    title: "Media and partnerships",
    description: "Press, collaborations and business partnerships.",
    icon: Users,
    bgAccent: "bg-[#F5EFF2]",
    items: [
      {
        label: "Corporate & Press Desk",
        href: `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
          "HarEvent Strategic Partnership & Press"
        )}`,
        icon: Mail,
      },
    ],
  },
];

const subjectOptions = [
  "Planning an event",
  "Listing my business",
  "Vendor plans",
  "Report a problem",
  "Feedback",
  "Other",
];

const faqs = [
  {
    question: "How soon will you reply?",
    answer:
      "We aim to reply within 24 to 48 hours. Messages sent outside working hours are answered on the next working day.",
  },
  {
    question: "Do I contact HarEvent to get a quote?",
    answer:
      "No. Open the vendor's profile and send an enquiry. The vendor replies with a quote for your event.",
  },
  {
    question: "How do I list my business on HarEvent?",
    answer:
      "Use the List Your Business option on our platform, or write to our vendor support team at harevent2020@gmail.com.",
  },
  {
    question: "How do I report a problem with a vendor or a listing?",
    answer:
      "Use the contact form and choose Report a problem. Include the vendor's name, the date of your enquiry and what happened.",
  },
];

export default function Contact() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Customer",
    subject: "Planning an event",
    message: "",
    privacy: false,
  });

  const [formStatus, setFormStatus] = useState({
    submitted: false,
    error: false,
    message: "",
  });

  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    document.title = "Contact Us | HarEvent Concierge";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute(
        "content",
        "Connect with HarEvent concierge. Whether planning an event or listing your business, we are here to help."
      );
    }
  }, []);

  const updateField = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (formStatus.message) {
      setFormStatus({ submitted: false, error: false, message: "" });
    }
  };

  const handleRoleSelect = (role) => {
    setForm((prev) => ({ ...prev, role }));
  };

  const handleSubjectSelect = (subject) => {
    setForm((prev) => ({ ...prev, subject }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.privacy) {
      setFormStatus({
        submitted: false,
        error: true,
        message:
          "Something went wrong. Please check your details and agree to the Privacy Policy to continue.",
      });
      return;
    }

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setFormStatus({
        submitted: false,
        error: true,
        message: "Something went wrong. Please check your details and try again.",
      });
      return;
    }

    const body = [
      `Full Name: ${form.name}`,
      `Email Address: ${form.email}`,
      `Phone Number: ${form.phone || "Not provided"}`,
      `I am a: ${form.role}`,
      `Subject: ${form.subject}`,
      "",
      "Message:",
      form.message,
    ].join("\n");

    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      `HarEvent Contact: [${form.role}] ${form.subject}`
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;

    setFormStatus({
      submitted: true,
      error: false,
      message:
        "Thank you. We have received your message and will reply within 24 to 48 hours.",
    });
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#FFFDFE] font-poppins text-[#30232B] antialiased selection:bg-[#D4145A] selection:text-white">
        {/* ============================================================ */}
        {/* 1. LUXURY CONCIERGE HERO                                     */}
        {/* ============================================================ */}
        <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFF9F6] to-white px-4 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-10 lg:pb-28 lg:pt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-48 top-0 -z-10 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-[#D4145A]/15 via-[#FF7628]/10 to-transparent blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-48 top-20 -z-10 h-[500px] w-[500px] rounded-full bg-gradient-to-bl from-[#FF7628]/15 via-[#D4145A]/10 to-transparent blur-[110px]"
          />

          <div className="mx-auto max-w-[1360px]">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left Column: Heading & Copy */}
              <div className="text-center lg:col-span-7 lg:text-left">
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE_OUT }}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#F8D7E2] bg-white/90 px-4 py-1.5 shadow-[0_2px_10px_rgba(212,20,90,0.06)] backdrop-blur-md"
                >
                  <span className="flex h-2 w-2 rounded-full bg-[#12B886] animate-pulse" />
                  <span className="text-[12px] font-bold uppercase tracking-[2px] text-[#D4145A]">
                    HarEvent Concierge Desk
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF7628]" />
                  <span className="text-[11.5px] font-semibold text-[#78646E]">
                    {WORKING_HOURS}
                  </span>
                </motion.div>

                <motion.h1
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                  className="mt-5 font-playfair text-[42px] font-bold leading-[1.12] tracking-[-0.5px] text-[#21151d] sm:text-[54px] lg:text-[62px]"
                >
                  Contact{" "}
                  <span className="bg-gradient-to-r from-[#D4145A] to-[#FF7628] bg-clip-text text-transparent">
                    Us.
                  </span>
                </motion.h1>

                <motion.p
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
                  className="mt-2 font-playfair text-[20px] font-medium text-[#D4145A] sm:text-[24px]"
                >
                  We are here to help.
                </motion.p>

                <motion.p
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
                  className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[#6E5964] sm:text-[17px] sm:leading-8"
                >
                  Whether you are planning an event or running an event
                  business, tell us how we can help. Choose the option that suits
                  you best and we will point you to the right person.
                </motion.p>

                {/* Direct Concierge CTA */}
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.26, ease: EASE_OUT }}
                  className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
                >
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] px-7 py-3.5 text-[14.5px] font-semibold text-white shadow-[0_8px_20px_rgba(212,20,90,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(212,20,90,0.35)] hover:brightness-105"
                  >
                    <MessageCircle size={17} />
                    <span>Chat on WhatsApp</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </a>

                  <a
                    href={`tel:+917448181396`}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[#EED5DF] bg-white px-7 py-3.5 text-[14.5px] font-semibold text-[#493640] shadow-[0_2px_8px_rgba(71,34,52,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4145A] hover:text-[#D4145A]"
                  >
                    <Phone size={15} className="text-[#D4145A]" />
                    <span>Call Support</span>
                  </a>
                </motion.div>
              </div>

              {/* Right Column: Visual Feature Vignette */}
              <div className="relative lg:col-span-5">
                <motion.div
                  initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.2, ease: EASE_OUT }}
                  className="relative mx-auto max-w-[460px] lg:max-w-none"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[30px] border-4 border-white shadow-[0_24px_50px_rgba(71,34,52,0.16)] ring-1 ring-black/5">
                    <img
                      src="/Opulent Indian Garden Wedding Mandap.png"
                      alt="Opulent event celebration"
                      className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    
                    <div className="absolute bottom-6 left-6 right-6 text-white">
                      <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1 text-[11.5px] font-bold uppercase tracking-wider backdrop-blur-md">
                        <Sparkles size={12} className="text-[#FF7628]" />
                        Direct Guidance
                      </div>
                      <p className="mt-3 font-playfair text-[22px] font-bold leading-tight">
                        Here to help guide your celebration.
                      </p>
                      <p className="mt-1 text-[13px] text-white/85">
                        Prompt assistance for hosts &amp; vendor partners
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. THREE WAYS TO REACH US (CHANNELS)                         */}
        {/* ============================================================ */}
        <section className="border-t border-[#F7E7ED] bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1300px]">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                CHANNELS
              </span>
              <h2 className="mt-1 font-playfair text-[32px] font-bold tracking-tight text-[#21151d] sm:text-[42px]">
                Three Ways to Reach Us
              </h2>
              <p className="mt-2 text-[15.5px] text-[#78646E]">
                Select the channel that matches your requirement for priority
                assistance.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {contactWays.map((way, idx) => {
                const Icon = way.icon;
                return (
                  <div
                    key={idx}
                    className="group relative flex flex-col justify-between rounded-[26px] border border-[#F1DDE5] bg-[#FFFDFC] p-8 shadow-[0_4px_18px_rgba(71,34,52,0.03)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E9A0BA] hover:shadow-[0_18px_36px_rgba(71,34,52,0.08)]"
                  >
                    <span className="pointer-events-none absolute left-0 top-0 h-[4px] w-0 bg-gradient-to-r from-[#D4145A] to-[#FF7628] transition-[width] duration-500 group-hover:w-full" />

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4145A]">
                          {way.tag}
                        </span>
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${way.bgAccent} text-[#D4145A] shadow-xs`}
                        >
                          <Icon size={22} strokeWidth={2.2} />
                        </div>
                      </div>

                      <h3 className="mt-4 font-playfair text-[22px] font-bold text-[#21151d]">
                        {way.title}
                      </h3>
                      <p className="mt-2 text-[14.5px] leading-relaxed text-[#6E5964]">
                        {way.description}
                      </p>

                      <div className="mt-6 space-y-2.5 border-t border-[#F7E7ED] pt-5">
                        {way.items.map((item, itemIdx) => {
                          const ItemIcon = item.icon;
                          return (
                            <a
                              key={itemIdx}
                              href={item.href}
                              {...(item.external
                                ? { target: "_blank", rel: "noreferrer" }
                                : {})}
                              className="group/link flex items-center justify-between rounded-xl bg-[#FAF5F7] px-3.5 py-2.5 text-[13px] font-semibold text-[#382832] transition hover:bg-[#FFF0F5] hover:text-[#D4145A]"
                            >
                              <div className="flex items-center gap-2.5 truncate">
                                <ItemIcon
                                  size={15}
                                  className="shrink-0 text-[#D4145A]"
                                />
                                <span className="truncate">{item.label}</span>
                              </div>
                              <ChevronRight
                                size={14}
                                className="shrink-0 text-[#B59DA8] transition-transform group-hover/link:translate-x-1 group-hover/link:text-[#D4145A]"
                              />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. SEND US A MESSAGE & REGISTERED OFFICE (SPLIT DESK)        */}
        {/* ============================================================ */}
        <section className="bg-[#FAF5F7] px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1300px]">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Form Container (7 cols) */}
              <div className="rounded-[30px] border border-[#F1DDE5] bg-white p-8 sm:p-12 shadow-[0_10px_34px_rgba(71,34,52,0.05)] lg:col-span-7">
                <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                  SEND US A MESSAGE
                </span>
                <h2 className="mt-1 font-playfair text-[30px] font-bold text-[#21151d] sm:text-[38px]">
                  Send Us a Message
                </h2>
                <p className="mt-2 text-[14.5px] text-[#6E5964]">
                  Fill in the form and we will get back to you as soon as we can.
                </p>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                  {/* Row 1: Full name & Email */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-[13.5px] font-semibold text-[#382832]">
                        Full name <span className="text-[#D4145A]">*</span>
                      </label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={updateField}
                        placeholder="e.g. Priya Sharma"
                        autoComplete="name"
                        required
                        className="mt-2 w-full rounded-xl border border-[#F1DDE5] bg-[#FFFDFC] px-4 py-3 text-[14px] text-[#21151d] outline-none transition focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/10"
                      />
                    </div>

                    <div>
                      <label className="block text-[13.5px] font-semibold text-[#382832]">
                        Email address <span className="text-[#D4145A]">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={updateField}
                        placeholder="priya@example.com"
                        autoComplete="email"
                        required
                        className="mt-2 w-full rounded-xl border border-[#F1DDE5] bg-[#FFFDFC] px-4 py-3 text-[14px] text-[#21151d] outline-none transition focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/10"
                      />
                    </div>
                  </div>

                  {/* Row 2: Phone number & Role Segmented Pills */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-[13.5px] font-semibold text-[#382832]">
                        Phone number <span className="text-[11.5px] font-normal text-[#8A7580]">(optional)</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={updateField}
                        placeholder="+91 98765 43210"
                        autoComplete="tel"
                        className="mt-2 w-full rounded-xl border border-[#F1DDE5] bg-[#FFFDFC] px-4 py-3 text-[14px] text-[#21151d] outline-none transition focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/10"
                      />
                    </div>

                    <div>
                      <label className="block text-[13.5px] font-semibold text-[#382832]">
                        I am a <span className="text-[#D4145A]">*</span>
                      </label>
                      <div className="mt-2 flex rounded-xl border border-[#F1DDE5] bg-[#FAF5F7] p-1">
                        {["Customer", "Vendor", "Other"].map((roleOption) => (
                          <button
                            key={roleOption}
                            type="button"
                            onClick={() => handleRoleSelect(roleOption)}
                            className={`flex-1 rounded-lg py-2 text-[13px] font-semibold transition-all ${
                              form.role === roleOption
                                ? "bg-white text-[#D4145A] shadow-xs"
                                : "text-[#6E5964] hover:text-[#21151d]"
                            }`}
                          >
                            {roleOption}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Subject Segmented Pills */}
                  <div>
                    <label className="block text-[13.5px] font-semibold text-[#382832]">
                      Subject <span className="text-[#D4145A]">*</span>
                    </label>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {subjectOptions.map((subj) => (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => handleSubjectSelect(subj)}
                          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all ${
                            form.subject === subj
                              ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] text-white shadow-xs"
                              : "border border-[#F1DDE5] bg-white text-[#51434B] hover:border-[#E9A0BA]"
                          }`}
                        >
                          {subj}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Message Field */}
                  <div>
                    <label className="block text-[13.5px] font-semibold text-[#382832]">
                      Message <span className="text-[#D4145A]">*</span>
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={updateField}
                      placeholder="Tell us how we can help..."
                      rows={5}
                      required
                      className="mt-2 w-full rounded-xl border border-[#F1DDE5] bg-[#FFFDFC] px-4 py-3 text-[14px] text-[#21151d] outline-none transition focus:border-[#D4145A] focus:ring-2 focus:ring-[#D4145A]/10"
                    />
                  </div>

                  {/* Privacy Checkbox */}
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="privacy"
                      checked={form.privacy}
                      onChange={updateField}
                      required
                      className="mt-1 h-4 w-4 rounded-sm border-[#F1DDE5] text-[#D4145A] focus:ring-[#D4145A]"
                    />
                    <span className="text-[13px] leading-relaxed text-[#6E5964]">
                      I agree to HarEvent's{" "}
                      <Link
                        to="/privacy-policy"
                        className="font-semibold text-[#D4145A] hover:underline"
                      >
                        Privacy Policy
                      </Link>.
                    </span>
                  </label>

                  {/* Status Banner */}
                  {formStatus.message && (
                    <div
                      className={`rounded-xl border p-4 text-[13.5px] leading-relaxed ${
                        formStatus.error
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : "border-emerald-200 bg-emerald-50 text-emerald-800"
                      }`}
                      role="status"
                    >
                      {formStatus.message}
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4145A] to-[#FF7628] py-4 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(212,20,90,0.25)] transition hover:brightness-105"
                  >
                    <span>Send Message</span>
                    <Send size={15} />
                  </button>
                </form>
              </div>

              {/* Office & Direct Contact Panel (5 cols) */}
              <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
                {/* Office Info Card */}
                <div className="rounded-[30px] border border-[#F1DDE5] bg-white p-8 sm:p-10 shadow-[0_10px_34px_rgba(71,34,52,0.05)]">
                  <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                    HEADQUARTERS
                  </span>
                  <h3 className="mt-1 font-playfair text-[26px] font-bold text-[#21151d]">
                    Our Office
                  </h3>

                  <div className="mt-6 space-y-5">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#D4145A]">
                        <MapPin size={18} />
                      </div>
                      <div>
                        <strong className="text-[14px] font-semibold text-[#21151d]">
                          Registered Address
                        </strong>
                        <p className="mt-0.5 text-[13.5px] leading-relaxed text-[#6E5964]">
                          {OFFICE_ADDRESS}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF2E8] text-[#FF7628]">
                        <Clock3 size={18} />
                      </div>
                      <div>
                        <strong className="text-[14px] font-semibold text-[#21151d]">
                          Operating Hours
                        </strong>
                        <p className="mt-0.5 text-[13.5px] leading-relaxed text-[#6E5964]">
                          {WORKING_HOURS}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#D4145A]">
                        <Mail size={18} />
                      </div>
                      <div>
                        <strong className="text-[14px] font-semibold text-[#21151d]">
                          Direct Inquiries
                        </strong>
                        <p className="mt-0.5 text-[13.5px]">
                          <a
                            href={`mailto:${SUPPORT_EMAIL}`}
                            className="font-medium text-[#D4145A] hover:underline"
                          >
                            {SUPPORT_EMAIL}
                          </a>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Social media connections */}
                  <div className="mt-8 border-t border-[#F7E7ED] pt-6">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-[#A896A0]">
                      Follow Us:
                    </span>
                    <div className="mt-3 flex items-center gap-3">
                      <a
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Instagram"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F1DDE5] bg-white text-[#D4145A] shadow-xs transition hover:bg-[#D4145A] hover:text-white"
                      >
                        <FaInstagram size={16} />
                      </a>
                      <a
                        href={YOUTUBE_URL}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="YouTube"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F1DDE5] bg-white text-[#D4145A] shadow-xs transition hover:bg-[#D4145A] hover:text-white"
                      >
                        <FaYoutube size={16} />
                      </a>
                      <a
                        href={LINKEDIN_URL}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="LinkedIn"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F1DDE5] bg-white text-[#D4145A] shadow-xs transition hover:bg-[#D4145A] hover:text-white"
                      >
                        <FaLinkedinIn size={16} />
                      </a>
                      <a
                        href={FACEBOOK_URL}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Facebook"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F1DDE5] bg-white text-[#D4145A] shadow-xs transition hover:bg-[#D4145A] hover:text-white"
                      >
                        <FaFacebookF size={16} />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Google Map Card */}
                <div className="overflow-hidden rounded-[30px] border border-[#F1DDE5] bg-white shadow-[0_10px_34px_rgba(71,34,52,0.05)]">
                  <div className="h-[210px] w-full">
                    <iframe
                      title="HarEvent Headquarters Map"
                      src="https://www.google.com/maps?q=Walgaon+Road%2C+Amravati%2C+Maharashtra%2C+India&output=embed"
                      loading="lazy"
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-[#FFFDFE]">
                    <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#30232B]">
                      <MapPin size={15} className="text-[#D4145A]" />
                      <span>Amravati Headquarters</span>
                    </div>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Walgaon+Road%2C+Amravati%2C+Maharashtra%2C+India"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#D4145A] hover:underline"
                    >
                      <span>Directions</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. QUICK HELP CHANNELS                                       */}
        {/* ============================================================ */}
        <section className="bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[1280px]">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                QUICK HELP
              </span>
              <h2 className="mt-1 font-playfair text-[32px] font-bold tracking-tight text-[#21151d] sm:text-[42px]">
                Immediate Assistance
              </h2>
              <p className="mt-2 text-[15.5px] text-[#78646E]">
                Direct resources for fast answers, grievance escalations, and discovery.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="flex flex-col justify-between rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-xs">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F5] text-[#D4145A]">
                    <CalendarClock size={22} strokeWidth={2.2} />
                  </div>
                  <h3 className="mt-5 font-playfair text-[20px] font-bold text-[#21151d]">
                    Looking for vendors?
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                    Browse by Event Category or Vendor Category to discover and compare verified services.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/event-categories"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#D4145A] hover:underline"
                  >
                    <span>Event Categories</span>
                    <ChevronRight size={14} />
                  </Link>
                  <span className="text-[#F1DDE5]">|</span>
                  <Link
                    to="/vendor-categories"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#D4145A] hover:underline"
                  >
                    <span>Vendor Categories</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-xs">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF2E8] text-[#FF7628]">
                    <Bot size={22} strokeWidth={2.2} />
                  </div>
                  <h3 className="mt-5 font-playfair text-[20px] font-bold text-[#21151d]">
                    Need a quick answer?
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                    Ask our chat assistant NiDi, available 24/7 at the bottom right corner of your screen.
                  </p>
                </div>
                <div className="mt-6">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#FF7628]">
                    <Sparkles size={14} />
                    <span>24/7 Instant Responses</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[#F1DDE5] bg-[#FFFDFC] p-7 shadow-xs">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F5] text-[#D4145A]">
                    <ShieldAlert size={22} strokeWidth={2.2} />
                  </div>
                  <h3 className="mt-5 font-playfair text-[20px] font-bold text-[#21151d]">
                    Have a complaint?
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#6E5964]">
                    Write to our Grievance Officer directly as outlined in our Privacy Policy.
                  </p>
                </div>
                <div className="mt-6">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                      "HarEvent Grievance Officer Formal Escalation"
                    )}`}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#D4145A] hover:underline"
                  >
                    <span>Contact Grievance Officer</span>
                    <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. CONTACT FAQS (EDITORIAL ACCORDION)                        */}
        {/* ============================================================ */}
        <section className="border-t border-[#F7E7ED] bg-[#FAF5F7] px-4 py-20 sm:px-6 sm:py-24 lg:px-10">
          <div className="mx-auto max-w-[900px]">
            <div className="mx-auto mb-14 text-center">
              <span className="text-[12px] font-bold tracking-[2px] uppercase text-[#D4145A]">
                FREQUENTLY ASKED
              </span>
              <h2 className="mt-1 font-playfair text-[32px] font-bold tracking-tight text-[#21151d] sm:text-[42px]">
                Contact FAQs
              </h2>
              <p className="mt-2 text-[15.5px] text-[#78646E]">
                Quick guidance before submitting an enquiry.
              </p>
            </div>

            <div className="space-y-3.5">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-[#F1DDE5] bg-white transition-[border-color,box-shadow] hover:border-[#E9A0BA]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-7 py-5 text-left text-[16px] font-semibold text-[#21151d]"
                      aria-expanded={isOpen}
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-[#D4145A] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#F8EAF0] px-7 pb-6 pt-3.5 text-[14.5px] leading-relaxed text-[#6E5964]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
