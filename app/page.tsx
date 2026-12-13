import Image from "next/image";
import { AnimatedHeadline } from "@/components/animated-headline";
import { Navigation } from "@/components/navigation";
import { PortraitMotion } from "@/components/portrait-motion";
import { ParticleSphere } from "@/components/particle-sphere";
import { credentials, processSteps, profile, projects, skillGroups, socialLinks } from "@/data/portfolio";
import styles from "./home.module.scss";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  email: `mailto:${profile.email}`,
  description:
    "Computer Science student interested in full-stack development, UI/UX, and product-minded engineering.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bhopal",
    addressCountry: "IN",
  },
  affiliation: {
    "@type": "EducationalOrganization",
    name: profile.college,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bhopal",
      addressCountry: "IN",
    },
  },
  sameAs: socialLinks.map((link) => link.href),
};

const visualClass: Record<string, string> = {
  orbit: styles.visualOrbit,
  signal: styles.visualSignal,
  leaves: styles.visualLeaves,
  grid: styles.visualGrid,
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <Navigation />

      <main id="main-content" className={styles.page}>
        <section id="top" className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroGrid}>
            <div className={styles.heroMetaTop}>
              <p className={styles.eyebrow}>
                <span className={styles.signalDot} aria-hidden="true" />
                FROM SIGNAL TO SHAPE
              </p>
              <span className={styles.heroLocation}>BASED IN {profile.location.toUpperCase()}</span>
            </div>

            <aside className={styles.heroAside} aria-label="Areas of interest">
              <span>01 / PRESENCE</span>
              <b aria-hidden="true">＋</b>
              <span>ENGINEERING</span>
              <span>PRODUCT THINKING</span>
              <span>HUMAN EXPERIENCE</span>
            </aside>

            <div className={styles.heroVisual}>
              <PortraitMotion src="/images/portrait-cutout.png" className={styles.heroPortrait}>
                <div className={styles.portraitFrame}>
                  <Image
                    src="/images/portrait-cutout.png"
                    alt="Nihit Nigam in a dark suit and white shirt"
                    width={461}
                    height={461}
                    sizes="(max-width: 620px) 72vw, 380px"
                    className={styles.portraitPhoto}
                    preload
                  />
                </div>
              </PortraitMotion>
              <span className={styles.visualCoordinate} aria-hidden="true">SIGNAL / 01</span>
            </div>

            <div className={styles.heroCopy}>
              <AnimatedHeadline />
              <p className={styles.heroSummary}>
                I think in products, design for people, and build for the web.
              </p>
              <div className={styles.heroActions}>
                <a className={styles.primaryButton} href="#work">
                  Explore my work <span aria-hidden="true">↓</span>
                </a>
                <a className={styles.textLink} href="#contact">
                  Start a conversation <span aria-hidden="true">↗</span>
                </a>
              </div>
              <p className={styles.availability}>
                <span className={styles.availabilityMark} aria-hidden="true" />
                {profile.availability}
              </p>
            </div>
          </div>

          <a className={styles.scrollCue} href="#work">
            <span>SCROLL TO DISCOVER</span>
            <span className={styles.scrollRule} aria-hidden="true" />
            <span>BUILDING THROUGH CURIOSITY</span>
          </a>
        </section>

        <section id="work" className={styles.workSection} aria-labelledby="work-heading">
          <div className={styles.sectionShell}>
            <div className={styles.sectionIntro}>
              <p className={styles.darkEyebrow}>02 / SELECTED WORK</p>
              <h2 id="work-heading" className={styles.sectionTitle}>
                Small projects.<br />
                <em>Real decisions.</em>
              </h2>
              <div className={styles.workKeycapVisual}>
                <div className={styles.keycapStage} aria-hidden="true">
                  <span className={styles.keycapGlow} />
                  <Image
                    src="/images/prismatic-keycap.png"
                    alt=""
                    width={736}
                    height={920}
                    sizes="(max-width: 620px) 150px, (max-width: 1150px) 180px, 220px"
                    className={styles.keycapImage}
                  />
                </div>
              </div>
            </div>

            <div className={styles.projectGrid}>
              {projects.map((project, index) => (
                <article
                  className={`${styles.projectCard} ${index === 0 ? styles.projectFeature : ""}`}
                  key={project.number}
                  data-scroll-reveal
                >
                  <div className={`${styles.projectVisual} ${visualClass[project.visual]}`} aria-hidden="true">
                    {project.visual === "orbit" && (
                      <>
                        <span className={styles.diagramLabel}>A SIMPLE PRODUCT LOOP</span>
                        <div className={styles.loopDiagram}>
                          <span>ADD</span><i /><span>UPDATE</span><i /><span>STORE</span>
                        </div>
                        <span className={styles.visualNote}>CREATE&nbsp; / &nbsp;READ&nbsp; / &nbsp;REFINE</span>
                      </>
                    )}
                    {project.visual === "signal" && (
                      <>
                        <span className={styles.signalIndex}>IN PROGRESS</span>
                        <span className={styles.signalWord}>DEV<br />TRACK</span>
                        <span className={styles.signalSubline}>TOOLS FOR THE BUILDING JOURNEY</span>
                      </>
                    )}
                    {project.visual === "leaves" && (
                      <>
                        <span className={styles.leafShape} />
                        <span className={styles.leafShapeTwo} />
                        <span className={styles.leafCaption}>A BUSINESS, ON EVERY SCREEN</span>
                      </>
                    )}
                    {project.visual === "grid" && (
                      <>
                        <div className={styles.gridOrbit} />
                        <span className={styles.gridWord}>FORM<br />FOLLOWS<br /><em>FEELING</em></span>
                        <span className={styles.gridCaption}>PORTFOLIO / GSAP</span>
                      </>
                    )}
                  </div>

                  <div className={styles.projectMeta}>
                    <div className={styles.projectHead}>
                      <div>
                        <p className={styles.projectCategory}>{project.category}</p>
                        <h3>{project.title}</h3>
                      </div>
                      <span className={styles.projectNumber}>{project.number}</span>
                    </div>
                    <p className={styles.projectStatus}>{project.status}</p>
                    <p className={styles.projectDescription}>{project.description}</p>
                    <ul className={styles.tagList} aria-label="Project details">
                      {project.details.map((detail) => <li key={detail}>{detail}</li>)}
                    </ul>
                    {project.href && (
                      <a className={styles.projectLink} href={project.href} target="_blank" rel="noreferrer">
                        Browse GitHub <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <div className={styles.workFoot}>
              <span>MORE CODE, EXPERIMENTS & LEARNING NOTES</span>
              <a href="https://github.com/nihit32" target="_blank" rel="noreferrer">
                Browse GitHub profile <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>

        <section id="approach" className={styles.processSection} aria-labelledby="process-heading">
          <div className={styles.sectionShell}>
            <div className={styles.processHeader}>
              <div>
                <p className={styles.eyebrow}>03 / HOW I THINK ABOUT THE WORK</p>
                <h2 id="process-heading" className={styles.sectionTitle}>
                  Find the signal.<br />
                  <em>Shape what matters.</em>
                </h2>
              </div>
              <div className={styles.processVisual} aria-hidden="true">
                <span className={styles.kingGlow} />
                <ParticleSphere src="/images/particle-sphere.png" />
              </div>
            </div>

            <ol className={styles.processGrid} data-process-grid>
              {processSteps.map((step) => (
                <li className={styles.processStep} data-process-step key={step.number}>
                  <span className={styles.processNumber}>{step.number}</span>
                  <span className={styles.processMark} aria-hidden="true" />
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>

            <div className={styles.processTrace} aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        </section>

        <section id="about" className={styles.aboutSection} aria-labelledby="about-heading">
          <div className={`${styles.sectionShell} ${styles.aboutGrid}`}>
            <div className={styles.aboutVisual}>
              <div className={styles.aboutSignal} data-about-signal aria-hidden="true">
                <span /><span /><span />
              </div>
              <figure className={styles.aboutPortrait}>
                <Image
                  src="/images/portrait-casual.webp"
                  alt="Nihit Nigam outdoors in natural daylight"
                  width={1000}
                  height={1094}
                  sizes="(max-width: 720px) 85vw, (max-width: 1100px) 40vw, 460px"
                  className={styles.casualPhoto}
                />
                <figcaption>Bhopal, India</figcaption>
              </figure>
              <span className={styles.aboutSideNote}>THE PERSON BEHIND THE PROJECTS</span>
            </div>

            <div className={styles.aboutCopy}>
              <p className={styles.eyebrow}>04 / THE BEGINNING</p>
              <h2 id="about-heading" className={styles.sectionTitle}>
                Curious by nature.<br />
                <em>Practical by design.</em>
              </h2>
              <p className={styles.aboutLead}>
                I’m Nihit — a Computer Science student learning by making things people can use.
              </p>
              <p>
                I’m pursuing a B.Tech at Lakshmi Narain College of Technology in Bhopal. My projects have taken me
                from responsive web pages to a product manager with real browser-side data and interactions.
              </p>
              <p>
                I’m interested in the whole shape of a digital product: what a person needs, how an interface helps,
                and how the code makes the experience work. I’m continuing to grow my skills across the stack.
              </p>
              <a className={styles.inlineLink} href="#skills">
                Explore the tools I use <span aria-hidden="true">↘</span>
              </a>
            </div>
          </div>
        </section>

        <section id="skills" className={styles.skillsSection} aria-labelledby="skills-heading">
          <div className={styles.sectionShell}>
            <div className={styles.skillsHeader}>
              <div>
                <p className={styles.eyebrow}>05 / TECHNICAL EXPERTISE</p>
                <h2 id="skills-heading" className={styles.sectionTitle}>
                  Tools I use.<br />
                  <em>Skills I’m growing.</em>
                </h2>
              </div>
              <div className={styles.skillsVisual} aria-hidden="true">
                <span className={styles.skillsGlow} />
                <div className={styles.skillsObject}>
                  <Image
                    src="/images/grid-builder.png"
                    alt=""
                    width={736}
                    height={736}
                    sizes="(max-width: 620px) 68vw, (max-width: 820px) 30vw, 340px"
                    unoptimized
                    className={styles.skillsImage}
                  />
                </div>
              </div>
            </div>
            <div className={styles.skillGrid}>
              {skillGroups.map((group, index) => (
                <article className={styles.skillCard} key={group.label} data-scroll-reveal>
                  <div className={styles.skillCardTop}>
                    <span>0{index + 1}</span>
                    <span className={styles.skillRule} aria-hidden="true" />
                  </div>
                  <h3>{group.label}</h3>
                  <ul>
                    {group.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  <p>{group.evidence}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.backgroundSection} aria-labelledby="background-heading">
          <div className={styles.sectionShell}>
            <div className={styles.backgroundHeader}>
              <div className={styles.backgroundVisual} aria-hidden="true">
                <span className={styles.backgroundVisualGlow} />
                <Image
                  src="/images/chrome-paper-plane.png"
                  alt=""
                  width={600}
                  height={600}
                  sizes="(max-width: 620px) 26vw, 210px"
                  unoptimized
                  className={styles.backgroundPlane}
                />
              </div>
              <div className={styles.backgroundHeading}>
                <p className={styles.darkEyebrow}>06 / BACKGROUND</p>
                <h2 id="background-heading" className={styles.sectionTitle}>
                  Learning with<br />
                  <em>intention.</em>
                </h2>
              </div>
            </div>
            <div className={styles.backgroundGrid}>
              <article className={styles.backgroundBlock} data-scroll-reveal>
                <p className={styles.backgroundLabel}>EDUCATION</p>
                <h3>{profile.degree}</h3>
                <p>{profile.college}</p>
                <p>Bhopal&nbsp; / &nbsp;{profile.educationDates}</p>
              </article>
              <article className={styles.backgroundBlock} data-scroll-reveal>
                <p className={styles.backgroundLabel}>CERTIFICATIONS</p>
                <ul>
                  {credentials.certifications.map((credential) => <li key={credential}>{credential}</li>)}
                </ul>
              </article>
              <article className={styles.backgroundBlock} data-scroll-reveal>
                <p className={styles.backgroundLabel}>ACHIEVEMENTS</p>
                <ul>
                  {credentials.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.directionSection} aria-labelledby="direction-heading">
          <div className={styles.sectionShell}>
            <p className={styles.eyebrow}>07 / WHERE I’M HEADED</p>
            <div className={styles.directionGrid}>
              <h2 id="direction-heading" className={styles.directionTitle}>
                Make the useful<br />
                <em>feel intuitive.</em>
              </h2>
              <div className={styles.directionCopy}>
                <p>
                  I want to grow into a product-minded engineer: someone who can move between problem-solving,
                  interface design, and development with care for the people on the other side of the screen.
                </p>
                <p>
                  Right now, that means staying curious, learning the fundamentals, and looking for good people to
                  build with.
                </p>
                <a className={styles.primaryButton} href="#contact">
                  Start a conversation <span aria-hidden="true">↘</span>
                </a>
              </div>
            </div>
            <div className={styles.directionFoot}>
              <span>OPEN TO WORK</span>
              <span>COLLABORATION</span>
              <span>MEANINGFUL CONNECTIONS</span>
            </div>
          </div>
        </section>

        <footer id="contact" className={styles.contactSection} aria-labelledby="contact-heading">
          <div className={styles.sectionShell}>
            <p className={styles.eyebrow}>08 / GET IN TOUCH</p>
            <div className={styles.contactGrid}>
              <div>
                <h2 id="contact-heading" className={styles.contactTitle}>
                  Have a good<br />
                  <em>problem to solve?</em>
                </h2>
                <p className={styles.contactDescription}>
                  I’m open to work, opportunities, collaborations, and making meaningful professional connections.
                </p>
                <a className={styles.contactEmail} href={`mailto:${profile.email}`}>
                  {profile.email} <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div className={styles.socialPanel}>
                <p>FIND ME ELSEWHERE</p>
                {socialLinks.map((link, index) => (
                  <a href={link.href} target="_blank" rel="noreferrer" key={link.label}>
                    <span className={styles.socialNumber}>0{index + 1}</span>
                    <span>{link.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </div>
            <div className={styles.footerBar}>
              <span>© 2026 NIHIT NIGAM</span>
              <span>FROM SIGNAL TO SHAPE</span>
              <a href="#top">BACK TO TOP ↑</a>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
