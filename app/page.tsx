"use client";
/* ══════════════════════════════════════════════════════════════════════════
   OMAR — Portfolio · Next.js App Router page
   Logo: /assets/logo.png · 3D: three.js + @react-three/fiber + drei
   ══════════════════════════════════════════════════════════════════════════
   IMPORTS
══════════════════════════════════════════════════════════════════════════ */
import {
  useState, useEffect, useRef, useCallback, useMemo, memo,
  createContext, useContext, Suspense,
} from "react";
import {
  motion, AnimatePresence, useReducedMotion,
  useScroll, useSpring, useTransform, useInView,
  useVelocity, useMotionValue,
} from "framer-motion";
import Image from "next/image";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Float, Sparkles as Sparkles3D, MeshDistortMaterial,
  OrbitControls, ContactShadows,
} from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import Lenis from "lenis";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Toaster, toast } from "sonner";
import { useTypewriter, Cursor as TypeCursor } from "react-simple-typewriter";
import * as Accordion from "@radix-ui/react-accordion";
import * as Dialog from "@radix-ui/react-dialog";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Command } from "cmdk";
import useEmblaCarousel from "embla-carousel-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  Menu, X, ArrowRight, ArrowUp, ArrowUpRight, Play, Pause,
  Lightbulb, Star, CheckCircle, Monitor, Mail, Phone, MapPin,
  ChevronDown, ChevronLeft, Palette, Code2, Film, Sparkles,
  Search, Moon, Sun, Send, Loader2, Quote, Calendar, Clock,
  Check, Zap, Award, Users, TrendingUp, Download, Rocket,
  Target, Eye, Layers, Globe, Lock, Briefcase, GraduationCap,
  Code, Sigma, Crown, Shuffle, RotateCcw,
  Orbit, Box, Gauge, ZoomIn, SlidersHorizontal, ExternalLink,
  FileText, Cookie,
} from "lucide-react";


/* ══════════════════════════════════════════════════════════════════════════
   UTILITIES
══════════════════════════════════════════════════════════════════════════ */
const cn = (...inputs) => twMerge(clsx(inputs));
const EASE = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: true, margin: "-80px" };
const LOGO_URL = "/assets/logo.png";
const NAV_OFFSET = 92;

const ACCENT = {
  blue: "#139BFD", cyan: "#22d3ee", violet: "#8b5cf6",
  amber: "#fbbf24", emerald: "#34d399", red: "#f87171",
  sky: "#6fbaff", deep: "#0b6fb8",
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.7, ease: EASE } },
};
const scaleIn = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: EASE } },
};
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

/* Smooth-scroll bridge — Lenis when available, native fallback otherwise */
let lenisInstance = null;
function scrollToSection(id) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisInstance) {
    lenisInstance.scrollTo(el, { offset: -NAV_OFFSET, duration: 1.15 });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
  try { window.history.replaceState(null, "", `#${id}`); } catch {}
}
function scrollTop() {
  if (lenisInstance) lenisInstance.scrollTo(0, { duration: 1.1 });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}
function selectPlan(planName) {
  window.dispatchEvent(new CustomEvent("om:plan", { detail: planName }));
  scrollToSection("contact");
}

/* ══════════════════════════════════════════════════════════════════════════
   BRAND MARKS
══════════════════════════════════════════════════════════════════════════ */
const XLogo = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const YoutubeMark = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
  </svg>
);

/* Logo — /assets/logo.png with graceful monogram fallback */
function Logo({ size = 36, className = "", priority = false }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className={cn(
          "flex items-center justify-center rounded-xl bg-gradient-to-br from-[#139BFD] via-[#0d86e2] to-[#0b6fb8] font-black text-white shadow-lg shadow-[#139BFD]/30",
          className
        )}
        style={{ width: size, height: size, fontSize: size * 0.42 }}
        aria-hidden="true"
      >
        O
      </span>
    );
  }
  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl", className)}
      style={{ width: size, height: size }}
    >
      <Image
        src={LOGO_URL}
        alt="Omar logo"
        width={size}
        height={size}
        priority={priority}
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   HOOKS
══════════════════════════════════════════════════════════════════════════ */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const handler = (e) => setMatches(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [query]);
  return matches;
}
function useScrollSkew() {
  const { scrollY } = useScroll();
  const v = useVelocity(scrollY);
  const smooth = useSpring(v, { damping: 50, stiffness: 400 });
  return useTransform(smooth, [-1200, 0, 1200], [-2.5, 0, 2.5]);
}
function useAnimTime(speed = 1) {
  const t = useRef(0);
  useFrame((_, delta) => { t.current += delta * speed; });
  return t;
}

/* ══════════════════════════════════════════════════════════════════════════
   DATA
══════════════════════════════════════════════════════════════════════════ */
const navLinks = [
  { label: "Home", id: "home" }, { label: "Services", id: "services" },
  { label: "About", id: "about" }, { label: "Resume", id: "resume" },
  { label: "Portfolio", id: "portfolio" }, { label: "Pricing", id: "pricing" },
  { label: "Blog", id: "blog" }, { label: "Contact", id: "contact" },
];
const heroRoles = ["Content Writer", "Full-Stack Developer", "UI/UX Designer", "WordPress Expert", "Product Strategist"];

