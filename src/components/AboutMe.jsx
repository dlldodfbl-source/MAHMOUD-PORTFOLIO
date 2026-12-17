import { useLayoutEffect, useRef, useState } from "react";
import portraitUrl from '../assets/mahmoud-img.png.jpeg';
import { Link } from "react-router-dom";
import { SiReact, SiNextdotjs, SiHtml5, SiDotnet, SiTypescript, SiFramer } from "react-icons/si";
import { DiMsqlServer } from "react-icons/di";
import "../styles/AboutMe.css";

const tech = {
  react: { name: "React", Logo: SiReact, color: "#61DAFB" },
  next: { name: "Next.js", Logo: SiNextdotjs, color: "#EDF2F4" },
  html: { name: "HTML", Logo: SiHtml5, color: "#F17950" },
  css: { name: "CSS", color: "#80A8FF", mark: "CSS" },
  motion: { name: "Framer Motion", Logo: SiFramer, color: "#E1C9FA" },
  dotnet: { name: "ASP.NET Core", Logo: SiDotnet, color: "#BDA8FF" },
  sql: { name: "SQL Server", Logo: DiMsqlServer, color: "#F49C9C" },
  ef: { name: "EF Core", mark: "EF", color: "#BDA8FF" },
  ts: { name: "TypeScript", Logo: SiTypescript, color: "#7DBAFF" },
  csharp: { name: "C#", mark: "C#", color: "#BDA8FF" },
  shopify: { name: "Shopify", mark: "S", color: "#A7D68B" },
  postgres: { name: "PostgreSQL", mark: "PG", color: "#8DC7EF" },
  redis: { name: "Redis", mark: "R", color: "#F49C9C" },
  docker: { name: "Docker", mark: "D", color: "#7DBAFF" },
};

// These are illustrative choices, not a claim of mastery or a mandatory stack.
const projects = [
  { id: "websites", name: "Business websites", type: "01", subtitle: "Company websites, landing pages & personal brands.", stack: ["next", "react", "html", "css", "motion"], accent: "#B4D6DC" },
  { id: "commerce", name: "E-commerce", type: "02", subtitle: "Online stores, catalogs & checkout experiences.", stack: ["react", "dotnet", "sql", "ef"], alternative: ["shopify"], accent: "#DFC6A6" },
  { id: "dashboards", name: "Admin dashboards", type: "03", subtitle: "Business operations, reporting & internal tools.", stack: ["react", "ts", "csharp", "dotnet", "sql"], accent: "#ADC5ED" },
  { id: "saas", name: "SaaS products", type: "04", subtitle: "Subscription platforms, portals & digital products.", stack: ["next", "ts", "dotnet", "postgres"], optional: ["redis", "docker"], accent: "#B7D6BD" },
];

function TechItem({ id, index }) {
  const { name, Logo, color, mark } = tech[id];
  return <li className="about-tech-item" style={{ "--tech-color": color, "--tech-index": index }}>
    <span className="about-tech-symbol" aria-hidden="true">{Logo ? <Logo /> : <b>{mark}</b>}</span>
    <span>{name}</span>
  </li>;
}

function ProjectExamples() {
  return projects.map((project) => (
    <article key={project.id} className={`about-project-example about-project-${project.id}`}
      data-about-reveal={project.id}
      style={{ "--project-accent": project.accent }}>
      <div className="about-project-number"><span>{project.type}</span><i aria-hidden="true" /></div>
      <h3>{project.name}</h3>
      <p>{project.subtitle}</p>
      <span className="about-stack-label">EXAMPLE TECHNOLOGIES</span>
      <ul className="about-tech-list">{project.stack.map((id, i) => <TechItem key={id} id={id} index={i} />)}</ul>
      {project.alternative && <div className="about-stack-option"><span>MANAGED ALTERNATIVE</span><ul className="about-tech-list">{project.alternative.map((id, i) => <TechItem key={id} id={id} index={i + project.stack.length} />)}</ul></div>}
      {project.optional && <div className="about-stack-option"><span>WHEN NEEDED</span><ul className="about-tech-list">{project.optional.map((id, i) => <TechItem key={id} id={id} index={i + project.stack.length} />)}</ul></div>}
    </article>
  ));
}

