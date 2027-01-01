import React from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Layers3, MessageSquare, MoveUpRight } from 'lucide-react';
import './public.css';

interface Props {
  onGetStarted: (mode: 'login' | 'signup') => void;
  onContinueAsGuest: () => void;
}

export default function LandingPage({onGetStarted, onContinueAsGuest}: Props) {
  return <div className="public-site">
    <header className="public-header">
      <div className="public-nav">
        <a className="wordmark" href="/" aria-label="CodeWise home"><span className="brand-mark"><Layers3 size={21}/></span>CodeWise<span className="brand-ai">AI</span></a>
        <nav aria-label="Main navigation"><a href="/guides/">Study guides</a><a href="#how-it-works">How it works</a></nav>
        <div className="nav-actions"><button className="text-action" onClick={()=>onGetStarted('login')}>Sign in</button><button className="primary-action" onClick={onContinueAsGuest}>Open workspace <ArrowRight size={16}/></button></div>
      </div>
    </header>
    <main className="public-main">
      <section className="hero-layout">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> ENGINEERING REFERENCE</div>
          <h1>Building codes,<br/><em>in context.</em></h1>
          <p>Explore standards, organize research and prepare better questions for your next building-code review.</p>
          <div className="hero-actions"><button className="primary-action" onClick={onContinueAsGuest}>Open workspace <ArrowRight size={17}/></button><a className="secondary-action" href="/guides/">Browse study guides <ArrowUpRight size={16}/></a></div>
          <div className="hero-caption">A research workspace for building professionals</div>
        </div>
        <div className="drawing" aria-label="Architectural line drawing of a building section" role="img">
          <svg viewBox="0 0 480 390" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#b8c9cd" strokeWidth=".65"/></pattern></defs>
            <rect width="480" height="390" fill="url(#grid)"/>
            <g stroke="#365b67" strokeWidth="1.4" strokeLinejoin="round">
              <path d="M70 288 242 334 412 256 239 215Z" fill="#e1eceb"/>
              <path d="M104 265V120L238 78 365 110V237L238 295Z" fill="#f2f6f2"/>
              <path d="M104 120 238 151 365 110 238 78Z" fill="#d6e5e3"/>
              <path d="M238 151V295M104 153 238 187 365 145M104 190 238 224 365 182M104 227 238 261 365 219"/>
              <path d="M121 124V269M151 132V277M181 139V284M211 146V291M259 144V285M289 134V272M319 125V258M348 115V245" strokeWidth="1"/>
              <path d="M104 265 238 299 365 240M104 120 238 151 365 110" strokeWidth="2.4"/>
              <path d="M112 113 238 74 356 103 238 142Z" fill="#e6efec"/>
              <path d="M135 107 238 77 331 100 238 130Z" strokeWidth=".9"/>
            </g>
            <g stroke="#72949b" strokeWidth=".8" strokeDasharray="4 4"><path d="M70 110V294M393 94V253M87 302 245 346M246 346 428 261"/></g>
            <g fill="#456773" fontFamily="monospace" fontSize="9"><text x="30" y="204" transform="rotate(-90 30 204)">SECTION A—A</text><text x="297" y="341">FIG. 01</text><text x="297" y="355">BUILDING STUDY</text></g>
            <g stroke="#365b67"><path d="M25 24h16m-8-8v16M438 24h16m-8-8v16"/></g>
          </svg>
          <div className="drawing-label"><span>FIGURE 01</span><span>Architectural study</span></div>
        </div>
      </section>
      <section id="how-it-works" className="public-section">
        <div className="section-heading"><div><div className="eyebrow">WORKSPACE</div><h2>Research with a clear process</h2></div></div>
        <div className="feature-grid">
          <div><BookOpen/><h3>Browse standards</h3><p>Explore the available reference entries and filter by discipline or standard.</p></div>
          <div><MessageSquare/><h3>Ask a question</h3><p>Describe the project context and use the assistant to organize a preliminary inquiry.</p></div>
          <div><MoveUpRight/><h3>Verify the source</h3><p>Check the adopted edition and local amendments before making a project decision.</p></div>
        </div>
      </section>
      <section className="guide-banner"><div><div className="eyebrow">PUBLIC LIBRARY</div><h2>Building code study guides</h2><p>Practical notes on code editions, egress documentation and fixture counts.</p></div><a className="secondary-action" href="/guides/">Explore guides <ArrowRight size={16}/></a></section>
    </main>
    <footer className="public-footer"><span>CodeWise AI</span><span>Educational research support · Verify requirements with the relevant authority.</span><span><a href="/guides/">Study guides</a> · <a href="/privacy.html">Privacy</a></span></footer>
  </div>;
}
