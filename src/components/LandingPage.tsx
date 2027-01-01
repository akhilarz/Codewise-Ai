import React, {useState} from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Crosshair, FileText, Layers3, MoveUpRight } from 'lucide-react';
import './public.css';

interface Props { onGetStarted:(mode:'login'|'signup')=>void; onContinueAsGuest:()=>void }
const disciplines = [
  {name:'Building',code:'SBC / IBC',description:'Occupancy, routes and building context.',level:3},
  {name:'Fire safety',code:'NFPA 101',description:'Means of egress and fire protection research.',level:4},
  {name:'Plumbing',code:'IPC / UPC',description:'Fixture counts and plumbing provisions.',level:1},
  {name:'Electrical',code:'SBC 401',description:'Electrical installation references.',level:2}
];

/* An original axonometric study. Coordinates are projected from a simple 3D plan. */
function BuildingStudy({active}:{active:number}) {
  const project=(x:number,y:number,z:number)=>[290+(x-y)*.86, 352+(x+y)*.36-z*1.05];
  const pts=(points:number[][])=>points.map(([x,y,z])=>project(x,y,z).join(',')).join(' ');
  const line=(a:number[],b:number[],key:string,cls='study-line')=>{
    const [x1,y1]=project(a[0],a[1],a[2]),[x2,y2]=project(b[0],b[1],b[2]);
    return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} className={cls}/>;
  };
  const layers=[0,1,2,3,4];
  const zAt=(n:number)=>n*49+(n>=active?12:0);
  return <svg className="building-study" viewBox="0 0 620 465" role="img" aria-label={'Axonometric building study with '+disciplines.find(d=>d.level===active)?.name+' layer highlighted'}>
    <defs>
      <pattern id="study-grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#38423e" strokeWidth=".65"/></pattern>
      <pattern id="study-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V5" stroke="#a8b4a1" strokeWidth="1"/></pattern>
    </defs>
    <rect width="620" height="465" fill="url(#study-grid)" opacity=".7"/>
    <g className="study-guides">
      {[[0,0],[180,0],[180,130],[0,130]].map(([x,y],i)=>line([x,y,-14],[x,y,225],'guide'+i,'guide-line'))}
      {line([-22,0,-12],[205,0,-12],'dimx','guide-line')}
      {line([180,-20,-12],[180,155,-12],'dimy','guide-line')}
    </g>
    <polygon points={pts([[-16,-16,-10],[198,-16,-10],[198,148,-10],[-16,148,-10]])} fill="#242e2a" stroke="#647168"/>
    {layers.map(n=>{
      const z=zAt(n),on=n===active;
      return <g key={n} className={'study-floor '+(on?'selected-floor':'')} >
        <polygon points={pts([[0,0,z],[180,0,z],[180,130,z],[0,130,z]])} fill={on?'#c4e45b':'#34413a'} fillOpacity={on?'.87':'.78'} stroke={on?'#d7f779':'#89968a'} strokeWidth={on?'2':'1.3'}/>
        <polygon points={pts([[0,130,z],[180,130,z],[180,130,z-4],[0,130,z-4]])} fill={on?'#758e28':'#26332d'} stroke={on?'#b6d94d':'#647168'}/>
        <polygon points={pts([[180,0,z],[180,130,z],[180,130,z-4],[180,0,z-4]])} fill={on?'#839d30':'#26332d'} stroke={on?'#b6d94d':'#647168'}/>
        {[30,60,90,120,150].map(x=>line([x,0,z],[x,130,z],'x'+x,on?'selected-line':'study-line'))}
        {[26,52,78,104].map(y=>line([0,y,z],[180,y,z],'y'+y,on?'selected-line':'study-line'))}
        <polygon points={pts([[65,40,z+1],[104,40,z+1],[104,89,z+1],[65,89,z+1]])} fill={on?'#8ca931':'url(#study-hatch)'} stroke={on?'#536a14':'#a1ad9e'} strokeWidth="1.5"/>
        {[48,57,66,75,84].map(y=>line([69,y,z+2],[100,y,z+2],'step'+y,on?'selected-line':'study-line'))}
      </g>
    })}
    <g className="study-annotations">
      <path d="M467 112h43l30-26h49" fill="none" stroke="#c4e45b" strokeWidth="1.2"/>
      <circle cx="467" cy="112" r="3" fill="#c4e45b"/>
      <text x="588" y="78" textAnchor="end" fill="#c4e45b">SECTION STUDY</text>
      <text x="588" y="101" textAnchor="end" fill="#9eab9d">AXONOMETRIC</text>
      <path d="M88 335h-30v-33" fill="none" stroke="#89968a"/>
      <text x="26" y="355" fill="#9eab9d">PLAN / A</text>
      <text x="26" y="370" fill="#9eab9d">NTS</text>
    </g>
  </svg>;
}

