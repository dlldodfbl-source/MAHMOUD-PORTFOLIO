import { memo, useEffect, useId, useRef, useState } from "react";
import "../styles/ProjectsShowcase.css";

/* All artwork is live SVG: no images, no animation dependencies. */
function Scene({name, children}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const paint = key => `url(#${id}-${key})`;
  return <svg className={`service-scene scene-${name}`} viewBox="0 0 480 390" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--art-high)"/><stop offset="1" stopColor="var(--art-low)"/></linearGradient>
      <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--art-edge)"/><stop offset="1" stopColor="var(--art-shadow)"/></linearGradient>
      <linearGradient id={`${id}-accent`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--art-bright)"/><stop offset="1" stopColor="var(--card-accent)"/></linearGradient>
      <radialGradient id={`${id}-halo`}><stop stopColor="var(--card-accent)" stopOpacity=".22"/><stop offset="1" stopColor="var(--card-accent)" stopOpacity="0"/></radialGradient>
      <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="white" stopOpacity=".5"/><stop offset="1" stopColor="var(--card-accent)" stopOpacity=".08"/></linearGradient>
      <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="9" stdDeviation="5" floodColor="#070a0c" floodOpacity=".22"/></filter>
    </defs>
    <ellipse cx="240" cy="215" rx="215" ry="172" fill={paint('halo')}/>
    <g className="art-orbits"><circle cx="240" cy="190" r="170"/><circle cx="240" cy="190" r="139" strokeDasharray="3 7"/><path d="M45 190H435M240 14V365" strokeDasharray="2 9" opacity=".4"/></g>
    {children(paint)}
  </svg>;
}
function Part({step=0, className="", children}) {return <g className={`art-enter ${className}`} style={{"--step":step}}>{children}</g>}
function WindowFrame({x=0,y=0,w=270,h=180,paint, dark=false}) {
  return <g>
    <rect x={x+4} y={y+7} width={w} height={h} rx="10" fill={paint('side')}/>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={dark?'#202831':paint('face')} className="art-outline"/>
    <path d={`M${x} ${y+27}h${w}`} className="art-rule"/>
    {[0,1,2].map(i=><circle key={i} cx={x+13+i*10} cy={y+13} r="2.5" fill={i===0?'var(--card-accent)':'var(--art-edge)'}/>) }
    {w>120 && <rect x={x+w*.37} y={y+9} width={w*.35} height="7" rx="3.5" fill="var(--art-edge)" opacity=".45"/>}
  </g>;
}
function GlassBase({paint, y=306}) {return <g><path d={`M75 ${y} 262 ${y-43} 426 ${y-3} 239 ${y+44}Z`} fill={paint('glass')} stroke="var(--art-edge)"/><path d={`M75 ${y}v8l164 44 187-47v-8l-187 47Z`} fill={paint('side')} opacity=".8"/><path d={`M91 ${y+5} 239 ${y+44} 412 ${y+1}`} stroke="var(--card-accent)" strokeWidth="2"/></g>}
function CodeText({x,y,lines,step=0}) {return <g>{lines.map((line,i)=><text key={i} x={x} y={y+i*14} className="art-code art-type" style={{"--step":step+i}} fill={i%2===0?'#dbeaf0':'var(--art-bright)'}>{line}</text>)}</g>}
function Callout({x,y,tx,ty,label}) {return <g className="art-callout"><path d={`M${x} ${y}L${tx} ${ty}h18`} stroke="var(--card-accent)" strokeWidth="1"/><circle cx={x} cy={y} r="3" fill="var(--card-accent)"/><text x={tx+20} y={ty+3}>{label}</text></g>}
function WebsiteScene(){return <Scene name="website">{paint=><>
  <Part step={0}><GlassBase paint={paint}/></Part>
  <Part step={1} className="art-depth"><g transform="translate(126 44) skewY(-5)" filter={paint('shadow')}><WindowFrame paint={paint} w={285} h={207}/><g transform="translate(0 0)">
    <Part step={2}><rect x="16" y="43" width="253" height="91" rx="6" fill={paint('side')}/><path d="M143 127l33-35 20 17 30-42 37 60Z" fill={paint('accent')} opacity=".8"/><circle cx="239" cy="64" r="10" fill="var(--art-bright)"/><rect x="28" y="58" width="94" height="7" rx="3" fill="#f2eee8"/><rect x="28" y="72" width="70" height="5" rx="2" fill="#e2ded5" opacity=".7"/><rect x="28" y="96" width="63" height="17" rx="5" fill={paint('accent')}/></Part>
    <Part step={3}>{[0,1,2].map(i=><g key={i}><rect x={16+i*86} y="148" width="80" height="44" rx="5" fill="var(--art-low)" stroke="var(--art-edge)"/><rect x={23+i*86} y="155" width="28" height="18" rx="3" fill={paint('accent')} opacity=".55"/><path d={`M${56+i*86} 160h30m-30 8h22m-63 12h63`} className="art-rule"/></g>)}</Part>
  </g></g></Part>
  <Part step={3}><g transform="translate(48 110) rotate(8)" filter={paint('shadow')}><WindowFrame paint={paint} w={105} h={156}/><rect x="10" y="38" width="85" height="56" rx="5" fill={paint('side')}/><path d="M15 88l27-27 19 16 15-23 15 34Z" fill={paint('accent')}/><path d="M13 108h75m-75 11h56" className="art-rule"/><rect x="13" y="130" width="49" height="13" rx="4" fill={paint('accent')}/></g></Part>
  <Part step={4}><g transform="translate(106 184) rotate(5)" filter={paint('shadow')}><WindowFrame paint={paint} w={59} h={111}/><rect x="6" y="35" width="47" height="35" rx="4" fill={paint('accent')} opacity=".7"/><path d="M9 79h39m-39 9h28" className="art-rule"/><rect x="9" y="95" width="32" height="9" rx="3" fill={paint('accent')}/></g></Part>
  <Part step={5}><g filter={paint('shadow')}><rect x="181" y="244" width="250" height="117" rx="11" fill="#1c252c" stroke="var(--art-edge)"/><path d="M181 269h250" stroke="#53606a"/><text x="195" y="260" className="art-micro" fill="#e3e8e8">src / Website.jsx</text><circle cx="416" cy="256" r="3" fill="var(--art-bright)"/><CodeText x={195} y={286} step={5} lines={['const Website = () => (','  <main className="site">','    <Hero /> <Products />','  </main>',' );']}/><path className="art-code-caret" d="M213 336v12" stroke="var(--art-bright)" strokeWidth="2"/></g></Part>
  <Part step={5}><rect x="300" y="140" width="100" height="51" rx="3" className="art-selection"/><path className="art-cursor" d="m393 170 7 31 7-12 13-3Z" fill={paint('accent')} stroke="var(--art-high)" strokeWidth="1.5"/></Part>
  <Part step={6}><Callout x={144} y={75} tx={42} ty={35} label="RESPONSIVE"/></Part>
</>}</Scene>}
function DashboardScene(){return <Scene name="dashboard">{paint=><>
  <Part step={0}><GlassBase paint={paint} y={306}/></Part>
  <Part step={1}><g transform="translate(65 48) skewY(-3)" filter={paint('shadow')}><WindowFrame paint={paint} w={340} h={245}/><rect x="0" y="28" width="54" height="216" rx="5" fill="#20282d"/>{[0,1,2,3,4].map(i=><g key={i}><rect x="12" y={42+i*32} width="30" height="24" rx="5" fill={i===0?paint('accent'):'#38434a'}/><path d={`M20 ${54+i*32}h14m-7-5v10`} stroke="#e9e6de" strokeWidth="1.3"/></g>)}<text x="71" y="49" className="art-label">Business overview</text><rect x="72" y="65" width="250" height="111" rx="8" fill="var(--art-low)" stroke="var(--art-edge)"/><path d="M84 88h225m-225 25h225m-225 25h225m-225 25h225" className="art-rule" opacity=".4"/><path d="M84 157 118 132 149 144 184 109 215 121 251 86 278 102 309 76V165H84Z" fill={paint('accent')} opacity=".17"/><path pathLength="1" d="M84 157 118 132 149 144 184 109 215 121 251 86 278 102 309 76" className="art-draw art-chart" style={{'--step':4}}/><g className="art-bars">{[20,32,27,46,38,55,61,48,65,72].map((h,i)=><rect key={i} x={75+i*24} y={230-h*.58} width="12" height={h*.58} rx="3" fill={paint('accent')} className="art-bar" style={{'--step':4+i*.22}}/>)}</g></g></Part>
  {[[312,55,'REVENUE','$24.8K'],[336,124,'ORDERS','1,284'],[334,195,'GROWTH','+32%']].map(([x,y,label,val],i)=><Part key={label} step={2+i}><g filter={paint('shadow')}><rect x={x} y={y} width="125" height="60" rx="9" fill={paint('face')} stroke="var(--art-edge)"/><text x={x+11} y={y+16} className="art-micro">{label}</text><text x={x+11} y={y+39} className="art-metric">{val}</text><path d={`M${x+85} ${y+42}l10-9 9 4 10-15`} stroke="var(--card-accent)" strokeWidth="2"/></g></Part>)}
  <Part step={5}><g filter={paint('shadow')}><circle cx="231" cy="244" r="66" fill={paint('face')} stroke="var(--art-edge)"/><circle cx="231" cy="244" r="53" stroke="var(--art-edge)" strokeWidth="8" opacity=".4"/><circle cx="231" cy="244" r="53" pathLength="1" stroke="var(--card-accent)" strokeWidth="8" strokeDasharray=".76 .24" className="art-ring" transform="rotate(-90 231 244)"/><circle cx="231" cy="244" r="35" fill={paint('side')}/><text x="231" y="240" textAnchor="middle" className="art-white art-metric">76%</text><text x="231" y="254" textAnchor="middle" className="art-micro art-white">TARGET</text></g></Part>
  <Part step={6}><g filter={paint('shadow')}><rect x="25" y="268" width="135" height="77" rx="9" fill={paint('face')} stroke="var(--art-edge)"/><text x="37" y="285" className="art-micro">OPERATIONS</text>{[.92,.76,.88].map((v,i)=><g key={i}><path d={`M38 ${300+i*14}h88`} stroke="var(--art-edge)" strokeWidth="6" opacity=".35"/><path pathLength="1" d={`M38 ${300+i*14}h${88*v}`} className="art-draw art-chart" strokeWidth="6" style={{'--step':6+i*.3}}/></g>)}</g></Part>
  <text x="365" y="349" className="art-micro">DEMO DATA</text>
</>}</Scene>}
function BackendScene(){const paths=['M240 89V137','M124 167H175','M354 167H305','M240 265V290'];return <Scene name="backend">{paint=><>
  <Part step={0}><GlassBase paint={paint} y={246}/></Part>
  {[[193,26,'API 01'],[27,135,'API 02'],[356,135,'API 03']].map(([x,y,label],i)=><Part key={label} step={i}><g filter={paint('shadow')}><rect x={x+3} y={y+6} width="96" height="65" rx="12" fill={paint('side')}/><rect x={x} y={y} width="96" height="65" rx="12" fill={paint('face')} stroke="var(--art-edge)"/><text x={x+48} y={y+28} className="art-node" fill="var(--card-accent)">{'{ }'}</text><text x={x+48} y={y+49} className="art-node art-ink">{label}</text></g></Part>)}
  <Part step={3}><g filter={paint('shadow')}>{[2,1,0].map(i=><g key={i} transform={`translate(0 ${i*33})`}><path d="M172 144 240 120 308 144 240 166Z" fill={paint('face')} stroke="var(--art-edge)"/><path d="M172 144v31l68 24v-33Z" fill={paint('side')} stroke="var(--art-edge)"/><path d="M240 166 308 144v31l-68 24Z" fill="var(--art-low)" stroke="var(--art-edge)"/><path d="m183 159 37 13" stroke="#1d272c" strokeWidth="5"/><g className="art-server-led" style={{'--step':3+i*.3}}>{[0,1,2].map(j=><circle key={j} cx={278+j*9} cy={166-j*3} r="2.5" fill="var(--art-bright)"/>)}</g></g>)}</g></Part>
  {paths.map((d,i)=><g key={d}><path d={d} stroke="var(--art-edge)" strokeWidth="5" opacity=".6"/><path pathLength="1" d={d} className="art-draw art-chart" style={{'--step':4+i*.35}}/><path pathLength="1" d={d} className="art-signal" style={{'--step':5+i*.35}}/></g>)}
  <Part step={6}><g filter={paint('shadow')}>{[2,1,0].map(i=><g key={i} transform={`translate(0 ${i*19})`}><path d="M196 304v17c0 18 88 18 88 0v-17" fill={paint('side')} stroke="var(--art-edge)"/><ellipse cx="240" cy="304" rx="44" ry="14" fill={paint('face')} stroke="var(--art-edge)"/><circle cx="270" cy="320" r="3" fill="var(--art-bright)" className="art-server-led"/></g>)}</g></Part>
  <Part step={6}><Callout x={303} y={217} tx={346} ty={254} label="LOGIC"/><text x="240" y="379" textAnchor="middle" className="art-micro">DATA STORAGE / CONNECTED</text></Part>
</>}</Scene>}
function EnhancementScene(){return <Scene name="enhancement">{paint=><>
  <Part step={0}><g transform="translate(26 104) rotate(-6)" className="art-before" filter={paint('shadow')}><WindowFrame paint={paint} w={232} h={178}/><rect x="13" y="42" width="91" height="70" rx="4" fill="#9c9c99"/><path d="M18 106l29-35 19 17 31-26 3 44Z" fill="#c3c3bf"/><path d="M115 49h104m-104 13h72m-72 16h99m-99 14h80M15 132h190m-190 13h161m-161 14h182" stroke="#888d8c" strokeWidth="5"/><rect x="70" y="-14" width="89" height="24" rx="12" fill="#69716e"/><text x="114" y="2" textAnchor="middle" className="art-micro art-white">BEFORE</text></g></Part>
  <Part step={2}><g className="art-upgrade-arrow"><path d="M131 289Q211 315 282 237" stroke="var(--card-accent)" strokeWidth="13" opacity=".6"/><path d="m265 234 29-12-5 31Z" fill={paint('accent')}/></g></Part>
  <Part step={3}><g transform="translate(185 62) rotate(5)" filter={paint('shadow')}><rect x="17" y="15" width="244" height="212" rx="10" fill={paint('glass')} stroke="var(--card-accent)" opacity=".4"/><WindowFrame paint={paint} w={244} h={212}/><rect x="14" y="42" width="104" height="8" rx="3" fill="var(--art-ink)"/><path d="M14 63h89m-89 12h65" className="art-rule"/><rect x="14" y="93" width="66" height="19" rx="6" fill={paint('accent')}/><rect x="128" y="40" width="101" height="83" rx="7" fill={paint('accent')} opacity=".55"/><path d="m135 116 27-37 22 17 20-34 20 54Z" fill="var(--art-bright)"/>{[0,1,2].map(i=><g key={i}><rect x={14+i*73} y="138" width="68" height="58" rx="6" fill="var(--art-low)" stroke="var(--art-edge)"/><circle cx={48+i*73} cy="154" r="8" fill={paint('accent')}/><path d={`M${28+i*73} 174h40m-40 8h30`} className="art-rule"/></g>)}<rect x="78" y="-14" width="90" height="25" rx="12" fill={paint('accent')}/><text x="123" y="2" textAnchor="middle" className="art-micro art-white">AFTER</text></g></Part>
  <Part step={5}><g filter={paint('shadow')}><rect x="123" y="310" width="259" height="46" rx="10" fill={paint('face')} stroke="var(--art-edge)"/><text x="136" y="326" className="art-micro">PERFORMANCE OPTIMIZATION</text><path d="M137 341h172" stroke="var(--art-edge)" strokeWidth="6" opacity=".4"/><path pathLength="1" d="M137 341h172" className="art-chart art-draw" style={{'--step':5}}/><path d="m335 333 6 6 11-12" className="art-chart"/></g></Part>
</>}</Scene>}
function MentorshipScene(){return <Scene name="mentorship">{paint=><>
  <Part step={0}><ellipse cx="260" cy="350" rx="151" ry="13" fill="var(--art-shadow)" opacity=".3"/><g filter={paint('shadow')}><path d="M191 201q-16-46 20-56h95q35 0 34 47l-9 105q-3 24-27 24H190Z" fill={paint('face')} stroke="var(--art-edge)" strokeWidth="1.5"/><path d="M170 249q-26-15-36 8l13 57q4 15 27 15h132q26 0 31-26l12-59q2-15-12-17-18-3-24 18l-9 26H189Z" fill={paint('side')} stroke="var(--art-edge)"/><path d="M172 328v19m142-19v19" stroke="var(--art-ink)" strokeWidth="7"/></g></Part>
  <Part step={1}><g className="art-mentor"><path d="M215 207q-40 21-40 52l47 25 67-13 11-60q-29-38-85-4" fill="#28353a" stroke="#151e22" strokeWidth="1.5"/><path d="M232 170v30q13 17 31 0v-29" fill="#d4ad8c" stroke="#a97a5d"/><path d="M223 260q-29-11-43 7l-37 38q-7 13 6 23l21 10 62-51 33 53 23-10-15-59Z" fill="#d3c8b5" stroke="#77766a" strokeWidth="1.5"/><path d="m148 323-27 14q-10 10 2 14h43l10-14m86-5 7 19h37q12-7-1-13l-18-8" fill="#e9e6d9" stroke="#77766a" strokeWidth="1.5"/><g className="art-mentor-head"><path d="M212 133q0-33 34-35 38 2 37 39l-6 24q-6 25-28 25-23-1-32-30Z" fill="#e2b998" stroke="#a97a5d"/><path d="M215 147q-12-9-8-21-10-12-2-24 3-13 20-12 10-17 29-6 25-7 37 10 11 17-9 37l-4 17-5-33q-22 10-48-1l-7 30Z" fill="#202b2f"/><path d="M225 146h15m10 0h18m-28 0h10" stroke="#263237" strokeWidth="2"/><rect x="224" y="139" width="17" height="15" rx="6" stroke="#263237" strokeWidth="1.5"/><rect x="251" y="139" width="18" height="15" rx="6" stroke="#263237" strokeWidth="1.5"/><path d="m246 151-3 8 6 1" stroke="#9b6c54"/><path d="M241 168q9 7 18-1" stroke="#583d32" strokeWidth="2" className="art-mouth"/></g><g className="art-teach-arm"><path d="M291 208q12-15 20-5l23 31 32-38 12 10-33 50q-9 12-20 3l-37-33" fill="#dcb18d" stroke="#a97a5d" strokeWidth="1.5"/><path d="M363 199l6-20q2-5 5-1l2 10 9-5q5-2 5 4l-11 20" fill="#e2b998" stroke="#a97a5d"/><path d="M285 199q17-6 29 12l9 13-24 12Z" fill="#28353a"/></g><path d="M209 205q-15-2-23 15l-17 30 38 17 9-12-25-13 17-20" fill="#dcb18d" stroke="#a97a5d"/><path d="m169 224 99 11 19 58-104-13Z" fill={paint('face')} stroke="#697775" strokeWidth="2"/><path d="m183 280 104 13 22-8-105-13Z" fill={paint('side')}/><circle cx="223" cy="257" r="8" fill="var(--card-accent)" opacity=".8"/></g></Part>
  <Part step={2}><g filter={paint('shadow')}><rect x="24" y="33" width="168" height="116" rx="10" fill="#202c32" stroke="var(--art-edge)"/><path d="M24 55h168" stroke="#65736e"/><text x="36" y="48" className="art-micro art-white">LESSON / LIVE CODE</text><CodeText x={36} y={76} step={2} lines={['function learn() {','  build(project);','  review(code);','  improve();','}']}/></g></Part>
  <Part step={3}><g filter={paint('shadow')}><rect x="315" y="43" width="140" height="98" rx="10" fill={paint('face')} stroke="var(--art-edge)"/><text x="326" y="60" className="art-micro">LEARNING ROADMAP</text><path pathLength="1" d="M339 116v-20h42V82h47" className="art-chart art-draw" style={{'--step':3}}/>{[[339,116],[381,96],[428,82]].map(([x,y])=><circle key={x} cx={x} cy={y} r="5" fill={paint('accent')}/>)}</g></Part>
  <Part step={4}><g filter={paint('shadow')}><rect x="27" y="174" width="117" height="61" rx="9" fill={paint('face')} stroke="var(--art-edge)"/><rect x="37" y="184" width="31" height="31" rx="7" fill={paint('accent')}/><path d="m48 192 12 8-12 8Z" fill="#f3f0e9"/><text x="76" y="197" className="art-micro">1:1</text><text x="76" y="209" className="art-micro">SESSION</text></g></Part>
  <Part step={5}><g className="art-speech" stroke="var(--card-accent)" strokeWidth="3"><path d="m288 99 7-14m5 19 13-9m-9 18 15-1"/></g></Part>
</>}</Scene>}