const services = [
  { icon: Lightbulb, title: "Marketing", count: "120 Projects", desc: "Growth-driven campaigns that convert.", accent: ACCENT.amber },
  { icon: Star, title: "UI/UX Design", count: "241 Projects", desc: "Interfaces users genuinely love.", accent: ACCENT.violet },
  { icon: CheckCircle, title: "Web Re-Design", count: "331 Projects", desc: "Modernize legacy experiences.", accent: ACCENT.cyan },
  { icon: Monitor, title: "Web Designs", count: "120 Projects", desc: "Pixel-perfect, responsive builds.", accent: ACCENT.blue },
];
const designSkills = [
  { name: "Figma", percent: 98, icon: Sigma }, { name: "Adobe Photoshop", percent: 100, icon: Palette },
  { name: "Adobe XD", percent: 82, icon: Layers }, { name: "Adobe Illustrator", percent: 88, icon: Palette },
  { name: "Framer", percent: 90, icon: Sparkles }, { name: "Blender", percent: 65, icon: Rocket },
];
const devSkills = [
  { name: "HTML5", percent: 100, icon: Code }, { name: "CSS3 / Tailwind", percent: 98, icon: Code },
  { name: "JavaScript (ES6+)", percent: 92, icon: Code }, { name: "React / Next.js", percent: 90, icon: Code },
  { name: "Node.js", percent: 85, icon: Code }, { name: "WordPress", percent: 88, icon: Globe },
];
const portfolioCards = [
  { num: "01", title: "A Portfolio of Creativity", desc: "Brand systems, campaigns, and consulting engagements that helped businesses sharpen their story and improve performance across every channel." },
  { num: "02", title: "My Portfolio of Innovation", desc: "Work driven by one belief: thoughtful design and strategic planning can empower brands and genuinely transform how a business operates." },
  { num: "03", title: "A Showcase of My Projects", desc: "A curated selection of builds that highlight responsive engineering, motion craft, and interfaces measured by real conversion data." },
];
const experienceTimeline = [
  { title: "Trainer Marketing", year: "2005 — 2009", desc: "Cut my teeth teaching growth fundamentals — segmentation, positioning, and the discipline of measuring every campaign against revenue.", icon: GraduationCap },
  { title: "Assistant Director", year: "2010 — 2014", desc: "Led cross-functional teams across design and engineering, shipping client work for startups and established brands on strict deadlines.", icon: Users },
  { title: "Design Assistant", year: "2014 — 2016", desc: "Partnered with founders to translate raw ideas into design systems, prototypes, and production interfaces that survived real users.", icon: Palette },
  { title: "IT Director", year: "2017 — 2020", desc: "Owned technology strategy end-to-end — infrastructure, hiring, vendor stacks, and the migration to modern JAMstack delivery.", icon: Briefcase },
];
const resumeItems = [
  { company: "Soft Tech", years: "2 Years", role: "Senior UI/UX Designer", desc: "Owned the design system across four products — tokens, components, and documentation — and ran weekly research loops that fed directly into the roadmap.", tags: ["Figma", "Design Systems", "Prototyping"] },
  { company: "ModernTech", years: "3 Years", role: "Full-Stack Web Developer", desc: "Shipped production Next.js platforms with typed APIs, edge caching, and CMS-driven marketing surfaces. Median LCP dropped from 4.1s to 1.2s across the portfolio.", tags: ["Next.js", "TypeScript", "Node"] },
];
const portfolioGrid = [
  {
    img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    title: "Digital Transformation Advisors", tag: "Development Coaches", year: "2026", client: "Nova Corp",
    stack: ["Next.js", "Framer Motion", "Tailwind"],
    desc: "A bespoke SaaS platform for coaching brands, built with a fully-typed React architecture and real-time dashboards.",
    challenge: "Nova Corp's coaches were running their entire practice on spreadsheets and a legacy dashboard that took 9 seconds to load on hotel wifi.",
    approach: "Rebuilt the platform as a typed Next.js app with server components, optimistic mutations, and a real-time session layer. Designed a calm, data-dense UI that works one-handed on mobile.",
    results: [{ k: "-83%", v: "Load time" }, { k: "+41%", v: "Weekly active coaches" }, { k: "4.9★", v: "App rating" }],
  },
  {
    img: "https://images.unsplash.com/photo-1633177317976-3f9bc45e1d1d?auto=format&fit=crop&w=1200&q=80",
    title: "Thoughtful Design, Measurable Impact", tag: "Development Web", year: "2025", client: "Arc Studio",
    stack: ["Webflow", "GSAP", "Sanity"],
    desc: "Rebuilt a marketing site with headless CMS, cutting load times by 68% and boosting conversion by 41%.",
    challenge: "Arc Studio's beautiful-but-bloated site was losing leads: 68% of mobile visitors bounced before the first scroll.",
    approach: "Re-architected on a headless CMS with statically rendered pages, choreographed GSAP reveals that respect reduced motion, and a conversion-first information hierarchy.",
    results: [{ k: "-68%", v: "Load time" }, { k: "+41%", v: "Conversion" }, { k: "98", v: "Lighthouse perf" }],
  },
  {
    img: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=1200&q=80",
    title: "Curated Selection of Recent Work", tag: "Web Design", year: "2025", client: "Verdant Labs",
    stack: ["React", "Three.js", "GSAP"],
    desc: "Interactive 3D product showcase — scroll-driven scenes and micro-interactions on every surface.",
    challenge: "Verdant's hardware product photographed poorly; static renders couldn't communicate the material quality that justified its price.",
    approach: "Built a real-time Three.js configurator with baked lighting, scroll-driven camera paths, and a materials switcher — capped at 1.5 DPR so it stays fluid on mid-range phones.",
    results: [{ k: "3.2×", v: "Time on page" }, { k: "+27%", v: "Pre-orders" }, { k: "60fps", v: "On mid-range mobile" }],
  },
  {
    img: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=1200&q=80",
    title: "Working With Visionary Founders", tag: "UI/UX Design", year: "2024", client: "Foundry Inc.",
    stack: ["Figma", "Design Tokens", "Framer"],
    desc: "End-to-end design system — 200+ components, 40 tokens, dark + light themes, documented and shipped.",
    challenge: "Five product squads, five button styles, zero shared language. Design debt was slowing every release at Foundry.",
    approach: "Audited every surface, distilled 40 semantic tokens, and shipped a 200-component Figma library mirrored 1:1 in code — with adoption docs and a Loom walkthrough for each squad.",
    results: [{ k: "200+", v: "Components" }, { k: "-55%", v: "Design-to-dev time" }, { k: "5", v: "Teams adopted" }],
  },
];
const horizontalGallery = [
  { img: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=800&q=80", title: "Nebula UI Kit", tag: "Design System" },
  { img: "https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=800&q=80", title: "Atlas Dashboard", tag: "SaaS Product" },
  { img: "https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80", title: "Quantum Mobile", tag: "Mobile App" },
  { img: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=800&q=80", title: "Vertex Landing", tag: "Marketing Site" },
  { img: "https://images.unsplash.com/photo-1481277542470-605612bd2d61?auto=format&fit=crop&w=800&q=80", title: "Prism Portfolio", tag: "Personal Brand" },
  { img: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80", title: "Flux Studio", tag: "Agency Site" },
];
const processSteps = [
  { num: "01", title: "Discovery Call", desc: "We map your brand, audience, and goals — then scope a timeline and a fixed price. No surprises, ever.", icon: Target, accent: ACCENT.cyan },
  { num: "02", title: "Design & Build", desc: "I engineer a high-performance experience that mirrors your expertise — designed in Figma, shipped in code.", icon: Layers, accent: ACCENT.violet },
  { num: "03", title: "Launch & Optimize", desc: "Your site goes live with analytics, SEO, and 30 days of tuning to ensure peak performance from day one.", icon: Rocket, accent: ACCENT.blue },
];
const trustBrands = ["TechCorp", "Innovate", "NextWave", "Quantum", "Vertex", "Pinnacle", "Aurora", "Lumen", "Streamline", "Orbit"];
const toolTicker = ["Figma", "React", "Next.js", "Three.js", "Tailwind", "Node.js", "WordPress", "Blender", "TypeScript", "Framer"];
const stats = [
  { icon: Award, value: 25, suffix: "+", label: "Years Experience" },
  { icon: Users, value: 1000, suffix: "+", label: "Satisfied Clients" },
  { icon: Rocket, value: 812, suffix: "+", label: "Projects Shipped" },
  { icon: TrendingUp, value: 98, suffix: "%", label: "Client Retention" },
];
const testimonials = [
  { name: "Sarah Chen", role: "CEO, Lumina Studio", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80", quote: "Omar turned our chaotic brand identity into a cohesive system in under three weeks. The results blew our investors away.", rating: 5 },
  { name: "David Okafor", role: "Founder, NextWave", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80", quote: "Working with Omar feels like hiring a full design + engineering team. Every detail is considered, every deadline met.", rating: 5 },
  { name: "Priya Raman", role: "Head of Product, Vertex", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80", quote: "The most organized freelancer I've ever worked with. Clear process, exceptional output, and zero drama.", rating: 5 },
  { name: "Marcus Hoffman", role: "CMO, Arc Studio", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", quote: "Our conversion rate doubled in the first month after launching the new site. Worth every penny.", rating: 5 },
];
const pricingPlans = [
  { name: "Starter", price: "$499", period: "one-time", desc: "For founders who need a sharp landing page yesterday.", features: ["Single-page website", "Mobile responsive", "Basic SEO setup", "2 revision rounds", "7-day delivery"], cta: "Get Started", highlighted: false, icon: Zap },
  { name: "Professional", price: "$1,499", period: "one-time", desc: "A multi-page marketing site that actually converts.", features: ["Up to 8 pages", "Custom design system", "Advanced SEO + analytics", "CMS integration", "Unlimited revisions", "30-day support"], cta: "Start Project", highlighted: true, icon: Rocket },
  { name: "Enterprise", price: "Custom", period: "retainer", desc: "For teams that need a long-term design + dev partner.", features: ["Full design + dev retainer", "Dedicated Slack channel", "Priority support", "Quarterly strategy", "White-labeled deliverables"], cta: "Book a Call", highlighted: false, icon: Crown },
];
const faqs = [
  { q: "What's your typical project turnaround?", a: "A landing page takes 5–7 days, a multi-page site 2–4 weeks, and a full design system 4–6 weeks. We'll scope the exact timeline on our discovery call — no surprises." },
  { q: "Do you work with clients in different timezones?", a: "Absolutely. I've shipped projects for clients across the US, EU, Australia, and the Middle East. Communication happens async via Notion + Loom, with weekly sync calls." },
  { q: "What's included in the design + dev handoff?", a: "Figma file with organized components, a written style guide, all exported assets, and a Loom walkthrough. If I'm also building it, you get a fully-deployed production site with documentation." },
  { q: "Do you offer ongoing support after launch?", a: "Yes — every project includes 30 days of free bug fixes and adjustments. After that, you can buy a monthly retainer for ongoing design and dev work." },
  { q: "Can you redesign my existing website without losing SEO?", a: "This is one of my specialties. We'll audit your current site, preserve all indexed URLs via proper 301 redirects, migrate structured data, and submit a new sitemap." },
  { q: "What are your payment terms?", a: "50% upfront to lock the slot, 50% on delivery. For retainers, monthly billing upfront. I accept Stripe, Wise, and bank transfer." },
];
const blogPosts = [
  {
    title: "Why Your Design System Is Failing (And How To Fix It)",
    excerpt: "Most design systems die within 6 months of launch. Here are the 5 mistakes I see most often — and the guardrails that keep yours alive.",
    category: "Design", date: "Nov 14, 2026", readTime: "8 min read", accent: ACCENT.violet,
    img: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80",
    tags: ["Design Systems", "Tokens", "Process"],
    content: [
      "A design system doesn't fail when the Figma file gets messy. It fails the first time a product team ships a one-off button because the system couldn't express what they needed — and nobody noticed. That silent fork is the beginning of the end.",
      "Mistake one: building components before tokens. If your color, spacing, and type decisions live inside components instead of beneath them, every rebrand becomes a rewrite. Start with 30–40 semantic tokens and make components consume them religiously.",
      "Mistake two: no contribution path. Systems die of starvation, not chaos. Give every squad a lightweight proposal template, a weekly triage slot, and a public changelog. The system should feel like a product with a roadmap, not a museum.",
      "Mistake three: measuring adoption by component count. Measure time-to-first-screen and design-to-dev handoff hours instead. When Foundry adopted this framing, handoff time dropped 55% in a quarter — and the system sold itself.",
      "The guardrail that matters most: a mirrored code library with the same names as the Figma library. When design and code speak one vocabulary, drift becomes visible in review instead of invisible in production.",
    ],
  },
  {
    title: "The 2026 Guide to Next.js App Router Performance",
    excerpt: "Every optimization I've learned shipping production Next.js apps — from RSC boundaries to streaming and beyond.",
    category: "Development", date: "Oct 28, 2026", readTime: "12 min read", accent: ACCENT.cyan,
    img: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
    tags: ["Next.js", "RSC", "Performance"],
    content: [
      "The App Router's biggest performance win is also its biggest trap: server components make it trivially easy to fetch too much, too late. Push data fetching to the leaves, wrap slow branches in Suspense, and let the shell stream immediately.",
      "Keep client boundaries small and intentional. A single 'use client' at the top of a page forfeits most of the architecture's benefit. I isolate interactivity into islands — a carousel, a form, a 3D canvas — and keep everything else on the server.",
      "Cache with intent. Static marketing surfaces get full-route caching; dashboards get per-request data with tagged revalidation. The teams that struggle are the ones who picked one strategy for the whole app.",
      "Fonts, images, and third-party scripts still dominate real-world LCP. Self-host fonts, size images honestly, and lazy-load anything below the fold — including heavy WebGL scenes. This page's own 3D scenes pause their render loops entirely when scrolled out of view.",
      "Finally: measure on a mid-range Android over throttled 4G, not on your M-series laptop. Every number in my case studies comes from that device profile, because that's where your users actually are.",
    ],
  },
  {
    title: "Motion Design That Doesn't Annoy Users",
    excerpt: "The line between delightful and distracting is thin. Here's the framework I use to design motion with intent.",
    category: "Motion", date: "Oct 12, 2026", readTime: "6 min read", accent: ACCENT.blue,
    img: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80",
    tags: ["Motion", "UX", "Accessibility"],
    content: [
      "Motion has one job: explain change. Where did this panel come from? What did my click do? What should I look at next? If an animation can't answer one of those questions, it's decoration — and decoration has a budget.",
      "My framework has three tiers. Functional motion (state changes, 150–250ms, no exceptions). Narrative motion (scroll-driven reveals and pinned scenes, tied directly to user input so it never feels like a hijack). Ambient motion (drifting light, particles — capped at low opacity, paused offscreen).",
      "Every tier respects prefers-reduced-motion. Not by deleting the experience, but by substituting it: reveals become instant, parallax becomes static, and scroll-driven scenes render their resolved state. The content never disappears.",
      "The most common failure I audit: entrance animations that replay on every scroll-back. Animate once. Users re-reading a section should never wait for it to introduce itself again.",
    ],
  },
];
const policies = {
  privacy: {
    title: "Privacy Policy", icon: Lock,
    body: [
      "This portfolio collects only what you choose to send: the name, email, phone, and message you submit through the contact form, and the email you provide for the newsletter.",
      "That information is used exclusively to reply to your inquiry or deliver the newsletter. It is never sold, rented, or shared with third parties.",
      "Analytics are privacy-respecting and aggregate-only — no cross-site tracking, no fingerprinting. You can request deletion of your correspondence at any time by emailing hello@omar.dev.",
    ],
  },
  terms: {
    title: "Terms of Service", icon: FileText,
    body: [
      "Project engagements begin with a written scope and a 50% deposit; the remainder is due on delivery. Timelines are agreed on the discovery call and confirmed in writing.",
      "You own 100% of the final deliverables — design files, source code, and assets — upon final payment. I retain the right to showcase non-confidential work in this portfolio unless we agree otherwise in writing.",
      "Every project includes 30 days of post-launch bug fixes. New features and scope changes are quoted separately, always before any work begins.",
    ],
  },
  cookies: {
    title: "Cookie Policy", icon: Cookie,
    body: [
      "This site uses a single local-storage entry to remember your theme preference (dark or light). It never leaves your browser.",
      "No advertising cookies, no third-party trackers, no session recorders. The command palette and forms work entirely without cookies.",
      "Clearing your browser storage resets your theme to the default. Nothing else on the site depends on stored state.",
    ],
  },
};

const commandItems = [
  { label: "Go to Home", icon: ArrowRight, action: "#home", group: "Navigation" },
  { label: "Go to Services", icon: ArrowRight, action: "#services", group: "Navigation" },
  { label: "Go to About", icon: ArrowRight, action: "#about", group: "Navigation" },
  { label: "Go to Resume", icon: ArrowRight, action: "#resume", group: "Navigation" },
  { label: "Go to Portfolio", icon: ArrowRight, action: "#portfolio", group: "Navigation" },
  { label: "Go to Pricing", icon: ArrowRight, action: "#pricing", group: "Navigation" },
  { label: "Go to Blog", icon: ArrowRight, action: "#blog", group: "Navigation" },
  { label: "Go to Contact", icon: ArrowRight, action: "#contact", group: "Navigation" },
  { label: "Download Resume", icon: Download, action: "resume", group: "Actions" },
  { label: "Book a Call", icon: Calendar, action: "#contact", group: "Actions" },
  { label: "Send an Email", icon: Mail, action: "mailto:hello@omar.dev", group: "Actions" },
  { label: "Toggle Theme", icon: Sun, action: "theme", group: "Actions" },

  { label: "View Twitter / X", icon: XLogo, action: "https://x.com", group: "Social" },
];

function downloadResume() {
  const lines = [
    "OMAR — DESIGNER & FULL-STACK DEVELOPER",
    "hello@omar.dev · +1 (415) 555-0134 · Remote, Worldwide",
    "",
    "SUMMARY",
    "25+ years designing and engineering digital products end-to-end:",
    "brand systems, interfaces, and production-grade Next.js builds.",
    "812+ projects shipped · 98% client retention.",
    "",
    "EXPERIENCE",
    ...experienceTimeline.map((e) => `${e.year}  ${e.title}\n  ${e.desc}`),
    "",
    ...resumeItems.map((r) => `${r.company} — ${r.role} (${r.years})\n  ${r.desc}`),
    "",
    "DESIGN SKILLS",
    ...designSkills.map((s) => `  ${s.name}: ${s.percent}%`),
    "",
    "DEVELOPMENT SKILLS",
    ...devSkills.map((s) => `  ${s.name}: ${s.percent}%`),
    "",
    "SELECTED RESULTS",
    ...portfolioGrid.map((p) => `  ${p.client} — ${p.results.map((r) => `${r.k} ${r.v}`).join(" · ")}`),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Omar-Resume.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast.success("Resume downloaded");
}

/* ══════════════════════════════════════════════════════════════════════════
   SCHEMAS
══════════════════════════════════════════════════════════════════════════ */
const contactSchema = z.object({
  name: z.string().min(2, "Please enter at least 2 characters"),
  email: z.string().email("That doesn't look like a valid email"),
  phone: z.string().optional(),
  budget: z.string().optional(),
  message: z.string().min(20, "A bit more detail helps — 20+ characters please"),
});
const newsletterSchema = z.object({ email: z.string().email("Please enter a valid email") });

/* ══════════════════════════════════════════════════════════════════════════
   THEME
══════════════════════════════════════════════════════════════════════════ */
const ThemeContext = createContext({ theme: "dark", setTheme: () => {}, resolvedTheme: "dark" });
function ThemeProvider({ children, defaultTheme = "dark", attribute = "data-theme" }) {
  const [theme, setThemeState] = useState(defaultTheme);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("theme");
      if (stored === "light" || stored === "dark") setThemeState(stored);
    } catch {}
    setMounted(true);
  }, []);
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute(attribute, theme);
    try { window.localStorage.setItem("theme", theme); } catch {}
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", theme === "dark" ? "#050816" : "#eef2f9");
  }, [theme, mounted, attribute]);
  return (
    <ThemeContext.Provider value={{ theme, setTheme: setThemeState, resolvedTheme: theme }}>
      {children}
    </ThemeContext.Provider>
  );
}
const useTheme = () => useContext(ThemeContext);

/* ══════════════════════════════════════════════════════════════════════════
   GLOBAL STYLES
══════════════════════════════════════════════════════════════════════════ */
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;600;700&display=swap');

      :root, [data-theme="dark"] {
        --bg: #050816; --bg-2: #070c22;
        --surface: #0b1130; --surface-2: #101740;
        --field: rgba(255,255,255,0.035);
        --tx-1: #f2f6ff; --tx-2: #a8b3cf; --tx-3: #6b7694;
        --line: rgba(148,170,220,0.14);
        --brand-ink: #4fb3ff;
        --card-shadow: inset 0 1px 0 0 rgba(255,255,255,0.06), inset 0 -1px 0 0 rgba(0,0,0,0.45), 0 24px 48px -24px rgba(0,0,0,0.7);
        --scroll-track: #070c22; --scroll-thumb-a: #139BFD; --scroll-thumb-b: #22d3ee;
        --aurora-opacity: 1; --grain-opacity: 0.05;
      }
      [data-theme="light"] {
        --bg: #eef2f9; --bg-2: #e6ecf7;
        --surface: #ffffff; --surface-2: #f6f9ff;
        --field: rgba(11,18,38,0.035);
        --tx-1: #0b1226; --tx-2: #3c4763; --tx-3: #64708c;
        --line: rgba(11,18,38,0.11);
        --brand-ink: #0b6fb8;
        --card-shadow: inset 0 1px 0 0 rgba(255,255,255,0.9), 0 14px 34px -18px rgba(15,23,42,0.22);
        --scroll-track: #dde5f2; --scroll-thumb-a: #0b6fb8; --scroll-thumb-b: #0891b2;
        --aurora-opacity: 0.55; --grain-opacity: 0.06;
      }

      html { scroll-behavior: auto; }
      body {
        background: var(--bg); color: var(--tx-1);
        font-family: "Inter", system-ui, -apple-system, sans-serif;
        -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
        overflow-x: hidden;
      }
      .font-display { font-family: "Space Grotesk", "Inter", system-ui, sans-serif; }
      .font-mono2 { font-family: "JetBrains Mono", ui-monospace, monospace; }

      /* ── custom scrollbar, in the artifact's own palette ── */
      * { scrollbar-width: thin; scrollbar-color: var(--scroll-thumb-a) var(--scroll-track); }
      ::-webkit-scrollbar { width: 10px; height: 10px; }
      ::-webkit-scrollbar-track { background: var(--scroll-track); }
      ::-webkit-scrollbar-thumb {
        background: linear-gradient(180deg, var(--scroll-thumb-a), var(--scroll-thumb-b));
        border-radius: 8px; border: 2px solid var(--scroll-track);
      }
      ::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #6fbaff, #22d3ee); }
      ::-webkit-scrollbar-corner { background: var(--scroll-track); }

      /* ── semantic helpers ── */
      .tx-1 { color: var(--tx-1); } .tx-2 { color: var(--tx-2); } .tx-3 { color: var(--tx-3); }
      .tx-brand { color: var(--brand-ink); }
      .bd { border-color: var(--line); }
      .surface { background: var(--surface); }
      .surface-2 { background: var(--surface-2); }
      .page-bg { background: var(--bg); }
      .card-shadow { box-shadow: var(--card-shadow); }
      .nav-blur { background: color-mix(in srgb, var(--bg) 82%, transparent); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); }

      /* ── fields ── */
      .field {
        width: 100%; border-radius: 0.8rem; border: 1px solid var(--line);
        background: var(--field); padding: 0.95rem 1.15rem; font-size: 1rem;
        color: var(--tx-1); outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;
      }
      .field::placeholder { color: var(--tx-3); }
      .field:focus { border-color: rgba(19,155,253,0.6); box-shadow: 0 0 0 3px rgba(19,155,253,0.15); }
      select.field { appearance: none; -webkit-appearance: none; }
      input:-webkit-autofill, textarea:-webkit-autofill {
        -webkit-box-shadow: 0 0 0 1000px var(--surface) inset;
        -webkit-text-fill-color: var(--tx-1);
      }

      /* ── buttons ── */
      .btn-primary {
        background: linear-gradient(135deg, #0c86e2 0%, #0b6fb8 100%);
        color: #fff;
        box-shadow: 0 10px 40px -10px rgba(19,155,253,0.7), inset 0 1px 0 rgba(255,255,255,0.25);
      }
      .btn-primary:hover { filter: brightness(1.12); }
      .btn-ghost {
        border: 1px solid var(--line); background: var(--field); color: var(--tx-1);
        backdrop-filter: blur(6px);
      }
      .btn-ghost:hover { border-color: rgba(19,155,253,0.5); background: rgba(19,155,253,0.08); }

      /* ── range sliders ── */
      .slider { -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 4px;
        background: linear-gradient(90deg, #139BFD, #22d3ee); outline: none; }
      .slider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 14px; height: 14px;
        border-radius: 50%; background: #fff; border: 3px solid #139BFD;
        box-shadow: 0 0 10px rgba(19,155,253,0.8); cursor: pointer; transition: transform 0.15s; }
      .slider::-webkit-slider-thumb:hover { transform: scale(1.25); }
      .slider::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: #fff;
        border: 3px solid #139BFD; box-shadow: 0 0 10px rgba(19,155,253,0.8); cursor: pointer; }

      kbd { font-family: "JetBrains Mono", monospace; }

      /* ── cursor ── */
      @media (hover: hover) and (pointer: fine) { * { cursor: none !important; } }
      .cursor-ring {
        position: fixed; left: 0; top: 0; z-index: 9998; pointer-events: none;
        width: 36px; height: 36px; border-radius: 9999px;
        border: 1.5px solid rgba(19,155,253,0.65);
        display: flex; align-items: center; justify-content: center;
        background: rgba(19,155,253,0.04);
      }
      .cursor-label { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
        color: var(--brand-ink); opacity: 0; white-space: nowrap; font-family: "JetBrains Mono", monospace; }

      /* ── animated conic border ── */
      @property --angle { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
      @keyframes borderSpin { to { --angle: 360deg; } }
      .glow-border, .glow-border-static { position: relative; }
      .glow-border::before, .glow-border-static::before {
        content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
        background: linear-gradient(180deg,
          color-mix(in srgb, var(--spot, #139BFD) 42%, transparent) 0%,
          color-mix(in srgb, var(--spot, #139BFD) 8%, transparent) 35%,
          color-mix(in srgb, var(--tx-1) 4%, transparent) 100%);
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor; mask-composite: exclude;
        pointer-events: none; z-index: 0;
      }
      .glow-border::after {
        content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
        background: conic-gradient(from var(--angle, 0deg),
          transparent 0%, transparent 62%,
          var(--spot, #139BFD) 80%, #22d3ee 91%, #ffffff 99%, transparent 100%);
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor; mask-composite: exclude;
        pointer-events: none; z-index: 0; opacity: 0; transition: opacity 0.4s ease;
        animation: borderSpin 4s linear infinite; animation-play-state: paused;
      }
      .glow-border:hover::after { opacity: 1; animation-play-state: running; }

      /* ── hero name glow + shine sweep ── */
      .omar-wrap { position: relative; display: inline-block; overflow: hidden; }
      .omar-text {
        color: #139BFD;
        text-shadow: 0 0 10px rgba(19,155,253,0.9), 0 0 30px rgba(19,155,253,0.7), 0 0 60px rgba(19,155,253,0.5);
        transition: all 0.4s ease;
      }
      [data-theme="light"] .omar-text { color: #0b6fb8; text-shadow: 0 0 24px rgba(19,155,253,0.35); }
      .omar-wrap:hover .omar-text {
        color: #fff;
        text-shadow: 0 0 15px rgba(255,255,255,1), 0 0 40px rgba(19,155,253,0.9), 0 0 80px rgba(19,155,253,0.6);
      }
      [data-theme="light"] .omar-wrap:hover .omar-text { color: #139BFD; }
      .shine-bar { position: absolute; left: 0; width: 100%; height: 2px;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent);
        opacity: 0; pointer-events: none; transform: translateX(-120%); }
      .shine-bar.top { top: 25%; } .shine-bar.mid { top: 50%; } .shine-bar.bot { top: 75%; }
      .omar-wrap:hover .shine-bar { opacity: 1; animation: shineSweepLR 1.4s ease-in-out infinite; }
      .omar-wrap:hover .shine-bar.mid { animation-delay: 0.12s; }
      .omar-wrap:hover .shine-bar.bot { animation-delay: 0.24s; }
      @keyframes shineSweepLR {
        0% { transform: translateX(-120%); opacity: 0; }
        20% { opacity: 1; } 80% { opacity: 1; }
        100% { transform: translateX(120%); opacity: 0; }
      }

      /* ── gradient text ── */
      .gradient-text {
        background: linear-gradient(120deg, var(--tx-1) 0%, #139BFD 45%, #22d3ee 75%, #8b5cf6 100%);
        -webkit-background-clip: text; background-clip: text; color: transparent;
      }

      /* ── marquee ── */
      .marquee-track { display: flex; gap: 3rem; width: max-content; animation: scrollX var(--dur, 32s) linear infinite; }
      .marquee-track.reverse { animation-direction: reverse; }
      .marquee-hover:hover .marquee-track { animation-play-state: paused; }
      @keyframes scrollX { to { transform: translateX(-50%); } }

      /* ── aurora + grain ── */
      .aurora { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; opacity: var(--aurora-opacity); }
      .aurora-blob { position: absolute; border-radius: 9999px; filter: blur(130px); will-change: transform; }
      .aurora-a { width: 55vw; height: 55vw; left: -12vw; top: -18vw; background: rgba(19,155,253,0.13); animation: driftA 46s ease-in-out infinite alternate; }
      .aurora-b { width: 44vw; height: 44vw; right: -14vw; top: 22vh; background: rgba(139,92,246,0.10); animation: driftB 58s ease-in-out infinite alternate; }
      .aurora-c { width: 40vw; height: 40vw; left: 24vw; bottom: -20vw; background: rgba(34,211,238,0.08); animation: driftC 52s ease-in-out infinite alternate; }
      @keyframes driftA { to { transform: translate(9vw, 12vh) scale(1.15); } }
      @keyframes driftB { to { transform: translate(-8vw, -10vh) scale(0.9); } }
      @keyframes driftC { to { transform: translate(-10vw, -8vh) scale(1.2); } }
      .grain {
        position: fixed; inset: 0; z-index: 90; pointer-events: none;
        opacity: var(--grain-opacity); mix-blend-mode: overlay; background-size: 160px 160px;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E");
      }

      /* ── selection / focus ── */
      ::selection { background: #139BFD; color: #fff; }
      :focus-visible { outline: 2px solid #139BFD; outline-offset: 3px; border-radius: 6px; }

      /* ── loader ── */
      .loader-ring { animation: spin 1.2s linear infinite; border: 2px solid transparent; border-top-color: #139BFD; border-right-color: rgba(34,211,238,0.5); border-radius: 50%; }
      @keyframes spin { to { transform: rotate(360deg); } }

      /* ── dialogs / accordion / cmdk ── */
      @keyframes overlayIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes popIn { from { opacity: 0; transform: translate(-50%, -48%) scale(0.96); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
      .modal-overlay { animation: overlayIn 0.25s ease; }
      .modal-content { animation: popIn 0.28s cubic-bezier(0.22, 1, 0.36, 1); }
      [cmdk-overlay] { position: fixed; inset: 0; z-index: 79; background: rgba(2,4,15,0.65); backdrop-filter: blur(6px); animation: overlayIn 0.2s ease; }
      [data-theme="light"] [cmdk-overlay] { background: rgba(15,23,42,0.35); }
      @keyframes accordionDown { from { height: 0; opacity: 0; } to { height: var(--radix-accordion-content-height); opacity: 1; } }
      @keyframes accordionUp { from { height: var(--radix-accordion-content-height); opacity: 1; } to { height: 0; opacity: 0; } }

      /* ── reduced motion ── */
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
      }
    `}</style>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PRIMITIVES
══════════════════════════════════════════════════════════════════════════ */
function Container({ children, className = "" }) {
  return <div className={cn("mx-auto w-full max-w-[1750px] px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20", className)}>{children}</div>;
}
function Reveal({ children, className = "", delay = 0, variant = "up" }) {
  const reduce = useReducedMotion();
  const variants = variant === "in" ? fadeIn : variant === "scale" ? scaleIn : fadeUp;
  return (
    <motion.div initial={reduce ? false : "hidden"} whileInView="visible" viewport={VIEWPORT} variants={variants} transition={{ delay }} className={className}>
      {children}
    </motion.div>
  );
}
function Eyebrow({ children }) {
  return (
    <p className="tx-brand mb-3.5 inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.28em] md:text-[13px]">
      <span className="h-px w-6 bg-[#139BFD]/60" />
      {children}
    </p>
  );
}
function SectionHeading({ eyebrow, title, desc, align = "center", className = "" }) {
  const center = align === "center";
  return (
    <Reveal className={cn("mb-16 lg:mb-20", center && "text-center", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="font-display tx-1 text-balance text-4xl font-bold tracking-[-0.02em] md:text-5xl lg:text-6xl lg:leading-[1.05]">{title}</h2>
      {desc && <p className={cn("tx-2 mt-6 text-pretty text-base leading-relaxed md:text-lg", center ? "mx-auto max-w-3xl" : "max-w-3xl")}>{desc}</p>}
    </Reveal>
  );
}
function Counter({ to, suffix = "", duration = 1600 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  const rafRef = useRef(0);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!isInView || started.current) return;
    started.current = true;
    if (reduce) { setVal(to); return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isInView, to, duration, reduce]);
  return <span ref={ref} className="font-mono2">{val.toLocaleString()}{suffix}</span>;
}
function Parallax({ children, strength = 40, className = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [strength, -strength]);
  if (reduce) return <div ref={ref} className={className}>{children}</div>;
  return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
}
function Glow({ color = "#139BFD", className = "", size = 500, opacity = 0.08 }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute rounded-full", className)}
      style={{ width: size, height: size, background: color, opacity, filter: "blur(140px)" }}
    />
  );
}
function SmartImage({ src, alt, className = "", ...props }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={cn("flex items-center justify-center bg-gradient-to-br from-[#0b1130] via-[#101740] to-[#0b1130]", className)} role="img" aria-label={alt}>
        <Logo size={44} />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} {...props} />;
}

/* ══════════════════════════════════════════════════════════════════════════
   INTERACTIVE PRIMITIVES
══════════════════════════════════════════════════════════════════════════ */
function Magnetic({ children, strength = 0.22, className = "" }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 });
  const sy = useSpring(y, { stiffness: 220, damping: 16 });
  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => { x.set(0); y.set(0); };
  return (
    <motion.div style={{ x: sx, y: sy }} onMouseMove={onMove} onMouseLeave={onLeave} className={cn("inline-block", className)}>
      {children}
    </motion.div>
  );
}

function SpotlightCard({ children, className = "", accent = "#139BFD", glow = true, ...props }) {
  const ref = useRef(null);
  const spotRef = useRef(null);
  const onMove = useCallback((e) => {
    if (!ref.current || !spotRef.current) return;
    const r = ref.current.getBoundingClientRect();
    spotRef.current.style.background = `radial-gradient(420px circle at ${e.clientX - r.left}px ${e.clientY - r.top}px, ${accent}26, transparent 45%)`;
  }, [accent]);
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={cn(
        glow ? "glow-border" : "glow-border-static",
        "group/spot card-shadow surface relative isolate overflow-hidden rounded-2xl transition-shadow duration-500",
        className
      )}
      style={{ "--spot": accent }}
      {...props}
    >
      <div ref={spotRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100" />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}

function RippleButton({ children, href, onClick, className = "", variant = "primary", type = "button", disabled = false, ...props }) {
  const [ripples, setRipples] = useState([]);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((r) => [...r, { x: e.clientX - rect.left, y: e.clientY - rect.top, id }]);
    timers.current.push(setTimeout(() => setRipples((r) => r.filter((rp) => rp.id !== id)), 800));
    onClick?.(e);
  };
  const Tag = href ? "a" : "button";
  return (
    <Tag
      href={href}
      type={href ? undefined : type}
      disabled={href ? undefined : disabled}
      onClick={handleClick}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-8 py-4 text-base font-semibold transition-all duration-300",
        variant === "primary" ? "btn-primary" : "btn-ghost",
        className
      )}
      {...props}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          initial={{ scale: 0, opacity: 0.5 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="pointer-events-none absolute h-20 w-20 rounded-full bg-white/50"
          style={{ left: r.x - 40, top: r.y - 40 }}
        />
      ))}
    </Tag>
  );
}

function ConfettiButton({ children, href, onClick, className = "", ...props }) {
  const [confetti, setConfetti] = useState([]);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const pieces = Array.from({ length: 24 }, (_, i) => ({
      id: Date.now() + i, x: cx, y: cy,
      vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 10 - 4,
      rotate: Math.random() * 360,
      color: ["#139BFD", "#22d3ee", "#8b5cf6", "#ffffff"][Math.floor(Math.random() * 4)],
      shape: Math.random() > 0.5 ? "square" : "circle",
    }));
    setConfetti((c) => [...c, ...pieces]);
    timers.current.push(setTimeout(() => setConfetti((c) => c.filter((p) => !pieces.some((pp) => pp.id === p.id))), 2000));
    onClick?.(e);
  };
  return (
    <>
      <RippleButton href={href} onClick={handleClick} className={className} {...props}>{children}</RippleButton>
      {confetti.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: p.x, y: p.y, opacity: 1, rotate: 0 }}
          animate={{ x: p.x + p.vx * 20, y: p.y + p.vy * 20 + 100, opacity: 0, rotate: p.rotate }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          className="pointer-events-none fixed z-[100]"
          style={{ left: 0, top: 0, width: 8, height: 8, background: p.color, borderRadius: p.shape === "circle" ? "50%" : 0 }}
        />
      ))}
    </>
  );
}

function TiltCard3D({ children, className = "", intensity = 12 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const onMove = useCallback((e) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(1000px) rotateX(${-py * intensity}deg) rotateY(${px * intensity}deg)`;
  }, [intensity, reduce]);
  const onLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = "perspective(1000px) rotateX(0) rotateY(0)";
  }, []);
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className={cn("transition-transform duration-300 ease-out will-change-transform", className)} style={{ transformStyle: "preserve-3d" }}>
      {children}
    </div>
  );
}

function CustomCursor() {
  const reduce = useReducedMotion();
  const isDesktop = useMediaQuery("(hover: hover) and (pointer: fine)");
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  useEffect(() => {
    if (reduce || !isDesktop) return;
    let mx = -100, my = -100, rx = -100, ry = -100, scale = 1, targetScale = 1, raf;
    let visible = false;
    const onMove = (e) => {
      mx = e.clientX; my = e.clientY;
      if (!visible) {
        visible = true;
        if (dotRef.current) dotRef.current.style.opacity = "1";
        if (ringRef.current) ringRef.current.style.opacity = "1";
      }
    };
    const onOver = (e) => {
      const labelEl = e.target.closest?.("[data-cursor-label]");
      const interactive = e.target.closest?.("a,button,[role=button],input,textarea,select,summary,[data-cursor]");
      if (labelEl) {
        targetScale = 2.4;
        if (labelRef.current) {
          labelRef.current.textContent = labelEl.getAttribute("data-cursor-label");
          labelRef.current.style.opacity = "1";
        }
        if (dotRef.current) dotRef.current.style.opacity = "0";
      } else if (interactive) {
        targetScale = 1.6;
        if (labelRef.current) labelRef.current.style.opacity = "0";
        if (dotRef.current && visible) dotRef.current.style.opacity = "1";
      } else {
        targetScale = 1;
        if (labelRef.current) labelRef.current.style.opacity = "0";
        if (dotRef.current && visible) dotRef.current.style.opacity = "1";
      }
    };
    const onLeaveDoc = () => {
      visible = false;
      if (dotRef.current) dotRef.current.style.opacity = "0";
      if (ringRef.current) ringRef.current.style.opacity = "0";
    };
    const tick = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      scale += (targetScale - scale) * 0.18;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${mx - 4}px, ${my - 4}px, 0)`;
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${rx - 18}px, ${ry - 18}px, 0) scale(${scale})`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeaveDoc);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeaveDoc);
      cancelAnimationFrame(raf);
    };
  }, [reduce, isDesktop]);
  if (reduce || !isDesktop) return null;
  return (
    <>
      <div ref={dotRef} className="pointer-events-none fixed left-0 top-0 z-[9999] h-2 w-2 rounded-full bg-[#139BFD] opacity-0 shadow-[0_0_12px_rgba(19,155,253,0.9)]" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring opacity-0" aria-hidden="true">
        <span ref={labelRef} className="cursor-label" />
      </div>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   3D — SHARED INFRASTRUCTURE
══════════════════════════════════════════════════════════════════════════ */
class SceneErrorBoundary extends (require("react").Component) {
  constructor(props) { super(props); this.state = { error: false }; }
  static getDerivedStateFromError() { return { error: true }; }
  componentDidCatch() {}
  render() {
    if (this.state.error) return this.props.fallback ?? null;
    return this.props.children;
  }
}

function TouchScrollFix({ enabled = true }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    if (enabled) gl.domElement.style.touchAction = "pan-y";
  }, [enabled, gl]);
  return null;
}

function Scene3D({ children, className = "", fallback = null, dpr = [1, 1.75], camera, onCreated }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "200px 0px" });
  const staticFallback = fallback ?? (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(19,155,253,0.18),transparent_65%)]">
      <Logo size={56} />
    </div>
  );
  return (
    <div ref={ref} className={cn("absolute inset-0", className)} aria-hidden="true">
      {reduce ? staticFallback : (
        <SceneErrorBoundary fallback={staticFallback}>
          <Suspense fallback={null}>
            <Canvas
              dpr={dpr}
              frameloop={inView ? "always" : "never"}
              camera={camera ?? { position: [0, 0, 6], fov: 50 }}
              gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
              style={{ background: "transparent", touchAction: "pan-y" }}
              onCreated={onCreated}
            >
              {children}
            </Canvas>
          </Suspense>
        </SceneErrorBoundary>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   3D — HERO SCENE (orbit + live console)
══════════════════════════════════════════════════════════════════════════ */
const HERO_PALETTES = [
  { name: "Azure", core: "#139BFD", ring: "#22d3ee", accent: "#6fbaff", light: "#139BFD" },
  { name: "Violet", core: "#8b5cf6", ring: "#ec4899", accent: "#c4b5fd", light: "#8b5cf6" },
  { name: "Solar", core: "#f59e0b", ring: "#ef4444", accent: "#fcd34d", light: "#f59e0b" },
];
const HERO_DEFAULTS = { spin: true, wire: false, particles: true, speed: 1, glow: 0.6, dist: 7, palette: 0 };

function HeroCore({ cfg, pal }) {
  const ref = useRef();
  const t = useAnimTime(cfg.speed);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.x = t.current * 0.15;
    ref.current.rotation.y = t.current * 0.2;
  });
  return (
    <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
      <mesh ref={ref} scale={1.3}>
        <icosahedronGeometry args={[1, 4]} />
        <MeshDistortMaterial
          color={pal.core} distort={0.45} speed={2 * Math.max(0.1, cfg.speed)}
          roughness={0.1} metalness={0.8}
          emissive={pal.core} emissiveIntensity={0.12 + cfg.glow * 0.5}
          wireframe={cfg.wire}
        />
      </mesh>
    </Float>
  );
}
function HeroTorus({ cfg, pal }) {
  const ref = useRef();
  const t = useAnimTime(cfg.speed);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.x = t.current * 0.3;
    ref.current.rotation.y = t.current * 0.5;
  });
  return (
    <mesh ref={ref} position={[2.3, 1.2, -1]} scale={0.55}>
      <torusGeometry args={[1, 0.35, 32, 100]} />
      <meshStandardMaterial color={pal.accent} metalness={0.9} roughness={0.15} emissive={pal.accent} emissiveIntensity={0.15 + cfg.glow * 0.35} wireframe={cfg.wire} />
    </mesh>
  );
}
function HeroRing({ cfg, pal }) {
  const ref = useRef();
  const t = useAnimTime(cfg.speed);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.z = t.current * 0.4;
    ref.current.rotation.x = Math.PI / 3 + Math.sin(t.current * 0.5) * 0.3;
  });
  return (
    <mesh ref={ref} position={[-2.3, -1, -1]} scale={0.7}>
      <torusGeometry args={[1.2, 0.06, 16, 100]} />
      <meshStandardMaterial color={pal.ring} emissive={pal.ring} emissiveIntensity={0.5 + cfg.glow} toneMapped={false} wireframe={cfg.wire} />
    </mesh>
  );
}
function HeroOcta({ cfg, pal }) {
  const ref = useRef();
  const t = useAnimTime(cfg.speed);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y = t.current * 0.4;
    ref.current.position.y = -1.5 + Math.sin(t.current) * 0.2;
  });
  return (
    <mesh ref={ref} position={[2, -1.5, 1]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={pal.ring} emissive={pal.ring} emissiveIntensity={0.4 + cfg.glow * 0.5} metalness={1} roughness={0.1} wireframe />
    </mesh>
  );
}
function ParticleField({ count = 500, color = "#139BFD", visible = true, speed = 1 }) {
  const points = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);
  const ref = useRef();
  const t = useAnimTime(speed);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y = t.current * 0.05;
    ref.current.rotation.x = t.current * 0.03;
  });
  return (
    <points ref={ref} visible={visible}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={points.length / 3} array={points} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.02} color={color} sizeAttenuation transparent opacity={0.7} />
    </points>
  );
}
function CameraRig({ dist }) {
  const camera = useThree((s) => s.camera);
  useFrame(() => {
    const len = camera.position.length();
    if (Math.abs(len - dist) > 0.01) camera.position.setLength(THREE.MathUtils.lerp(len, dist, 0.08));
  });
  return null;
}
function HeroScene({ cfg, controlsRef, interactive, particleCount }) {
  const pal = HERO_PALETTES[cfg.palette];
  const { pointer } = useThree();
  const groupRef = useRef();
  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += (pointer.x * 0.25 - groupRef.current.rotation.y) * 0.04;
    groupRef.current.rotation.x += (-pointer.y * 0.15 - groupRef.current.rotation.x) * 0.04;
  });
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1.2 + cfg.glow} color={pal.light} />
      <pointLight position={[-5, -3, 3]} intensity={0.8 + cfg.glow * 0.6} color={pal.ring} />
      <group ref={groupRef}>
        <HeroCore cfg={cfg} pal={pal} />
        <HeroTorus cfg={cfg} pal={pal} />
        <HeroRing cfg={cfg} pal={pal} />
        <HeroOcta cfg={cfg} pal={pal} />
        <ParticleField count={particleCount} color={pal.core} visible={cfg.particles} speed={cfg.speed} />
      </group>
      <ContactShadows position={[0, -2.4, 0]} opacity={0.45} scale={12} blur={2.6} far={4} resolution={512} frames={1} color="#000b1e" />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enabled={interactive}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={cfg.spin}
        autoRotateSpeed={0.7 * Math.max(0.15, cfg.speed)}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.8}
      />
      <CameraRig dist={cfg.dist} />
      <TouchScrollFix enabled={!interactive} />
    </>
  );
}

