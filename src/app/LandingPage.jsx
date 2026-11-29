"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import navigationStyles from "@/components/common/studentNavigation.module.css";

import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Hammer,
  QrCode,
  Sparkles,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

const heroSlides = [
  {
    image: "/images/landing/sait-digital-youth.webp",
    alt: "Students at computers in a technology lab",
    category: "Digital Youth",
    title: "Build, create and explore technology",
    description:
      "Discover coding, robotics, artificial intelligence and emerging technology.",
  },
  {
    image: "/images/landing/sait-skilled-trades.webp",
    alt: "Two people wearing protective gear work on a piece of metal",
    category: "Skilled Trades",
    title: "Turn curiosity into practical skills",
    description:
      "Try hands-on learning in workshops and labs.",
  },
  {
    image: "/images/landing/sait-future-pathways.webp",
    alt: "SAIT campus and Heritage Hall",
    category: "Future Pathways",
    title: "Discover where your skills can take you",
    description:
      "Connect what you learn with future education and career options.",
  },
  {
    image: "/images/landing/sait-hands-on-learning.webp",
    alt: "Student in safety glasses using a tool on an engine",
    category: "Hands-on Learning",
    title: "Learn by doing",
    description: "Explore practical skills through hands-on SAIT experiences.",
  },
];