const services = [
  {
    number: "01", label: "WEBSITES", type: "DESIGN + DEVELOPMENT",
    hook: <>TURN VISITS<br />INTO<br /><em>TRUST.</em></>,
    description: "Build websites that look premium, communicate clearly, and turn visitors into real business opportunities.",
    bestFor: "BUSINESSES / PERSONAL BRANDS / LANDING PAGES",
    includes: ["Responsive websites", "Clear conversion journeys", "Design & development", "Production-ready delivery"],
    typical: ["Brand-led website design", "Responsive UI development", "Contact & booking flows", "SEO-ready page structure"],
    action: "BUILD YOUR WEBSITE", bg: "#E9DCCB", ink: "#201C18", muted: "#726452", accent: "#BD481D", Icon: WebsiteScene,
  },
  {
    number: "02", label: "ADMIN DASHBOARDS", type: "OPERATIONS + BUSINESS INTELLIGENCE",
    hook: <>CONTROL<br />THE<br /><em>BUSINESS.</em></>,
    description: "Create operational dashboards that help businesses track, manage, and grow with clarity.",
    bestFor: "OPERATIONS / ANALYTICS / TEAM MANAGEMENT",
    includes: ["KPIs & reporting", "Tables, filters & search", "Roles & permissions", "Operational workflows"],
    typical: ["Business performance overview", "User & content management", "Data filters & reporting", "Role-based workflows"],
    action: "PLAN YOUR DASHBOARD", bg: "#211E18", ink: "#F1E8D9", muted: "#B9AB94", accent: "#E5B654", Icon: DashboardScene,
  },
  {
    number: "03", label: "BACKEND & APIs", type: "ARCHITECTURE + INFRASTRUCTURE",
    hook: <>CONNECT<br />THE<br /><em>SYSTEM.</em></>,
    description: "Build robust backend systems and APIs that connect logic, data, and products securely and efficiently.",
    bestFor: "APIs / AUTHENTICATION / DATA / INTEGRATIONS",
    includes: ["REST API architecture", "Secure authentication", "Database integration", "Validation & business logic"],
    typical: ["Secure API endpoints", "Authentication & roles", "Database & data access", "Third-party integrations"],
    action: "CONNECT YOUR SYSTEM", bg: "#14242A", ink: "#EFEAE1", muted: "#9BB6BA", accent: "#69D5E7", Icon: BackendScene,
  },
  {
    number: "04", label: "WEBSITE ENHANCEMENT", type: "REFINEMENT + PERFORMANCE",
    hook: <>UPGRADE<br />WHAT<br /><em>EXISTS.</em></>,
    description: "Improve existing websites through redesign, speed optimization, UX refinement, maintenance, and feature upgrades.",
    bestFor: "EXISTING WEBSITES / REDESIGNS / OPTIMIZATION",
    includes: ["UI & UX refinement", "Speed optimization", "Maintenance & fixes", "Feature upgrades"],
    typical: ["Website & UX review", "Visual redesign", "Performance improvements", "New features & maintenance"],
    action: "UPGRADE YOUR WEBSITE", bg: "#E7D5C9", ink: "#281D1B", muted: "#765F58", accent: "#BD3D32", Icon: EnhancementScene,
  },
  {
    number: "05", label: "COACHING & MENTORSHIP", type: "GUIDANCE + PRACTICAL LEARNING",
    hook: <>LEARN BY<br /><em>BUILDING.</em></>,
    description: "Hands-on mentoring that helps learners build real projects, solve real problems, and grow with confidence.",
    bestFor: "LEARNERS / PROJECT BUILDERS / DEVELOPERS",
    includes: ["Hands-on project guidance", "Code reviews & feedback", "Problem-solving sessions", "A practical learning roadmap"],
    typical: ["Personal learning roadmap", "Guided project development", "Code review sessions", "Practical debugging support"],
    action: "START LEARNING", bg: "#1F2B24", ink: "#F0EADD", muted: "#B0C0AF", accent: "#A6D687", Icon: MentorshipScene,
  },
];


