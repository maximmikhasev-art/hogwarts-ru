// Metres, +Z forward, same yaw and local room frames as plan.pos().
// No wall-clock scheduler. AudioContext time also stops when WebView suspends.
const {abs,sin,cos,min,max,hypot,PI,exp}=Math;
const rate=22050, tau=2*PI;
const random=(a,b)=>a+Math.random()*(b-a);
const forest=new Set(['forest','deep','clearing','woods','anglia','lair','woodedge','centaurs','unicorn','willow']);
const common=new Set(['gryffindor','ravenclaw','slytherin','hufflepuff']);
const bare=new Set(['entrance','hall','astronomy','owlery','ravenclaw','bathroom','prefects','trapdoor','firenze','filch','pear','potions','kitchen','dungeon','ghosts','slydoor','pipe','chamber','passageway','passage','portrait']);
const wet=new Set(['bathroom','prefects','chamber','pipe','tunnel','cave','merpeople']);
const office=[4.275,5.886];
const fireplaces={
 office,mcgonagall:office,umbridge:office,slughorn:office,lockhart:office,
 hut:[-4.069,5.987],hogshead:[0,6.386],broomsticks:[-4.327,5.94],champions:[-4.952,6.405],
 staff:[4.068,5.937],divination:[-4.54,5.981],tea:[-4.54,5.981]
};
function hearth(m){
 // Mirror the scaled groups of furnish.js, including the separate kitchen frame.
 if(m.id==='kitchen')return {x:m.x+8+14.56,z:m.z};
 const q=fireplaces[m.id],house=common.has(m.id);
 if(!q&&!house)return null;
 const a=m.yaw||0,s=sin(a),c=cos(a),turned=abs(s)>.5;
 const fx=m.type==='room'?(turned?m.d:m.w)/14:1,fz=m.type==='room'?(turned?m.w:m.d)/14:1;
 const x=(house?(m.id==='gryffindor'?0:-4.16):q[0])*fx;
 const z=(house?7*fz-.935:q[1]*fz)-.466;
 return {x:m.x+c*x+s*z,z:m.z+c*z-s*x}
}
function floor(p,winter){
 const m=p.m,id=m.id,dx=p.x-m.x,dz=p.z-m.z,a=m.yaw||0;
 const x=abs(dx*cos(a)-dz*sin(a)),z=abs(dx*sin(a)+dz*cos(a));
 if(m.type==='out'){
   if(id==='lake'||id==='dock'&&dx>2||id==='tomb'&&dx< -3)return 'wood';
   if(['dock','merpeople','courtyard','cave','station'].includes(id))return 'stone';
   if(winter)return 'snow';
   return /^(lane|village|road)/.test(id)?'stone':'grass'
 }
 if(m.remote||m.type==='house'&&id!=='hut'&&id!=='hogshead')return 'wood';
 if(m.type==='burrow')return 'grass';
 if(m.type==='ramp'){
   const boards=m.f>0&&/^(west|tapestry)/.test(id);
   const runner=m.f>0&&(!boards&&!/^(east|north8)/.test(id)||/^west(Dorm|Girls|Spire)$/.test(id));
   if(runner&&x<min(m.w*.266,1.495))return 'rug';
   return boards?'wood':'stone'
 }
 if(m.type==='gallery')return !m.underground&&z<1.13?'rug':'stone';
 if(m.type==='passage')return x<1.125?'rug':'stone';
 if(m.type==='room'&&m.f>=0&&!bare.has(id)&&x<1.145)return 'rug';
 if(common.has(id)){
   const turned=abs(sin(a))>.5;
   if(abs(x/(turned?m.d:m.w)*14-3.96)<2.395&&z/(turned?m.w:m.d)*14<2.94)return 'rug'
 }
 return 'stone'
}
function pan(p,point){
 const x=point.x-p.x,z=point.z-p.z;
 return .84*(x*cos(p.yaw)-z*sin(p.yaw))/max(1,hypot(x,z))
}
const distance=(p,q)=>hypot(q.x-p.x,q.z-p.z);

