// Original layout inspired by the third task in «Кубок огня», ch. 31.
// North (+z) is at the top. Three-by-three chamber and 72 passage cells.
// Pitch on the east, greenhouse on the south. The cup has one approach.
// The SVG ink, collision rectangles and visible hedges all use this grid.
const rows=[
 '###################',
 '#...#.............#',
 '#.#.#####.###.#.###',
 '#.#.......#...#.#.#',
 '#####.#####.#.###.#',
 '#.......#...#.#.#.#',
 '#.###########.#.#.#',
 '#.#...#.....#.#...#',
 '#.#.###.....#.#.###',
 '#...#.......#.#....',
 '#.###.#.....#.#.###',
 '#.....#.....#...#.#',
 '#####.###########.#',
 '#.....#.....#...#.#',
 '#.#######.#.#.#.#.#',
 '#.#.#.....#...#...#',
 '#.#.#.#.###.#####.#',
 '#.....#.#.......#.#',
 '#########.#########'
];
const pitch=3.45,thickness=.95;
const edge=i=>-16+(i>>1)*pitch+(i%2)*thickness;
function runs(){
 const out=[],left=rows.map(r=>Array.from(r,c=>c==='#'));
 // Merge longer lines first. No coplanar overlaps at T junctions.
 for(let length=19;length>0;length--)for(let y=0;y<19;y++)for(let x=0;x<19;x++){
   if(!left[y][x])continue;
   for(let dir=0;dir<2;dir++){
     const dx=1-dir,dy=dir;
     let i=0;
     while(i<length&&left[y+i*dy]?.[x+i*dx])i++;
     if(i<length)continue;
     for(let n=0;n<length;n++)left[y+n*dy][x+n*dx]=false;
     const u=edge(x),v=edge(y),U=edge(x+1+dx*(length-1)),V=edge(y+1+dy*(length-1));
     out.push(Object.freeze([(u+U)/2,-(v+V)/2,U-u,V-v]));
     break
   }
 }
 return Object.freeze(out)
}
export const mazeWalls=runs();
export function pathStones(b,floor){
 // One continuous grass path with worn turf at branches. Narrow kerbs and
 // clipped crowns give the corridors a distinct silhouette at eye level.
 floor(b,0,.014,0,32,32,0xb8af7b,'grass',8,8);
 for(let row=1;row<19;row+=2)for(let col=1;col<19;col+=2){
   const x=(col-9)*pitch/2,z=(9-row)*pitch/2;
   if(Math.max(Math.abs(x),Math.abs(z))<4)continue;
   const exits=[rows[row][col-1],rows[row][col+1],rows[row-1][col],rows[row+1][col]];
   let r=exits.filter(c=>c==='.').length;
   if(r!==3)continue;
   floor(b,x,.021,z,1.24,1.24,0xbda383,'floor');
   for(let i=0;i<4;i++){
     const s=i%2?1:-1;
     if(exits[i]==='.')floor(b,x+(i<2?s*.88:0),.022,z+(i>=2?-s*.88:0),i<2?.34:.10,i>=2?.34:.10,0xcab381,'floor')
   }
 }
}
// A tile of overlapping boxwood sprigs, drawn once on first encounter.
// Wrap the entire sprig, midrib and all, to avoid seams at close range.
export function hedgeSheet(g,w,h){
 let seed=452121;
 const R=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const palette=['#3c5537','#273e30','#30442e','#47623c','#5d783f','#617f46','#557440','#729349','#819849'];
 g.fillStyle='#162e24';g.fillRect(0,0,w,h);
 for(let i=0;i<255;i++){
   const X=w*R(),Y=h*R(),a=6.283*R(),l=15+27*R();
   const dx=Math.sin(a)*l,dy=Math.cos(a)*l;
   const color=Math.floor(R()*5+i/100);
   const links=Array.from({length:7},(_,j)=>{
     const k=a+(j===6?0:(j%2?1:-1)*(.67+.61*R())),len=11+14*R(),c=Math.sin(k)*len,s=Math.cos(k)*len;
     const f=.26+.104*j;
     return [dx*f,dy*f,c,s,palette[color+(R()>.53?1:0)]]
   });
   for(const x of [X,...(X<69?[X+w]:X>w-69?[X-w]:[])])for(const y of [Y,...(Y<69?[Y+h]:Y>h-69?[Y-h]:[])]){
     g.strokeStyle='#685535';g.lineWidth=1.45;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();
     for(const [u,v,c,s,col] of links){
       const A=x+u,B=y+v,F=A+.39*c,G=B+.39*s;
       g.beginPath();g.moveTo(A,B);g.quadraticCurveTo(F-.47*s,G+.47*c,A+c,B+s);
       g.quadraticCurveTo(F+.47*s,G-.47*c,A,B);
       g.fillStyle=col;g.fill();
       g.lineWidth=.68;g.strokeStyle='#102316c2';g.stroke();
       g.beginPath();g.moveTo(A,B);g.quadraticCurveTo(F+.12*s,G-.12*c,A+.86*c,B+.86*s);
       g.strokeStyle='#d1da874d';g.stroke()
     }
   }
 }
}
export function relief(b,x,z,w,d,h,g){
 const sx=w*.5,sz=d*.5;
 // Staggered ridges give the silhouette soft contours. They stay inside
 // the player's collision radius, even on the narrowest side branches.
 for(const s of [-1,1])for(const axis of [0,1]){
   const len=axis?d:w;
   const P=(u,y,r)=>axis?[x+s*(sx+r),y,z+u]:[x+u,y,z+s*(sz+r)];
   const U=len/2.18;
   b.quad(P(-len/2,h,0),P(len/2,h,0),P(len/2,0,0),P(-len/2,0,0),0xc8d7bd,'hedgerow',0,U,h/2.18);
   const n=Math.ceil(len/1.36);
   for(let i=0;i<n;i++){
     const u=((i+.47+g()*.19)/n-.5)*len;
     for(let j=0;j<3;j++){
       const y=.36+j*(.81+g()*.41)+(g()-.52)*.91;
       const a=6.28*g(),r=.105+.096*g(),size=.16+.22*g(),offset=(g()-.5)*.6;
       const p=(v,c,k)=>P(u+offset+v*Math.sin(a)*size+c*Math.cos(a)*size,y+v*Math.cos(a)*size-c*Math.sin(a)*size,r*k);
       const col=g()>.65?0x7aaf43:0x65953f;
       b.face(p(-1,0,-.36),p(-.26,.71,.89),p(1.11,0,.71),p(.57,-.61,-.14),col,'leafSpray',0,1,1,.77+.19*g())
     }
     if(g()>.44)continue;
     const v=.43+g()*.74,s=.16+g()*.26;
     b.face(P(u-s,.022,.22),P(u+.24,.022,.09),P(u+.23,.31*v,.061),P(u-.04,.44*v,.05),0x9fab67,'meadowGrass')
   }
 }
 b.quad([x-sx,h,z-sz],[x+sx,h,z-sz],[x+sx,h,z+sz],[x-sx,h,z+sz],0xf7ffec,'hedgerow',0,w/2,d/2)
}
