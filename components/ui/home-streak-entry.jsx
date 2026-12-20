import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {shiftDay} from '../../arena/practice-calendar.js';
import {StreakFireCard} from './streak-fire-card.tsx';

const shortDay=new Intl.DateTimeFormat(undefined,{weekday:'short',timeZone:'UTC'});
const fullDay=new Intl.DateTimeFormat(undefined,{dateStyle:'full',timeZone:'UTC'});
const plural=(n,unit)=>n+' '+unit+(n===1?'':'s');

function HomeStreak() {
  const [{data,error},setState]=useState({data:null,error:false});
  useEffect(()=>{
    let request;
    const refresh=async()=>{
      if(document.hidden)return;
      request?.abort();
      const controller=new AbortController();
      request=controller;
      try {
        const timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
        const res=await fetch('/api/practice/activity?timezone='+encodeURIComponent(timezone),{credentials:'same-origin',cache:'no-store',signal:controller.signal});
        if(!res.ok)throw new Error('Unavailable');
        const data=await res.json();
        if(!/^\d{4}-\d{2}-\d{2}$/.test(data.today)||!Number.isInteger(data.streak)||data.streak<0||!Array.isArray(data.activity))throw new Error('Invalid activity');
        if(!controller.signal.aborted)setState({data,error:false});
      }catch{if(!controller.signal.aborted)setState({data:null,error:true});}
    };
    void refresh();
    const timer=setInterval(refresh,60000);
    window.addEventListener('pageshow',refresh);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{request?.abort();clearInterval(timer);window.removeEventListener('pageshow',refresh);document.removeEventListener('visibilitychange',refresh);};
  },[]);
  const counts=new Map(data?.activity.map(({date,count})=>[date,count]));
  const today=counts.get(data?.today)??0;
  return <StreakFireCard title={data?data.streak+'-day streak':'Practice streak'}
    description={data?(today?plural(today,'graded submission')+' today.':'Submit a Practice problem for grading today.'):(error?'Submission history is unavailable right now.':'Loading your submission history.')}
    intensity={data?.streak?1:.62}>
    {data&&<ul className="sfc-days" aria-label="Graded submissions over the last 7 days">
      {Array.from({length:7},(_,i)=>{
        const date=shiftDay(data.today,i-6), d=new Date(date+'T00:00:00Z'), n=counts.get(date)??0;
        const label=fullDay.format(d)+': '+plural(n,'graded submission');
        return <li key={date} data-date={date} data-active={n>0} aria-current={i===6?'date':undefined} title={label}>
          <span className="sfc-sr">{label}</span><span aria-hidden="true">{shortDay.format(d)}</span><b className="sfc-dot" aria-hidden="true">{n||'·'}</b>
        </li>;
      })}
    </ul>}
    <a className="sfc-action" href="/arena/solve">Go to Practice <span aria-hidden="true">↗</span></a>
  </StreakFireCard>;
}
export function mountHomeStreak(host){createRoot(host).render(<HomeStreak/>);}
