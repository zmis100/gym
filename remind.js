/* 할 일 판정 + 사진 저장소. 화면(index.html)과 서비스워커(sw.js)가 같이 써요 */
(function(g){
  const DB='gbx-gym',EVERY=14,GAP=3,TAG='gym-remind';
  const p2=n=>(n<10?'0':'')+n;
  const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
  const piso=s=>{const a=String(s).split('-');return new Date(+a[0],+a[1]-1,+a[2])};
  const days=(a,b)=>Math.round((piso(b)-piso(a))/864e5);
  const md=s=>{const d=piso(s);return (d.getMonth()+1)+'/'+d.getDate()};

  /* st = {on:{p,w,t}, ph:마지막 사진 날짜, bw:마지막 몸무게 날짜, wo:마지막 운동 시각(ms), nx:다음 운동, sess:운동 중} */
  function due(st,now){
    const T=iso(now),a=[];if(!st)return a;const on=st.on||{};
    if(on.p&&(!st.ph||days(st.ph,T)>=EVERY))a.push({k:'p',t:'오늘은 사진 찍는 날이에요',s:(st.ph?'마지막 사진 '+md(st.ph):'첫 사진이에요')+'. 앞, 옆 2장이면 돼요'});
    if(on.w&&st.bw!==T)a.push({k:'w',t:'오늘 몸무게를 아직 안 적었어요',s:st.bw?'마지막 기록 '+md(st.bw):'첫 기록을 남겨 주세요'});
    if(on.t&&st.wo&&!st.sess){const n=days(iso(new Date(st.wo)),T);if(n>=GAP)a.push({k:'t',t:'운동한 지 '+n+'일 됐어요',s:'다음은 '+(st.nx||'운동')+'예요'})}
    return a;
  }

  function open(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);
    r.onupgradeneeded=()=>{r.result.createObjectStore('ph',{keyPath:'id'});r.result.createObjectStore('kv')};
    r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
  async function run(store,mode,fn){const db=await open();
    try{return await new Promise((ok,no)=>{const t=db.transaction(store,mode),q=fn(t.objectStore(store));
      t.oncomplete=()=>ok(q?q.result:undefined);t.onerror=t.onabort=()=>no(t.error)})}finally{db.close()}}

  g.GymRemind={EVERY,GAP,TAG,iso,due,
    kget:k=>run('kv','readonly',s=>s.get(k)),
    kput:(k,v)=>run('kv','readwrite',s=>s.put(v,k)),
    phAll:()=>run('ph','readonly',s=>s.getAll()),
    phPut:list=>run('ph','readwrite',s=>{list.forEach(x=>s.put(x))}),
    phDel:id=>run('ph','readwrite',s=>s.delete(id))};
})(self);
