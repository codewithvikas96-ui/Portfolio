import { Assistant } from "@/components/assistant";
import { BootSequence } from "@/components/boot-sequence";
import { DeveloperTerminal } from "@/components/developer-terminal";
import { HeroIdentity } from "@/components/hero-identity";
import { NetworkPanel } from "@/components/network-panel";
import { ProjectVault } from "@/components/project-vault";
import { ScrollAnimation } from "@/components/scroll-animation";
import { EvaluationSection } from "@/components/evaluation-section";
import portfolio from "@/data/portfolio.json";

const { profile, projects } = portfolio;

export default function Home() {
  return (
    <>
      <BootSequence />
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header" id="top">
        <div className="shell header-inner">
          <a className="wordmark" href="#top" aria-label={profile.name + ", home"}>
            <span className="monogram" aria-hidden="true">&gt;_</span>
            <span>{profile.name}</span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#work">Projects</a>
            <a href="#about">About</a>
            <a href="#assistant">Assistant</a>
            <a className="nav-contact" href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="shell hero" aria-labelledby="hero-heading">
          <HeroIdentity profile={profile} />
          <NetworkPanel />
        </section>

        <ProjectVault projects={projects} />
        <EvaluationSection />

        <section className="about section-space" id="about" aria-labelledby="about-heading" data-scroll-section>
          <div className="shell about-layout">
            <div>
              <h2 id="about-heading" data-scroll-heading>Developer profile</h2>
              <p className="about-intro">{profile.bio[0]}</p>
              <p>{profile.bio[1]}</p>
            </div>
            <dl className="about-facts">
              <div><dt>Education</dt><dd>{profile.degree}<br /><span>{profile.school} · {profile.graduation}</span></dd></div>
              <div><dt>Core tools</dt><dd><ul className="tags profile-tags" aria-label="Core technologies">{profile.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul></dd></div>
              <div><dt>Achievement</dt><dd>{profile.achievement}<br /><span>{profile.achievementSummary}</span></dd></div>
            </dl>
          </div>
        </section>

        <Assistant />
        <DeveloperTerminal profile={profile} projectNames={projects.map((project) => project.name)} />

        <section className="shell section-space contact" id="contact" aria-labelledby="contact-heading" data-scroll-section>
          <div>
            <h2 id="contact-heading" data-scroll-heading>Get in touch</h2>
            <a className="contact-email" href={"mailto:" + profile.email}>{profile.email}</a>
          </div>
          <div className="contact-actions">
            <a className="button button-outline" href={profile.linkedin}>LinkedIn</a>
            <a className="button button-outline" href={profile.github}>GitHub</a>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="shell footer-inner">
          <span>{profile.name}</span>
          <a href="#top">Back to top</a>
        </div>
      </footer>
      <ScrollAnimation />
    </>
  );
}