function Portrait() {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <figure className="about-integrated-portrait" data-about-reveal="integrated-portrait">
      <div className="about-portrait-frame">
        <div className="about-portrait-mask">
          {portraitUrl && !imageFailed ? <img src={portraitUrl} alt="Mahmoud Ahmed working on a laptop" loading="lazy" decoding="async" onError={() => setImageFailed(true)} /> : <div className="about-portrait-fallback" role="img" aria-label="Portrait unavailable"><svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="23" r="11"/><path d="M12 55v-3a20 20 0 0 1 40 0v3"/></svg></div>}
          <div className="about-photo-slices" aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <span key={index} style={{ "--slice": index }} />)}</div>
          <span className="about-photo-scan" aria-hidden="true" />
        </div>
        <svg className="about-portrait-outline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 13V0H16M84 0H100V13M100 87V100H84M16 100H0V87" /></svg>
      </div>
    </figure>
  );
}

function AboutMe() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof Element.prototype.animate !== "function") return;

    const inner = section.querySelector(".about-integrated-inner");
    const grid = section.querySelector(".about-project-grid");
    const items = [...section.querySelectorAll("[data-about-reveal]")];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 851px)");
    const narrow = window.matchMedia("(max-width: 500px)");
    const groups = [];
    let frame = null;
    let disposed = false;
    let nearby = true;
    let configured = false;
    const clamp = n => Math.max(0, Math.min(1, n));

    // Read only stable layout anchors. Animated transforms must never feed
    // back into the scroll calculation. Desktop panels share one timeline.
    function getBounds(node, innerRect, gridRect) {
      if (node.parentElement === grid) {
        if (desktop.matches) return { top: gridRect.top, bottom: gridRect.bottom };
        const top = gridRect.top + node.offsetTop;
        return { top, bottom: top + node.offsetHeight };
      }
      const top = innerRect.top + node.offsetTop;
      return { top, bottom: top + node.offsetHeight };
    }

    function update() {
      frame = null;
      if (disposed || !groups.length) return;
      const viewport = window.visualViewport;
      const height = viewport?.height || window.innerHeight;
      const offset = viewport?.offsetTop || 0;
      if (!height) return;
      const innerRect = inner.getBoundingClientRect();
      const gridRect = grid.getBoundingClientRect();

      // offsetTop/offsetHeight can flush style. Read every anchor before
      // scrubbing any Web Animation currentTime.
      const bounds = groups.map(group => getBounds(group.node, innerRect, gridRect));
      groups.forEach((group, index) => {
        const { top, bottom } = bounds[index];
        const isGrid = group.node.parentElement === grid;
        // Use most of the visible travel for the main assembly, not just
        // the small strip at the bottom of the screen.
        const entryEnd = isGrid ? (desktop.matches ? .23 : .43) : .50;
        const exitEnd = isGrid ? .33 : .20;
        const entering = clamp((height * .99 - (top - offset)) / (height * (.99 - entryEnd)));
        const leaving = clamp(((bottom - offset) - height * .01) / (height * (exitEnd - .01)));
        let progress = Math.min(entering, leaving);

        // A keyboard user must always be able to see the focused control.
        if (group.node.contains(document.activeElement) && document.activeElement !== document.body) {
          progress = 1;
        }
        if (Math.abs(progress - group.progress) < .0001) return;
        group.progress = progress;
        group.effects.forEach(effect => {
          const time = clamp((progress - effect.from) / (effect.to - effect.from)) * 1000;
          if (time === effect.time) return;
          effect.animation.currentTime = time;
          effect.time = time;
        });
      });
    }

    function schedule() {
      if (!disposed && nearby && !document.hidden && frame === null) frame = requestAnimationFrame(update);
    }

    function reset() {
      groups.forEach(group => group.effects.forEach(({ animation }) => animation.cancel()));
      groups.length = 0;
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    }

    function configure() {
      configured = true;
      reset();
      section.classList.toggle("about-motion", !reduced.matches);
      if (reduced.matches) return;

      items.forEach(node => {
        const group = { node, progress: -1, effects: [] };
        const add = (target, keyframes, from = 0, to = 1, easing = "linear") => {
          if (!target) return;
          const animation = target.animate(keyframes, { duration: 1000, fill: "both", easing });
          animation.pause();
          animation.currentTime = 0;
          group.effects.push({ animation, from, to, time: 0 });
        };

        if (node.matches(".about-stack-heading")) {
          node.querySelectorAll("h2 b").forEach((text, index) => {
            add(text, [
              { transform: "translateY(125%) skewY(9deg)", opacity: .15 },
              { transform: "none", opacity: 1 },
            ], index * .10, .84 + index * .12, "cubic-bezier(.35,0,.35,1)");
          });
          add(node.querySelector(".about-micro"), [
            { clipPath: "inset(0 100% 0 0)", opacity: 0 },
            { clipPath: "inset(0 0% 0 0)", opacity: 1 },
          ], 0, .65);
          add(node.querySelector("p"), [
            { opacity: 0, transform: "translateX(32px)", clipPath: "inset(0 0 100% 0)" },
            { opacity: 1, transform: "none", clipPath: "inset(0)" },
          ], .12, 1);

        } else if (node.matches(".about-integrated-portrait")) {
          add(node.querySelector(".about-portrait-frame"), [
            { transform: "translateY(55px) scale(.76)", opacity: .3 },
            { transform: "translateY(8px) scale(.96)", opacity: 1, offset: .65 },
            { transform: "none", opacity: 1 },
          ], 0, .96);
          add(node.querySelector(".about-portrait-mask"), [
            { clipPath: "inset(5% 43% 5% 43% round 6px)" },
            { clipPath: "inset(2% 14% 2% 14% round 6px)", offset: .55 },
            { clipPath: "inset(0 round 6px)" },
          ], .04, .94);
          node.querySelectorAll(".about-photo-slices span").forEach((slice, i) => {
            add(slice, [
              { transform: "scaleY(1)" },
              { transform: "scaleY(0)" },
            ], .10 + i * .045, .72 + i * .045);
          });
          add(node.querySelector("img"), [
            { transform: "scale(1.24) translateY(4%)", filter: "grayscale(1) contrast(1.15)", offset: 0 },
            { transform: "scale(1.10)", filter: "grayscale(.85) contrast(1.05)", offset: .48 },
            { transform: "scale(1)", filter: "none", offset: 1 },
          ], .03, 1);
          add(node.querySelector(".about-photo-scan"), [
            { transform: "translateX(-120%)", opacity: 0, offset: 0 },
            { opacity: 1, offset: .26 },
            { opacity: .85, offset: .72 },
            { transform: "translateX(120%)", opacity: 0, offset: 1 },
          ], .18, .96);
          add(node.querySelector(".about-portrait-outline path"), [
            { strokeDashoffset: 1 }, { strokeDashoffset: 0 },
          ], .10, .98);

        } else if (node.matches(".about-project-example")) {
          const left = node.matches(".about-project-websites,.about-project-commerce");
          const lower = node.matches(".about-project-commerce,.about-project-saas");
          const direction = left ? -1 : 1;
          const x = narrow.matches ? 0 : direction * (desktop.matches ? 115 : 48);
          const y = narrow.matches ? 65 : lower ? 74 : -38;
          const delay = desktop.matches ? (lower ? .14 : .03) + (left ? 0 : .04) : 0;
          const angle = narrow.matches ? 0 : direction * 5;
          add(node, [
            { opacity: 0, transform: `translate3d(${x}px,${y}px,0) scale(.82) rotate(${angle}deg)`, clipPath: "inset(8% 18% 8% 18% round 10px)", offset: 0 },
            { opacity: .74, transform: `translate3d(${x * .40}px,${y * .40}px,0) scale(.93) rotate(${angle * .45}deg)`, clipPath: "inset(0 5% 0 5% round 10px)", offset: .62 },
            { opacity: 1, transform: "none", clipPath: "inset(0 round 10px)", offset: 1 },
          ], delay, .96, "linear");
          add(node.querySelector(".about-project-number i"), [
            { transform: "scaleX(0)" }, { transform: "scaleX(1)" },
          ], delay + .12, .88);
          add(node.querySelector("h3"), [
            { clipPath: "inset(0 100% 0 0)", transform: "translateY(12px)" },
            { clipPath: "inset(0)", transform: "none" },
          ], delay + .14, .85);
          node.querySelectorAll(".about-tech-item").forEach((item, i, icons) => {
            const stagger = i / Math.max(1, icons.length - 1) * .23;
            add(item, [
              { opacity: 0, transform: `translate3d(${direction * 17}px,24px,0) scale(.65)`, offset: 0 },
              { opacity: 1, transform: "translateY(-3px) scale(1.06)", offset: .77 },
              { opacity: 1, transform: "none", offset: 1 },
            ], .25 + delay * .35 + stagger, .74 + stagger);
          });
        } else {
          add(node, [
            { opacity: 0, transform: "translateY(26px)", clipPath: "inset(0 0 100% 0)" },
            { opacity: 1, transform: "none", clipPath: "inset(0)" },
          ], 0, 1);
        }
        groups.push(group);
      });

      // Set exact scroll state before the browser paints (also on route revisit).
      update();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      if (!configured && entry.isIntersecting) configure();
      // Paint the clamped exit state once, then stop handling distant scrolls.
      nearby = true;
      schedule();
      nearby = entry.isIntersecting;
    }, { rootMargin: '150px 0px' });
    visibility.observe(section);
    // Capture scroll events from nested scroll containers as well as the page.
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule, { passive: true });
    section.addEventListener("focusin", schedule);
    section.addEventListener("focusout", schedule);
    [reduced, desktop, narrow].forEach(query => query.addEventListener("change", configure));
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
    observer?.observe(inner);
    observer?.observe(grid);
    document.fonts?.ready.then(schedule);

    return () => {
      disposed = true;
      visibility.disconnect();
      observer?.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      section.removeEventListener("focusin", schedule);
      section.removeEventListener("focusout", schedule);
      [reduced, desktop, narrow].forEach(query => query.removeEventListener("change", configure));
      reset();
      section.classList.remove("about-motion");
    };
  }, []);

  return (
    <section id="about" className="about-me" ref={sectionRef} aria-labelledby="about-title">
      <div className="about-integrated-inner">
        <header className="about-stack-heading" data-about-reveal="integrated-heading">
          <div>
            <span className="about-micro">PROJECT FIRST / TECHNOLOGY SECOND</span>
            <h2 id="about-title"><span><b>EVERY PROJECT</b></span><span><b>NEEDS ITS OWN STACK.</b></span></h2>
          </div>
          <p>Different products need different decisions. I choose the technologies around the business, the users and the way the product needs to grow.</p>
        </header>
        <div className="about-project-grid">
          <Portrait />
          <ProjectExamples />
        </div>
        <footer className="about-integrated-footer" data-about-reveal="integrated-footer">
          <div className="about-stack-note">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>
            <p><strong>Examples, not fixed formulas.</strong> Every project starts with a careful study of its requirements, users, budget and long-term goals. The right architecture and technologies follow from that analysis.</p>
          </div>
          <Link className="about-cover-link" to="/contact">LET'S BUILD SOMETHING <span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 9h8m-8 3h5"/></svg></span></Link>
        </footer>
      </div>
    </section>
  );
}

export default AboutMe;