// Very short mono source material, made lazily and reused. A soft sole has
// a body impulse, a later toe roll and a granular scuff. No oscillator runs
// between events. The last sample of each envelope returns to zero.
const steps={
 // heel resonance, damping time, surface brightness, scrape, contact
 stone:[118,.039,.51,.11,.37], wood:[172,.061,.31,.096,.31],
 rug:[86,.024,.097,.07,.19], grass:[94,.026,.32,.18,.16], snow:[83,.025,.53,.26,.2]
};
function soundBuffer(ac,key){
 const length={find:1.39,gate:.72,letter:.56,owl:.89,thrush:.7,finch:.49,lap:.85,drop:.28,ember:.13}[key]||.34;
 const b=ac.createBuffer(1,Math.ceil(length*rate),rate),data=b.getChannelData(0);
 // A blend of low-passed pressure noise and the brighter contact edge.
 function noise(at,duration,attack,level,brightness){
   let lo=0,mid=0;
   const from=Math.round(at*rate),n=min(data.length-from,Math.round(rate*duration));
   for(let i=0;i<n;i++){
     const t=i/rate,u=i/(n-1);
     const a=random(-1,1);lo+=.085*(a-lo);mid+=.39*(a-mid);
     const e=min(1,t/attack)*(1-u)*(1-u);
     data[from+i]+=level*e*(lo+brightness*(mid-.36*a))
   }
 }
 function note(at,duration,base,end,amplitude,attack,decay,vibrato=0){
   const from=Math.round(at*rate),n=min(data.length-from,Math.round(rate*duration));
   const damping=exp(-1/(rate*decay));
   let phase=0,level=amplitude;
   for(let i=0;i<n;i++){
     const u=i/(n-1),t=i/rate;
     const pitch=vibrato?base+(end-base)*u*(2-u)+vibrato*sin(53*t):base+(end-base)*u;
     phase+=tau/rate*pitch;
     data[from+i]+=level*sin(phase)*min(1,t/attack,(1-u)*9);
     level*=damping
   }
 }
 function grains(n,span,size,vol){
   for(let j=0;j<n;j++)noise(random(.008,span),random(.003,size),.0006,random(.1,1)*vol,1.65)
 }
 if(steps[key]){
   const [freq,damping,edge,scrape,hit]=steps[key];
   const toe=random(.064,.1);
   note(0,.215,freq*1.12,freq*.62,hit,.005,damping);
   note(.003,.17,freq*2.21,freq*1.74,hit*.45,.002,damping*.58);
   noise(0,.092,.002,hit*1.65,edge);
   noise(toe,.135,.009,scrape,edge*2);
   note(toe,.16,freq*.91,freq*.6,.34*hit,.008,damping*.85);
   if(key==='wood')note(.004,.32,336,332,.074,.004,.071);
   if(key==='grass'||key==='snow')grains(key==='snow'?43:21,.173,.044,scrape*1.4)
 }else switch(key){
   case 'letter':
     // Cracking seal, paper lifting and the two sides settling apart.
     noise(0,.044,.002,.37,1.5);noise(.031,.26,.072,.31,1.83);
     noise(.19,.36,.059,.42,1.24);grains(47,.39,.022,.34);break;
   case 'find':
     for(const [delay,hz,amp] of [[0,659,.27],[.135,988,.22],[.294,1318,.145]]){
       note(delay,1.05,hz,hz,amp,.009,.29);
       note(delay,.57,2.017*hz,2.013*hz,amp*.19,.003,.135)
     }
     break;
   case 'gate':
     noise(0,.1,.002,.51,.8);noise(.062,.49,.15,.32,.31);
     note(.04,.48,171,112,.103,.068,.24,6);note(.384,.32,89,51,.31,.01,.084);
     noise(.39,.155,.003,.49,.31);break;
   case 'ember':
     noise(0,.04,.0005,.42,1.93);noise(.024,.084,.001,.25,1.46);
     note(0,.051,453,187,.19,.001,.016);break;
   case 'lap':
     noise(0,.56,.084,.32,.42);noise(.138,.71,.114,.27,.97);
     grains(19,.48,.051,.082);break;
   case 'drop':
     note(0,.095,580,1650,.27,.005,.027);note(.021,.24,1238,1281,.094,.005,.041);break;
   case 'owl':
     note(0,.185,406,492,.27,.05,.28,5);note(.284,.59,446,377,.27,.073,.38,3);
     note(.297,.566,892,754,.043,.049,.24,6);noise(.26,.5,.07,.068,.38);break;
   case 'thrush':
     note(0,.14,2210,1570,.264,.03,.145,38);note(.182,.091,1540,2410,.213,.016,.119);
     note(.302,.2,2015,1620,.22,.041,.16,66);note(.55,.103,1722,2910,.14,.02,.06,43);
     noise(0,.49,.042,.029,.84);break;
   case 'finch':
     for(let i=0;i<4;i++)note(i*.106,.084,3270-i*238,2140+i*111,.16,.012,.064,31);
     break
 }
 return b
}

