import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Crosshair, Download, Github, GraduationCap, Linkedin, Mail, Menu, X } from 'lucide-react'
import { motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Lab from './Lab'
import { certifications, experience, filters, links, selectProjects, skills, type Filter, type Project } from './content'

const Scene = lazy(async () => ({ default: (await import('./scenes')).Scene }))
const HeroModel = lazy(async () => ({ default: (await import('./scenes')).HeroModel }))
const ProjectModel = lazy(async () => ({ default: (await import('./scenes')).ProjectModel }))
const OrbitSkills = lazy(async () => ({ default: (await import('./scenes')).OrbitSkills }))

const sections = [['Work', 'projects'], ['Lab', 'lab'], ['About', 'about'], ['Experience', 'experience']] as const

function Brand() {
  return <a className="brand" href="#top" aria-label="Syed Abdullah Faisal — home">
    <svg viewBox="0 0 30 30" fill="none" aria-hidden="true"><path d="M15 1v28M1 15h28M15 4l11 11-11 11L4 15z" stroke="currentColor"/><circle cx="15" cy="15" r="3" fill="currentColor"/></svg>
    <span>SA<span className="brand-slash">/</span>F<span className="brand-dot">.</span></span>
  </a>
}

function Header() {
  const [open, setOpen] = useState(false)
  return <header className="header">
    <div className="header-inner shell">
      <Brand/>
      <nav aria-label="Primary" className={open ? 'nav is-open' : 'nav'} id="primary-navigation">
        {sections.map(([name, id]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{name}</a>)}
        <a className="mobile-contact" href="#contact" onClick={() => setOpen(false)}>Contact</a>
      </nav>
      <a className="header-contact mono" href="#contact">GET IN TOUCH <ArrowUpRight size={14}/></a>
      <button type="button" className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-controls="primary-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    </div>
  </header>
}

function Starfield() {
  return <div className="starfield" aria-hidden="true">{Array.from({ length: 74 }, (_, i) => <i key={i} style={{
    left: `${(i * 113.23 + 17) % 100}%`, top: `${(i * 39.71 + 5) % 100}%`, opacity: 0.17 + (i % 7) * 0.09, width: i % 11 === 0 ? 2 : 1,
  }}/>)}</div>
}

function HeroArtwork() {
  const fallback = <svg className="hero-fallback" viewBox="0 0 600 600" aria-hidden="true">
    <defs><radialGradient id="core-gradient"><stop stopColor="#b07bff" stopOpacity=".7"/><stop offset="1" stopColor="#281848" stopOpacity=".1"/></radialGradient></defs>
    <circle cx="300" cy="300" r="130" fill="url(#core-gradient)" stroke="#af88ff" />
    <g fill="none" stroke="#ad85fa" transform="rotate(-26 300 300)">
      {[36, 63, 95, 130].map((r) => <ellipse key={r} cx="300" cy="300" rx={r} ry="130" opacity=".5"/>)}
      {[47, 88, 116].map((r) => <ellipse key={r} cx="300" cy="300" rx="130" ry={r} opacity=".5"/>)}
      {[162, 185, 220, 247].map((r, i) => <ellipse key={r} cx="300" cy="300" rx={r} ry={42 + i * 22} opacity={0.8 - i * 0.12}/>)}
      <circle cx="300" cy="300" r="247" strokeDasharray="2 9" opacity=".43"/>
    </g>
  </svg>
  return <div className="hero-art" aria-hidden="true">
    <div className="art-axes"><span/><span/></div>
    <span className="hero-cross hc-nw">+</span><span className="hero-cross hc-ne">+</span><span className="hero-cross hc-sw">+</span><span className="hero-cross hc-se">+</span>
    <Suspense fallback={fallback}><Scene kind="hero" staticOnSmall fallback={fallback}><HeroModel/></Scene></Suspense>
    <span className="art-index mono">FIG. 01 <b> / </b> ORBITAL STUDY</span>
    <span className="art-live mono"><span className="live-dot"/> ORBITAL MODEL</span>
  </div>
}

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion()
  return <motion.div className={className} initial={reduced ? false : { y: 14, opacity: 0.65 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.5 }}>{children}</motion.div>
}

function SectionHead({ number, label, first, accent, description }: { number: string; label: string; first: string; accent: string; description?: string }) {
  return <Reveal className="section-head">
    <div><span className="section-index mono"><span>{number} /</span> {label}</span><h2>{first} <em>{accent}</em></h2></div>
    {description && <p>{description}</p>}
  </Reveal>
}

function ProjectArt({ project, hero = false }: { project: Project; hero?: boolean }) {
  const fallback = <svg className="project-fallback" viewBox="0 0 320 160" fill="none" aria-hidden="true">
    <g stroke="currentColor">
      <path d="M55 85l107-53 104 53-106 56zM55 85v12l105 55 106-55V85M160 141v11" opacity=".65"/>
      <path d="M83 84l79-38 77 39-79 40zM107 85l54-26 53 25-55 28z" opacity=".65"/>
      {project.id === 'drive' ? <path d="M117 81v-25l48-22 43 23v24l-48 24zm0-25l43 23 48-22m-48 22v26M75 94v16m20-6v16m130-15v15m20-24v14" strokeWidth="2"/>
        : project.id === 'vision' ? <><ellipse cx="160" cy="74" rx="35" ry="25"/><ellipse cx="160" cy="74" rx="20" ry="14"/><path d="M160 39v70M113 74h94" opacity=".58"/></>
        : project.id === 'irrigation' ? <path d="M124 93V56m18 43V61m18 43V66m18 29V59m18 28V53" strokeWidth="3"/>
        : <path d="M157 105l-25-23-15-30m40 53l-10-37-6-28m16 65V40m0 65l15-38 9-25m-24 63l28-32 15-20" strokeWidth="2"/>}
    </g>
  </svg>
  return <div className={hero ? 'project-art modal-art' : 'project-art'} style={{ '--project-color': project.color } as CSSProperties} aria-hidden="true">
    <span className="project-art-code mono">CASE / {project.index}</span><span className="project-art-cross">+</span>
    <Suspense fallback={fallback}><Scene staticOnSmall fallback={fallback}><ProjectModel id={project.id} color={project.color}/></Scene></Suspense>
  </div>
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: (project: Project) => void }) {
  const reduced = useReducedMotion()
  return <motion.button type="button" className="project-card" onClick={() => onOpen(project)}
    onPointerMove={(event) => {
      if (reduced || event.pointerType !== 'mouse') return
      const box = event.currentTarget.getBoundingClientRect()
      event.currentTarget.style.setProperty('--tilt-x', `${((event.clientY - box.top) / box.height - 0.5) * -6}deg`)
      event.currentTarget.style.setProperty('--tilt-y', `${((event.clientX - box.left) / box.width - 0.5) * 7}deg`)
    }} onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty('--tilt-x')
      event.currentTarget.style.removeProperty('--tilt-y')
    }}>
    <ProjectArt project={project}/>
    <span className="project-copy">
      <span className="tagline mono">{project.category}</span>
      <span className="project-title">{project.title}<span className="project-arrow"><ArrowUpRight size={18}/></span></span>
      <span className="project-summary">{project.summary}</span>
    </span>
  </motion.button>
}

