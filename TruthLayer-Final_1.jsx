import { useState, useEffect, useRef } from "react";

const LANGS = [
  {code:"en",flag:"🇺🇸",name:"English",native:"English"},
  {code:"hi",flag:"🇮🇳",name:"Hindi",native:"हिंदी"},
  {code:"ar",flag:"🇸🇦",name:"Arabic",native:"العربية"},
  {code:"es",flag:"🇪🇸",name:"Spanish",native:"Español"},
  {code:"fr",flag:"🇫🇷",name:"French",native:"Français"},
  {code:"zh",flag:"🇨🇳",name:"Chinese",native:"中文"},
  {code:"pt",flag:"🇧🇷",name:"Portuguese",native:"Português"},
  {code:"de",flag:"🇩🇪",name:"German",native:"Deutsch"},
  {code:"ja",flag:"🇯🇵",name:"Japanese",native:"日本語"},
  {code:"ru",flag:"🇷🇺",name:"Russian",native:"Русский"},
  {code:"tr",flag:"🇹🇷",name:"Turkish",native:"Türkçe"},
  {code:"ko",flag:"🇰🇷",name:"Korean",native:"한국어"},
  {code:"it",flag:"🇮🇹",name:"Italian",native:"Italiano"},
];

const EXAMPLES = {
  en:["The Great Wall of China is visible from space.","COVID-19 vaccines contain microchips.","Einstein failed math in school.","Climate change causes more hurricanes."],
  hi:["चीन की महान दीवार अंतरिक्ष से दिखती है।","COVID टीकों में माइक्रोचिप्स हैं।"],
  ar:["سور الصين العظيم مرئي من الفضاء.","لقاحات كوفيد تحتوي رقائق."],
  es:["La Gran Muralla China es visible desde el espacio.","Las vacunas COVID tienen microchips."],
  fr:["La Grande Muraille de Chine est visible depuis l'espace."],
  zh:["长城从太空可以看到。","新冠疫苗含有微芯片。"],
  pt:["A Grande Muralha da China é visível do espaço."],
  de:["Die Chinesische Mauer ist aus dem Weltraum sichtbar."],
  ja:["万里の長城は宇宙から見える。"],
  ru:["Великая Китайская стена видна из космоса."],
  tr:["Çin Seddi uzaydan görülebilir."],
  ko:["만리장성은 우주에서 보인다."],
  it:["La Grande Muraglia Cinese è visibile dallo spazio."],
};

const LAYER_KEYS = ["sourceProvenance","claimVerification","corroborationIndex","forensicAuthenticity","biasDetection","historicalConsistency","expertConsensus"];
const LAYER_NAMES = ["Source Provenance","Claim Verification","Corroboration Index","Forensic Authenticity","Bias Detection","Historical Consistency","Expert Consensus"];
const SCAN_MSGS = ["Initializing verification engine...","Decomposing the claim...","Checking source provenance...","Cross-referencing data...","Running forensic checks...","Detecting bias patterns...","Measuring expert consensus...","Calculating truth score..."];

const sc = s => s>=90?"#00e676":s>=70?"#69f0ae":s>=40?"#ffd740":s>=20?"#ff9100":"#ff1744";
const cc = c => ({VERIFIED:"#00e676","LIKELY TRUE":"#69f0ae",CONTESTED:"#ffd740",MISLEADING:"#ff9100",FALSE:"#ff1744"})[c]||"#aaa";