function makeMix(ac,buffers){
 const nodes=[],loops=new Set(),voices=new Set();
 const prefs=globalThis.document?.documentElement?.dataset;
 const compact=prefs?.tvPacked==='1'&&prefs.tvProfile!=='detail';
 function keep(n){nodes.push(n);return n}
 function level(initial){const n=ac.createGain();n.gain.value=initial;return n}
 function stereo(initial){
   if(!ac.createStereoPanner)return level(1);
   const n=ac.createStereoPanner();n.pan.value=initial;return n
 }
 function filter(type,hz){
   const n=keep(ac.createBiquadFilter());n.type=type;n.frequency.value=hz;n.Q.value=.55;return n
 }
 const out=keep(level(0)),rumble=filter('highpass',69);
 out.connect(rumble);rumble.connect(ac.destination);
 out.gain.setTargetAtTime(.62,ac.currentTime,.13);
 // Three fixed early reflections. No feedback loop or convolution on the TV.
 const effects=keep(level(1)),walls=keep(level(0)),damped=filter('lowpass',2300);
 effects.connect(out);effects.connect(walls);walls.connect(damped);
 for(const [delay,side,weight] of [[.026,-.62,.24],[.051,.58,.17],[.089,-.25,.09]]){
   const d=keep(ac.createDelay(.12)),g=keep(level(weight)),s=keep(stereo(side));
   d.delayTime.value=delay;damped.connect(d);d.connect(g);g.connect(s);s.connect(out)
 }
 // Five decorrelated beds share a single noise buffer. Different offsets,
 // rates, passbands and gust periods keep the stereo image from looping.
 let white=buffers.get('wind');
 if(!white){
   white=ac.createBuffer(1,rate*3,rate);
   const samples=white.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=random(-1,1);
   buffers.set('wind',white);
 }
 function bed(speed,type='lowpass',local=false){
   const f=filter(type,310),g=keep(level(0)),s=keep(stereo(0));
   const optional=compact&&local;
   let source=null,volume=-1,frequency=-1,direction=0,silence=0;
   function start(){
     source=ac.createBufferSource();
     source.buffer=white;source.loop=true;source.playbackRate.value=speed;
     source.connect(f);f.connect(g);g.connect(s);s.connect(out);
     source.start(0,random(0,2.9));loops.add(source);
   }
   if(!optional)start();
   return (now,v,hz,side)=>{
     // No continuously resampled water/fire loops away from their source.
     // Preserve the normal tail for seven gain time constants before stopping.
     if(optional){
       if(v===0){
         if(!source)return;
         if(volume!==0){silence=now;volume=0;g.gain.setTargetAtTime(0,now,.34)}
         if(now-silence>2.38){
           source.stop();source.disconnect();loops.delete(source);source=null;
           f.disconnect();g.disconnect();s.disconnect();
         }
         return;
       }
       if(!source)start();
     }
     if(abs(volume-v)>.0003){g.gain.setTargetAtTime(v,now,.34);volume=v}
     if(abs(frequency-hz)>6){f.frequency.setTargetAtTime(hz,now,.26);frequency=hz}
     if(s.pan&&abs(side-direction)>.009){s.pan.setTargetAtTime(side,now,.087);direction=side}
   }
 }
 const left=bed(.812),right=bed(.953),leaves=bed(1.019,'bandpass'),water=bed(.877,'lowpass',true),flame=bed(.714,'lowpass',true);
 function play(key,volume,side=0,pitch=1,position=null){
   if(voices.size>=12)return;
   if(!buffers.has(key))buffers.set(key,soundBuffer(ac,key));
   const src=ac.createBufferSource(),g=level(volume),s=stereo(side);
   src.buffer=buffers.get(key);src.playbackRate.value=pitch;
   function finish(){
     src.onended=null;src.disconnect();g.disconnect();s.disconnect();voices.delete(voice)
   }
   const voice={position,s,stop(){finish();src.stop()}};
   src.connect(g);g.connect(s);s.connect(effects);
   src.onended=finish;voices.add(voice);src.start()
 }
 let room,fire,listener,nextMix=0,nextBird=0,nextWater=0,nextFire=0;
 let lastX,lastZ,travel=0,foot=1,lastStep=-1,lastMove=-1,lastFrame=-1;
 const lastCue=new Map();
 function update(p,t){
   const now=ac.currentTime,m=p.m,id=m.id,winter=t.season==='winter';
   listener=p;
   const changed=m!==room;
   if(changed){
     room=m;fire=hearth(m);
     const resonance=id==='dock'||wet.has(id)||m.type==='hall'||m.type==='foyer'?1:
       m.type==='out'||id==='astronomy'?0:m.type==='gallery'||m.type==='ramp'?.78:m.type==='house'?.32:.5;
     walls.gain.setTargetAtTime(resonance,now,.105);
     nextBird=now+random(1.3,4);nextWater=now+random(.32,1.39);nextFire=now+random(.23,.85)
   }
   // Integrate walked distance, not D-pad time. Turns and blocked walks
   // stay quiet. Never replay a burst of footsteps after teleport or pause.
   const d=hypot(p.x-lastX,p.z-lastZ),dt=now-lastFrame;
   lastX=p.x;lastZ=p.z;lastFrame=now;
   if(!Number.isFinite(d)||dt>.38||d>max(.41,dt*8+.17))travel=0;
   else if(d>.0001){
     if(now-lastMove>.33)travel=.33;
     lastMove=now;travel+=d;
     const stride=min(1.56,.706+max(0,d-1.9*dt)*.165/max(dt,.016));
     if(travel>=stride&&now-lastStep>.183){
       foot=-foot;travel%=stride;lastStep=now;
       play(floor(p,winter),random(.22,.265),foot*.114,random(.92,1.09))
     }
   }
   if(!changed&&now<nextMix)return;
   nextMix=now+.087;
   for(const v of voices)if(v.position&&v.s.pan)v.s.pan.setTargetAtTime(pan(p,v.position),now,.075);
   const trees=forest.has(id),day=t.daylight??(t.hour>6&&t.hour<19?1:0);
   const storm=t.weather==='storm',rain=storm||t.weather==='rain';
   const air=m.type==='out'&&id!=='merpeople'||id==='astronomy';
   const exposed=air&&id!=='cave'&&!(id==='dock'&&p.x<m.x);
   const open=exposed?1:id==='owlery'?.58:m.underground||m.f<0||id==='merpeople'?.12:.235;
   const breeze=sin(now*.69)+.61*sin(now*1.13)+.38*sin(now*.27);
   const sway=sin(now*.413+2)+.48*sin(now*1.227);
   const gust=open*(storm?1.42:t.weather==='fog'?.73:1);
   left(now,(.094+.017*breeze)*gust,190+open*(227+74*breeze),-.55+.12*sway);
   right(now,(.082+.017*sway)*gust,210+open*(210+68*sway),.58+.11*breeze);
   const rustle=trees?(winter?.011:.026):.004;
   leaves(now,open*(rustle*(1+.29*sway)+(rain?(storm?.039:.026):0)),rain?2450:1720+247*breeze,
     .46*sin(1.18-p.yaw)+.19*sin(now*.61));
   // The waterline spans the lake and its dry approaches. The courtyard
   // fountain and the hearth stay on the same side of the room as the mesh.
   const pond=id==='lake'||id==='dock'||id==='tomb';
   const fountain=id==='courtyard',under=id==='merpeople';
   const lip=fountain?{x:m.x+9,z:m.z+9}:pond?{x:m.x+(id==='dock'?6:id==='tomb'?-6:0),z:m.z}:null;
   const proximity=fountain?min(1,5/max(1,distance(p,lip))):id==='dock'?min(1,12/max(1,distance(p,lip))):
     id==='tomb'?min(1,7/max(1,distance(p,lip))):1;
   const wash=under?.14:lip?(.065+.014*sin(now*1.73)+.009*sin(now*2.55))*proximity:0;
   water(now,wash,under?218:fountain?1770:930+240*sway,lip?pan(p,lip)*.72:0);
   const warmth=fire?1/(1+distance(p,fire)*.157):0;
   flame(now,warmth*(.093+.011*sin(now*5.4)+.015*sin(now*2.23)),535+117*sin(now*3.69),fire?pan(p,fire):0);
   if(fire&&now>=nextFire){
     nextFire=now+random(.21,1.62);
     play('ember',warmth*random(.065,.22),pan(p,fire),random(.69,1.37),fire)
   }
   if(now>=nextWater&&(lip||wet.has(id)||m.underground)){
     nextWater=now+(lip?random(.85,2.7):random(3.4,10.8));
     const point=lip||{x:m.x+random(-4,4),z:m.z+random(-4,4)};
     play(lip?'lap':'drop',random(.054,.114)*proximity,pan(p,point),random(.74,1.25)*(under?.46:1),point)
   }
   if(now>=nextBird){
     const roost=id==='owlery'||id==='post',owl=roost||day<.27;
     nextBird=now+random(4.8,12.2)*(owl?1.62:1)*(winter?1.29:1);
     if(roost||exposed&&!rain&&(trees||pond&&!owl||id==='grounds'&&!owl)){
       const point={x:p.x+random(-12,12),z:p.z+random(-10,10)};
       const call=owl?'owl':Math.random()<.53?'thrush':'finch';
       play(call,random(.043,.085)*(roost?1.4:1),pan(p,point),random(.88,1.112),point)
     }
   }
 }
 function cue(key,point){
   if(!['letter','gate','find'].includes(key))return;
   if(ac.currentTime-(lastCue.get(key)??-1)<(key==='find'?.5:.25))return;
   lastCue.set(key,ac.currentTime);
   const loc=listener&&Number.isFinite(point?.x)&&Number.isFinite(point?.z)?point:null;
   play(key,key==='letter'?.34:.26,loc?pan(listener,loc):0,key==='find'?1:random(.93,1.07),loc)
 }
 function stop(){
   rumble.disconnect();
   for(const voice of voices)voice.stop();
   for(const loop of loops){loop.stop();loop.disconnect()}
   loops.clear();
   for(const n of nodes)n.disconnect()
 }
 return {update,cue,stop}
}