function HeroSceneConsole({ cfg, setCfg, onReset }) {
  const pal = HERO_PALETTES[cfg.palette];
  const toggles = [
    { key: "spin", icon: Orbit, label: "Spin" },
    { key: "wire", icon: Box, label: "Wire" },
    { key: "particles", icon: Sparkles, label: "Dust" },
  ];
  const sliders = [
    { key: "speed", min: 0, max: 2, step: 0.05, label: "Speed", icon: Gauge, fmt: (v) => `${v.toFixed(2)}×` },
    { key: "glow", min: 0, max: 1.5, step: 0.05, label: "Glow", icon: Sun, fmt: (v) => v.toFixed(2) },
    { key: "dist", min: 4.5, max: 10, step: 0.1, label: "Zoom", icon: ZoomIn, fmt: (v) => v.toFixed(1) },
  ];
  return (
    <div className="relative z-10 border-t border-[#139BFD]/15 bg-[#070c22]/90 px-5 py-4">
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        <span className="mr-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#6fbaff]/80">
          <SlidersHorizontal size={11} /> Scene
        </span>
        {toggles.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setCfg((c) => ({ ...c, [key]: !c[key] }))}
            aria-pressed={cfg[key]}
            title={`Toggle ${label.toLowerCase()}`}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
              cfg[key]
                ? "border-[#139BFD]/60 bg-[#139BFD]/20 text-[#6fbaff]"
                : "border-white/10 bg-white/[0.03] text-slate-500 hover:text-slate-300"
            )}
          >
            <Icon size={11} /> {label}
          </button>
        ))}
        <button
          onClick={() => setCfg((c) => ({ ...c, palette: (c.palette + 1) % HERO_PALETTES.length }))}
          title="Cycle scene palette"
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-all hover:border-[#139BFD]/50"
        >
          <Shuffle size={11} />
          <span className="h-2 w-2 rounded-full" style={{ background: pal.core }} />
          {pal.name}
        </button>
        <button
          onClick={onReset}
          title="Reset scene"
          className="ml-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-400 transition-all hover:border-[#f87171]/50 hover:text-[#f87171]"
        >
          <RotateCcw size={11} /> Reset
        </button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {sliders.map(({ key, min, max, step, label, icon: Icon, fmt }) => (
          <label key={key} className="block">
            <span className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1"><Icon size={10} /> {label}</span>
              <span className="font-mono2 text-[#6fbaff]">{fmt(cfg[key])}</span>
            </span>
            <input
              type="range" min={min} max={max} step={step} value={cfg[key]}
              onChange={(e) => setCfg((c) => ({ ...c, [key]: parseFloat(e.target.value) }))}
              className="slider"
              aria-label={`${label} control`}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   3D — SKILLS ORB (Gyroscope Rings & Geodesic Core)
══════════════════════════════════════════════════════════════════════════ */
function SkillsOrbScene() {
  const groupRef = useRef();
  const outerRingRef = useRef();
  const midRingRef = useRef();
  const innerRingRef = useRef();
  const coreRef = useRef();
  const { pointer } = useThree();
  const t = useAnimTime(1);
  useFrame(() => {
    const elapsed = t.current;
    if (groupRef.current) {
      groupRef.current.rotation.y += (pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x += (-pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = Math.PI / 3 + elapsed * 0.35;
      outerRingRef.current.rotation.y = elapsed * 0.22;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.y = Math.PI / 4 - elapsed * 0.45;
      midRingRef.current.rotation.z = Math.PI / 5 + elapsed * 0.28;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x = Math.PI / 2 - elapsed * 0.6;
      innerRingRef.current.rotation.z = -Math.PI / 6 - elapsed * 0.38;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = elapsed * 0.25;
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.04;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }
  });
  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[4, 4, 4]} intensity={1.5} color="#139BFD" />
      <pointLight position={[-4, -3, 3]} intensity={0.9} color="#8b5cf6" />
      <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.5}>
        <group ref={groupRef}>
          <mesh ref={coreRef}>
            <icosahedronGeometry args={[0.72, 1]} />
            <meshStandardMaterial
              color="#0d1330"
              emissive="#139BFD"
              emissiveIntensity={0.45}
              metalness={0.85}
              roughness={0.15}
              flatShading
            />
          </mesh>
          <mesh scale={0.78}>
            <icosahedronGeometry args={[0.72, 1]} />
            <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.4} />
          </mesh>
          <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[1.48, 0.022, 16, 100]} />
            <meshStandardMaterial color="#139BFD" emissive="#139BFD" emissiveIntensity={0.6} toneMapped={false} />
          </mesh>
          <mesh ref={midRingRef} rotation={[0, Math.PI / 4, Math.PI / 5]}>
            <torusGeometry args={[1.22, 0.016, 12, 72]} />
            <meshBasicMaterial color="#8b5cf6" wireframe transparent opacity={0.65} />
          </mesh>
          <mesh ref={innerRingRef} rotation={[Math.PI / 2, -Math.PI / 6, 0]}>
            <torusGeometry args={[0.98, 0.018, 16, 80]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.55} toneMapped={false} />
          </mesh>
          <Sparkles3D count={38} scale={3.6} size={2.2} speed={0.4} color="#22d3ee" />
        </group>
      </Float>
      <TouchScrollFix />
    </>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   3D — RUBIK'S CUBE (real three.js, scroll-driven solve)
══════════════════════════════════════════════════════════════════════════ */
const AXIS_VEC = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const _cv = new THREE.Vector3();
const _cq = new THREE.Quaternion();
const _bq = new THREE.Quaternion();
const CUBE_SCRAMBLE = [
  { axis: "x", layer: 1, dir: 1 }, { axis: "y", layer: 1, dir: 1 },
  { axis: "z", layer: 1, dir: -1 }, { axis: "x", layer: -1, dir: -1 },
  { axis: "y", layer: -1, dir: -1 },
];
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function buildCubeData() {
  const geo = new RoundedBoxGeometry(0.96, 0.96, 0.96, 4, 0.09);
  const mk = (color, emissive, ei, rough = 0.28) =>
    new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: ei, roughness: rough, metalness: 0.15 });
  const mats = {
    plastic: mk("#0a0f26", "#000000", 0, 0.4),
    blue: mk("#139BFD", "#139BFD", 0.28),
    white: mk("#f8fafc", "#ffffff", 0.05),
    cyan: mk("#22d3ee", "#22d3ee", 0.22),
    violet: mk("#8b5cf6", "#8b5cf6", 0.25),
    amber: mk("#fbbf24", "#fbbf24", 0.18),
    navy: mk("#1b2450", "#139BFD", 0.08),
  };
  const cubies = [];
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
    if (x === 0 && y === 0 && z === 0) continue;
    /* material order: +x, -x, +y, -y, +z, -z */
    const faceMats = [
      x === 1 ? mats.white : mats.plastic,
      x === -1 ? mats.cyan : mats.plastic,
      y === 1 ? mats.violet : mats.plastic,
      y === -1 ? mats.amber : mats.plastic,
      z === 1 ? mats.blue : mats.plastic,
      z === -1 ? mats.navy : mats.plastic,
    ];
    cubies.push({ p: [x, y, z], faceMats });
  }
  const solved = cubies.map((c) => ({ p: [...c.p], q: [0, 0, 0, 1] }));
  const turn = (state, m) => state.map((s) => {
    const coord = m.axis === "x" ? s.p[0] : m.axis === "y" ? s.p[1] : s.p[2];
    if (Math.round(coord) !== m.layer) return { p: [...s.p], q: [...s.q] };
    _cv.set(...s.p).applyAxisAngle(AXIS_VEC[m.axis], m.dir * Math.PI / 2);
    _bq.set(...s.q);
    _cq.setFromAxisAngle(AXIS_VEC[m.axis], m.dir * Math.PI / 2).multiply(_bq);
    return {
      p: [Math.round(_cv.x), Math.round(_cv.y), Math.round(_cv.z)],
      q: [_cq.x, _cq.y, _cq.z, _cq.w],
    };
  });
  let scrambled = solved;
  for (const m of CUBE_SCRAMBLE) scrambled = turn(scrambled, m);
  const solveMoves = [...CUBE_SCRAMBLE].reverse().map((m) => ({ ...m, dir: -m.dir }));
  const states = [scrambled];
  for (const m of solveMoves) states.push(turn(states[states.length - 1], m));
  return { geo, mats, cubies, states, solveMoves };
}

