export function makeLevel(id=1){const screws=[{id:0,x:1,y:1,layer:0},{id:1,x:2,y:1,layer:0},{id:2,x:1.5,y:2,layer:1,blockedBy:[0,1]}];if(id>1)screws.push({id:3,x:3,y:2,layer:0},{id:4,x:2.5,y:3,layer:1,blockedBy:[1,3]});return{screws,removed:new Set(),level:id};}
export function canRemove(state,id){const s=state.screws.find(x=>x.id===id);if(!s||state.removed.has(id))return false;const blockers=s.blockedBy||[];return blockers.every(b=>state.removed.has(b));}
export function removeScrew(state,id){if(!canRemove(state,id))return{ok:false,state};const removed=new Set(state.removed);removed.add(id);return{ok:true,state:{...state,removed}};}
export function isCleared(state){return state.screws.every(s=>state.removed.has(s.id));}