const opportunities = [
  {
    icon: Code2,
    title: "Technology and Business",
    description:
      "Explore coding, AI, cybersecurity and digital media, and discover how businesses are started and led.",
    className: "opportunity-blue",
  },
  {
    icon: Hammer,
    title: "Construction and Manufacturing",
    description:
      "Design, build, weld and automate the places and products we use every day.",
    className: "opportunity-red",
  },
  {
    icon: Sparkles,
    title: "Energy and Transportation",
    description:
      "Discover how we power our communities and keep vehicles, aircraft and equipment moving.",
    className: "opportunity-purple",
  },
  {
    icon: Users,
    title: "Health, Hospitality and Tourism",
    description:
      "Explore careers that care for people, keep communities safe and create great guest experiences.",
    className: "opportunity-gold",
  },
];

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const sliderInterval = setInterval(() => {
      setCurrentSlide((currentValue) =>
        currentValue === heroSlides.length - 1
          ? 0
          : currentValue + 1
      );
    }, 5500);

    return () => clearInterval(sliderInterval);
  }, []);

  const showPreviousSlide = () => {
    setCurrentSlide((currentValue) =>
      currentValue === 0
        ? heroSlides.length - 1
        : currentValue - 1
    );
  };

  const showNextSlide = () => {
    setCurrentSlide((currentValue) =>
      currentValue === heroSlides.length - 1
        ? 0
        : currentValue + 1
    );
  };

  return (
    <main className="landing-page">
      <header className={navigationStyles.shell}>
        <div className="site-container landing-header-content">
          <Link href="/" className={navigationStyles.brand}>
            <Image
              src="/images/landing/sait-logo.jpg"
              alt="SAIT"
              width={112}
              height={42}
              className={navigationStyles.logo}
              priority
            />

            <span className={navigationStyles.divider} aria-hidden="true" />
            <span className={navigationStyles.brandWords}>
              <strong>Youth Initiatives</strong>
              <small>Learning Journey <Sparkles size={12} aria-hidden="true" /></small>
            </span>
          </Link>

          <nav className="landing-navigation" aria-label="Landing page navigation">
            <Link href="#opportunities">Explore</Link>
            <Link href="#journey">How It Works</Link>
            <Link href="#skill-quest">Learning Journey</Link>

            <Link href="/login" className="landing-login-button">
              Login
            </Link>

            <Link
              href="/register"
              className="primary-button landing-register-button"
            >
              Create Account
            </Link>
          </nav>
        </div>
      </header>

      <section className="impressive-hero">
        <div className="hero-glider hero-glider-one" />
        <div className="hero-glider hero-glider-two" />
        <div className="hero-dot-pattern" />

        <div className="site-container impressive-hero-grid">
          <div className="impressive-hero-content">
            <div className="hero-eyebrow hero-reveal-one">
              <Sparkles size={17} />
              SAIT Youth Initiatives
            </div>

            <h1 className="hero-reveal-two">
              Learn something new.
              <span> Discover what is possible.</span>
            </h1>

            <p className="hero-reveal-three">
              Explore hands-on experiences, build real-world skills, track your
              learning journey and discover future SAIT pathways connected to
              your interests.
            </p>

            <div className="hero-actions hero-reveal-four">
              <Link href="/register" className="primary-button hero-main-button">
                Start Your Journey
                <ArrowRight size={19} />
              </Link>

              <Link href="/login" className="hero-outline-button">
                Student Login
              </Link>
            </div>

            <div className="hero-benefits hero-reveal-five">
              <div>
                <CheckCircle2 size={17} />
                Parent-verified accounts
              </div>

              <div>
                <CheckCircle2 size={17} />
                Personalized recommendations
              </div>

              <div>
                <CheckCircle2 size={17} />
                Achievements and progress
              </div>
            </div>
          </div>

          <div className="hero-slider-area">
            <div className="hero-image-frame">
              {heroSlides.map((slide, index) => (
                <div
                  key={slide.title}
                  className={`hero-image-slide ${
                    index === currentSlide ? "active" : ""
                  }`}
                >
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 900px) 100vw, 48vw"
                    className="hero-slide-image"
                    preload={index === 0}
                  />

                  <div className="hero-image-overlay" />

                  <div className="hero-slide-content">
                    <span>{slide.category}</span>
                    <h2>{slide.title}</h2>
                    <p>{slide.description}</p>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="slider-button slider-button-left"
                onClick={showPreviousSlide}
                aria-label="Show previous image"
              >
                <ChevronLeft size={21} />
              </button>

              <button
                type="button"
                className="slider-button slider-button-right"
                onClick={showNextSlide}
                aria-label="Show next image"
              >
                <ChevronRight size={21} />
              </button>

              <div className="slider-indicators">
                {heroSlides.map((slide, index) => (
                  <button
                    key={slide.title}
                    type="button"
                    aria-label={`Show slide ${index + 1}`}
                    className={
                      index === currentSlide ? "active" : ""
                    }
                    onClick={() => setCurrentSlide(index)}
                  />
                ))}
              </div>
            </div>

            <div className="floating-experience-card">
              <div className="floating-experience-icon">
                <CalendarDays size={22} />
              </div>

              <div>
                <span>Upcoming Experience</span>
                <strong>Introduction to 3D Printing</strong>
                <small>Tuesday · 4:00 PM</small>
              </div>
            </div>

            <div className="floating-reward-card">
              <div className="floating-reward-badge">
                <Award size={23} />
              </div>

              <div>
                <span>Achievement unlocked</span>
                <strong>Tech Explorer</strong>
                <small>Earn XP as you explore</small>
              </div>
            </div>

            <div className="hero-catalyst-shape">
              <div />
              <div />
              <div />
            </div>
          </div>
        </div>

        <div className="site-container impact-strip">
          <div>
            <Compass size={22} />
            <span>
              <strong>Explore interests</strong>
              Discover new skill areas
            </span>
          </div>

          <div>
            <Trophy size={22} />
            <span>
              <strong>Celebrate progress</strong>
              Earn XP, badges and milestones
            </span>
          </div>

          <div>
            <Target size={22} />
            <span>
              <strong>Plan your future</strong>
              Explore related SAIT programs
            </span>
          </div>
        </div>
      </section>

      <section
        id="opportunities"
        className="landing-content-section opportunities-section"
      >
        <div className="site-container">
          <div className="landing-section-heading">
            <span>Explore your interests</span>
            <h2>There is more than one way to build your future</h2>
            <p>
              Discover experiences across all eight SAIT schools, from technology and
              trades to health, business and hospitality.
            </p>
          </div>

          <div className="opportunity-grid">
            {opportunities.map((opportunity, index) => {
              const Icon = opportunity.icon;

              return (
                <article
                  key={opportunity.title}
                  className={`opportunity-card ${opportunity.className}`}
                  style={{
                    animationDelay: `${index * 0.12}s`,
                  }}
                >
                  <div className="opportunity-card-icon">
                    <Icon size={27} />
                  </div>

                  <h3>{opportunity.title}</h3>
                  <p>{opportunity.description}</p>

                  <Link href="/register">
                    Start exploring
                    <ArrowRight size={16} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="journey" className="landing-content-section journey-section">
        <div className="site-container journey-layout">
          <div className="journey-image-area">
            <Image
              src="/images/landing/sait-future-pathways.webp"
              alt="Youth exploring learning opportunities"
              fill
              sizes="(max-width: 900px) 100vw, 45vw"
              className="journey-main-image"
            />

            <div className="journey-image-overlay" />

            <div className="journey-image-message">
              <Zap size={25} />
              <div>
                <strong>Every experience counts</strong>
                <span>
                  Build confidence, skills and a clearer future pathway.
                </span>
              </div>
            </div>
          </div>

          <div className="journey-content">
            <span className="section-small-label">Your journey</span>

            <h2>Simple to begin. Rewarding to continue.</h2>

            <p className="journey-introduction">
              The platform guides students from account registration to
              experience discovery, attendance and career exploration.
            </p>

            <div className="journey-step-list">
              <div className="journey-step-item">
                <span>01</span>

                <div>
                  <h3>Create your student account</h3>
                  <p>
                    Enter your details. If you&apos;re under 18, add a parent or guardian&apos;s
                    email so they can confirm and help set up your account.
                  </p>
                </div>
              </div>

              <div className="journey-step-item">
                <span>02</span>

                <div>
                  <h3>Choose your interests</h3>
                  <p>
                    Select learning modes and skill areas to personalize your
                    experience.
                  </p>
                </div>
              </div>

              <div className="journey-step-item">
                <span>03</span>

                <div>
                  <h3>Attend experiences</h3>
                  <p>
                    Find an experience, register at sait.ca, attend, and scan the QR code
                    to check in. Been to one before? Add it yourself.
                  </p>
                </div>
              </div>

              <div className="journey-step-item">
                <span>04</span>

                <div>
                  <h3>Build your future pathway</h3>
                  <p>
                    Earn achievements and discover related SAIT education
                    options.
                  </p>
                </div>
              </div>
            </div>

            <Link href="/register" className="primary-button journey-button">
              Begin Your Journey
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="skill-quest"
        className="landing-content-section skill-quest-section"
      >
        <div className="skill-glider skill-glider-one" />
        <div className="skill-glider skill-glider-two" />

        <div className="site-container skill-quest-layout">
          <div className="skill-quest-content">
            <span className="skill-quest-label">
              <Sparkles size={16} />
              SAIT Learning Journey
            </span>

            <h2>Your learning journey should feel exciting.</h2>

            <p>
              Every verified experience builds your Learning Journey. Earn XP,
              unlock badges, reach new levels and see which skill
              areas are becoming your strongest.
            </p>

            <div className="skill-benefit-list">
              <div>
                <Award size={20} />
                Earn meaningful achievement badges
              </div>

              <div>
                <Target size={20} />
                Explore your learning journey at SAIT
              </div>

              <div>
                <BookOpen size={20} />
                Unlock recommended experiences and pathways
              </div>
            </div>
          </div>

          <div className="skill-quest-dashboard">
            <div className="skill-player-heading">
              <div className="skill-player-avatar">A</div>

              <div>
                <span>Welcome back,</span>
                <strong>Alex!</strong>
              </div>

              <div className="skill-level-pill">Level 3</div>
            </div>

            <div className="skill-level-card">
              <div className="skill-level-top">
                <div>
                  <span>Current rank</span>
                  <strong>Future Creator</strong>
                </div>

                <strong>620 XP</strong>
              </div>

              <div className="skill-progress-track">
                <div className="skill-progress-value" />
              </div>

              <p>Keep earning XP to reach your next level</p>
            </div>

            <div className="skill-stat-grid">
              <div>
                <Award size={20} />
                <strong>4</strong>
                <span>Badges</span>
              </div>

              <div>
                <BookOpen size={20} />
                <strong>5</strong>
                <span>Completed</span>
              </div>
            </div>

            <div className="landing-recommended-card">
              <div className="landing-recommended-icon">
                <Code2 size={23} aria-hidden="true" />
              </div>

              <div>
                <span>Recommended for you</span>
                <strong>Introduction to Robotics</strong>
                <p>Build and program a robot in a hands-on experience.</p>
              </div>
            </div>

            <div className="badge-preview-row">
              <div className="badge-preview-title">
                <strong>Recent badges</strong>
                <span>View all</span>
              </div>

              <div className="badge-preview-icons">
                <div>
                  <Code2 size={22} />
                </div>

                <div>
                  <Hammer size={22} />
                </div>

                <div>
                  <Sparkles size={22} />
                </div>

                <div className="locked-badge">
                  <Award size={22} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-final-cta">
        <div className="site-container landing-final-cta-content">
          <div>
            <span>Your next experience starts here</span>
            <h2>Explore. Learn. Achieve. Discover your future.</h2>
            <p>
              Create your SAIT Youth Initiatives account and start building your
              Learning Journey.
            </p>
          </div>

          <Link href="/register" className="final-white-button">
            Create Account
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="site-container landing-footer-grid">
          <div>
            <div className="official-brand footer-brand">
              <Image
                src="/images/landing/sait-logo.jpg"
                alt="SAIT"
                width={132}
                height={48}
                className="official-brand-image footer-brand-image"
              />

              <span className="official-brand-divider" />

              <span className="official-brand-name">
                Youth
                <br />
                Initiatives
              </span>
            </div>

            <p>
              Helping youth explore interests, build skills and discover
              future pathways.
            </p>
          </div>

          <div className="footer-link-group">
            <strong>Students</strong>
            <Link href="/register">Create Account</Link>
            <Link href="/login">Student Login</Link>
            <Link href="/forgot-password">Forgot Password</Link>
          </div>

          <div className="footer-link-group">
            <strong>Platform</strong>
            <Link href="#opportunities">Explore</Link>
            <Link href="#journey">How It Works</Link>
            <Link href="#skill-quest">Learning Journey</Link>
          </div>

          <div className="footer-link-group">
            <strong>Administration</strong>
            <Link href="/admin/login">Admin Login</Link>
          </div>
        </div>

        <div className="site-container landing-footer-bottom">
          <span>SAIT Youth Initiatives</span>
          <span>Designed for mobile and desktop</span>
        </div>
      </footer>
    </main>
  );
}