function RubiksCubeScene({ progress, isLight, reduce, dotRefs, percentRef, hintRef, barRef }) {
  const data = useMemo(() => buildCubeData(), []);
  const meshRefs = useRef([]);
  const groupRef = useRef();
  const { pointer } = useThree();
  const t = useRef(0);
  useEffect(() => () => {
    data.geo.dispose();
    Object.values(data.mats).forEach((m) => m.dispose());
  }, [data]);
  useFrame((_, delta) => {
    t.current += delta;
    const p = reduce ? 1 : Math.max(0, Math.min(1, progress.get()));
    const raw = p * 5;
    const idx = Math.max(0, Math.min(4, Math.floor(raw)));
    const local = easeInOutCubic(Math.max(0, Math.min(1, raw - idx)));
    const move = data.solveMoves[idx];
    const from = data.states[idx];
    const angle = local * move.dir * Math.PI / 2;
    data.cubies.forEach((c, i) => {
      const mesh = meshRefs.current[i];
      if (!mesh) return;
      const s = from[i];
      const coord = move.axis === "x" ? s.p[0] : move.axis === "y" ? s.p[1] : s.p[2];
      const inLayer = Math.round(coord) === move.layer && local > 0;
      if (inLayer) {
        _cv.set(...s.p).applyAxisAngle(AXIS_VEC[move.axis], angle);
        _bq.set(...s.q);
        _cq.setFromAxisAngle(AXIS_VEC[move.axis], angle).multiply(_bq);
      } else {
        _cv.set(...s.p);
        _cq.set(...s.q);
      }
      mesh.position.set(_cv.x * 1.04, _cv.y * 1.04, _cv.z * 1.04);
      mesh.quaternion.copy(_cq);
    });
    if (groupRef.current) {
      const idle = reduce ? 0 : 1;
      groupRef.current.rotation.y = -0.65 + p * 1.25 + pointer.x * 0.22 * idle;
      groupRef.current.rotation.x = -0.45 - pointer.y * 0.16 * idle;
      groupRef.current.position.y = Math.sin(t.current * 0.7) * 0.1 * idle;
      const sc = 1 + Math.sin(p * Math.PI) * 0.05;
      groupRef.current.scale.setScalar(sc);
    }
    /* HUD updates — direct DOM writes, zero re-renders */
    for (let i = 0; i < 5; i++) {
      const el = dotRefs?.current?.[i];
      if (!el) continue;
      const done = raw >= i + 1;
      const active = raw >= i && raw < i + 1;
      el.style.width = done || active ? "24px" : "6px";
      el.style.background = done ? "#139BFD" : active ? "rgba(19,155,253,0.5)" : "rgba(148,170,220,0.3)";
    }
    if (percentRef?.current) percentRef.current.textContent = `${Math.round(p * 100)}%`;
    if (hintRef?.current) hintRef.current.style.opacity = String(Math.max(0, 1 - p * 8));
    if (barRef?.current) barRef.current.style.transform = `scaleX(${p})`;
  });
  return (
    <>
      <fog attach="fog" args={[isLight ? "#eef2f9" : "#050816", 9, 18]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 3]} intensity={1.5} color="#dbeafe" />
      <pointLight position={[-6, -2, -4]} intensity={1.4} color="#22d3ee" />
      <pointLight position={[0, 5, -6]} intensity={0.9} color="#8b5cf6" />
      <group ref={groupRef}>
        {data.cubies.map((c, i) => (
          <mesh
            key={i}
            ref={(el) => { meshRefs.current[i] = el; }}
            geometry={data.geo}
            material={c.faceMats}
          />
        ))}
      </group>
      <Sparkles3D count={40} scale={7} size={2} speed={0.35} color="#139BFD" opacity={0.6} />
      <ContactShadows position={[0, -2.7, 0]} opacity={0.35} scale={11} blur={3} far={4.5} resolution={512} frames={1} color="#000b1e" />
      <TouchScrollFix />
    </>
  );
}