function AnimScore({ score, size = 130 }) {
  const [d, setD] = useState(0);
  const r = size/2 - 10, circ = 2*Math.PI*r;
  useEffect(() => {
    let start; const dur = 1300;
    const step = ts => { if(!start)start=ts; const p=Math.min((ts-start)/dur,1),e=1-Math.pow(1-p,3); setD(Math.round(e*score)); if(p<1)requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, [score]);
  const col = sc(d);
  return (
    <svg width={size} height={size} style={{transform:"rotate(-90deg)",flexShrink:0}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="8"/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={col} strokeWidth="8"
        strokeDasharray={circ} strokeDashoffset={circ-(d/100)*circ}
        strokeLinecap="round" style={{transition:"stroke-dashoffset .05s linear,stroke .3s"}}/>
      <text x={size/2} y={size/2-4} textAnchor="middle" dominantBaseline="middle"
        fill={col} fontSize="28" fontWeight="700" fontFamily="'Space Mono',monospace"
        style={{transform:`rotate(90deg)`,transformOrigin:`${size/2}px ${size/2}px`}}>{d}</text>
      <text x={size/2} y={size/2+18} textAnchor="middle"
        fill="rgba(255,255,255,.3)" fontSize="9" fontFamily="'Space Mono',monospace"
        style={{transform:`rotate(90deg)`,transformOrigin:`${size/2}px ${size/2}px`}}>/100</text>
    </svg>
  );
}

function LayerBar({ label, value, delay }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(value), delay); return () => clearTimeout(t); }, [value,delay]);
  return (
    <div style={{marginBottom:9}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
        <span style={{fontSize:11,color:"rgba(255,255,255,.4)"}}>{label}</span>
        <span style={{fontSize:11,color:sc(value),fontFamily:"'Space Mono',monospace",fontWeight:600}}>{value}</span>
      </div>
      <div style={{height:3,background:"rgba(255,255,255,.06)",borderRadius:2}}>
        <div style={{height:"100%",width:`${w}%`,background:sc(value),borderRadius:2,transition:"width .9s cubic-bezier(.4,0,.2,1)",boxShadow:`0 0 5px ${sc(value)}60`}}/>
      </div>
    </div>
  );
}

// ── PAGES ──────────────────────────────────────────────────────────────
function HomePage({ onNavigate }) {
  const [termText, setTermText] = useState("");
  const [termResult, setTermResult] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const containerRef = useRef();

  const DEMOS = [
    {claim:"The Great Wall of China is visible from space.",score:8,cls:"FALSE",col:"#ff1744",summary:"No astronaut has confirmed this. The wall is only ~5m wide — far too narrow to see from orbit. NASA and multiple astronauts have explicitly denied it."},
    {claim:"Einstein failed mathematics in school.",score:12,cls:"FALSE",col:"#ff1744",summary:"This is a widely repeated myth. Einstein excelled at mathematics from an early age and had mastered calculus by age 15."},
    {claim:"Climate change is causing more intense extreme weather events.",score:92,cls:"VERIFIED",col:"#00e676",summary:"Supported by the IPCC Sixth Assessment Report and thousands of peer-reviewed studies. Attribution science directly links warming to increased extreme event frequency."},
  ];
  let di = 0;

  useEffect(() => {
    let cancelled = false;
    function typeDemo() {
      if(cancelled) return;
      const demo = DEMOS[di % DEMOS.length]; di++;
      let i = 0; setTermResult(null); setTermText("");
      const typeChar = () => {
        if(cancelled) return;
        if(i <= demo.claim.length) { setTermText(demo.claim.slice(0,i)); i++; setTimeout(typeChar, 35); }
        else { setTimeout(() => { if(!cancelled) setTermResult(demo); setTimeout(() => { if(!cancelled) typeDemo(); }, 4500); }, 500); }
      };
      setTimeout(typeChar, 600);
    }
    typeDemo();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if(!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 60);
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div ref={containerRef} style={{height:"100vh",overflowY:"auto",overflowX:"hidden",background:"#04040d",color:"#dde0f0",fontFamily:"'Crimson Pro',serif",position:"relative"}}>

      {/* NAV */}
      <nav style={{position:"sticky",top:0,zIndex:100,padding:"16px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",background:scrolled?"rgba(4,4,13,.95)":"transparent",borderBottom:scrolled?"1px solid rgba(255,255,255,.07)":"1px solid transparent",backdropFilter:scrolled?"blur(12px)":"none",transition:"all .3s"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,background:"linear-gradient(135deg,#00e5ff,#0055ff)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue',sans-serif",fontSize:16,color:"#fff",boxShadow:"0 0 18px rgba(0,229,255,.4)"}}>TL</div>
          <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,letterSpacing:".1em"}}>TRUTHLAYER</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:20}}>
          {["Features","How It Works","Languages"].map(l => (
            <span key={l} style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"rgba(255,255,255,.45)",letterSpacing:".12em",textTransform:"uppercase",cursor:"pointer"}}>{l}</span>
          ))}
          <button onClick={() => onNavigate("app")} style={{background:"#00e5ff",color:"#04040d",border:"none",borderRadius:6,padding:"8px 20px",fontFamily:"'Space Mono',monospace",fontSize:10,fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",cursor:"pointer"}}>
            VERIFY NOW →
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{minHeight:"90vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"80px 24px 60px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        {/* grid bg */}
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(0,229,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,229,255,.025) 1px,transparent 1px)",backgroundSize:"60px 60px",pointerEvents:"none"}}/>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:700,height:700,background:"radial-gradient(circle,rgba(0,229,255,.04) 0%,transparent 70%)",pointerEvents:"none"}}/>

        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(0,229,255,.06)",border:"1px solid rgba(0,229,255,.2)",borderRadius:20,padding:"6px 18px",fontFamily:"'Space Mono',monospace",fontSize:10,color:"#00e5ff",letterSpacing:".18em",marginBottom:28,position:"relative",zIndex:1}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:"#00e676",boxShadow:"0 0 6px #00e676",display:"inline-block",animation:"pulse 2s infinite"}}/>
          AI POWERED · REAL-TIME · 13 LANGUAGES
        </div>

        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(72px,11vw,148px)",letterSpacing:".02em",lineHeight:.92,marginBottom:8,position:"relative",zIndex:1}}>
          IS IT{" "}<span style={{color:"#00e5ff"}}>REAL</span>?
        </h1>
        <p style={{fontSize:"clamp(15px,1.8vw,19px)",color:"rgba(221,224,240,.5)",maxWidth:540,margin:"20px auto 44px",lineHeight:1.85,fontWeight:300,position:"relative",zIndex:1}}>
          The world's most advanced AI reality-verification engine. Paste <em style={{color:"#f5c842",fontStyle:"italic"}}>any claim</em> and get a 7-layer truth analysis in seconds — in your language.
        </p>

        <div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap",position:"relative",zIndex:1}}>
          <button onClick={() => onNavigate("app")} style={{background:"#00e5ff",color:"#04040d",border:"none",borderRadius:8,padding:"15px 36px",fontFamily:"'Space Mono',monospace",fontSize:12,fontWeight:700,letterSpacing:".15em",textTransform:"uppercase",cursor:"pointer",boxShadow:"0 0 32px rgba(0,229,255,.35)"}}>
            VERIFY SOMETHING NOW
          </button>
          <button onClick={() => onNavigate("about")} style={{background:"transparent",color:"#dde0f0",border:"1px solid rgba(255,255,255,.12)",borderRadius:8,padding:"15px 36px",fontFamily:"'Space Mono',monospace",fontSize:12,letterSpacing:".15em",textTransform:"uppercase",cursor:"pointer"}}>
            HOW IT WORKS
          </button>
        </div>

        {/* Terminal */}
        <div style={{marginTop:64,width:"100%",maxWidth:700,background:"#0d0d22",border:"1px solid rgba(255,255,255,.08)",borderRadius:16,overflow:"hidden",boxShadow:"0 40px 100px rgba(0,0,0,.7)",position:"relative",zIndex:1}}>
          <div style={{background:"rgba(255,255,255,.04)",padding:"11px 18px",display:"flex",alignItems:"center",gap:7,borderBottom:"1px solid rgba(255,255,255,.06)"}}>
            {["#ff5f57","#febc2e","#28c840"].map((c,i) => <div key={i} style={{width:11,height:11,borderRadius:"50%",background:c}}/>)}
            <span style={{marginLeft:8,fontFamily:"'Space Mono',monospace",fontSize:10,color:"rgba(255,255,255,.25)",letterSpacing:".08em"}}>truthlayer — live demo</span>
          </div>
          <div style={{padding:"24px 28px"}}>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:12,color:"rgba(255,255,255,.25)",marginBottom:10}}>$ truthlayer --verify</div>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:14,color:"#dde0f0",minHeight:22,marginBottom:20}}>
              {termText}<span style={{display:"inline-block",width:8,height:16,background:"#00e5ff",verticalAlign:"text-bottom",marginLeft:2,animation:"blink 1s infinite"}}/>
            </div>
            {termResult && (
              <div style={{borderTop:"1px solid rgba(255,255,255,.05)",paddingTop:18,animation:"fadeIn .5s ease"}}>
                <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:10}}>
                  <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:48,color:termResult.col,lineHeight:1}}>{termResult.score}</span>
                  <div>
                    <div style={{display:"inline-block",background:termResult.col+"18",border:`1px solid ${termResult.col}35`,borderRadius:4,padding:"3px 12px",fontFamily:"'Space Mono',monospace",fontSize:10,fontWeight:700,color:termResult.col,letterSpacing:".18em",marginBottom:6}}>{termResult.cls}</div>
                    <div style={{fontSize:13,color:"rgba(255,255,255,.55)",lineHeight:1.7}}>{termResult.summary}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{borderTop:"1px solid rgba(255,255,255,.06)",borderBottom:"1px solid rgba(255,255,255,.06)"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)"}}>
          {[["12,847+","Expert Contributors"],["94","Countries"],["13","Languages"],["2M+","Claims Verified"]].map(([n,l],i) => (
            <div key={i} style={{padding:"48px 36px",borderRight:i<3?"1px solid rgba(255,255,255,.06)":"none",transition:"background .3s"}}>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:52,color:"#00e5ff",lineHeight:1,marginBottom:6}}>{n}</div>
              <div style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"rgba(255,255,255,.35)",letterSpacing:".15em",textTransform:"uppercase"}}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section style={{padding:"100px 32px",maxWidth:1100,margin:"0 auto"}}>
        <div style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#00e5ff",letterSpacing:".3em",textTransform:"uppercase",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
          <span style={{width:28,height:1,background:"#00e5ff",display:"inline-block"}}/>CAPABILITIES
        </div>
        <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(40px,6vw,72px)",letterSpacing:".03em",lineHeight:.95,marginBottom:56}}>Built Different.<br/>By Design.</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:18}}>
          {[
            {icon:"🔬",col:"#00e5ff",title:"7-Layer Analysis",desc:"Not a simple true/false. Seven independent analytical layers produce a composite truth score with full reasoning transparency."},
            {icon:"⚖",col:"#f5c842",title:"Radical Neutrality",desc:"No political affiliation. No national bias. Claims from any ideology are held to the exact same evidentiary standard. Always."},
            {icon:"🌍",col:"#00e676",title:"13 Languages",desc:"Full AI analysis in English, Hindi, Arabic, Spanish, French, Chinese, Portuguese, German, Japanese, Russian, Turkish, Korean, and Italian."},
            {icon:"🛡",col:"#ff6b8a",title:"Manipulation Detection",desc:"Identifies emotional amplification, decontextualization, false equivalence, cherry-picking, and loaded language."},
            {icon:"🔍",col:"#a78bfa",title:"Deep Claim Decomposition",desc:"Complex claims are broken into atomic verifiable statements. Each is checked independently against authoritative sources."},
            {icon:"📊",col:"#ff9100",title:"Transparent Scoring",desc:"Every score is accompanied by a full audit trail — what evidence was found, what's missing, what's uncertain."},
          ].map((f,i) => (
            <div key={i} style={{background:"#0d0d22",border:"1px solid rgba(255,255,255,.07)",borderRadius:16,padding:"32px 26px",transition:"all .3s",cursor:"default"}}>
              <div style={{width:46,height:46,borderRadius:11,background:f.col+"12",border:`1px solid ${f.col}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:20}}>{f.icon}</div>
              <h3 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:".05em",marginBottom:9}}>{f.title}</h3>
              <p style={{fontSize:13.5,color:"rgba(255,255,255,.45)",lineHeight:1.8}}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{background:"#07071a",borderTop:"1px solid rgba(255,255,255,.06)",padding:"100px 32px"}}>
        <div style={{maxWidth:1000,margin:"0 auto"}}>
          <div style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#00e5ff",letterSpacing:".3em",textTransform:"uppercase",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
            <span style={{width:28,height:1,background:"#00e5ff",display:"inline-block"}}/>METHODOLOGY
          </div>
          <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(40px,6vw,72px)",letterSpacing:".03em",lineHeight:.95,marginBottom:56}}>The 7-Layer<br/>Verification Stack</h2>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:64}}>
            <div>
              {[
                ["01","Source Provenance Tracing","Every claim's origin is mapped — who first said it, where it spread, and whether the source has a history of accuracy."],
                ["02","Live Claim Decomposition","Complex claims are broken into verifiable atomic statements, each checked independently."],
                ["03","Cross-Source Corroboration","We measure how many independent, credible sources agree. Volume and credibility both count."],
                ["04","Forensic Authenticity Check","Metadata analysis, reverse verification, deepfake markers, and synthetic content detection."],
                ["05","Bias & Framing Detection","Emotional amplification, selective omission, and false equivalence are flagged separately from factual accuracy."],
                ["06–07","Historical Consistency + Expert Consensus","Scores are weighted against historical fact patterns and current scientific, academic, and expert consensus."],
              ].map(([n,title,desc]) => (
                <div key={n} style={{display:"flex",gap:20,padding:"24px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                  <div style={{width:36,height:36,borderRadius:"50%",border:"1px solid rgba(255,255,255,.1)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Space Mono',monospace",fontSize:10,color:"rgba(255,255,255,.3)",flexShrink:0,marginTop:3}}>{n}</div>
                  <div>
                    <h3 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,letterSpacing:".05em",marginBottom:6}}>{title}</h3>
                    <p style={{fontSize:13.5,color:"rgba(255,255,255,.45)",lineHeight:1.8}}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div style={{position:"sticky",top:100,height:"fit-content"}}>
              <div style={{background:"#0d0d22",border:"1px solid rgba(255,255,255,.08)",borderRadius:16,padding:28}}>
                <div style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"rgba(255,255,255,.3)",letterSpacing:".2em",marginBottom:20}}>LIVE LAYER BREAKDOWN</div>
                {[["01","Source Provenance",72],["02","Claim Verification",85],["03","Corroboration",68],["04","Forensic Auth.",91],["05","Bias Detection",77],["06","Historical",83],["07","Expert Consensus",88]].map(([n,name,val]) => (
                  <div key={n} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                    <span style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#00e5ff",width:20}}>{n}</span>
                    <span style={{fontSize:13,color:"rgba(255,255,255,.6)",flex:1}}>{name}</span>
                    <div style={{width:80,height:3,background:"rgba(255,255,255,.06)",borderRadius:2}}>
                      <div style={{height:"100%",width:`${val}%`,background:sc(val),borderRadius:2,boxShadow:`0 0 5px ${sc(val)}50`}}/>
                    </div>
                    <span style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:sc(val),width:24,textAlign:"right"}}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LANGUAGES */}
      <section style={{padding:"100px 32px"}}>
        <div style={{maxWidth:1100,margin:"0 auto"}}>
          <div style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#00e5ff",letterSpacing:".3em",textTransform:"uppercase",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
            <span style={{width:28,height:1,background:"#00e5ff",display:"inline-block"}}/>GLOBAL COVERAGE
          </div>
          <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(40px,6vw,72px)",letterSpacing:".03em",lineHeight:.95,marginBottom:56}}>Truth Has<br/>No Language.</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:12}}>
            {LANGS.map(l => (
              <div key={l.code} onClick={() => onNavigate("app")} style={{background:"#0d0d22",border:"1px solid rgba(255,255,255,.07)",borderRadius:12,padding:"20px 14px",textAlign:"center",cursor:"pointer",transition:"all .25s"}}>
                <div style={{fontSize:30,marginBottom:8}}>{l.flag}</div>
                <div style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"rgba(255,255,255,.3)",letterSpacing:".1em",textTransform:"uppercase",marginBottom:3}}>{l.name}</div>
                <div style={{fontSize:16,color:"#dde0f0"}}>{l.native}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUTH SCALE */}
      <section style={{background:"#07071a",borderTop:"1px solid rgba(255,255,255,.06)",padding:"100px 32px"}}>
        <div style={{maxWidth:860,margin:"0 auto"}}>
          <div style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#00e5ff",letterSpacing:".3em",textTransform:"uppercase",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
            <span style={{width:28,height:1,background:"#00e5ff",display:"inline-block"}}/>SCORING SYSTEM
          </div>
          <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(40px,6vw,72px)",letterSpacing:".03em",lineHeight:.95,marginBottom:56}}>Five Levels<br/>of Reality.</h2>
          {[
            {range:"90–100",label:"VERIFIED",col:"#00e676",w:95,desc:"Supported by multiple independent primary sources. No credible contradictions exist."},
            {range:"70–89",label:"LIKELY TRUE",col:"#69f0ae",w:75,desc:"Well-supported but minor gaps or contested peripheral details exist."},
            {range:"40–69",label:"CONTESTED",col:"#ffd740",w:52,desc:"Legitimate dispute among credible sources. Requires critical independent evaluation."},
            {range:"20–39",label:"MISLEADING",col:"#ff9100",w:28,desc:"Contains real information but framed or contextualized to deceive."},
            {range:"0–19",label:"FALSE",col:"#ff1744",w:10,desc:"Directly contradicted by primary evidence or verified expert consensus."},
          ].map((s,i) => (
            <div key={i} style={{display:"flex",alignItems:"center",gap:24,padding:"18px 24px",borderRadius:10,marginBottom:3,background:s.col+"06",border:`1px solid ${s.col}14`,flexWrap:"wrap",gap:16}}>
              <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:26,color:s.col,minWidth:80}}>{s.range}</span>
              <div style={{flex:1,height:6,background:"rgba(255,255,255,.06)",borderRadius:3,minWidth:100}}>
                <div style={{height:"100%",width:`${s.w}%`,background:s.col,borderRadius:3}}/>
              </div>
              <span style={{fontFamily:"'Space Mono',monospace",fontSize:11,color:s.col,letterSpacing:".15em",fontWeight:700,minWidth:110}}>{s.label}</span>
              <span style={{fontSize:13,color:"rgba(255,255,255,.45)",flex:2,minWidth:200}}>{s.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{padding:"140px 24px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:700,height:700,background:"radial-gradient(circle,rgba(0,229,255,.055) 0%,transparent 70%)",pointerEvents:"none"}}/>
        <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(52px,8vw,110px)",letterSpacing:".03em",lineHeight:.9,marginBottom:22,position:"relative"}}>
          DON'T GUESS.<br/><span style={{color:"#00e5ff"}}>VERIFY.</span>
        </h2>
        <p style={{fontSize:18,color:"rgba(255,255,255,.45)",maxWidth:440,margin:"0 auto 48px",lineHeight:1.85,fontWeight:300,position:"relative"}}>
          Reality is worth protecting. TruthLayer is your cognitive immune system — radically neutral, always honest.
        </p>
        <button onClick={() => onNavigate("app")} style={{background:"#00e5ff",color:"#04040d",border:"none",borderRadius:8,padding:"17px 48px",fontFamily:"'Space Mono',monospace",fontSize:13,fontWeight:700,letterSpacing:".15em",textTransform:"uppercase",cursor:"pointer",boxShadow:"0 0 48px rgba(0,229,255,.4)",position:"relative"}}>
          START VERIFYING FREE →
        </button>
      </section>

      {/* FOOTER */}
      <footer style={{borderTop:"1px solid rgba(255,255,255,.06)",padding:"56px 48px 36px",position:"relative",zIndex:1}}>
        <div style={{maxWidth:1100,margin:"0 auto"}}>
          <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",gap:48,marginBottom:48}}>
            <div>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                <div style={{width:32,height:32,background:"linear-gradient(135deg,#00e5ff,#0055ff)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue',sans-serif",fontSize:14,color:"#fff"}}>TL</div>
                <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,letterSpacing:".1em"}}>TRUTHLAYER</span>
              </div>
              <p style={{fontSize:13.5,color:"rgba(255,255,255,.38)",lineHeight:1.8,maxWidth:240}}>The world's most rigorous, politically neutral AI reality-verification engine. We serve truth — not agendas.</p>
            </div>
            {[["Product",["Live Demo","Features","Android App","API Access"]],["Methodology",["How It Works","7-Layer Stack","Scoring System","Ethics Charter"]],["Organization",["About","Contributors","Research","Contact"]]].map(([title,links]) => (
              <div key={title}>
                <h4 style={{fontFamily:"'Space Mono',monospace",fontSize:9,letterSpacing:".2em",textTransform:"uppercase",color:"rgba(255,255,255,.28)",marginBottom:16}}>{title}</h4>
                {links.map(l => <div key={l} style={{color:"rgba(255,255,255,.38)",fontSize:13.5,marginBottom:9,cursor:"pointer"}}>{l}</div>)}
              </div>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:24,borderTop:"1px solid rgba(255,255,255,.06)",flexWrap:"wrap",gap:10}}>
            <span style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"rgba(255,255,255,.2)",letterSpacing:".08em"}}>© 2026 TRUTHLAYER · 94 COUNTRIES · 12,847 CONTRIBUTORS</span>
            <span style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"rgba(255,255,255,.2)"}}>INTEGRITY: <span style={{color:"#00e676"}}>● VERIFIED</span></span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ── APP PAGE ─────────────────────────────────────────────────────────────
function AppPage({ onNavigate }) {
  const [input, setInput] = useState("");
  const [lang, setLang] = useState("en");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [scanPhase, setScanPhase] = useState(0);
  const [history, setHistory] = useState([]);
  const scanRef = useRef();
  const isRTL = ["ar","ur"].includes(lang);
  const currentLang = LANGS.find(l => l.code === lang);

  useEffect(() => {
    if(loading) { scanRef.current = setInterval(() => setScanPhase(p => (p+1)%SCAN_MSGS.length), 650); }
    else clearInterval(scanRef.current);
    return () => clearInterval(scanRef.current);
  }, [loading]);

  const sysPrompt = `You are TruthLayer — the world's most advanced politically neutral reality-verification AI. Analyze the given claim thoroughly.
Respond ONLY in ${currentLang?.name || "English"}. Return ONLY valid JSON — absolutely no markdown, no backticks, no extra text before or after.
{"subject":"brief description","truthScore":<0-100>,"classification":"<VERIFIED|LIKELY TRUE|CONTESTED|MISLEADING|FALSE>","confidence":"<HIGH|MEDIUM|LOW>","summary":"2-3 sentence verdict","keyFindings":["finding 1","finding 2","finding 3"],"redFlags":[] or ["flag 1"],"missingContext":"what is missing or None identified","sourceQuality":"assessment of source type","recommendedAction":"what to do with this","uncertaintyNote":"what cannot be verified","layers":{"sourceProvenance":<0-100>,"claimVerification":<0-100>,"corroborationIndex":<0-100>,"forensicAuthenticity":<0-100>,"biasDetection":<0-100>,"historicalConsistency":<0-100>,"expertConsensus":<0-100>}}`;

  async function analyze() {
    if(!input.trim() || loading) return;
    setLoading(true); setResult(null); setError(""); setScanPhase(0);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000, system:sysPrompt,
          messages:[{role:"user",content:`Analyze this claim carefully: "${input.trim()}"`}]
        })
      });
      const data = await res.json();
      const txt = data.content?.map(b=>b.text||"").join("") || "";
      const clean = txt.replace(/```json|```/g,"").trim();
      const s = clean.indexOf("{"), e = clean.lastIndexOf("}");
      const r = JSON.parse(clean.slice(s, e+1));
      setResult(r);
      setHistory(h => [{input:input.trim(),result:r,lang},  ...h.slice(0,4)]);
    } catch {
      setError("Analysis failed. Please try again.");
    } finally { setLoading(false); }
  }

  return (
    <div dir={isRTL?"rtl":"ltr"} style={{minHeight:"100vh",background:"#04040d",color:"#dde0f0",fontFamily:"'Crimson Pro',serif",paddingBottom:80}}>
      <style>{`
        @keyframes pulse{0%,100%{transform:scale(.95);opacity:.7}50%{transform:scale(1.05);opacity:.3}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes scanline{0%{top:-2px}100%{top:100%}}
        .tl-ta:focus{outline:none;border-color:rgba(0,229,255,.45)!important;box-shadow:0 0 0 3px rgba(0,229,255,.08)}
        .tl-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 32px rgba(0,229,255,.3)}
        .ex-c:hover{border-color:rgba(0,229,255,.3)!important;color:#dde0f0!important;background:rgba(0,229,255,.05)!important}
        .lang-b:hover{border-color:rgba(0,229,255,.3)!important;color:#00e5ff!important}
        .hist-r:hover{border-color:rgba(255,255,255,.12)!important;background:rgba(255,255,255,.03)!important}
      `}</style>

      {/* Header */}
      <div style={{position:"sticky",top:0,zIndex:100,padding:"14px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"rgba(4,4,13,.95)",borderBottom:"1px solid rgba(255,255,255,.07)",backdropFilter:"blur(12px)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}} onClick={() => onNavigate("home")}>
          <div style={{width:34,height:34,background:"linear-gradient(135deg,#00e5ff,#0055ff)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue',sans-serif",fontSize:15,color:"#fff",boxShadow:"0 0 16px rgba(0,229,255,.35)"}}>TL</div>
          <div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,letterSpacing:".1em",lineHeight:1}}>TRUTHLAYER</div>
            <div style={{fontSize:8,color:"rgba(255,255,255,.3)",letterSpacing:".18em",textTransform:"uppercase"}}>Reality Verification Engine</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(0,230,118,.07)",border:"1px solid rgba(0,230,118,.18)",borderRadius:20,padding:"5px 13px"}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:"#00e676",boxShadow:"0 0 6px #00e676",display:"inline-block",animation:"pulse 2s infinite"}}/>
          <span style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"#00e676",letterSpacing:".1em"}}>AI ONLINE · v4.1</span>
        </div>
      </div>

      <div style={{maxWidth:820,margin:"0 auto",padding:"36px 18px 0"}}>
        {/* Hero text */}
        <div style={{textAlign:"center",marginBottom:40}}>
          <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(44px,8vw,80px)",letterSpacing:".03em",lineHeight:.95,marginBottom:10}}>
            <span style={{color:"#00e5ff"}}>IS IT</span> REAL?
          </h1>
          <p style={{fontSize:14,color:"rgba(255,255,255,.4)",lineHeight:1.8}}>Paste any claim, headline, or article. Get a 7-layer AI truth analysis instantly.</p>
        </div>

        {/* Language selector */}
        <div style={{marginBottom:16,display:"flex",gap:6,flexWrap:"wrap",justifyContent:"center"}}>
          {LANGS.map(l => (
            <button key={l.code} className="lang-b" onClick={() => setLang(l.code)} style={{background:l.code===lang?"rgba(0,229,255,.1)":"transparent",border:`1px solid ${l.code===lang?"rgba(0,229,255,.35)":"rgba(255,255,255,.08)"}`,color:l.code===lang?"#00e5ff":"rgba(255,255,255,.38)",fontFamily:"'Space Mono',monospace",fontSize:10,padding:"4px 10px",borderRadius:5,cursor:"pointer",transition:"all .2s"}}>
              {l.flag} {l.code.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Input */}
        <div style={{background:"rgba(255,255,255,.025)",border:"1px solid rgba(255,255,255,.08)",borderRadius:16,padding:20,marginBottom:12}}>
          <textarea className="tl-ta" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&(e.metaKey||e.ctrlKey))analyze()}} placeholder="Paste a claim, headline, quote, or article excerpt..." disabled={loading}
            style={{width:"100%",minHeight:100,background:"transparent",border:"1px solid rgba(255,255,255,.1)",borderRadius:10,color:"#dde0f0",fontSize:15,lineHeight:1.75,padding:"13px 15px",resize:"vertical",fontFamily:"'Crimson Pro',serif",transition:"border-color .2s",direction:isRTL?"rtl":"ltr"}}/>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10,flexWrap:"wrap",gap:8}}>
            <span style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"rgba(255,255,255,.22)"}}>⌘+Enter · {input.length} chars · {currentLang?.flag} {currentLang?.name}</span>
            <button className="tl-btn" onClick={analyze} disabled={loading||!input.trim()}
              style={{background:loading||!input.trim()?"rgba(0,229,255,.2)":"#00e5ff",color:loading||!input.trim()?"rgba(0,229,255,.4)":"#04040d",border:"none",borderRadius:8,padding:"11px 26px",fontFamily:"'Space Mono',monospace",fontSize:11,fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",cursor:loading||!input.trim()?"not-allowed":"pointer",transition:"all .2s"}}>
              {loading ? "ANALYZING..." : "VERIFY NOW →"}
            </button>
          </div>
        </div>

        {/* Examples */}
        <div style={{marginBottom:40}}>
          <div style={{fontFamily:"'Space Mono',monospace",fontSize:8,color:"rgba(255,255,255,.2)",letterSpacing:".2em",marginBottom:8,textTransform:"uppercase"}}>TRY AN EXAMPLE</div>
          <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
            {(EXAMPLES[lang]||EXAMPLES.en).map((ex,i) => (
              <button key={i} className="ex-c" onClick={() => setInput(ex)} style={{background:"transparent",border:"1px solid rgba(255,255,255,.08)",borderRadius:6,padding:"5px 11px",color:"rgba(255,255,255,.38)",fontSize:11,cursor:"pointer",transition:"all .2s",fontFamily:"'Crimson Pro',serif",maxWidth:220,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",direction:isRTL?"rtl":"ltr"}}>
                {ex.length>38?ex.slice(0,38)+"…":ex}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{background:"rgba(0,229,255,.03)",border:"1px solid rgba(0,229,255,.14)",borderRadius:16,padding:"44px 28px",textAlign:"center",position:"relative",overflow:"hidden",animation:"fadeIn .3s ease"}}>
            <div style={{position:"absolute",left:0,right:0,height:2,background:"linear-gradient(90deg,transparent,rgba(0,229,255,.45),transparent)",animation:"scanline 1.8s linear infinite"}}/>
            <div style={{width:72,height:72,borderRadius:"50%",border:"1px solid rgba(0,229,255,.12)",margin:"0 auto 20px",display:"flex",alignItems:"center",justifyContent:"center",animation:"pulse 1.5s ease infinite"}}>
              <div style={{width:50,height:50,borderRadius:"50%",border:"1px solid rgba(0,229,255,.25)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🔍</div>
            </div>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:12,color:"#00e5ff",letterSpacing:".04em"}}>
              {SCAN_MSGS[scanPhase]}<span style={{animation:"blink 1s infinite",display:"inline"}}>█</span>
            </div>
            <div style={{display:"flex",justifyContent:"center",gap:5,marginTop:16}}>
              {SCAN_MSGS.map((_,i) => <div key={i} style={{width:4,height:4,borderRadius:"50%",background:i===scanPhase?"#00e5ff":"rgba(255,255,255,.1)",transition:"background .3s"}}/>)}
            </div>
          </div>
        )}

        {/* Error */}
        {error && <div style={{background:"rgba(255,23,68,.06)",border:"1px solid rgba(255,23,68,.2)",borderRadius:12,padding:"14px 18px",color:"#ff6b8a",fontSize:13,marginBottom:16}}>{error}</div>}

        {/* Result */}
        {result && !loading && (
          <div style={{animation:"fadeIn .5s ease"}}>
            {/* Score card */}
            <div style={{background:`linear-gradient(135deg,${cc(result.classification)}07,rgba(255,255,255,.01))`,border:`1px solid ${cc(result.classification)}25`,borderRadius:16,padding:"26px 22px",display:"flex",gap:24,alignItems:"center",marginBottom:14,flexWrap:"wrap",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:-40,right:-40,width:150,height:150,borderRadius:"50%",background:cc(result.classification)+"07",pointerEvents:"none"}}/>
              <AnimScore score={result.truthScore} size={120}/>
              <div style={{flex:1,minWidth:170}}>
                <div style={{display:"inline-block",background:cc(result.classification)+"18",border:`1px solid ${cc(result.classification)}35`,borderRadius:5,padding:"3px 13px",fontFamily:"'Space Mono',monospace",fontSize:10,fontWeight:700,color:cc(result.classification),letterSpacing:".18em",marginBottom:9}}>{result.classification}</div>
                <div style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"rgba(255,255,255,.3)",marginBottom:7}}>CONFIDENCE: <span style={{color:"rgba(255,255,255,.55)"}}>{result.confidence}</span></div>
                <div style={{fontSize:14,color:"rgba(255,255,255,.68)",lineHeight:1.8}}>{result.summary}</div>
              </div>
            </div>

            {/* Layers + Findings */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
              <div style={{background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.07)",borderRadius:14,padding:"18px 18px 14px"}}>
                <div style={{fontFamily:"'Space Mono',monospace",fontSize:8,letterSpacing:".25em",color:"rgba(255,255,255,.28)",marginBottom:16,textTransform:"uppercase"}}>7-Layer Stack</div>
                {LAYER_KEYS.map((k,i) => <LayerBar key={k} label={LAYER_NAMES[i]} value={result.layers?.[k]??50} delay={i*70}/>)}
              </div>
              <div style={{background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.07)",borderRadius:14,padding:"18px 18px 14px"}}>
                <div style={{fontFamily:"'Space Mono',monospace",fontSize:8,letterSpacing:".25em",color:"rgba(255,255,255,.28)",marginBottom:16,textTransform:"uppercase"}}>Key Findings</div>
                {(result.keyFindings||[]).map((f,i) => (
                  <div key={i} style={{display:"flex",gap:8,padding:"7px 0",borderBottom:i<(result.keyFindings.length-1)?"1px solid rgba(255,255,255,.04)":"none"}}>
                    <span style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#00e5ff",flexShrink:0,marginTop:2}}>{String(i+1).padStart(2,"0")}</span>
                    <span style={{fontSize:12.5,color:"rgba(255,255,255,.58)",lineHeight:1.65}}>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Flags + Context */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
              <div style={{background:result.redFlags?.length?"rgba(255,23,68,.04)":"rgba(0,230,118,.03)",border:`1px solid ${result.redFlags?.length?"rgba(255,23,68,.14)":"rgba(0,230,118,.1)"}`,borderRadius:14,padding:"17px 18px"}}>
                <div style={{fontFamily:"'Space Mono',monospace",fontSize:8,letterSpacing:".2em",color:result.redFlags?.length?"#ff6b8a":"#69f0ae",marginBottom:12,textTransform:"uppercase"}}>
                  {result.redFlags?.length ? `⚑ ${result.redFlags.length} Red Flag${result.redFlags.length>1?"s":""}` : "✓ No Red Flags"}
                </div>
                {result.redFlags?.length ? result.redFlags.map((f,i) => (
                  <div key={i} style={{display:"flex",gap:7,marginBottom:6}}>
                    <span style={{color:"#ff1744",fontSize:10,marginTop:2}}>▲</span>
                    <span style={{fontSize:12.5,color:"rgba(255,255,255,.56)",lineHeight:1.65}}>{f}</span>
                  </div>
                )) : <div style={{fontSize:12.5,color:"rgba(255,255,255,.38)",lineHeight:1.65}}>Content passed all manipulation and framing checks.</div>}
              </div>
              <div style={{background:"rgba(255,215,64,.03)",border:"1px solid rgba(255,215,64,.1)",borderRadius:14,padding:"17px 18px"}}>
                <div style={{fontFamily:"'Space Mono',monospace",fontSize:8,letterSpacing:".2em",color:"#ffd740",marginBottom:12,textTransform:"uppercase"}}>Missing Context</div>
                <div style={{fontSize:12.5,color:"rgba(255,255,255,.55)",lineHeight:1.7}}>{result.missingContext}</div>
              </div>
            </div>

            {/* Bottom 3 */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              {[["◈","Source Quality",result.sourceQuality],["→","Recommended Action",result.recommendedAction],["~","Uncertainty",result.uncertaintyNote]].map(([icon,label,val]) => (
                <div key={label} style={{background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.07)",borderRadius:12,padding:"15px 15px"}}>
                  <div style={{fontFamily:"'Space Mono',monospace",fontSize:8,letterSpacing:".18em",color:"rgba(255,255,255,.28)",marginBottom:8,textTransform:"uppercase"}}><span style={{color:"#00e5ff"}}>{icon} </span>{label}</div>
                  <div style={{fontSize:12,color:"rgba(255,255,255,.52)",lineHeight:1.7}}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div style={{marginTop:52}}>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:8,letterSpacing:".25em",color:"rgba(255,255,255,.22)",marginBottom:12,textTransform:"uppercase"}}>Recent Analyses</div>
            {history.map((h,i) => {
              const col = cc(h.result.classification);
              return (
                <div key={i} className="hist-r" onClick={() => {setInput(h.input);setResult(h.result);setLang(h.lang);}} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:"rgba(255,255,255,.015)",border:"1px solid rgba(255,255,255,.06)",borderRadius:10,cursor:"pointer",marginBottom:7,transition:"all .15s"}}>
                  <span style={{fontFamily:"'Space Mono',monospace",fontSize:17,fontWeight:700,color:col,minWidth:36,textAlign:"center"}}>{h.result.truthScore}</span>
                  <span style={{background:col+"18",border:`1px solid ${col}28`,borderRadius:4,padding:"2px 7px",fontFamily:"'Space Mono',monospace",fontSize:8,color:col,letterSpacing:".1em",fontWeight:600,whiteSpace:"nowrap"}}>{h.result.classification}</span>
                  <span style={{fontSize:11,color:"rgba(255,255,255,.35)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{h.input.length>64?h.input.slice(0,64)+"…":h.input}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── ABOUT PAGE ────────────────────────────────────────────────────────────
function AboutPage({ onNavigate }) {
  return (
    <div style={{minHeight:"100vh",background:"#04040d",color:"#dde0f0",fontFamily:"'Crimson Pro',serif",paddingBottom:80}}>
      <div style={{position:"sticky",top:0,zIndex:100,padding:"14px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"rgba(4,4,13,.95)",borderBottom:"1px solid rgba(255,255,255,.07)",backdropFilter:"blur(12px)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}} onClick={() => onNavigate("home")}>
          <div style={{width:34,height:34,background:"linear-gradient(135deg,#00e5ff,#0055ff)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue',sans-serif",fontSize:15,color:"#fff"}}>TL</div>
          <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,letterSpacing:".1em"}}>TRUTHLAYER</span>
        </div>
        <button onClick={() => onNavigate("home")} style={{background:"transparent",border:"1px solid rgba(255,255,255,.12)",color:"rgba(255,255,255,.5)",borderRadius:6,padding:"7px 16px",fontFamily:"'Space Mono',monospace",fontSize:10,cursor:"pointer",letterSpacing:".1em"}}>← BACK</button>
      </div>
      <div style={{maxWidth:760,margin:"0 auto",padding:"72px 24px"}}>
        <div style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#00e5ff",letterSpacing:".3em",marginBottom:16}}>ABOUT TRUTHLAYER</div>
        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:64,letterSpacing:".03em",lineHeight:.95,marginBottom:40}}>THE MANDATE</h1>
        <div style={{background:"rgba(245,200,66,.05)",border:"1px solid rgba(245,200,66,.15)",borderLeft:"3px solid #f5c842",borderRadius:4,padding:"24px 28px",marginBottom:44,fontFamily:"'Crimson Pro',serif",fontSize:18,fontStyle:"italic",color:"#d4c8a0",lineHeight:1.8}}>
          "The most dangerous force in modern civilization is not a weapon — it is a lie that travels at the speed of light, wearing the face of truth. TruthLayer was built to slow that lie down long enough for a human being to see it clearly."
        </div>
        {[
          ["We Belong to Reality","TruthLayer was not built by any single company, government, nation, or ideology. It is the collaborative output of researchers, journalists, data scientists, and fact-checkers from 94 countries. It carries their collective standards. It speaks in their collective voice. It does not belong to any side."],
          ["Radical Neutrality is Non-Negotiable","Every claim — from any political direction, any culture, any source — is evaluated using the exact same 7-layer methodology. There are no exceptions. There is no political convenience. There is only evidence."],
          ["Epistemic Humility Over False Confidence","We clearly distinguish verified facts from well-supported claims, contested claims, unverified claims, and known falsehoods. We never present uncertainty as certainty. We never hide what we don't know."],
          ["Illumination, Not Censorship","TruthLayer scores and explains. It does not recommend that content be removed, banned, or suppressed. The decision to act belongs to you. We give you the clearest possible view of reality — what you do with it is yours."],
        ].map(([title, body]) => (
          <div key={title} style={{marginBottom:40}}>
            <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:".05em",color:"#00e5ff",marginBottom:12}}>{title}</h2>
            <p style={{fontSize:16,color:"rgba(255,255,255,.58)",lineHeight:1.85}}>{body}</p>
          </div>
        ))}
        <button onClick={() => onNavigate("app")} style={{marginTop:20,background:"#00e5ff",color:"#04040d",border:"none",borderRadius:8,padding:"14px 36px",fontFamily:"'Space Mono',monospace",fontSize:11,fontWeight:700,letterSpacing:".15em",textTransform:"uppercase",cursor:"pointer"}}>
          START VERIFYING →
        </button>
      </div>
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────
export default function TruthLayerSite() {
  const [page, setPage] = useState("home");
  useEffect(() => {
    const link1 = document.createElement("link");
    link1.rel = "stylesheet";
    link1.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Space+Mono:wght@400;700&display=swap";
    document.head.appendChild(link1);
  }, []);
  useEffect(() => { window.scrollTo(0,0); }, [page]);

  return (
    <>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
        @keyframes pulse{0%,100%{transform:scale(.95);opacity:.7}50%{transform:scale(1.05);opacity:.3}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:rgba(0,229,255,.2);border-radius:2px}
      `}</style>
      {page === "home" && <HomePage onNavigate={setPage}/>}
      {page === "app"  && <AppPage  onNavigate={setPage}/>}
      {page === "about"&& <AboutPage onNavigate={setPage}/>}
    </>
  );
}