function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} aria-labelledby="project-dialog-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-inner">
      <button type="button" className="modal-close" aria-label="Close project details" onClick={onClose} autoFocus><X size={20}/></button>
      <ProjectArt project={project} hero/>
      <div className="dialog-copy">
        <span className="tagline mono">{project.category} / {project.period}</span>
        <h3 id="project-dialog-title">{project.title}</h3><p>{project.details}</p><p>{project.result}</p>
        <div className="tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
      </div>
    </div>
  </dialog>
}

function SkillsArtwork() {
  const fallback = <div className="skills-orb" aria-hidden="true"><i/><i/><i/></div>
  return <div className="skills-art" aria-hidden="true">
    <Suspense fallback={fallback}><Scene staticOnSmall fallback={fallback}><OrbitSkills/></Scene></Suspense>
    <span className="mono skills-mark sm-a">PYTHON</span><span className="mono skills-mark sm-b">C++</span>
    <span className="mono skills-mark sm-c">ARDUINO</span><span className="mono skills-mark sm-d">SIMULINK</span>
  </div>
}

function Pointer() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
    const move = (event: PointerEvent) => {
      if (!ref.current || !mq.matches || event.pointerType !== 'mouse') return
      ref.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      ref.current.dataset.visible = 'true'
      ref.current.dataset.action = String(event.target instanceof Element && !!event.target.closest('button, a, input'))
    }
    const hide = () => { if (ref.current) ref.current.dataset.visible = 'false' }
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', hide); window.removeEventListener('blur', hide) }
  }, [])
  return <div className="pointer" ref={ref} aria-hidden="true"><i/></div>
}