const RubiksCubeSection = memo(function RubiksCubeSection({ isLight }) {
  const sectionRef = useRef(null);
  const dotRefs = useRef([]);
  const percentRef = useRef(null);
  const hintRef = useRef(null);
  const barRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  return (
    <section ref={sectionRef} className="relative h-[260vh] md:h-[320vh]" aria-label="Interactive puzzle — scroll to solve">
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden">
        <Glow color="#8b5cf6" className="left-[8%] top-[16%]" size={420} opacity={0.07} />
        <Glow color="#22d3ee" className="bottom-[12%] right-[6%]" size={380} opacity={0.06} />
        <div className="pointer-events-none relative z-10 mb-4 px-6 text-center">
          <Eyebrow>Solve It</Eyebrow>
          <h2 className="font-display tx-1 text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
            Every project is a puzzle <span className="gradient-text">worth solving.</span>
          </h2>
          <p ref={hintRef} className="tx-3 mt-3 text-base transition-opacity duration-300">Keep scrolling to watch it resolve.</p>
        </div>
        <div className="relative h-[min(74vw,420px)] w-[min(88vw,460px)]" data-cursor-label="Scroll">
          <Scene3D
            dpr={[1, 1.5]}
            camera={{ position: [4.6, 3.4, 5.6], fov: 38 }}
            onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
            fallback={
              <div className="flex h-full w-full flex-col items-center justify-center gap-3">
                <Logo size={64} />
                <p className="tx-3 text-xs">3D unavailable — the puzzle is already solved.</p>
              </div>
            }
          >
            <RubiksCubeScene
              progress={scrollYProgress}
              isLight={isLight}
              reduce={reduce}
              dotRefs={dotRefs}
              percentRef={percentRef}
              hintRef={hintRef}
              barRef={barRef}
            />
          </Scene3D>
        </div>
        <div className="relative z-10 mt-6 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={i}
                ref={(el) => { dotRefs.current[i] = el; }}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{ width: 6, background: "rgba(148,170,220,0.3)" }}
              />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="h-1 w-36 overflow-hidden rounded-full bg-[var(--line)]">
              <div ref={barRef} className="h-full w-full origin-left bg-gradient-to-r from-[#139BFD] via-[#22d3ee] to-[#8b5cf6]" style={{ transform: "scaleX(0)" }} />
            </div>
            <span ref={percentRef} className="font-mono2 tx-brand text-sm font-bold tabular-nums">0%</span>
          </div>
        </div>
      </div>
    </section>
  );
});

/* ══════════════════════════════════════════════════════════════════════════
   SCROLL EFFECTS
══════════════════════════════════════════════════════════════════════════ */
function HorizontalScrollSection({ children, height = "400vh", count = 6 }) {
  const outerRef = useRef(null);
  const trackRef = useRef(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: outerRef, offset: ["start start", "end end"] });
  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth + 40));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const indexText = useTransform(scrollYProgress, (v) => {
    const n = Math.min(count, Math.max(1, Math.floor(v * count) + 1));
    return `${String(n).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
  });
  return (
    <section ref={outerRef} className="relative" style={{ height }}>
      <div className="sticky top-0 flex h-screen w-full items-center overflow-hidden">
        <motion.div ref={trackRef} style={{ x, willChange: "transform" }} className="flex shrink-0 gap-6 pl-6 pr-10 will-change-transform sm:pl-10 lg:pl-20">
          {children}
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 bottom-8 flex items-center justify-center gap-4">
          <div className="h-1 w-40 overflow-hidden rounded-full bg-[var(--line)]">
            <motion.div style={{ scaleX: scrollYProgress }} className="h-full w-full origin-left bg-gradient-to-r from-[#139BFD] to-[#22d3ee]" />
          </div>
          <motion.span className="font-mono2 tx-brand text-sm font-bold">{indexText}</motion.span>
        </div>
      </div>
    </section>
  );
}

function TextMaskReveal({ children, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.45"] });
  const words = String(children).split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <span key={i} className="relative mr-[0.28em] inline-block">
            <MaskWord range={[start, end]} progress={scrollYProgress}>{word}</MaskWord>
          </span>
        );
      })}
    </p>
  );
}
function MaskWord({ children, range, progress }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [10, 0]);
  return <motion.span style={{ opacity, y }} className="tx-1">{children}</motion.span>;
}

function ScrollSkewWrapper({ children, className = "" }) {
  const skew = useScrollSkew();
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return <motion.div style={{ skewY: skew }} className={className}>{children}</motion.div>;
}

/* ══════════════════════════════════════════════════════════════════════════
   LOADER · PROGRESS · THEME TOGGLE · SMOOTH SCROLL
══════════════════════════════════════════════════════════════════════════ */
function LoadingScreen() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    let quick = false;
    try { quick = sessionStorage.getItem("om:seen") === "1"; sessionStorage.setItem("om:seen", "1"); } catch {}
    const t = setTimeout(() => setDone(true), quick ? 450 : 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="page-bg fixed inset-0 z-[200] flex items-center justify-center"
        >
          <div className="flex flex-col items-center gap-6">
            <div className="relative h-20 w-20">
              <div className="loader-ring absolute inset-0" />
              <div className="absolute inset-2.5 flex items-center justify-center">
                <Logo size={52} priority />
              </div>
            </div>
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="font-mono2 tx-3 text-[10px] uppercase tracking-[0.4em]">
              Omar · Portfolio
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[110] h-[3px] origin-left bg-gradient-to-r from-[#0b6fb8] via-[#139BFD] to-[#8b5cf6] shadow-[0_0_12px_rgba(19,155,253,0.9)]"
      aria-hidden="true"
    />
  );
}

function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="bd h-9 w-9 rounded-full border surface-2" />;
  const isDark = (resolvedTheme || theme) === "dark";
  return (
    <button
      onClick={() => { setTheme(isDark ? "light" : "dark"); toast.success(`Switched to ${isDark ? "light" : "dark"} mode`); }}
      aria-label="Toggle theme"
      className="bd tx-3 group relative flex h-9 w-9 items-center justify-center rounded-full border bg-[var(--field)] transition-all hover:border-[#139BFD]/40 hover:text-[#139BFD]"
    >
      <motion.div key={isDark ? "moon" : "sun"} initial={{ rotate: -90, opacity: 0, scale: 0.5 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </motion.div>
    </button>
  );
}

function SmoothScrollProvider({ children }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisInstance = lenis;
    let raf;
    const tick = (time) => { lenis.raf(time); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisInstance = null; };
  }, [reduce]);
  return children;
}

/* ══════════════════════════════════════════════════════════════════════════
   MODAL SHELL
══════════════════════════════════════════════════════════════════════════ */
function Modal({ open, onOpenChange, title, children, wide = false }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay fixed inset-0 z-[120] bg-[#02040f]/70 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "modal-content bd surface fixed left-1/2 top-1/2 z-[121] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border shadow-2xl shadow-black/40",
            wide ? "max-w-4xl" : "max-w-2xl"
          )}
        >
          <div className="bd flex items-center justify-between gap-4 border-b px-6 py-4">
            <Dialog.Title className="font-display tx-1 text-xl font-bold md:text-2xl">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button aria-label="Close dialog" className="bd tx-3 flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:border-[#f87171]/50 hover:text-[#f87171]">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>
          <div className="max-h-[calc(86vh-64px)] overflow-y-auto px-6 py-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   COMMAND PALETTE
══════════════════════════════════════════════════════════════════════════ */
function CommandPalette({ open, setOpen }) {
  const { setTheme, resolvedTheme } = useTheme();
  useEffect(() => {
    const down = (e) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setOpen((o) => !o); }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [setOpen]);
  const run = (item) => {
    setOpen(false);
    if (item.action === "theme") return setTheme(resolvedTheme === "dark" ? "light" : "dark");
    if (item.action === "resume") return downloadResume();
    if (item.action.startsWith("#")) return scrollToSection(item.action.slice(1));
    if (item.action.startsWith("mailto:")) { window.location.href = item.action; return; }
    window.open(item.action, "_blank", "noopener");
  };
  const groups = useMemo(() => {
    const g = {};
    commandItems.forEach((it) => { (g[it.group] ??= []).push(it); });
    return g;
  }, []);
  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command Menu"
      className="fixed left-1/2 top-[15%] z-[80] w-[90vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-[#139BFD]/25 bg-[var(--surface)] shadow-2xl shadow-black/50"
    >
      <div className="bd flex items-center gap-2 border-b px-4">
        <Search size={16} className="tx-3" />
        <Command.Input placeholder="Type a command or search..." className="tx-1 h-12 w-full bg-transparent text-sm outline-none placeholder:text-[var(--tx-3)]" />
        <kbd className="bd tx-3 rounded border bg-[var(--field)] px-1.5 py-0.5 text-[10px]">ESC</kbd>
      </div>
      <Command.List className="max-h-80 overflow-y-auto p-2">
        <Command.Empty className="tx-3 px-4 py-8 text-center text-sm">No results found.</Command.Empty>
        {Object.entries(groups).map(([group, items]) => (
          <Command.Group
            key={group}
            heading={group}
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-[var(--tx-3)]"
          >
            {items.map((item) => (
              <Command.Item
                key={item.label}
                value={item.label}
                onSelect={() => run(item)}
                className="tx-2 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors data-[selected=true]:bg-[#139BFD]/15 data-[selected=true]:text-[var(--tx-1)]"
              >
                <item.icon size={14} className="tx-brand" />
                {item.label}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
      <div className="bd tx-3 flex items-center gap-4 border-t px-4 py-2.5 text-[10px]">
        <span className="flex items-center gap-1"><kbd className="bd rounded border px-1">↑↓</kbd> navigate</span>
        <span className="flex items-center gap-1"><kbd className="bd rounded border px-1">↵</kbd> select</span>
        <span className="ml-auto flex items-center gap-1"><kbd className="bd rounded border px-1">⌘K</kbd> toggle</span>
      </div>
    </Command.Dialog>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   NAVBAR + SECTION RAIL
══════════════════════════════════════════════════════════════════════════ */
function useActiveSection() {
  const [active, setActive] = useState("home");
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    navLinks.forEach(({ id }) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);
  return active;
}

function Navbar({ onCmdOpen }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (id) => (e) => { e.preventDefault(); setOpen(false); scrollToSection(id); };
  const socials = [
  
    { Comp: YoutubeMark, href: "https://youtube.com", label: "YouTube" },
  ];
  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: EASE }}
      className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "nav-blur bd border-b" : "bg-transparent")}
    >
      <Container className="flex items-center justify-between py-3.5">
        <a href="#home" onClick={go("home")} aria-label="Omar — home" className="flex items-center gap-2.5">
          <Image src="/logo.png" width={70} height={70} alt="logo"/>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => {
            const isActive = active === l.id;
            return (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={go(l.id)}
                aria-current={isActive ? "true" : undefined}
                className={cn("relative rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors", isActive ? "tx-1" : "tx-3 hover:text-[var(--tx-1)]")}
              >
                {isActive && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full border border-[#139BFD]/25 bg-[#139BFD]/[0.07]" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                )}
                <span className="relative">{l.label}</span>
              </a>
            );
          })}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <button onClick={onCmdOpen} aria-label="Open command palette" className="bd tx-3 flex h-9 items-center gap-2 rounded-full border bg-[var(--field)] px-3 text-xs transition-all hover:border-[#139BFD]/40 hover:text-[#139BFD]">
            <Search size={13} />
            <span className="hidden lg:inline">Search</span>
            <kbd className="bd hidden rounded border bg-[var(--field)] px-1 py-0.5 text-[10px] lg:inline">⌘K</kbd>
          </button>
          <ThemeToggle />
          {socials.map(({ Comp, href, label }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="bd tx-3 flex h-9 w-9 items-center justify-center rounded-full border bg-[var(--field)] transition-all hover:border-[#139BFD]/40 hover:bg-[#139BFD]/10 hover:text-[#139BFD]">
              <Comp size={14} />
            </a>
          ))}
          <Magnetic>
            <RippleButton href="#contact" onClick={go("contact")} className="!px-6 !py-2.5 text-sm">
              Hire Me <ArrowUpRight size={13} />
            </RippleButton>
          </Magnetic>
        </div>
        <button className="tx-1 rounded-lg p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </Container>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="nav-blur bd overflow-hidden border-t lg:hidden">
            <Container className="flex flex-col gap-1 py-4">
              {navLinks.map((l) => (
                <a key={l.id} href={`#${l.id}`} onClick={go(l.id)} className={cn("rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-[#139BFD]/10 hover:text-[#139BFD]", active === l.id ? "tx-brand font-semibold" : "tx-2")}>
                  {l.label}
                </a>
              ))}
              <div className="bd mt-2 flex items-center gap-2 border-t pt-3">
                <ThemeToggle />
                <RippleButton href="#contact" onClick={go("contact")} className="ml-auto !px-5 !py-2 text-xs">
                  Hire Me <ArrowUpRight size={13} />
                </RippleButton>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