function ServicesHeading() {
  const introRef = useRef(null);

  useEffect(() => {
    const intro = introRef.current;
    const letters = intro.querySelectorAll(".services-heading-letter");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let nearby = true;
    let previousProgress = -1;
    const previousLocal = new Array(letters.length).fill(-1);

    const update = () => {
      frame = 0;
      const viewport = document.documentElement.clientHeight;
      const rect = intro.getBoundingClientRect();
      // Assemble between the lower viewport and its center on every screen size.
      const center = rect.top + rect.height / 2;
      const progress = motion.matches ? 1 : Math.max(0, Math.min(1, (viewport * .9 - center) / (viewport * .46)));
      if (progress === previousProgress) return;
      previousProgress = progress;
      letters.forEach((letter, index) => {
        const local = Math.max(0, Math.min(1, progress * 1.45 - index * .064));
        if (local === previousLocal[index]) return;
        previousLocal[index] = local;
        const remaining = 1 - local * local * (3 - 2 * local);
        const offset = (3.5 - index) * .34 * remaining;
        const scatter = [.14, -.1, .06, -.14, .11, -.06, .13, -.09][index] * remaining;
        letter.style.transform = "translate3d(" + offset + "em," + scatter + "em," + (-65 * remaining) + "px) rotate(" + ((index % 2 ? -6 : 7) * remaining) + "deg) scaleX(" + (1 - remaining * .48) + ")";
        letter.style.opacity = String(1 - remaining * .28);
      });
    };
    const schedule = () => {
      if (nearby && !frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) schedule();
    }, { rootMargin: "20% 0px" });

    update();
    observer.observe(intro);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", update);
    };
  }, []);

  return (
    <div id="work" className="services-intro" ref={introRef}>
      <h2 className="services-heading" aria-label="SERVICES">
        {Array.from("SERVICES").map((letter, index) => (
          <span key={index} className="services-heading-letter" aria-hidden="true">{letter}</span>
        ))}
      </h2>
    </div>
  );
}


