import { useId } from 'react'

function Sheet() {
  return <g transform="translate(240 117) rotate(-12)">
    <rect x="-119" y="-91" width="224" height="195" rx="15" fill="#25254e" stroke="#7b70cf" transform="rotate(-6)" />
    <rect x="-110" y="-98" width="220" height="187" rx="13" fill="#141433" stroke="#afa6ff" strokeWidth="1.8"/>
    <path d="M-89-76h68M-89-66h42M65-73h20" stroke="#aaa7fa" strokeWidth="4" strokeLinecap="round"/>
    {Array.from({length:6},(_,i)=><g key={i} transform={'translate(0 '+(i*19-44)+')'}>
      {[-80,17].map((x,b)=><g key={x}><path d={'M'+(x-10)+' 0h6'} stroke="#817eba" strokeWidth="2"/>
        {[0,1,2,3].map(j=><circle key={j} cx={x+6+19*j} r="5.2" fill={[2,0,1,3,1,2][(i+b*2)%6]===j?'#c6bdff':'none'} stroke="#a99af9" strokeWidth="1.3"/>)}</g>)}
    </g>)}
  </g>
}

function Field() {
  return <g>
    {Array.from({length:26},(_,i)=><path key={i} d={'M-20 '+(152+i*5)+'Q94 '+(71+i*4)+' 240 '+(146+i*3)+'T510 '+(100+i*6)} fill="none" stroke="#40dcac" opacity={.4-i*.011} strokeWidth="1.4"/>)}
    {Array.from({length:17},(_,i)=><path key={i} d={'M'+(120+i*24)+' 220Q260 153 460 116'} stroke="#86ecc5" fill="none" opacity=".24"/>)}
    <circle cx="240" cy="98" r="76" fill="#042824" stroke="#4dbc99" />
    <circle cx="240" cy="98" r="66" fill="none" stroke="#4fd5ac" strokeDasharray="1 5" strokeWidth="2"/>
    <path d="M238 148C242 112 229 99 202 83M238 130Q245 93 279 59" stroke="#9dfdd6" strokeWidth="4" fill="none" strokeLinecap="round"/>
    <path d="M242 110Q230 54 289 50Q289 103 242 110Z" fill="#6bffc0"/>
    <path d="M231 116Q192 124 189 78Q234 79 231 116" fill="#3ecca6"/>
    <path d="M233 121L202 91M237 119L276 66" stroke="#053c36" strokeWidth="2" fill="none"/>
  </g>
}

function Signal() {
  return <g fill="none" stroke="#ff658e">
    {[30,55,80,105,130,155].map(r=><circle key={r} cx="239" cy="105" r={r} opacity=".34" strokeDasharray={r%2?'3 5':'none'}/>)}
    <path d="M239 0V210M0 105H480M135 210L344 0M135 0L344 210" opacity=".22"/>
    {[[119,84],[198,133],[307,58],[368,141],[263,125]].map(([x,y])=><g key={x}><circle cx={x} cy={y} r="4" fill="#ff95a0"/><circle cx={x} cy={y} r="9" opacity=".7"/></g>)}
    <path d="M0 111H122L134 102L143 111H178L193 86L213 145L238 41L258 167L279 88L291 111H331L343 96L355 111H480" strokeWidth="3" strokeLinejoin="round" stroke="#ff99aa"/>
  </g>
}

function Flight() {
  return <g transform="translate(240 105) rotate(12)" fill="none" stroke="#8cd4ff" strokeWidth="1.7">
    <circle r="98" strokeDasharray="3 6" opacity=".6"/>
    <path d="M-220 0H220M0 -130V130" strokeDasharray="3 5" opacity=".5"/>
    {[-1,1].flatMap(x=>[-1,1].map(y=><g key={x+':'+y}>
      <path d={'M0 0L'+(x*77)+' '+(y*48)} strokeWidth="10" stroke="#509adf"/>
      <g transform={'translate('+x*77+' '+y*48+')'}>
        <circle r="36" fill="#09284b" fillOpacity=".8"/><circle r="30" strokeDasharray="3 6"/>
        <path d="M-22-15Q-18-26 0 0Q18 26 22 15Q18 26 0 0Q-18-26-22-15" strokeWidth="5" strokeLinecap="round"/>
        <circle r="7" fill="#9edfff"/>
      </g>
    </g>))}
    <rect x="-23" y="-39" width="46" height="78" rx="16" fill="#09172b"/><path d="M-10 -14L0 -24L10 -14M-10 23H10" strokeWidth="4"/>
  </g>
}

const colors = {scanner:'#7459fa',field:'#00a67c',signal:'#ec346b',portfolio:'#6d56e4',flight:'#217aba',code:'#8363f9'}
export default function Artwork({kind}) {
  const id = useId().replaceAll(':','')
  const color=colors[kind] || colors.code
  return <div className="art" aria-hidden="true">
    <svg viewBox="0 0 480 210" preserveAspectRatio="xMidYMid slice" width="480" height="210">
      <defs>
        <radialGradient id={id+'a'} r="75%"><stop stopColor={color} stopOpacity=".66"/><stop offset="1" stopColor={color} stopOpacity=".04"/></radialGradient>
        <pattern id={id+'g'} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke={color} opacity=".3"/></pattern>
        <linearGradient id={id+'s'} x2="0" y2="1"><stop stopColor="#a5fffa" stopOpacity="0"/><stop offset="1" stopColor="#a5fffa" stopOpacity=".46"/></linearGradient>
      </defs>
      <rect width="480" height="210" fill="#090916"/><rect width="480" height="210" fill={'url(#'+id+'a)'}/><rect width="480" height="210" fill={'url(#'+id+'g)'}/>
      {kind==='scanner'? <><Sheet/><path d="M68 105V52H412V105Z" fill={'url(#'+id+'s)'}/><path d="M66 105H414" stroke="#a1fff9" strokeWidth="3"/><path d="M69 66V39H97M383 39H411V66M69 144V171H97M383 171H411V144" stroke="#cde8ff" strokeWidth="3" fill="none"/></>
      :kind==='field'? <Field/> :kind==='signal'? <Signal/> :kind==='flight'? <Flight/> :
      <g transform="translate(240 105) rotate(-6)">
        <rect x="-145" y="-82" width="290" height="164" rx="12" fill="#110e25" stroke="#a297f4" strokeWidth="2"/>
        <path d="M-145-57H145" stroke="#66578f"/>
        {[-130,-119,-108].map(x=><circle key={x} cx={x} cy="-69" r="3" fill="#a497ee"/>)}
        <path d="M-47-20L-79 12L-47 44M47-20L79 12L47 44M13-29L-13 53" fill="none" strokeWidth="10" stroke="#bea9ff" strokeLinecap="round" strokeLinejoin="round"/>
      </g>}
    </svg>
  </div>
}