function SectionRail() {
  const active = useActiveSection();
  return (
    <nav aria-label="Section index" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex">
      {navLinks.map((l) => (
        <button key={l.id} onClick={() => scrollToSection(l.id)} aria-label={`Go to ${l.label}`} className="group relative flex items-center">
          <span className="tx-3 pointer-events-none absolute right-6 whitespace-nowrap rounded-full border bd surface px-3 py-1 text-[11px] font-semibold uppercase tracking-widest opacity-0 transition-all duration-200 group-hover:opacity-100">
            {l.label}
          </span>
          <span className={cn("block rounded-full transition-all duration-300", active === l.id ? "h-6 w-2 bg-gradient-to-b from-[#139BFD] to-[#22d3ee] shadow-[0_0_10px_rgba(19,155,253,0.7)]" : "h-2 w-2 bg-[var(--line)] group-hover:bg-[#139BFD]/50")} />
        </button>
      ))}
    </nav>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   HERO
══════════════════════════════════════════════════════════════════════════ */
function Hero() {
  const [roleText] = useTypewriter({ words: heroRoles, loop: 0, typeSpeed: 70, deleteSpeed: 40, delaySpeed: 1800 });
  const [cfg, setCfg] = useState(HERO_DEFAULTS);
  const controlsRef = useRef(null);
  const isTouch = useMediaQuery("(hover: none), (pointer: coarse)");
  const isSmall = useMediaQuery("(max-width: 767px)");
  const resetScene = () => {
    setCfg(HERO_DEFAULTS);
    controlsRef.current?.reset?.();
    toast.info("Scene reset");
  };
  return (
    <section id="home" className="relative flex min-h-screen scroll-mt-28 items-center overflow-hidden pb-24 pt-32">
      <Parallax strength={60} className="pointer-events-none absolute inset-0">
        <Glow color="#139BFD" className="left-[8%] top-[12%]" size={620} opacity={0.1} />
        <Glow color="#8b5cf6" className="bottom-[6%] right-[4%]" size={520} opacity={0.07} />
      </Parallax>
      <Container className="relative z-10 grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-20">
        <div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }} className="bd mb-6 inline-flex items-center gap-2 rounded-full border bg-[var(--field)] px-3.5 py-1.5 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="tx-2 text-xs font-medium md:text-sm">Available for new projects</span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }} className="font-display mb-6 text-6xl font-black leading-[0.92] tracking-[-0.03em] md:text-7xl lg:text-[5.75rem] xl:text-[6.5rem]">
            <span className="tx-1">I&apos;M </span>
            <span className="omar-wrap">
              <span className="omar-text">OMAR</span>
              <span className="shine-bar top" /> <span className="shine-bar mid" /> <span className="shine-bar bot" />
            </span>
          </motion.h1>
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }} className="font-display tx-1 mb-8 text-2xl font-semibold md:text-3xl xl:text-4xl">
            A <span className="tx-brand">{roleText}<TypeCursor cursorStyle="|" cursorColor="#139BFD" /></span>
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }} className="tx-2 mb-10 max-w-2xl text-pretty text-base leading-relaxed md:text-lg xl:text-xl">
            I design and engineer digital products end-to-end — brand systems, interfaces, and production-grade Next.js builds. One obsession: work that loads instantly and moves the needle.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5 }} className="flex flex-wrap items-center gap-4">
            <Magnetic>
              <ConfettiButton href="#about" onClick={(e) => { e.preventDefault(); scrollToSection("about"); }}>
                Read More <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </ConfettiButton>
            </Magnetic>
            <Magnetic>
              <RippleButton href="#contact" variant="ghost" onClick={(e) => { e.preventDefault(); scrollToSection("contact"); }}>
                Hire Me <ArrowUpRight size={16} />
              </RippleButton>
            </Magnetic>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.65 }} className="bd mt-14 grid max-w-2xl grid-cols-3 gap-8 border-t pt-8">
            {stats.slice(0, 3).map((s, i) => (
              <div key={i}>
                <div className="font-display tx-1 text-3xl font-bold md:text-4xl"><Counter to={s.value} suffix={s.suffix} /></div>
                <p className="tx-3 mt-1.5 text-xs uppercase tracking-wider md:text-sm">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.35, ease: EASE }} className="flex justify-center lg:justify-end">
          <div className="w-full max-w-[660px]">
            <div className="relative overflow-hidden rounded-2xl border border-[#139BFD]/25 bg-gradient-to-br from-[#0a1028] via-[#060A1C] to-[#0a1028] shadow-[0_30px_80px_-30px_rgba(19,155,253,0.35)]">
              <div className="relative h-[340px] sm:h-[410px] lg:h-[460px]" data-cursor-label={isTouch ? "Auto orbit" : "Drag to orbit"}>
                <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle at 50% 40%, rgba(19,155,253,0.16) 0%, transparent 65%)" }} />
                <Scene3D dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 45 }}>
                  <HeroScene cfg={cfg} controlsRef={controlsRef} interactive={!isTouch} particleCount={isSmall ? 260 : 520} />
                </Scene3D>
                <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/10 bg-[#060A1C]/70 px-2.5 py-1.5 backdrop-blur-sm">
                  <Logo size={18} />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6fbaff]">Omar · Studio</span>
                </div>
                <div className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/10 bg-[#060A1C]/70 px-3 py-1 text-[11px] uppercase tracking-widest text-slate-300 backdrop-blur-sm">
                  {isTouch ? "Auto-orbiting · console below" : "Drag to orbit · sliders below"}
                </div>
              </div>
              <HeroSceneConsole cfg={cfg} setCfg={setCfg} onReset={resetScene} />
            </div>
          </div>
        </motion.div>
      </Container>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block">
        <div className="flex h-10 w-6 justify-center rounded-full border-2 border-[var(--line)] pt-2">
          <div className="h-2 w-[3px] animate-bounce rounded-full bg-[#139BFD]" />
        </div>
      </motion.div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   TRUST MARQUEE
══════════════════════════════════════════════════════════════════════════ */
function MarqueeRow({ items, reverse = false, duration = 32, icon: Icon = Sparkles }) {
  const row = [...items, ...items];
  return (
    <div className="marquee-hover overflow-hidden">
      <div className={cn("marquee-track", reverse && "reverse")} style={{ "--dur": `${duration}s` }}>
        {row.map((t, i) => (
          <span key={i} className="tx-3 flex items-center gap-3 text-sm font-medium uppercase tracking-[0.22em]">
            <Icon size={12} className={reverse ? "text-[#22d3ee]" : "text-[#139BFD]"} />{t}
          </span>
        ))}
      </div>
    </div>
  );
}
function TrustMarquee() {
  return (
    <ScrollSkewWrapper>
      <div className="bd relative space-y-4 overflow-hidden border-y bg-[var(--field)] py-6">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24" style={{ background: "linear-gradient(to right, var(--bg), transparent)" }} />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24" style={{ background: "linear-gradient(to left, var(--bg), transparent)" }} />
        <MarqueeRow items={trustBrands} duration={34} icon={Sparkles} />
        <MarqueeRow items={toolTicker} reverse duration={44} icon={Code} />
      </div>
    </ScrollSkewWrapper>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   SERVICES
══════════════════════════════════════════════════════════════════════════ */
function Services() {
  return (
    <section id="services" className="relative scroll-mt-28 py-32 lg:py-40">
      <Glow color="#8b5cf6" className="right-[4%] top-[10%]" size={460} opacity={0.06} />
      <Container className="relative z-10">
        <div className="mb-16 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <Eyebrow>What I Do</Eyebrow>
            <h2 className="font-display tx-1 max-w-3xl text-balance text-4xl font-bold tracking-[-0.02em] md:text-5xl lg:text-6xl">
              Services built for <span className="gradient-text">modern brands</span>.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="tx-2 max-w-md text-base leading-relaxed md:text-lg">From strategy to shipping, everything is delivered with obsessive attention to detail.</p>
          </Reveal>
        </div>
        <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={stagger} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <motion.div key={i} variants={fadeUp} whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
              <SpotlightCard className="h-full p-8" accent={s.accent}>
                <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300 group-hover/spot:scale-110" style={{ background: `${s.accent}22`, color: s.accent }}>
                  <s.icon className="h-6 w-6" strokeWidth={1.8} />
                </div>
                <h3 className="font-display tx-1 mb-1.5 text-xl font-bold">{s.title}</h3>
                <p className="tx-3 mb-3 text-xs font-semibold uppercase tracking-wider">{s.count}</p>
                <p className="tx-2 text-sm leading-relaxed md:text-base">{s.desc}</p>
                <ArrowUpRight size={16} className="tx-3 absolute right-5 top-5 opacity-0 transition-all duration-300 group-hover/spot:-translate-y-0.5 group-hover/spot:translate-x-0.5 group-hover/spot:opacity-100" style={{ color: s.accent }} />
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
        <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={stagger} className="mt-6 grid gap-6 md:grid-cols-2">
          {[
            { title: "25 Years of Experience", desc: "A quarter-century of consulting, design, and engineering — advising businesses across industries on how to sharpen their story and ship better products.", stat: "25+", label: "Years", accent: ACCENT.blue },
            { title: "1,000+ Satisfied Clients", desc: "Through disciplined process and honest communication, I've earned long-term trust from founders and teams across every timezone.", stat: "1k+", label: "Clients", accent: ACCENT.cyan },
          ].map((s, i) => (
            <motion.div key={i} variants={fadeUp}>
              <SpotlightCard className="p-8 lg:p-10" accent={s.accent}>
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h3 className="font-display tx-1 mb-3 text-xl font-bold md:text-2xl">{s.title}</h3>
                    <p className="tx-2 max-w-xl text-base leading-relaxed">{s.desc}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-display text-3xl font-black md:text-4xl" style={{ color: s.accent }}>{s.stat}</div>
                    <div className="tx-3 mt-1 text-xs uppercase tracking-widest">{s.label}</div>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   STATS STRIP
══════════════════════════════════════════════════════════════════════════ */
function StatsStrip() {
  return (
    <section className="relative py-16 lg:py-20">
      <Container>
        <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={stagger} className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div key={i} variants={fadeUp} whileHover={{ y: -4 }}>
              <SpotlightCard className="p-8 text-center" accent={[ACCENT.blue, ACCENT.cyan, ACCENT.violet, ACCENT.emerald][i]}>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#139BFD]/10 text-[#139BFD] transition-all duration-300 group-hover/spot:bg-[#139BFD] group-hover/spot:text-white">
                  <s.icon size={22} />
                </div>
                <div className="font-display tx-1 text-3xl font-black md:text-4xl"><Counter to={s.value} suffix={s.suffix} /></div>
                <p className="tx-3 mt-2 text-xs uppercase tracking-widest">{s.label}</p>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   SKILLS
══════════════════════════════════════════════════════════════════════════ */
function SkillBar({ name, percent, icon: Icon, from = "#0b6fb8", to = "#139BFD" }) {
  const ref = useRef(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setActive(true); obs.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <Tooltip.Root delayDuration={200}>
      <Tooltip.Trigger asChild>
        <div ref={ref} tabIndex={0} className="group cursor-help">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="tx-1 flex items-center gap-2.5 text-base font-medium">
              {Icon && <Icon size={16} className="tx-brand" />}{name}
            </span>
            <span className="font-mono2 tx-brand text-sm font-bold tabular-nums">{percent}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--line)]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${from}, ${to})` }}
              initial={{ width: 0 }}
              animate={active ? { width: `${percent}%` } : {}}
              transition={{ duration: 1.2, ease: EASE, delay: 0.15 }}
            />
          </div>
        </div>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content sideOffset={6} className="z-50 rounded-lg border border-[#139BFD]/25 bg-[var(--surface)] px-3 py-1.5 text-xs tx-1 shadow-xl">
          {percent}% proficiency — years of hands-on production use
          <Tooltip.Arrow className="fill-[var(--surface)]" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
function Skills() {
  return (
    <section id="about" className="relative scroll-mt-28 py-32 lg:py-40">
      <Glow color="#22d3ee" className="left-[2%] top-[30%]" size={440} opacity={0.06} />
      <Container className="relative z-10">
        <SectionHeading eyebrow="My Expertise" title="Skills & Proficiency" desc="A balanced blend of design sensibility and engineering discipline, refined over years of shipping real products." />
        <Tooltip.Provider delayDuration={200}>
          <div className="grid gap-12 lg:grid-cols-3 lg:gap-16">
            <div className="flex justify-center lg:sticky lg:top-28 lg:justify-start lg:self-start">
              <div className="relative h-[340px] w-[340px] xl:h-[380px] xl:w-[380px]" data-cursor-label="Orb">
                <Scene3D dpr={[1, 1.5]}>
                  <SkillsOrbScene />
                </Scene3D>
              </div>
            </div>
            {[
              { label: "Design Skills", data: designSkills, icon: Palette, from: "#8b5cf6", to: "#139BFD" },
              { label: "Development Skills", data: devSkills, icon: Code2, from: "#0b6fb8", to: "#22d3ee" },
            ].map((col) => (
              <motion.div key={col.label} initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={stagger}>
                <h3 className="font-display tx-1 mb-8 flex items-center gap-3 text-xl font-bold md:text-2xl">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#139BFD]/15 text-[#139BFD]"><col.icon size={18} /></span>
                  {col.label}
                </h3>
                <div className="space-y-6">
                  {col.data.map((s) => <SkillBar key={s.name} {...s} from={col.from} to={col.to} />)}
                </div>
              </motion.div>
            ))}
          </div>
        </Tooltip.Provider>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   MANIFESTO
══════════════════════════════════════════════════════════════════════════ */
function Manifesto() {
  return (
    <section className="relative py-28 lg:py-36">
      <Container>
        <Eyebrow>Philosophy</Eyebrow>
        <TextMaskReveal className="font-display max-w-6xl text-3xl font-bold leading-[1.22] tracking-tight md:text-4xl lg:text-5xl xl:text-[3.35rem]">
          Great products are not decorated — they are engineered. I merge design intuition with technical rigor to ship experiences that feel inevitable, load instantly, and convert quietly.
        </TextMaskReveal>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   SHOWCASE
══════════════════════════════════════════════════════════════════════════ */
function Showcase() {
  return (
    <section className="relative py-32 lg:py-40">
      <Container>
        <SectionHeading eyebrow="Selected Work" title="Inspiring The World, One Project" desc="Consulting, design, and engineering engagements that help businesses improve performance, efficiency, and organizational growth." />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={stagger} className="space-y-4">
            {portfolioCards.map((c, i) => (
              <motion.div key={i} variants={fadeUp} whileHover={{ x: 6 }}>
                <SpotlightCard className="p-7 lg:p-8" accent={[ACCENT.blue, ACCENT.violet, ACCENT.cyan][i]}>
                  <div className="flex items-start gap-5">
                    <span className="font-mono2 text-3xl font-black text-[#139BFD]">{c.num}</span>
                    <div>
                      <h3 className="font-display tx-1 mb-2 text-lg font-bold md:text-xl">{c.title}</h3>
                      <p className="tx-2 text-base leading-relaxed">{c.desc}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </motion.div>
          <Reveal>
            <Parallax strength={30}>
              <TiltCard3D intensity={10}>
                <div className="relative overflow-hidden rounded-2xl border border-[#139BFD]/20" data-cursor-label="Hello">
                  <SmartImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=80" alt="Portrait of Omar" className="h-[520px] w-full object-cover grayscale transition-all duration-700 hover:scale-[1.02] hover:grayscale-0" />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060A1C]/60 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-white/10 bg-[#060A1C]/70 px-3 py-1.5 backdrop-blur-sm">
                    <Logo size={20} />
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#6fbaff]">Omar · est. 2001</span>
                  </div>
                </div>
              </TiltCard3D>
            </Parallax>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   HORIZONTAL GALLERY
══════════════════════════════════════════════════════════════════════════ */
function HorizontalGallery() {
  return (
    <section className="relative py-16 lg:py-20">
      <Container>
        <SectionHeading eyebrow="Explore More" title="Scroll to Explore the Gallery" desc="Keep scrolling — the page moves horizontally to reveal more work." />
      </Container>
      <HorizontalScrollSection height="400vh" count={horizontalGallery.length}>
        {horizontalGallery.map((p, i) => (
          <TiltCard3D key={i} intensity={8} className="w-[82vw] shrink-0 sm:w-[460px] lg:w-[540px]">
            <div className="group relative h-[500px] overflow-hidden rounded-2xl border border-[#139BFD]/20 bg-[#0d1330]" data-cursor-label="Scroll">
              <SmartImage src={p.img} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050816] via-[#050816]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 lg:p-8">
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6fbaff]">{p.tag}</p>
                <h3 className="font-display text-2xl font-bold text-white md:text-3xl">{p.title}</h3>
              </div>
              <span className="font-mono2 absolute right-5 top-5 text-sm font-bold text-white/50">{String(i + 1).padStart(2, "0")}</span>
            </div>
          </TiltCard3D>
        ))}
      </HorizontalScrollSection>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   VIDEO SHOWCASE
══════════════════════════════════════════════════════════════════════════ */
const VideoShowcase = memo(function VideoShowcase() {
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const wrapRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const canHover = useMediaQuery("(hover: hover)");
  const play = useCallback(() => {
    const v = videoRef.current;
    if (!v || failed) return;
    v.play().then(() => setIsPlaying(true)).catch(() => {});
  }, [failed]);
  const pause = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    setIsPlaying(false);
  }, []);
  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (!v || failed) return;
    if (v.paused) play(); else pause();
  }, [play, pause, failed]);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (!e.isIntersecting) pause(); }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [pause]);
  const onTime = () => {
    const v = videoRef.current;
    if (v && progressRef.current && v.duration) {
      progressRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
    }
  };
  return (
    <section className="relative overflow-hidden py-32 lg:py-40">
      <Glow color="#139BFD" className="left-[10%] top-[20%]" size={480} opacity={0.06} />
      <Container className="relative z-10">
        <SectionHeading eyebrow="Behind The Scenes" title="Crafting Digital Experiences" desc={canHover ? "Hover over the film to bring it to life. Every frame tells a story of creativity and precision." : "Tap the film to play or pause. Every frame tells a story of creativity and precision."} />
        <motion.div
          ref={wrapRef}
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.8, ease: EASE }}
          onMouseEnter={canHover ? play : undefined}
          onMouseLeave={canHover ? pause : undefined}
          onClick={toggle}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
          aria-label={isPlaying ? "Pause showreel" : "Play showreel"}
          data-cursor-label={isPlaying ? "Pause" : "Play"}
          className="group relative mx-auto aspect-video max-w-6xl overflow-hidden rounded-2xl border border-[#139BFD]/20 bg-[#0d1330]"
        >
          {failed ? (
            <SmartImage src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1600&q=80" alt="Showreel poster" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <video
              ref={videoRef}
              src="https://cdn.pixabay.com/video/2021/08/20/85610-590134140_large.mp4"
              muted loop playsInline preload="none"
              poster="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1600&q=80"
              onTimeUpdate={onTime}
              onError={() => setFailed(true)}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#050816]/70 via-[#050816]/20 to-[#050816]/80 transition-opacity duration-500 group-hover:opacity-30" />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className={cn("transition-all duration-500", isPlaying ? "scale-150 opacity-0" : "scale-100 opacity-100")}>
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#139BFD]/60 bg-[#050816]/60 shadow-[0_0_40px_rgba(19,155,253,0.4)] backdrop-blur-sm">
                {failed ? <Film className="h-8 w-8 text-[#139BFD]" /> : isPlaying ? <Pause className="h-8 w-8 text-[#139BFD]" /> : <Play className="ml-1 h-8 w-8 text-[#139BFD]" />}
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050816] via-[#050816]/60 to-transparent p-6 lg:p-8">
            <div className="flex items-end justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6fbaff]">
                  {failed ? "Showreel offline — poster shown" : isPlaying ? "Now Playing" : canHover ? "Hover to Play" : "Tap to Play"}
                </p>
                <h3 className="font-display text-2xl font-bold text-white md:text-3xl">Creative Process in Motion</h3>
              </div>
              <div className="hidden items-center gap-2 text-xs text-slate-400 md:flex">
                <span className={cn("h-2 w-2 rounded-full", isPlaying ? "animate-pulse bg-red-500" : "bg-slate-500")} />
                {isPlaying ? "LIVE" : "PAUSED"}
              </div>
            </div>
            <div className="mt-4 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
              <div ref={progressRef} className="h-full w-full origin-left bg-gradient-to-r from-[#139BFD] to-[#22d3ee]" style={{ transform: "scaleX(0)" }} />
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
});

/* ══════════════════════════════════════════════════════════════════════════
   EXPERIENCE TIMELINE
══════════════════════════════════════════════════════════════════════════ */
function ExperienceTimeline() {
  const wrapRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start 0.75", "end 0.65"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 25 });
  return (
    <section id="resume" className="relative scroll-mt-28 py-32 lg:py-40">
      <Glow color="#139BFD" className="right-[6%] top-[16%]" size={440} opacity={0.06} />
      <Container className="relative z-10">
        <SectionHeading eyebrow="Journey" title="Experience That Compounds" desc="Two decades of building, designing, and leading — one chapter at a time." />
        <div ref={wrapRef} className="relative mx-auto max-w-5xl">
          <div aria-hidden="true" className="absolute bottom-3 left-[23px] top-3 w-0.5 bg-[var(--line)] md:left-1/2 md:-translate-x-1/2" />
          <motion.div
            aria-hidden="true"
            style={{ scaleY }}
            className="absolute bottom-3 left-[23px] top-3 w-0.5 origin-top bg-gradient-to-b from-[#139BFD] via-[#22d3ee] to-[#8b5cf6] shadow-[0_0_14px_rgba(19,155,253,0.7)] md:left-1/2 md:-translate-x-1/2"
          />
          <div className="space-y-12">
            {experienceTimeline.map((item, i) => {
              const Icon = item.icon;
              const right = i % 2 === 1;
              return (
                <Reveal key={i} delay={i * 0.05}>
                  <div className="relative grid grid-cols-[48px_1fr] items-start gap-5 md:grid-cols-[1fr_56px_1fr] md:items-center md:gap-8">
                    <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#139BFD]/45 bg-[var(--surface)] text-[#139BFD] shadow-[0_0_24px_rgba(19,155,253,0.35)] md:col-start-2 md:mx-auto">
                      <Icon size={18} />
                    </div>
                    <SpotlightCard
                      className={cn(
                        "p-7 lg:p-8",
                        right ? "md:col-start-1 md:row-start-1 md:text-right" : "md:col-start-3 md:row-start-1"
                      )}
                      accent={i % 2 ? ACCENT.cyan : ACCENT.blue}
                    >
                      <span className="tx-brand mb-2 inline-block rounded-full border border-[#139BFD]/25 bg-[#139BFD]/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
                        {item.year}
                      </span>
                      <h3 className="font-display tx-1 mb-2.5 text-xl font-bold md:text-2xl">{item.title}</h3>
                      <p className="tx-2 text-base leading-relaxed">{item.desc}</p>
                    </SpotlightCard>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
        <div className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-2">
          {resumeItems.map((r, i) => (
            <Reveal key={i} delay={0.1 + i * 0.05}>
              <SpotlightCard className="h-full p-7 lg:p-8" accent={i ? ACCENT.violet : ACCENT.blue}>
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="tx-brand text-xs font-semibold uppercase tracking-widest">{r.company}</p>
                    <h3 className="font-display tx-1 mt-1.5 text-xl font-bold md:text-2xl">{r.role}</h3>
                  </div>
                  <span className="bd tx-2 shrink-0 rounded-full border bg-[var(--field)] px-3.5 py-1.5 text-xs font-medium">{r.years}</span>
                </div>
                <p className="tx-2 mb-5 text-base leading-relaxed">{r.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {r.tags.map((t) => (
                    <span key={t} className="rounded-full border border-[#139BFD]/20 bg-[#139BFD]/10 px-3 py-1 text-xs font-medium tx-brand">{t}</span>
                  ))}
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <Magnetic>
            <RippleButton onClick={downloadResume}><Download size={16} /> Download Full Resume</RippleButton>
          </Magnetic>
        </div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PORTFOLIO GRID + CASE STUDY DIALOG
══════════════════════════════════════════════════════════════════════════ */
function PortfolioGrid() {
  const [sel, setSel] = useState(null);
  const project = sel !== null ? portfolioGrid[sel] : null;
  return (
    <section id="portfolio" className="relative scroll-mt-28 py-32 lg:py-40">
      <Glow color="#8b5cf6" className="left-[4%] top-[24%]" size={460} opacity={0.06} />
      <Container className="relative z-10">
        <SectionHeading eyebrow="Portfolio" title="Selected Projects" desc="A collection of recent work — click any card to read the full case study." />
        <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={stagger} className="grid gap-6 md:grid-cols-2">
          {portfolioGrid.map((p, i) => (
            <motion.div key={i} variants={fadeUp}>
              <SpotlightCard
                className="group/card cursor-pointer overflow-hidden"
                accent={[ACCENT.blue, ACCENT.cyan, ACCENT.violet, ACCENT.amber][i]}
                onClick={() => setSel(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter") setSel(i); }}
                aria-label={`Open case study: ${p.title}`}
                data-cursor-label="View case"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SmartImage src={p.img} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover/card:scale-105" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050816] via-[#050816]/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-7">
                    <div className="mb-2.5 flex items-center gap-2.5">
                      <span className="rounded-full border border-[#139BFD]/30 bg-[#139BFD]/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#6fbaff]">{p.tag}</span>
                      <span className="text-xs text-slate-300">{p.year}</span>
                    </div>
                    <h3 className="font-display mb-1 text-2xl font-bold text-white">{p.title}</h3>
                    <p className="text-base text-slate-300">{p.client}</p>
                  </div>
                </div>
                <div className="p-7">
                  <p className="tx-2 mb-5 text-base leading-relaxed">{p.desc}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {p.stack.map((s) => (
                      <span key={s} className="bd tx-2 rounded-full border bg-[var(--field)] px-3 py-1 text-xs font-medium">{s}</span>
                    ))}
                    <span className="tx-brand ml-auto inline-flex items-center gap-1 text-sm font-semibold opacity-0 transition-opacity duration-300 group-hover/card:opacity-100">
                      Case study <ArrowUpRight size={13} />
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </Container>

      <Modal open={sel !== null} onOpenChange={(o) => { if (!o) setSel(null); }} title={project?.title ?? ""} wide>
        {project && (
          <div>
            <div className="relative mb-5 aspect-[16/8] overflow-hidden rounded-xl">
              <SmartImage src={project.img} alt={project.title} className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050816]/60 to-transparent" />
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <span className="rounded-full bg-[#139BFD] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">{project.tag}</span>
                <span className="rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">{project.client} · {project.year}</span>
              </div>
            </div>
            <div className="mb-6 grid grid-cols-3 gap-3">
              {project.results.map((r) => (
                <div key={r.v} className="bd rounded-xl border bg-[var(--field)] p-3 text-center">
                  <div className="font-display tx-brand text-xl font-black md:text-2xl">{r.k}</div>
                  <div className="tx-3 mt-1 text-xs uppercase tracking-wider">{r.v}</div>
                </div>
              ))}
            </div>
            <div className="space-y-5">
              <div>
                <h4 className="tx-brand mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><Target size={14} /> The Challenge</h4>
                <p className="tx-2 text-base leading-relaxed">{project.challenge}</p>
              </div>
              <div>
                <h4 className="tx-brand mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><Layers size={14} /> The Approach</h4>
                <p className="tx-2 text-base leading-relaxed">{project.approach}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <span key={s} className="rounded-full border border-[#139BFD]/20 bg-[#139BFD]/10 px-2.5 py-1 text-[11px] font-medium tx-brand">{s}</span>
                ))}
              </div>
            </div>
            <div className="bd mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
              <div className="flex items-center gap-2">
                <button onClick={() => setSel((s) => (s - 1 + portfolioGrid.length) % portfolioGrid.length)} aria-label="Previous project" className="bd tx-2 flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:border-[#139BFD]/50 hover:text-[#139BFD]">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setSel((s) => (s + 1) % portfolioGrid.length)} aria-label="Next project" className="bd tx-2 flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:border-[#139BFD]/50 hover:text-[#139BFD]">
                  <ArrowRight size={16} />
                </button>
                <span className="font-mono2 tx-3 ml-1 text-xs">{String(sel + 1).padStart(2, "0")} / {String(portfolioGrid.length).padStart(2, "0")}</span>
              </div>
              <RippleButton
                className="!px-5 !py-2.5 text-xs"
                onClick={() => {
                  setSel(null);
                  window.dispatchEvent(new CustomEvent("om:plan", { detail: `a project like ${project.client}` }));
                  scrollToSection("contact");
                }}
              >
                Start a similar project <ArrowUpRight size={13} />
              </RippleButton>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   TESTIMONIALS
══════════════════════════════════════════════════════════════════════════ */
function Testimonials() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start", containScroll: "trimSnaps" });
  const [selected, setSelected] = useState(0);
  const hoverRef = useRef(false);
  const lastInteract = useRef(0);
  useEffect(() => {
    if (!emblaApi) return;
    const onSel = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSel);
    onSel();
    return () => { emblaApi.off("select", onSel); };
  }, [emblaApi]);
  useEffect(() => {
    if (!emblaApi) return;
    const id = setInterval(() => {
      if (document.hidden || hoverRef.current) return;
      if (Date.now() - lastInteract.current < 8000) return;
      emblaApi.scrollNext();
    }, 4500);
    return () => clearInterval(id);
  }, [emblaApi]);
  const manual = (fn) => () => { lastInteract.current = Date.now(); fn(); };
  return (
    <section className="relative py-32 lg:py-40">
      <Glow color="#22d3ee" className="right-[8%] top-[20%]" size={440} opacity={0.05} />
      <Container className="relative z-10">
        <SectionHeading eyebrow="Testimonials" title="What Clients Say" desc="Real feedback from founders and teams I've had the privilege to work with." />
        <div
          className="overflow-hidden"
          ref={emblaRef}
          onPointerEnter={() => { hoverRef.current = true; }}
          onPointerLeave={() => { hoverRef.current = false; }}
          onPointerDown={() => { lastInteract.current = Date.now(); }}
        >
          <div className="flex gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="min-w-0 flex-[0_0_100%] md:flex-[0_0_calc(50%_-_0.75rem)] lg:flex-[0_0_calc(33.333%_-_1rem)]">
                <SpotlightCard className="h-full p-8" accent={[ACCENT.blue, ACCENT.violet, ACCENT.cyan, ACCENT.amber][i % 4]}>
                  <Quote size={28} className="mb-4 text-[#139BFD]/40" />
                  <p className="tx-2 mb-6 text-base leading-relaxed md:text-lg">{t.quote}</p>
                  <div className="flex items-center gap-3.5">
                    <SmartImage src={t.avatar} alt={t.name} className="h-12 w-12 rounded-full object-cover" />
                    <div>
                      <p className="tx-1 text-base font-semibold">{t.name}</p>
                      <p className="tx-3 text-xs md:text-sm">{t.role}</p>
                    </div>
                    <div className="ml-auto flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} size={12} className="fill-[#139BFD] text-[#139BFD]" />
                      ))}
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 flex items-center justify-center gap-4">
          <button onClick={manual(() => emblaApi?.scrollPrev())} aria-label="Previous testimonial" className="bd tx-3 flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:border-[#139BFD]/50 hover:text-[#139BFD]">
            <ChevronLeft size={16} />
          </button>
          <div className="flex gap-2">
            {testimonials.map((_, i) => (
              <button key={i} onClick={manual(() => emblaApi?.scrollTo(i))} aria-label={`Go to slide ${i + 1}`} className={cn("h-1.5 rounded-full transition-all", selected === i ? "w-8 bg-[#139BFD]" : "w-1.5 bg-[var(--line)] hover:bg-[#139BFD]/40")} />
            ))}
          </div>
          <button onClick={manual(() => emblaApi?.scrollNext())} aria-label="Next testimonial" className="bd tx-3 flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:border-[#139BFD]/50 hover:text-[#139BFD]">
            <ArrowRight size={16} />
          </button>
        </div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PROCESS
══════════════════════════════════════════════════════════════════════════ */
function ProcessSteps() {
  return (
    <section className="relative py-32 lg:py-40">
      <Container>
        <SectionHeading eyebrow="Process" title="How We Work Together" desc="A simple, transparent process — from first call to launch and beyond." />
        <div className="relative grid gap-6 md:grid-cols-3">
          <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-14 hidden h-px bg-gradient-to-r from-[#22d3ee]/40 via-[#8b5cf6]/40 to-[#139BFD]/40 md:block" />
          {processSteps.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal key={i} delay={i * 0.1}>
                <SpotlightCard className="h-full p-8" accent={step.accent}>
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300 group-hover/spot:scale-110" style={{ background: `${step.accent}22`, color: step.accent }}>
                      <Icon size={20} />
                    </div>
                    <span className="font-mono2 text-3xl font-black" style={{ color: `${step.accent}66` }}>{step.num}</span>
                  </div>
                  <h3 className="font-display tx-1 mb-3 text-xl font-bold md:text-2xl">{step.title}</h3>
                  <p className="tx-2 text-base leading-relaxed">{step.desc}</p>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PRICING
══════════════════════════════════════════════════════════════════════════ */
function Pricing() {
  return (
    <section id="pricing" className="relative scroll-mt-28 py-32 lg:py-40">
      <Glow color="#fbbf24" className="left-[6%] top-[18%]" size={420} opacity={0.05} />
      <Container className="relative z-10">
        <SectionHeading eyebrow="Pricing" title="Simple, Transparent Pricing" desc="No hidden fees. No surprise invoices. Choose the plan that fits your scope." />
        <div className="grid gap-6 md:grid-cols-3">
          {pricingPlans.map((plan, i) => {
            const Icon = plan.icon;
            return (
              <Reveal key={i} delay={i * 0.08}>
                <div className={cn("relative h-full", plan.highlighted && "md:-mt-4 md:mb-4")}>
                  {plan.highlighted && (
                    <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-[#139BFD] via-[#22d3ee] to-transparent opacity-40 blur-sm" aria-hidden="true" />
                  )}
                  <SpotlightCard className={cn("h-full p-8", plan.highlighted && "ring-1 ring-[#139BFD]/30")} accent={plan.highlighted ? ACCENT.blue : [ACCENT.cyan, ACCENT.blue, ACCENT.violet][i]}>
                    {plan.highlighted && (
                      <div className="absolute right-5 top-5 rounded-full bg-gradient-to-r from-[#0c86e2] to-[#0b6fb8] px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">Popular</div>
                    )}
                    <div className="mb-6 flex h-13 w-13 items-center justify-center rounded-xl bg-[#139BFD]/15 text-[#139BFD]">
                      <Icon size={22} />
                    </div>
                    <h3 className="font-display tx-1 mb-1.5 text-xl font-bold md:text-2xl">{plan.name}</h3>
                    <p className="tx-2 mb-6 text-base">{plan.desc}</p>
                    <div className="mb-6 flex items-end gap-2">
                      <span className="font-display tx-1 text-4xl font-black md:text-5xl">{plan.price}</span>
                      <span className="tx-3 pb-1.5 text-xs uppercase tracking-widest md:text-sm">/ {plan.period}</span>
                    </div>
                    <ul className="mb-8 space-y-3.5">
                      {plan.features.map((f) => (
                        <li key={f} className="tx-2 flex items-start gap-2.5 text-base">
                          <Check size={14} className="mt-0.5 shrink-0 text-[#34d399]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <RippleButton
                      href="#contact"
                      variant={plan.highlighted ? "primary" : "ghost"}
                      className="w-full"
                      onClick={(e) => { e.preventDefault(); selectPlan(plan.name); }}
                    >
                      {plan.cta} <ArrowRight size={15} />
                    </RippleButton>
                  </SpotlightCard>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   FAQ
══════════════════════════════════════════════════════════════════════════ */
function FAQ() {
  return (
    <section id="faq" className="relative scroll-mt-28 py-32 lg:py-40">
      <Container>
        <SectionHeading eyebrow="FAQ" title="Questions, Answered" desc="Everything you might want to know before we start working together." />
        <div className="mx-auto max-w-5xl">
          <Accordion.Root type="single" collapsible className="space-y-4">
            {faqs.map((f, i) => (
              <Accordion.Item key={i} value={`item-${i}`} className="glow-border-static card-shadow surface overflow-hidden rounded-2xl" style={{ "--spot": "#139BFD" }}>
                <div className="relative z-10">
                  <Accordion.Header>
                    <Accordion.Trigger className="group tx-1 flex w-full items-center justify-between gap-4 px-7 py-6 text-left text-base font-semibold transition-colors hover:text-[#139BFD] data-[state=open]:text-[#139BFD] md:text-lg">
                      <span>{f.q}</span>
                      <ChevronDown size={20} className="tx-3 shrink-0 transition-transform duration-300 group-data-[state=open]:rotate-180 group-data-[state=open]:text-[#139BFD]" />
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="overflow-hidden data-[state=closed]:animate-[accordionUp_0.2s_ease-out] data-[state=open]:animate-[accordionDown_0.25s_ease-out]">
                    <div className="tx-2 px-7 pb-6 text-base leading-relaxed">{f.a}</div>
                  </Accordion.Content>
                </div>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   BLOG + READER DIALOG
══════════════════════════════════════════════════════════════════════════ */
function Blog() {
  const [sel, setSel] = useState(null);
  const post = sel !== null ? blogPosts[sel] : null;
  return (
    <section id="blog" className="relative scroll-mt-28 py-32 lg:py-40">
      <Glow color="#8b5cf6" className="right-[4%] top-[24%]" size={440} opacity={0.05} />
      <Container className="relative z-10">
        <SectionHeading eyebrow="Blog" title="Notes on Design & Development" desc="Thoughts, frameworks, and lessons from shipping real products in the open." />
        <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={stagger} className="grid gap-6 md:grid-cols-3">
          {blogPosts.map((p, i) => (
            <motion.div key={i} variants={fadeUp}>
              <SpotlightCard
                className="group/post h-full cursor-pointer overflow-hidden"
                accent={p.accent}
                onClick={() => setSel(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter") setSel(i); }}
                aria-label={`Read article: ${p.title}`}
                data-cursor-label="Read"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <SmartImage src={p.img} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover/post:scale-105" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050816]/70 to-transparent" />
                  <span className="absolute left-5 top-5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest text-white" style={{ background: p.accent }}>{p.category}</span>
                </div>
                <div className="p-7">
                  <div className="tx-3 mb-3 flex items-center gap-3.5 text-xs">
                    <span className="flex items-center gap-1.5"><Calendar size={13} />{p.date}</span>
                    <span className="flex items-center gap-1.5"><Clock size={13} />{p.readTime}</span>
                  </div>
                  <h3 className="font-display tx-1 mb-2.5 text-xl font-bold transition-colors group-hover/post:text-[#139BFD]">{p.title}</h3>
                  <p className="tx-2 mb-5 text-base leading-relaxed">{p.excerpt}</p>
                  <span className="tx-brand inline-flex items-center gap-1.5 text-base font-semibold">
                    Read more <ArrowRight size={14} className="transition-transform group-hover/post:translate-x-0.5" />
                  </span>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </Container>

      <Modal open={sel !== null} onOpenChange={(o) => { if (!o) setSel(null); }} title={post?.category ? `${post.category} · Article` : ""} wide>
        {post && (
          <article>
            <div className="relative mb-5 aspect-[16/7] overflow-hidden rounded-xl">
              <SmartImage src={post.img} alt={post.title} className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050816]/60 to-transparent" />
            </div>
            <div className="tx-3 mb-3 flex items-center gap-3 text-[11px]">
              <span className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white" style={{ background: post.accent }}>{post.category}</span>
              <span className="flex items-center gap-1"><Calendar size={11} />{post.date}</span>
              <span className="flex items-center gap-1"><Clock size={11} />{post.readTime}</span>
            </div>
            <h3 className="font-display tx-1 mb-5 text-2xl font-bold leading-tight md:text-3xl">{post.title}</h3>
            <div className="space-y-4">
              {post.content.map((para, i) => (
                <p key={i} className={cn("text-base leading-relaxed", i === 0 ? "tx-1 text-lg font-medium" : "tx-2")}>{para}</p>
              ))}
            </div>
            <blockquote className="mt-6 border-l-2 border-[#139BFD] pl-4">
              <p className="font-display tx-brand text-base font-semibold italic">“Measure on the device your users actually carry — not the one on your desk.”</p>
            </blockquote>
            <div className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <span key={t} className="rounded-full border border-[#139BFD]/20 bg-[#139BFD]/10 px-2.5 py-1 text-[11px] font-medium tx-brand">#{t}</span>
              ))}
            </div>
            <div className="bd mt-6 flex items-center justify-between gap-3 border-t pt-5">
              <div className="flex items-center gap-2.5">
                <Logo size={32} />
                <div>
                  <p className="tx-1 text-sm font-semibold">Omar</p>
                  <p className="tx-3 text-xs">Designer & Full-Stack Developer</p>
                </div>
              </div>
              <RippleButton className="!px-5 !py-2.5 text-xs" onClick={() => { setSel(null); scrollToSection("contact"); }}>
                Work with me <ArrowUpRight size={13} />
              </RippleButton>
            </div>
          </article>
        )}
      </Modal>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   CONTACT
══════════════════════════════════════════════════════════════════════════ */
function FormField({ label, error, children }) {
  return (
    <label className="block">
      <span className="tx-3 mb-2 block text-xs font-semibold uppercase tracking-widest">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-red-400">{error}</span>}
    </label>
  );
}
function Contact() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue } = useForm({ resolver: zodResolver(contactSchema) });
  const [sent, setSent] = useState(false);
  const sentTimer = useRef(null);
  useEffect(() => () => clearTimeout(sentTimer.current), []);
  useEffect(() => {
    const onPlan = (e) => {
      setValue("message", `Hi Omar — I'd like to start with ${e.detail}. Here's a bit about my project: `);
      toast.info(`${e.detail} selected — tell me about your project`);
    };
    window.addEventListener("om:plan", onPlan);
    return () => window.removeEventListener("om:plan", onPlan);
  }, [setValue]);
  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 1000));
    toast.success("Message sent! I'll reply within 24 hours.");
    reset();
    setSent(true);
    clearTimeout(sentTimer.current);
    sentTimer.current = setTimeout(() => setSent(false), 4000);
  };
  const info = [
    { icon: Mail, label: "Email", value: "hello@omar.dev", href: "mailto:hello@omar.dev", accent: ACCENT.blue },
    { icon: Phone, label: "Phone", value: "+1 (415) 555-0134", href: "tel:+14155550134", accent: ACCENT.cyan },
    { icon: MapPin, label: "Location", value: "Remote · Worldwide", href: null, accent: ACCENT.violet },
    { icon: Clock, label: "Response", value: "Within 24 hours", href: null, accent: ACCENT.emerald },
  ];
  return (
    <section id="contact" className="relative scroll-mt-28 py-32 lg:py-40">
      <Glow color="#34d399" className="left-[4%] top-[20%]" size={420} opacity={0.05} />
      <Container className="relative z-10">
        <SectionHeading eyebrow="Contact" title="Let's Build Something Great" desc="Have a project in mind? Tell me about it — I reply to every message personally." />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            {info.map((it, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <SpotlightCard className="flex items-center gap-4 p-5" accent={it.accent}>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: `${it.accent}22`, color: it.accent }}>
                    <it.icon size={18} />
                  </div>
                  <div>
                    <p className="tx-3 text-xs uppercase tracking-widest">{it.label}</p>
                    {it.href ? (
                      <a href={it.href} className="tx-1 text-base font-medium transition-colors hover:text-[#139BFD]">{it.value}</a>
                    ) : (
                      <p className="tx-1 text-base font-medium">{it.value}</p>
                    )}
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <SpotlightCard className="p-6 lg:p-8" accent={ACCENT.blue}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Name" error={errors.name?.message}>
                    <input {...register("name")} placeholder="Jane Doe" className="field" autoComplete="name" />
                  </FormField>
                  <FormField label="Email" error={errors.email?.message}>
                    <input {...register("email")} type="email" placeholder="jane@company.com" className="field" autoComplete="email" />
                  </FormField>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Phone (optional)" error={errors.phone?.message}>
                    <input {...register("phone")} placeholder="+1 (555) 000-0000" className="field" autoComplete="tel" />
                  </FormField>
                  <FormField label="Budget (optional)" error={errors.budget?.message}>
                    <div className="relative">
                      <select {...register("budget")} className="field pr-10" defaultValue="">
                        <option value="" disabled>Select a range</option>
                        <option value="starter">Under $1k · Starter</option>
                        <option value="professional">$1k – $5k · Professional</option>
                        <option value="enterprise">$5k+ · Enterprise</option>
                        <option value="unsure">Not sure yet</option>
                      </select>
                      <ChevronDown size={14} className="tx-3 pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
                    </div>
                  </FormField>
                </div>
                <FormField label="Message" error={errors.message?.message}>
                  <textarea {...register("message")} rows={5} placeholder="Tell me about your project, timeline, and goals..." className="field resize-none" />
                </FormField>
                <div className="flex flex-wrap items-center gap-4">
                  <RippleButton type="submit" disabled={isSubmitting || sent} className="w-full disabled:pointer-events-none disabled:opacity-70 sm:w-auto">
                    {isSubmitting ? (
                      <><Loader2 size={15} className="animate-spin" /> Sending...</>
                    ) : sent ? (
                      <><Check size={15} /> Sent — talk soon!</>
                    ) : (
                      <>Send Message <Send size={15} /></>
                    )}
                  </RippleButton>
                  <AnimatePresence>
                    {sent && (
                      <motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                        <CheckCircle size={14} /> Delivered — expect a reply within 24h.
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </form>
            </SpotlightCard>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   FOOTER
══════════════════════════════════════════════════════════════════════════ */
function Footer() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({ resolver: zodResolver(newsletterSchema) });
  const [policy, setPolicy] = useState(null);
  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 800));
    toast.success("Subscribed! Check your inbox.");
    reset();
  };
  const socials = [

    { Comp: XLogo, href: "https://x.com", label: "Twitter / X" },
    { Comp: YoutubeMark, href: "https://youtube.com", label: "YouTube" },
    { Comp: Mail, href: "mailto:hello@omar.dev", label: "Email" },
  ];
  const go = (id) => (e) => { e.preventDefault(); scrollToSection(id); };
  const activePolicy = policy ? policies[policy] : null;
  return (
    <footer className="bd relative overflow-hidden border-t" style={{ background: "var(--bg-2)" }}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[70%] -translate-x-1/2 rounded-full bg-[#139BFD]/10 blur-[120px]" />
      <Container className="relative z-10 py-20">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div>
            <a href="#home" onClick={go("home")} className="mb-5 inline-flex items-center gap-2.5">
              <Logo size={42} className="shadow-lg shadow-[#139BFD]/25" />
              <span className="font-display tx-1 text-base font-semibold tracking-tight">Omar<span className="tx-brand">.</span></span>
            </a>
            <p className="tx-2 mb-6 max-w-sm text-base leading-relaxed">
              Designing and building digital experiences that help brands stand out and convert.
            </p>
            <div className="flex items-center gap-2">
              {socials.map(({ Comp, href, label }) => (
                <a key={label} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" aria-label={label} className="bd tx-3 flex h-9 w-9 items-center justify-center rounded-full border bg-[var(--field)] transition-all hover:border-[#139BFD]/40 hover:bg-[#139BFD]/10 hover:text-[#139BFD]">
                  <Comp size={15} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="tx-3 mb-4 text-xs font-semibold uppercase tracking-widest md:text-sm">Explore</h3>
            <ul className="space-y-3">
              {navLinks.slice(0, 5).map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} onClick={go(l.id)} className="tx-2 text-base transition-colors hover:text-[#139BFD]">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="tx-3 mb-4 text-xs font-semibold uppercase tracking-widest md:text-sm">Services</h3>
            <ul className="space-y-3">
              {services.map((s) => (
                <li key={s.title}>
                  <a href="#services" onClick={go("services")} className="tx-2 text-base transition-colors hover:text-[#139BFD]">{s.title}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="tx-3 mb-4 text-xs font-semibold uppercase tracking-widest md:text-sm">Newsletter</h3>
            <p className="tx-2 mb-4 text-base">Get design + dev insights, no spam.</p>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="relative">
                <input type="email" {...register("email")} placeholder="you@email.com" className="field !rounded-full !pr-12" autoComplete="email" />
                <button type="submit" disabled={isSubmitting} aria-label="Subscribe" className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full btn-primary transition-colors disabled:opacity-50">
                  {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                </button>
              </div>
              {errors.email && <p className="mt-2 text-xs text-red-400">{errors.email.message}</p>}
            </form>
            <div className="tx-2 mt-6 space-y-2.5 text-base">
              <a href="mailto:hello@omar.dev" className="flex items-center gap-2 transition-colors hover:text-[#139BFD]"><Mail size={14} /> hello@omar.dev</a>
              <a href="tel:+14155550134" className="flex items-center gap-2 transition-colors hover:text-[#139BFD]"><Phone size={14} /> +1 (415) 555-0134</a>
              <span className="flex items-center gap-2"><MapPin size={14} /> Remote · Worldwide</span>
            </div>
          </div>
        </div>
        <div className="bd mt-14 flex flex-col items-center justify-between gap-4 border-t pt-8 md:flex-row">
          <p className="tx-3 text-sm">© {new Date().getFullYear()} Omar. All rights reserved.</p>
          <span className="bd tx-3 hidden items-center gap-1.5 rounded-full border bg-[var(--field)] px-3.5 py-1.5 text-xs font-medium md:flex">
            <Box size={12} className="tx-brand" /> Built with Next.js · Three.js · R3F
          </span>
          <div className="tx-3 flex items-center gap-5 text-sm">
            {Object.entries(policies).map(([key, p]) => (
              <button key={key} onClick={() => setPolicy(key)} className="transition-colors hover:text-[#139BFD]">
                {p.title.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>
      </Container>

      <Modal open={policy !== null} onOpenChange={(o) => { if (!o) setPolicy(null); }} title={activePolicy?.title ?? ""}>
        {activePolicy && (
          <div className="space-y-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#139BFD]/15 text-[#139BFD]">
              <activePolicy.icon size={20} />
            </div>
            {activePolicy.body.map((para, i) => (
              <p key={i} className="tx-2 text-sm leading-relaxed">{para}</p>
            ))}
            <p className="tx-3 text-xs">Last updated: December 2026 · Questions? <a href="mailto:hello@omar.dev" className="tx-brand">hello@omar.dev</a></p>
          </div>
        )}
      </Modal>
    </footer>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   BACK TO TOP (with scroll progress ring)
══════════════════════════════════════════════════════════════════════════ */
function BackToTop() {
  const [show, setShow] = useState(false);
  const { scrollYProgress } = useScroll();
  const dash = useTransform(scrollYProgress, [0, 1], [125.6, 0]);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          onClick={scrollTop}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-[60] flex h-12 w-12 items-center justify-center rounded-full btn-primary transition-colors"
        >
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" />
            <motion.circle cx="24" cy="24" r="20" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="125.6" style={{ strokeDashoffset: dash }} />
          </svg>
          <ArrowUp size={18} className="relative" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════════════════ */
function SiteContent() {
  const { resolvedTheme } = useTheme();
  const [cmdOpen, setCmdOpen] = useState(false);
  const isLight = resolvedTheme === "light";
  useEffect(() => {
    /* favicon from the brand logo */
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = LOGO_URL;
    document.head.appendChild(link);
    /* deep-link support */
    const hash = window.location.hash?.slice(1);
    let t;
    if (hash && document.getElementById(hash)) t = setTimeout(() => scrollToSection(hash), 400);
    return () => { link.remove(); clearTimeout(t); };
  }, []);
  return (
    <>
      <GlobalStyles />
      <Toaster position="top-center" theme={isLight ? "light" : "dark"} richColors closeButton />
      <LoadingScreen />
      <CustomCursor />
      <ScrollProgress />
      <div className="aurora" aria-hidden="true">
        <div className="aurora-blob aurora-a" />
        <div className="aurora-blob aurora-b" />
        <div className="aurora-blob aurora-c" />
      </div>
      <div className="grain" aria-hidden="true" />
      <a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection("home"); }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-[#139BFD] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">
        Skip to content
      </a>
      <Navbar onCmdOpen={() => setCmdOpen(true)} />
      <SectionRail />
      <CommandPalette open={cmdOpen} setOpen={setCmdOpen} />
      <main className="relative z-10">
        <Hero />
        <TrustMarquee />
        <Services />
        <StatsStrip />
        <Skills />
        <Manifesto />
        <Showcase />
        <HorizontalGallery />
        <VideoShowcase />
        <RubiksCubeSection isLight={isLight} />
        <ExperienceTimeline />
        <PortfolioGrid />
        <Testimonials />
        <ProcessSteps />
        <Pricing />
        <FAQ />
        <Blog />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}

export default function Page() {
  return (
    <ThemeProvider defaultTheme="dark" attribute="data-theme">
      <SmoothScrollProvider>
        <SiteContent />
      </SmoothScrollProvider>
    </ThemeProvider>
  );
}