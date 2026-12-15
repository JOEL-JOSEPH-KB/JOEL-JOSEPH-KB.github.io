import { useEffect, useRef, useState } from 'react';

type Props = { finish: (points: number, message: string) => void };
const count = (n: number, label: string) => n+' '+label+(n===1?'':'s');
const random = (n: number) => Math.floor(Math.random()*n);

function useKeys(action: (key: string) => boolean) {
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && action(event.key.toLowerCase())) event.preventDefault();
    };
    window.addEventListener('keydown',handle);
    return () => window.removeEventListener('keydown',handle);
  }, [action]);
}

function useTimer(seconds: number, score: number, finish: Props['finish']) {
  const [end] = useState(() => performance.now() + seconds*1000);
  const [left,setLeft] = useState(seconds);
  useEffect(() => {
    const timer = window.setInterval(() => {
      const remaining = Math.ceil((end-performance.now())/1000);
      if (remaining <= 0) finish(score,"Time's up");
      else setLeft(remaining);
    },100);
    return () => clearInterval(timer);
  },[end,score,finish]);
  return left;
}

function Hunt({finish}: Props) {
  const [score, setScore] = useState(0);
  const [spot, setSpot] = useState([50,50]);
  const left = useTimer(20,score,finish);
  return <>
    <div className="readout">{count(score,'hit')} <b>{left}s</b></div>
    <div className="dish">
      <button className="signal" aria-label="Catch signal" style={{left:spot[0]+'%',top:spot[1]+'%'}}
        onClick={() => {
          setScore(score+1);
          setSpot([spot[0]>=50 ? 12+random(30) : 58+random(30),14+random(72)]);
        }} />
    </div>
  </>;
}

function Bases({finish}: Props) {
  const bases = 'ATCG';
  const [sequence,setSequence] = useState(() => Array.from({length:6},()=>random(4)));
  const [score,setScore] = useState(0);
  const [miss,setMiss] = useState(false);
  const left = useTimer(30,score,finish);
  function answer(i:number) {
    const correct = i === (sequence[0]^1);
    setMiss(!correct);
    setScore(Math.max(0,score+(correct ? 1 : -1)));
    if (correct) setSequence([...sequence.slice(1),random(4)]);
  }
  useKeys(k => {
    const i = bases.indexOf(k.toUpperCase());
    if (i<0) return false;
    answer(i);
    return true;
  });
  return <>
    <div className="readout">{count(score,'point')} <b>{left}s</b></div>
    <div className="sequence">{sequence.map((n,i)=><span key={i}>{bases[n]}</span>)}</div>
    <p role="status">{miss ? 'Try again · −1 point' : 'Pair the highlighted base'}</p>
    <div className="choices">{[...bases].map((base,i)=><button key={base} onClick={()=>answer(i)}>{base}</button>)}</div>
  </>;
}

function Echo({finish}: Props) {
  const [pattern,setPattern] = useState(()=>[random(4),random(4)]);
  const [flash,setFlash] = useState(-1);
  const [step,setStep] = useState(-1);
  useEffect(()=>{
    const interval = Math.max(360,720-pattern.length*25);
    const timers = pattern.flatMap((n,i)=>[
      window.setTimeout(()=>setFlash(n),500+i*interval),
      window.setTimeout(()=>setFlash(-1),500+(i+0.65)*interval),
    ]);
    timers.push(window.setTimeout(()=>setStep(0),500+pattern.length*interval));
    return ()=>timers.forEach(clearTimeout);
  },[pattern]);
  function hit(i:number) {
    if(step<0) return;
    if(i!==pattern[step]) return finish(pattern.length-2,'Signal lost');
    if(step+1===pattern.length) {
      setStep(-1);
      setPattern([...pattern,random(4)]);
    } else setStep(step+1);
  }
  useKeys(k=>{
    if(!/^[1-4]$/.test(k)) return false;
    hit(Number(k)-1);
    return true;
  });
  return <>
    <div className="readout">Round {pattern.length-1} <b>{step<0?'Watch':('Repeat '+step+'/'+pattern.length)}</b></div>
    <div className="echo">{['#38dfaf','#4dcaff','#ffbf53','#b898ff'].map((color,i)=>
      <button key={i} style={{color}} disabled={step<0} className={flash===i?'lit':''} onClick={()=>hit(i)}>{i+1}</button>)}</div>
  </>;
}