export default function App() {
  const [filter, setFilter] = useState<Filter>('All work')
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => setLoading(false), 620)
    return () => window.clearTimeout(timer)
  }, [loading])

  return <MotionConfig reducedMotion="user">
    <a className="skip" href="#main">Skip to content</a>
    <div className={loading ? 'boot' : 'boot is-ready'} aria-hidden="true"><Crosshair size={30}/><span className="mono">INITIALIZING PORTFOLIO</span><i/></div>
    <Pointer/>
    <Header/>
    <main id="main">
      <section className="hero" id="top" aria-labelledby="hero-title">
        <Starfield/>
        <div className="shell hero-shell">
          <div className="hero-main">
            <div className="hero-copy">
              <div className="hero-eyebrow mono"><span/> ELECTRICAL ENGINEERING PORTFOLIO</div>
              <h1 id="hero-title"><span className="sr-only">Syed Abdullah Faisal</span><span aria-hidden="true">Abdullah<br/><em>Faisal.</em></span></h1>
              <p>I’m Syed Abdullah Faisal, an electrical engineering student at the University of Waterloo. I build robots, embedded systems, and the software that controls them.</p>
              <div className="hero-actions">
                <a className="primary-btn" href="#projects">Explore my work <ArrowDown size={16}/></a>
                <a className="secondary-btn" href={links.resume} download>Download résumé <Download size={15}/></a>
              </div>
            </div>
            <HeroArtwork/>
          </div>
          <div className="hero-meta mono"><span><Crosshair size={14}/> WATERLOO, ON</span><span>ROBOTICS <b>·</b> EMBEDDED SYSTEMS <b>·</b> CONTROL</span><a href="#projects">SCROLL TO EXPLORE <ArrowDown size={12}/></a></div>
        </div>
      </section>

      <section className="section shell" id="projects" aria-label="Projects">
        <SectionHead number="01" label="PROJECT INDEX" first="Selected" accent="work." description="Competition robots, computer vision, and embedded systems projects."/>
        <div className="filter-row" role="group" aria-label="Filter projects">
          {filters.map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item}>{item}</button>)}
        </div>
        <div className="project-grid">{selectProjects(filter).map((item) => <ProjectCard key={item.id} project={item} onOpen={setProject}/>)}</div>
      </section>

      <section className="section lab-section" id="lab" aria-label="Simulation lab">
        <div className="shell">
          <SectionHead number="02" label="INTERACTIVE EXPERIMENTS" first="Simulation" accent="lab." description="Three interactive models of control, interference, and collective motion. Change the parameters to see how each system responds."/>
          <Lab/>
        </div>
      </section>

      <section className="section shell" id="about" aria-label="About">
        <SectionHead number="03" label="ABOUT" first="Engineer in" accent="training."/>
        <div className="about-grid">
          <Reveal className="about-copy">
            <p>I study Honours Electrical Engineering at the University of Waterloo. In VEX robotics, I programmed autonomous routines and used PID control and odometry to guide competition robots.</p>
            <p>Teaching is another way I get to build. At UTech Digital Education and through my high school’s Arduino Robotics Club, I taught students to connect code with electronics through hands-on projects.</p>
            <div className="about-stats">
              <div><strong>14+</strong><span>Competition robots</span></div>
              <div><strong>250+</strong><span>Students taught at UTech</span></div>
              <div><strong>35+</strong><span>Robotics club students</span></div>
            </div>
          </Reveal>
          <Reveal className="education">
            <GraduationCap size={27}/><span className="mono technical">EDUCATION / WATERLOO, ON</span>
            <h3>University of Waterloo</h3><p>Honours Electrical Engineering</p><span className="mono grad-date">EXPECTED GRADUATION / 2031</span>
          </Reveal>
        </div>
      </section>

      <section className="section shell" id="experience" aria-label="Experience">
        <SectionHead number="04" label="EXPERIENCE" first="Work &" accent="leadership."/>
        <div className="timeline">
          {experience.map((item) => <Reveal className="timeline-row" key={item.role}>
            <span className="mono timeline-date">{item.date}</span>
            <div><h3>{item.role} {item.incoming && <span className="mono status-pill">INCOMING</span>}</h3><p>{item.place}</p></div>
            <p>{item.description}</p>
          </Reveal>)}
        </div>
      </section>

      <section className="section shell skills-section" id="skills" aria-label="Skills and certifications">
        <SectionHead number="05" label="TOOLS & TECHNIQUES" first="Technical" accent="toolkit."/>
        <div className="skills-grid">
          <SkillsArtwork/>
          <div className="skills-list">
            {skills.map((group) => <div key={group.title}><h3>{group.title}</h3><div className="tags">{group.items.map((item) => <span key={item}>{item}</span>)}</div></div>)}
            <div><h3>Certifications</h3><div className="tags">{certifications.map((item) => <span key={item}>{item}</span>)}</div></div>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact" aria-label="Contact">
        <div className="shell">
          <SectionHead number="06" label="CONTACT" first="Let’s" accent="talk." description="Get in touch about robotics, embedded systems, or engineering projects."/>
          <a className="email-link" href={links.email}>a39faisa@uwaterloo.ca <ArrowUpRight/></a>
          <div className="socials">
            <a href={links.email}><Mail size={16}/> Email <ArrowUpRight size={13}/></a>
            <a href={links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/> LinkedIn <ArrowUpRight size={13}/></a>
            <a href={links.github} target="_blank" rel="noreferrer"><Github size={16}/> GitHub <ArrowUpRight size={13}/></a>
            <a href={links.resume} download><Download size={16}/> Résumé <ArrowRight size={13}/></a>
          </div>
        </div>
      </section>
    </main>
    <footer className="shell footer"><Brand/><span className="mono">SYED ABDULLAH FAISAL</span><a className="mono" href="#top">BACK TO TOP <ArrowUp size={13}/></a></footer>
    {project && <ProjectDialog project={project} onClose={() => setProject(null)}/>}
  </MotionConfig>
}