function ActionIcon({kind="calendar"}) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === "close" ? <path d="m6 6 12 12M18 6 6 18"/> : kind === "inspect" ? <><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12h8m-4-4v8"/></> : <><rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M7.5 3.5v4m9-4v4M3.5 10h17m-12 5 2.5 2.5 4.5-4.5"/></>}
  </svg>;
}
function BookingLink({children,className="service-action"}) {return <a className={className} href="/booking"><span>{children}</span><span className="service-action-icon"><ActionIcon/></span></a>}

const ServiceArtwork = memo(function ServiceArtwork({ Icon }) {
  return <Icon />;
});

function ProjectsShowcase() {
  const cardRefs = useRef([]);
  const inspectTriggers = useRef([]);
  const inspectCloseRefs = useRef([]);
  const [revealed, setRevealed] = useState(() => new Set('IntersectionObserver' in window ? [] : services.map((_, i) => i)));
  const [inspectIndex, setInspectIndex] = useState(null);

  // The reveal is latched for this mounted page. It is independent of sticky positioning.
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      const entering = entries.filter(e=>e.isIntersecting && e.intersectionRect.height > 0);
      if (!entering.length) return;
      setRevealed(previous=>{
        const next = new Set(previous);
        entering.forEach(e=>next.add(Number(e.target.dataset.index)));
        return next;
      });
      entering.forEach(e=>observer.unobserve(e.target));
    }, {threshold:0.001, rootMargin:'0px'});
    cards.forEach(card=>observer.observe(card));
    return ()=>observer.disconnect();
  }, []);

  // Artwork starts only when its own illustration is actually visible.
  // Sticky cards can intersect the viewport while covered by a later card.
  useEffect(() => {
    const visuals = cardRefs.current.filter(Boolean).map(card => card.querySelector('.service-visual')).filter(Boolean);
    if (!('IntersectionObserver' in window)) {
      visuals.forEach(node => node.classList.add('art-revealed'));
      return;
    }
    const nearby = new Set();
    const lastVisibility = new WeakMap();
    const naturalLayout = window.matchMedia('(max-width: 680px), (max-height: 570px)');
    let frame = 0;
    const sync = () => {
      frame = 0;
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      // Read geometry and hit tests before writing classes.
      const states = visuals.map(node => {
        if (document.hidden || !nearby.has(node)) return [node, false];
        const rect = node.getBoundingClientRect();
        const left = Math.max(0, rect.left), right = Math.min(width, rect.right);
        const top = Math.max(0, rect.top), bottom = Math.min(height, rect.bottom);
        if (right <= left || bottom - top < Math.min(32, rect.height * .15)) return [node, false];
        // Non-sticky cards cannot cover each other in the natural mobile layout.
        if (naturalLayout.matches) return [node, true];
        const card = node.closest('.service-card');
        const visible = [.2, .5, .8].some(y => [.25, .75].some(x => {
          const hit = document.elementFromPoint(left + (right-left)*x, top + (bottom-top)*y);
          return hit?.closest('.service-card') === card && !hit.closest('.service-inspect');
        }));
        return [node, visible];
      });
      states.forEach(([node, visible]) => {
        if (lastVisibility.get(node) === visible) return;
        lastVisibility.set(node, visible);
        node.classList.toggle('art-offscreen', !visible);
        if (visible) node.classList.add('art-revealed');
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      });
      schedule();
    }, { threshold: [0, .15, .5] });
    visuals.forEach(node => observer.observe(node));
    const onScroll = () => { if (nearby.size) schedule(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
      visuals.forEach(node => node.classList.remove('art-offscreen', 'art-revealed'));
    };
  }, []);

  const closeInspect = (restore=false) => {
    if (restore && inspectIndex !== null) inspectTriggers.current[inspectIndex]?.focus({preventScroll:true});
    setInspectIndex(null);
  };
  useEffect(()=>{
    if (inspectIndex===null) return;
    const closeButton = inspectCloseRefs.current[inspectIndex];
    closeButton?.focus({preventScroll:true});
    if (window.matchMedia('(max-width: 680px), (max-height: 570px)').matches) {
      closeButton?.closest('.service-inspect')?.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
    const onPointerDown=e=>{if(!cardRefs.current[inspectIndex]?.contains(e.target))setInspectIndex(null);};
    const onKeyDown=e=>{if(e.key==='Escape'){inspectTriggers.current[inspectIndex]?.focus({preventScroll:true});setInspectIndex(null);}};
    window.addEventListener('pointerdown',onPointerDown);
    window.addEventListener('keydown',onKeyDown);
    return ()=>{window.removeEventListener('pointerdown',onPointerDown);window.removeEventListener('keydown',onKeyDown);};
  },[inspectIndex]);
  const toggleInspect=(index,event)=>{
    inspectTriggers.current[index]=event.currentTarget;
    setInspectIndex(current=>current===index?null:index);
  };

  return <section id="services" className="projects-showcase">
    <ServicesHeading/>
    <div className="services-stack">
      {services.map((service,index)=>{
        const Icon=service.Icon;
        const isInspecting=inspectIndex===index;
        const hasRevealed=revealed.has(index);
        return <div key={service.number} className={`service-shell${hasRevealed?' is-revealed':''}`} style={{'--index':index,'--card-bg':service.bg,'--card-ink':service.ink,'--card-muted':service.muted,'--card-accent':service.accent}}>
          <article ref={el=>{cardRefs.current[index]=el;}} data-index={index} className={`service-card${isInspecting?' is-inspecting':''}`}>
            <div className="service-card-top"><span className="service-number">{service.number}</span><span className="service-type">{service.type}</span><span className="service-count">{service.number} / {String(services.length).padStart(2,'0')}</span></div>
            <div className="service-card-main">
              <div className="service-copy">
                <span className="service-label">{service.label}</span>
                <h3><button className="service-title-button" type="button" aria-expanded={isInspecting} aria-controls={`service-inspect-${index}`} onClick={e=>toggleInspect(index,e)}>{service.hook}</button></h3>
                <p className="service-description">{service.description}</p>
                <div className="service-best"><span>BEST FOR</span><strong>{service.bestFor}</strong></div>
              </div>
              <button type="button" className="service-visual-button" aria-label={`Inspect ${service.label}`} aria-expanded={isInspecting} aria-controls={`service-inspect-${index}`} onClick={e=>toggleInspect(index,e)}>
                <div className="service-visual"><ServiceArtwork Icon={Icon}/></div>
                <span className="service-inspect-trigger"><ActionIcon kind="inspect"/> Explore details</span>
              </button>
            </div>
            <div className="service-card-bottom">
              <div className="service-includes"><span className="service-includes-title">INCLUDED</span><div className="service-includes-list">{service.includes.map((item,i)=><span key={item}><i>0{i+1}</i>{item}</span>)}</div></div>
              <BookingLink>{service.action}</BookingLink>
            </div>
            {isInspecting && <div id={`service-inspect-${index}`} className="service-inspect" role="region" aria-label={`${service.label} details`}>
              <div className="service-inspect-head"><div><span>EXAMPLE SETUP</span><strong>WHAT THIS CAN INCLUDE</strong></div><button ref={el=>{inspectCloseRefs.current[index]=el;}} type="button" aria-label="Close details" onClick={()=>closeInspect(true)}><ActionIcon kind="close"/></button></div>
              <div className="service-inspect-grid">{service.typical.map((item,i)=><div className="inspect-item" key={item}><span>0{i+1}</span><strong>{item}</strong></div>)}</div>
              <div className="service-inspect-foot"><span>SERVICE / {service.number}</span><BookingLink className="service-action inspect-action">START WITH THIS</BookingLink></div>
            </div>}
            <div className="service-reveal-curtain" aria-hidden="true">{[0,1,2,3].map(i=><span key={i} style={{'--strip':i}}/>)}</div>
          </article>
        </div>;
      })}
    </div>
    <div className="services-outro"><span>HAVE SOMETHING ELSE IN MIND?</span><BookingLink className="service-action outro-action">TELL ME ABOUT IT</BookingLink></div>
  </section>;
}
export default ProjectsShowcase;