const marks = ['✦','◈','⬡','◎','✚','△'];
function deck() {
  const cards = [...marks,...marks];
  for(let i=cards.length-1;i>0;i--) {
    const j=random(i+1);
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}
function Match({finish}: Props) {
  const [cards]=useState(deck);
  const [found,setFound]=useState<number[]>([]);
  const [open,setOpen]=useState<number[]>([]);
  const [moves,setMoves]=useState(0);
  useEffect(()=>{
    if(open.length!==2) return;
    const timer=setTimeout(()=>setOpen([]),750);
    return ()=>clearTimeout(timer);
  },[open]);
  function flip(i:number) {
    if(open.length===2 || open.includes(i) || found.includes(i)) return;
    if(!open.length) return setOpen([i]);
    setMoves(moves+1);
    if(cards[open[0]]!==cards[i]) return setOpen([open[0],i]);
    setFound([...found,open[0],i]);
    setOpen([]);
    if(found.length===10) finish(Math.max(1,105-moves),'All pairs found in '+(moves+1)+' moves');
  }
  return <>
    <div className="readout">{found.length/2} / 6 pairs <b>{count(moves,'move')}</b></div>
    <div className="memory">{cards.map((symbol,i)=>{
      const visible = found.includes(i)||open.includes(i);
      return <button key={i} disabled={found.includes(i)} aria-label={visible?symbol:'Flip card '+(i+1)}
        onClick={()=>flip(i)}>{visible?symbol:'?'}</button>;
    })}</div>
  </>;
}

// Asymmetric pieces have four distinct orientations.
const pieces = [[0,3,6,7],[0,1,4,7],[0,1,2,4,7],[0,3,4,5,7],[1,3,4,7,8]];
function rotate(cells:number[]) { return cells.map(n=>3*(n%3)+2-Math.floor(n/3)); }
function puzzle() {
  const target=pieces[random(pieces.length)];
  let piece=target;
  const turns=1+random(3);
  for(let n=0;n<turns;n++) piece=rotate(piece);
  return {target,piece};
}
function Fit({finish}: Props) {
  const [{target,piece},setPuzzle]=useState(puzzle);
  const [score,setScore]=useState(0);
  const [miss,setMiss]=useState(false);
  const left=useTimer(30,score,finish);
  function turn() { setPuzzle({target,piece:rotate(piece)}); setMiss(false); }
  function lock() {
    const fits=target.every(n=>piece.includes(n));
    setScore(Math.max(0,score+(fits?1:-1)));
    setMiss(!fits);
    if(fits) setPuzzle(puzzle());
  }
  useKeys(k=>{
    if(k==='arrowright') turn();
    else if(k==='arrowdown') lock();
    else return false;
    return true;
  });
  return <>
    <div className="readout">{count(score,'point')} <b>{left}s</b></div>
    <div className="pieces">{[piece,target].map((shape,i)=><div key={i}>{i?'Pocket':'Ligand'}
      <div>{Array.from({length:9},(_,j)=><i key={j} className={shape.includes(j)?'filled':''}/>)}</div></div>)}</div>
    <p>{miss?'Mismatch · −1 point':'Match the two silhouettes'}</p>
    <div className="choices"><button onClick={turn}>Rotate →</button><button onClick={lock}>Dock ↓</button></div>
  </>;
}

const directions=['arrowup','arrowleft','arrowdown','arrowright'];
function Run({finish}: Props) {
  const [body,setBody]=useState([108,107,106]);
  const [food,setFood]=useState(112);
  const [moving,setMoving]=useState(false);
  const swipe = useRef<{x:number; y:number} | null>(null);
  const dir=useRef(3);
  const queue=useRef<number[]>([]);
  function steer(n:number) {
    const last=queue.current[queue.current.length-1]??dir.current;
    if(queue.current.length<2 && n%2!==last%2) queue.current.push(n);
    setMoving(true);
  }
  useKeys(k=>{
    const n=directions.indexOf(k);
    if(n<0) return false;
    steer(n);
    return true;
  });
  useEffect(()=>{
    if(!moving) return;
    const timer=setTimeout(()=>{
      dir.current=queue.current.shift()??dir.current;
      const head=body[0];
      const next=head+[-15,-1,15,1][dir.current];
      const eat=next===food;
      const rest=eat?body:body.slice(0,-1);
      if(next<0 || next>=225 || Math.abs(next%15-head%15)>1 || rest.includes(next)) {
        finish(body.length-3,'Run complete');
        return;
      }
      const updated=[next,...rest];
      setBody(updated);
      if(eat) {
        const free=Array.from({length:225},(_,i)=>i).filter(i=>!updated.includes(i));
        if(!free.length) return finish(222,'Dish filled!');
        setFood(free[random(free.length)]);
      }
    },Math.max(105,265-6*(body.length-3)));
    return ()=>clearTimeout(timer);
  },[moving,body,food,finish]);
  return <>
    <div className="readout">{count(body.length-3,'nutrient')} <button onClick={()=>setMoving(!moving)}>{moving?'Pause':'Go'}</button></div>
    <div className="run-grid"
      onPointerDown={event=>{
        if (!event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        swipe.current = {x:event.clientX,y:event.clientY};
      }}
      onPointerMove={event=>{
        if (!swipe.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const dx = event.clientX-swipe.current.x;
        const dy = event.clientY-swipe.current.y;
        if (Math.max(Math.abs(dx),Math.abs(dy)) < 18) return;
        steer(Math.abs(dx)>Math.abs(dy) ? (dx>0?3:1) : (dy>0?2:0));
        swipe.current = {x:event.clientX,y:event.clientY};
      }}
      onLostPointerCapture={()=>{swipe.current=null}}
    >{Array.from({length:225},(_,i)=><i key={i} className={i===food?'food':i===body[0]?'head':body.includes(i)?'tail':''}/>)}</div>
    <div className="choices" aria-label="Steer">{directions.map((d,i)=><button key={d} aria-label={d.slice(5)} onClick={()=>steer(i)}>{'↑←↓→'[i]}</button>)}</div>
  </>;
}

export const games = [
  {id:'signal', name:'Signal Hunt', tag:'Reflexes', color:'#fbc265', hint:'Catch the moving gold signal.', rules:'Tap the gold signal as many times as you can in 20 seconds.', Game:Hunt},
  {id:'bases', name:'Base Rush', tag:'Speed', color:'#42e3c3', hint:'Pair DNA bases against the clock.', rules:'Pair the first base using A, T, C or G. A pairs with T and C with G. Wrong answers cost a point. You have 30 seconds.', Game:Bases},
  {id:'run', name:'Microbe Run', tag:'Survival', color:'#86e579', hint:'Chase nutrients and grow your trail.', rules:'Swipe on the board or use the arrows to steer. Eat gold nutrients. Avoid the walls and your own trail.', Game:Run},
  {id:'echo', name:'Quorum Echo', tag:'Rhythm', color:'#b098ff', hint:'Repeat a growing pattern of flashes.', rules:'Watch the colony light up. Repeat the sequence with the pads or keys 1–4. Each round adds one flash.', Game:Echo},
  {id:'fit', name:'Pocket Fit', tag:'Spatial', color:'#61cafa', hint:'Rotate a ligand to fit its pocket.', rules:'Tap Rotate until the ligand matches the pocket, then tap Dock. Score as many as possible in 30 seconds. A mismatch costs a point.', Game:Fit},
  {id:'match', name:'Fluoro Match', tag:'Memory', color:'#ff99b3', hint:'Find six pairs of fluorescent shapes.', rules:'Flip two cards at a time. Match all six pairs. Start with 100 points and lose one per mismatch.', Game:Match},
];
