"use client";
import {useMemo,useState} from "react";
import {Activity,ChevronDown,Menu,Search,ShieldCheck,Trophy,Wallet,CircleHelp} from "lucide-react";
type Match={id:number;league:string;time:string;home:string;away:string;odds:string[]};
const matches:Match[]=[
{id:1,league:"ENGLISH PREMIER LEAGUE",time:"Today · 18:30",home:"Arsenal",away:"Brighton",odds:["1.72","3.80","4.90"]},
{id:2,league:"SPANISH LA LIGA",time:"Today · 20:00",home:"Real Madrid",away:"Sevilla",odds:["1.48","4.40","6.20"]},
{id:3,league:"ITALIAN SERIE A",time:"Today · 20:45",home:"Inter",away:"Atalanta",odds:["1.95","3.50","3.75"]},
{id:4,league:"GERMAN BUNDESLIGA",time:"Tomorrow · 17:30",home:"Bayern",away:"Dortmund",odds:["1.65","4.10","4.60"]}
];
export default function Home(){
 const [sport,setSport]=useState("Football");
 const [selected,setSelected]=useState<{match:Match;outcome:string;odd:string}[]>([]);
 const [stake,setStake]=useState("1000");
 const [notice,setNotice]=useState("");
 const visible=useMemo(()=>sport==="Football"?matches:[],[sport]);
 const addPick=(match:Match,outcome:string,odd:string)=>{
  setSelected(old=>old.some(p=>p.match.id===match.id)?old.map(p=>p.match.id===match.id?{match,outcome,odd}:p):[...old,{match,outcome,odd}]);setNotice("");
 };
 const totalOdds=selected.reduce((n,p)=>n*Number(p.odd),1);
 const potential=Number(stake||0)*totalOdds;
 return <main>
 <header className="topbar"><div className="brand"><span className="brand-mark">P</span><span>PAWA<span className="gold">BET</span></span></div><nav><a className="active" href="#">Sports</a><a href="#live">Live</a><a href="#promos">Promotions</a></nav><div className="top-actions"><button className="ghost"><Search size={17}/></button><button className="outline">Log in</button><button className="gold-btn">Join now</button></div><button className="mobile-menu"><Menu/></button></header>
 <section className="hero"><div><div className="eyebrow"><Activity size={14}/> THE GAME STARTS HERE</div><h1>Every match.<br/><span>More excitement.</span></h1><p>Your sports destination. Follow fixtures, explore markets and build a demo betslip.</p><a className="gold-btn hero-btn" href="#matches">Explore matches</a></div><div className="hero-ball">⚽</div></section>
 <div className="status"><ShieldCheck size={16}/> PREVIEW ENVIRONMENT <b>•</b> Demo betting only — no real-money deposits or wagers.</div>
 <div className="layout"><aside className="sidebar"><h3>SPORTS</h3>{["Football","Basketball","Tennis","Volleyball","Esports"].map((s,i)=><button key={s} className={`sport ${sport===s?"chosen":""}`} onClick={()=>setSport(s)}><span>{["⚽","🏀","🎾","🏐","🎮"][i]}</span>{s}<ChevronDown size={14}/></button>)}<div className="side-card"><Trophy/><b>Top competitions</b><span>Premier League</span><span>La Liga</span><span>Champions League</span></div></aside>
 <section className="content" id="matches"><div className="section-head"><div><div className="eyebrow">TODAY'S ACTION</div><h2>{sport} matches</h2></div><button className="filter">All competitions <ChevronDown size={15}/></button></div>
 {visible.length?visible.map(m=><article className="match" key={m.id}><div className="league">{m.league}<span>{m.time}</span></div><div className="match-main"><div className="teams"><b>{m.home}</b><b>{m.away}</b></div><div className="odds">{["1","X","2"].map((label,i)=><button key={label} onClick={()=>addPick(m,label,m.odds[i])} className={selected.some(p=>p.match.id===m.id&&p.outcome===label)?"odd selected":"odd"}><small>{label}</small><b>{m.odds[i]}</b></button>)}</div></div></article>):<div className="empty">Fixtures for {sport} will appear when a verified sports-data provider is connected.</div>}</section>
 <aside className="betslip"><div className="slip-head"><b>Bet slip</b><span>{selected.length}</span></div>{selected.length?selected.map(p=><div className="pick" key={p.match.id}><button className="remove" onClick={()=>setSelected(old=>old.filter(x=>x.match.id!==p.match.id))}>×</button><b>{p.match.home} vs {p.match.away}</b><span>Outcome {p.outcome} · {p.odd}</span></div>):<div className="slip-empty">Select odds to add a match to your betslip.</div>}
 <label className="stake-label">Demo stake (₦)</label><input className="stake" value={stake} onChange={e=>setStake(e.target.value.replace(/[^0-9.]/g,""))} inputMode="decimal"/><div className="calc"><span>Total odds</span><b>{totalOdds.toFixed(2)}</b></div><div className="calc"><span>Potential return</span><b>₦{selected.length?potential.toLocaleString("en-NG",{maximumFractionDigits:2}):"0.00"}</b></div><button className="place" onClick={()=>setNotice(selected.length?"Demo only: no wager has been placed and no money has been taken.":"Choose at least one selection first.")}>Place demo bet</button>{notice&&<p className="notice">{notice}</p>}<p className="tiny">Illustrative odds only. Fixtures and prices are sample data, not live market offers.</p></aside></div>
 <section className="lower" id="live"><div><Activity/><h3>Live centre</h3><p>Live scores and match events will be connected through a licensed data provider.</p></div><div id="promos"><Wallet/><h3>Account & wallet</h3><p>Account, identity checks and compliant payment integrations are planned for later milestones.</p></div><div><CircleHelp/><h3>Play responsibly</h3><p>Age restrictions, limits, time-outs and self-exclusion are core platform requirements.</p></div></section>
 <footer>© {new Date().getFullYear()} PawaBet. Independent platform prototype. 18+ only. <span>Terms · Privacy · Responsible play</span></footer></main>;
}