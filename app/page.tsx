"use client";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Activity, ChevronDown, Menu, Search, ShieldCheck, Trophy, Wallet, CircleHelp, X, UserRound } from "lucide-react";
type Match={id:number;league:string;time:string;home:string;away:string;odds:string[]};
type AccountUser={id:string;displayName:string;email:string;phone:string;accountStatus:string};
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
 const [authOpen,setAuthOpen]=useState(false);
 const [authMode,setAuthMode]=useState<"login"|"signup">("login");
 const [authMessage,setAuthMessage]=useState("");
 const [authLoading,setAuthLoading]=useState(false);
 const [currentUser,setCurrentUser]=useState<AccountUser|null>(null);
 const visible=useMemo(()=>sport==="Football"?matches:[],[sport]);
 useEffect(()=>{fetch("/api/auth/session").then(r=>r.json()).then(d=>setCurrentUser(d.user||null)).catch(()=>setCurrentUser(null));},[]);
 const addPick=(match:Match,outcome:string,odd:string)=>{
  setSelected(old=>old.some(p=>p.match.id===match.id)?old.map(p=>p.match.id===match.id?{match,outcome,odd}:p):[...old,{match,outcome,odd}]);setNotice("");
 };
 const totalOdds=selected.reduce((n,p)=>n*Number(p.odd),1);
 const potential=Number(stake||0)*totalOdds;
 async function submitAuth(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setAuthLoading(true);setAuthMessage("");
  const form=new FormData(e.currentTarget);
  const payload:Record<string,string>={email:String(form.get("email")||""),password:String(form.get("password")||"")};
  if(authMode==="signup"){payload.name=String(form.get("name")||"");payload.phone=String(form.get("phone")||"");payload.dateOfBirth=String(form.get("dateOfBirth")||"");}
  try{
   const response=await fetch("/api/auth/"+authMode,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const data=await response.json();
   if(!response.ok){setAuthMessage(data.error||"Unable to complete your request.");return;}
   setCurrentUser(data.user);setAuthOpen(false);setAuthMessage("");setNotice(authMode==="signup"?"Account created. Complete identity checks before any regulated activity.":"You are signed in.");
  }catch{setAuthMessage("Connection problem. Please try again.");}
  finally{setAuthLoading(false);}
 }
 async function signOut(){
  await fetch("/api/auth/logout",{method:"POST"});setCurrentUser(null);setNotice("You have signed out.");
 }
 function openAuth(mode:"login"|"signup"){setAuthMode(mode);setAuthMessage("");setAuthOpen(true);}
 return <main>
 <header className="topbar"><div className="brand"><span className="brand-mark">A</span><span>AFRI<span className="gold">BET NG</span></span></div><nav><a className="active" href="#">Sports</a><a href="#live">Live</a><a href="#promos">Promotions</a></nav><div className="top-actions"><button className="ghost"><Search size={17}/></button>{currentUser?<><span className="signed-in"><UserRound size={15}/>{currentUser.displayName.split(" ")[0]}</span><button className="outline" onClick={signOut}>Log out</button></>:<><button className="outline" onClick={()=>openAuth("login")}>Log in</button><button className="gold-btn" onClick={()=>openAuth("signup")}>Join now</button></>}</div><button className="mobile-menu"><Menu/></button></header>
 <section className="hero"><div><div className="eyebrow"><Activity size={14}/> THE GAME STARTS HERE</div><h1>Every match.<br/><span>More excitement.</span></h1><p>Your sports destination. Follow fixtures, explore markets and build a demo betslip.</p><button className="gold-btn hero-btn" onClick={()=>openAuth("signup")}>Create an account</button></div><div className="hero-ball">⚽</div></section>
 <div className="status"><ShieldCheck size={16}/> PREVIEW ENVIRONMENT <b>•</b> Demo betting only — no real-money deposits or wagers.</div>
 <div className="layout"><aside className="sidebar"><h3>SPORTS</h3>{["Football","Basketball","Tennis","Volleyball","Esports"].map((s,i)=><button key={s} className={`sport ${sport===s?"chosen":""}`} onClick={()=>setSport(s)}><span>{["⚽","🏀","🎾","🏐","🎮"][i]}</span>{s}<ChevronDown size={14}/></button>)}<div className="side-card"><Trophy/><b>Top competitions</b><span>Premier League</span><span>La Liga</span><span>Champions League</span></div></aside>
 <section className="content" id="matches"><div className="section-head"><div><div className="eyebrow">TODAY'S ACTION</div><h2>{sport} matches</h2></div><button className="filter">All competitions <ChevronDown size={15}/></button></div>
 {visible.length?visible.map(m=><article className="match" key={m.id}><div className="league">{m.league}<span>{m.time}</span></div><div className="match-main"><div className="teams"><b>{m.home}</b><b>{m.away}</b></div><div className="odds">{["1","X","2"].map((label,i)=><button key={label} onClick={()=>addPick(m,label,m.odds[i])} className={selected.some(p=>p.match.id===m.id&&p.outcome===label)?"odd selected":"odd"}><small>{label}</small><b>{m.odds[i]}</b></button>)}</div></div></article>):<div className="empty">Fixtures for {sport} will appear when a verified sports-data provider is connected.</div>}</section>
 <aside className="betslip"><div className="slip-head"><b>Bet slip</b><span>{selected.length}</span></div>{selected.length?selected.map(p=><div className="pick" key={p.match.id}><button className="remove" onClick={()=>setSelected(old=>old.filter(x=>x.match.id!==p.match.id))}>×</button><b>{p.match.home} vs {p.match.away}</b><span>Outcome {p.outcome} · {p.odd}</span></div>):<div className="slip-empty">Select odds to add a match to your betslip.</div>}
 <label className="stake-label">Demo stake (₦)</label><input className="stake" value={stake} onChange={e=>setStake(e.target.value.replace(/[^0-9.]/g,""))} inputMode="decimal"/><div className="calc"><span>Total odds</span><b>{totalOdds.toFixed(2)}</b></div><div className="calc"><span>Potential return</span><b>₦{selected.length?potential.toLocaleString("en-NG",{maximumFractionDigits:2}):"0.00"}</b></div><button className="place" onClick={()=>setNotice(selected.length?"Demo only: no wager has been placed and no money has been taken.":"Choose at least one selection first.")}>Place demo bet</button>{notice&&<p className="notice">{notice}</p>}<p className="tiny">Illustrative odds only. Fixtures and prices are sample data, not live market offers.</p></aside></div>
 <section className="lower" id="live"><div><Activity/><h3>Live centre</h3><p>Live scores and match events will be connected through a licensed data provider.</p></div><div id="promos"><Wallet/><h3>Account & wallet</h3><p>Secure account access is available for the demo. Identity checks and compliant payment integrations are separate launch requirements.</p></div><div><CircleHelp/><h3>Play responsibly</h3><p>Age restrictions, limits, time-outs and self-exclusion are core platform requirements.</p></div></section>
 <footer>© {new Date().getFullYear()} AFRIBET NG. Independent platform prototype. 18+ only. <span>Terms · Privacy · Responsible play</span></footer>
 {authOpen&&<div className="auth-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setAuthOpen(false);}}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="auth-close" type="button" aria-label="Close" onClick={()=>setAuthOpen(false)}><X size={20}/></button><div className="auth-brand"><span className="brand-mark">A</span><b>AFRI<span className="gold">BET NG</span></b></div><div className="eyebrow">{authMode==="signup"?"CREATE YOUR ACCOUNT":"WELCOME BACK"}</div><h2 id="auth-title">{authMode==="signup"?"Join AFRIBET NG":"Log in to AFRIBET NG"}</h2><p className="auth-subtitle">{authMode==="signup"?"Create your demo account to access your profile.":"Enter your details to access your account."}</p><form onSubmit={submitAuth} className="auth-form">{authMode==="signup"&&<><label>Full name<input name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} placeholder="Your full name"/></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required placeholder="+2348012345678"/></label><label>Date of birth<input name="dateOfBirth" type="date" required max={new Date().toISOString().slice(0,10)}/></label></>}<label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><label>Password<input name="password" type="password" autoComplete={authMode==="signup"?"new-password":"current-password"} required minLength={authMode==="signup"?12:1} maxLength={72} placeholder={authMode==="signup"?"At least 12 characters":"Your password"}/></label>{authMode==="signup"&&<p className="password-hint">Use at least 12 characters, including letters and numbers. You must be 18 or older.</p>}{authMessage&&<p className="auth-error" role="alert">{authMessage}</p>}<button className="gold-btn auth-submit" disabled={authLoading}>{authLoading?"Please wait…":authMode==="signup"?"Create account":"Log in"}</button></form><p className="auth-switch">{authMode==="signup"?"Already have an account?":"New to AFRIBET NG?"} <button type="button" onClick={()=>{setAuthMode(authMode==="signup"?"login":"signup");setAuthMessage("");}}>{authMode==="signup"?"Log in":"Create account"}</button></p><p className="auth-legal">Demo accounts only. Identity verification and regulatory approval are required before any real-money activity.</p></section></div>}
 </main>;
}