export default function LandingPage({onGetStarted,onContinueAsGuest}:Props) {
  const [active,setActive]=useState(3);
  const current=disciplines.find(d=>d.level===active)!;
  return <div className="atlas-site">
    <header className="atlas-header">
      <a className="atlas-brand" href="/" aria-label="CodeWise home"><span className="atlas-symbol"><Layers3 size={22}/></span><span>CodeWise<span className="atlas-ai"> AI</span></span></a>
      <nav aria-label="Main navigation"><a href="#disciplines">Disciplines</a><a href="/guides/">Field guides</a></nav>
      <div className="atlas-nav-actions"><button className="atlas-signin" onClick={()=>onGetStarted('login')}>Sign in</button><button className="atlas-cta" onClick={onContinueAsGuest}>Enter workspace <ArrowUpRight size={17}/></button></div>
    </header>
    <main>
      <section className="atlas-hero">
        <div className="atlas-copy">
          <div className="atlas-index"><span className="signal-dot"/> CODEWISE / RESEARCH SYSTEM</div>
          <h1>Read the<br/><span>building.</span></h1>
          <p>Navigate building standards through a dedicated research workspace for the built environment.</p>
          <button className="atlas-cta atlas-main-cta" onClick={onContinueAsGuest}>Open research workspace <ArrowRight size={18}/></button>
          <a className="atlas-guide-link" href="/guides/">Explore field guides <MoveUpRight size={16}/></a>
        </div>
        <div className="atlas-visual" id="disciplines">
          <div className="visual-top"><span><Crosshair size={15}/> BUILDING STUDY</span><span>FIG. 01 / CW</span></div>
          <BuildingStudy active={active}/>
          <div className="visual-bottom"><span className="signal-dot"/> <span>Selected layer</span><strong>{current.name}</strong></div>
        </div>
      </section>
      <section className="discipline-console" aria-label="Explore disciplines">
        <div className="console-heading"><ArrowDownRight size={20}/><span>Explore the layers</span></div>
        <div className="console-tabs" role="group" aria-label="Building discipline">
          {disciplines.map(d=><button key={d.level} aria-pressed={active===d.level} onClick={()=>setActive(d.level)}><small>{d.code}</small><strong>{d.name}</strong></button>)}
        </div>
      </section>
      <section className="atlas-reading">
        <div><div className="atlas-index"><FileText size={15}/> PUBLIC LIBRARY</div><h2>Field guides</h2><p>Practical reading for a more traceable code review.</p></div>
        <div className="reading-links">
          <a href="/guides/editions.html"><span>01</span> Identify the applicable code edition <ArrowUpRight size={18}/></a>
          <a href="/guides/egress.html"><span>02</span> Document an egress width review <ArrowUpRight size={18}/></a>
          <a href="/guides/fixtures.html"><span>03</span> Prepare a plumbing fixture count <ArrowUpRight size={18}/></a>
        </div>
      </section>
    </main>
    <footer className="atlas-footer"><span>CodeWise AI</span><span>Research support for building professionals</span><a href="/privacy.html">Privacy</a></footer>
  </div>;
}
