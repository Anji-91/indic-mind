"use client";

import { useState } from "react";
import { backlog, brier, cafePayoffs, hallGain, parcelFlags } from "@/lib/experiments";

type SliderProps = {
  label: string; value: number; set: (n:number)=>void;
  max: number; step?: number; unit?: string; min?: number;
};
function Slider({label,value,set,max,step=1,unit="",min=0}: SliderProps) {
  return <label>{label} <strong>{value}{unit}</strong>
    <input type="range" value={value} min={min} max={max} step={step}
      aria-label={label} aria-valuetext={value+unit} onChange={e=>set(Number(e.target.value))}/>
  </label>;
}

function Hall() {
  const [chance,set] = useState(50);
  const gain = hallGain(chance);
  return <>
    <Slider label="Chance of high demand" max={100} value={chance} set={set} unit="%"/>
    <output>{gain<0?"Expected loss":"Expected gain"} of ₹{Math.abs(gain).toLocaleString("en-IN")} · {gain<0?"The smaller room":"The larger room"} has higher expected earnings.</output>
  </>;
}

function Parcels() {
  const [prior,set] = useState(10);
  const [falseAlarm,adjust] = useState(10);
  const {late,onTime,posterior} = parcelFlags(prior,falseAlarm);
  return <>
    <Slider label="Share of parcels that run late" max={100} min={1} value={prior} set={set} unit="%"/>
    <Slider label="Flag rate for on-time parcels" max={100} step={10} value={falseAlarm} set={adjust} unit="%"/>
    <output>Of {late+onTime} flags, {late} are late and {onTime} are on time. The chance of delay after a flag is {(posterior*100).toFixed(1)}%.</output>
  </>;
}

function Forecast() {
  const [chance,set] = useState(75);
  return <>
    <Slider label="Chance of shipping on time" max={100} value={chance} set={set} unit="%"/>
    <output>Brier score if shipped on time · {brier(chance,1).toFixed(4)}<br/>If late · {brier(chance,0).toFixed(4)}</output>
  </>;
}

function Game() {
  const [cost,set] = useState(0);
  const names=["Hold","Discount"];
  return <>
    <Slider label="Extra cost per discounter" max={4} value={cost} set={set}/>
    <table>
      <caption>Your payoff first, then your rival’s</caption>
      <thead><tr><th scope="col">You ↓</th>{names.map(n=><th key={n} scope="col">Rival · {n}</th>)}</tr></thead>
      <tbody>{cafePayoffs(cost).map((row,i)=><tr key={i}>
        <th scope="row">{names[i]}</th>{row.map((pay,j)=><td key={j}>{pay.join(", ")}</td>)}
      </tr>)}</tbody>
    </table>
    <output>{cost===2?"Both actions pay you equally against either move.":(cost<2?"Discounting":"Holding your price")+" pays more against either move."}</output>
  </>;
}

function Queue() {
  const [closures,set] = useState(50);
  const [reopens,adjust] = useState(15);
  const {change,afterWeek} = backlog(closures,reopens);
  return <>
    <Slider label="Daily closures" max={55} min={30} value={closures} set={set}/>
    <Slider label="Daily reopens" max={25} value={reopens} set={adjust}/>
    <output>Daily change · {change>0?"+":""}{change} tickets<br/>After seven days · {afterWeek} tickets waiting</output>
  </>;
}

const experiments: Record<string,()=>React.ReactNode> = {
  "decision-theory": Hall,
  "bayesian-reasoning": Parcels,
  forecasting: Forecast,
  "game-theory": Game,
  "systems-design": Queue,
};
export function Experiment({slug}:{slug:string}) {
  const Tool = experiments[slug];
  return Tool ? <div className="experiment"><h3>Try different assumptions</h3><Tool/></div> : null;
}