export function createSoundscape({enabled=true}={}){
 // Reuse PCM samples within one AudioContext across Home/Resume. All
 // sources are still stopped on pause, and mute/dispose releases the cache.
 const buffers=new Map();
 let ac=null,mix=null,paused=false,disposed=false;
 const active=()=>enabled&&!paused&&!disposed;
 const ignore=()=>{};
 function clear(){
   mix?.stop();mix=null;
   buffers.clear();const old=ac;ac=null;
   if(old&&old.state!=='closed')try{old.close()?.catch(ignore)}catch{}
 }
 // Call synchronously from the trusted key/pointer listener. A refused
 // resume never locks out the next gesture, and frames cannot create audio.
 function unlock(){
   if(!active())return;
   const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Context)return;
   try{
     if(ac?.state==='closed')clear();
     if(!ac)ac=new Context();
     if(ac.state!=='running'||!mix)ac.resume()?.catch(ignore);
     if(!mix)mix=makeMix(ac,buffers)
   }catch{clear()}
 }
 function pause(){
   if(disposed||paused)return;
   paused=true;
   mix?.stop();mix=null;
   if(ac&&ac.state!=='closed')try{ac.suspend()?.catch(ignore)}catch{clear()}
 }
 function resume(){
   if(disposed||!paused)return;
   paused=false;if(ac)unlock()
 }
 function setEnabled(value){
   if(disposed)return;
   enabled=!!value;
   if(enabled)unlock();else clear()
 }
 function dispose(){disposed=true;enabled=false;clear()}
 return {
   enabled:()=>enabled,unlock,setEnabled,pause,resume,dispose,
   update(p,t){if(mix&&ac.state==='running')mix.update(p,t)},
   cue(key,item){if(mix&&ac.state==='running')mix.cue(key,item)}
 }
}
