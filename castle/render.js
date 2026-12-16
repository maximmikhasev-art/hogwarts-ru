import {motionTarget} from './motion-target.js?v=e99055d1f7e2';
import {inView,ranges,viewPlanes} from './bounds.js?v=e99055d1f7e2';
// Units: world +Z forward, +X right; positive yaw turns right.
// Triangles are double-sided. Vertices contain xyz, uv, rgb, texture id, emission.
// All input and output colours are in display space, including RGB light multipliers.
const NEAR=.052, WHITE=[1,1,1], HAZE=[.32,.39,.52], SKY=[.08,.16,.32];
const limit=(a,l,h)=>a<l?l:a>h?h:a;
// The TV shell marks its castle iframe. A paired pointer can make the TV
// advertise a coarse input device without turning it into a small tablet.
const television=()=>!!globalThis.document?.documentElement?.dataset?.castleStart||
  /Android TV|Google TV|SmartTV/i.test(globalThis.navigator?.userAgent||'');
const touchScreen=()=>!television()&&!!globalThis.matchMedia?.('(any-pointer: coarse)').matches;
const tvPrefs=()=>globalThis.document?.documentElement?.dataset||{};
const FHD=1920*1080,UHD=3840*2160;
function viewport(canvas,software,touch,gl){
  // On high-DPI tablets a native-size framebuffer (especially with MSAA)
  // can outweigh all visible room geometry. Scale only the 3D surface.
  const tv=television(),initial=software?285000:touch?1450000:2764800;
  // Keep Android TV render targets on a short, stable ladder. Avoid treating
  // loading a room or returning from Home as a reason to lower the image.
  const pref=tvPrefs().tvProfile||'auto',tuned=!software&&tv&&tvPrefs().tvPacked==='1'&&pref!=='detail';
  const fixed=tuned&&pref==='fhd',lean=tuned&&pref==='smooth';
  const levels=lean?[854*480,960*540,1152*648,1280*720]:[960*540,1152*648,1280*720,1536*864,1600*900,FHD];
  let rung=levels.length-1,bad=0,good=0,lock=0,adapted=false,stalls=0,verySlow=0;
  let target=initial,quiet=0,ema=16,frames=0,ow=0,oh=0;
  let px,py,pz,ya,pi,prev=0;
  let maxW=Infinity,maxH=Infinity,large=false,ceiling=0,cooldown=0,budget=tvPrefs().tvProfile==='smooth'?FHD:UHD;
  if(tuned)budget=levels[rung];
  return {
    width:0,height:0,
    reset(){prev=frames=bad=good=stalls=verySlow=0;ema=16},
    pressure(){return tuned&&(lean||adapted)},

    limits(){
      const dims=gl.getParameter(gl.MAX_VIEWPORT_DIMS)||[2048,2048];
      const side=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)||2048,gl.getParameter(gl.MAX_TEXTURE_SIZE)||2048);
      maxW=Math.min(side,dims[0]);maxH=Math.min(side,dims[1]);
      // Don't immediately retry a large allocation after context loss.
      if(large&&this.width*this.height>FHD)budget=FHD;
      if(tuned&&this.width&&this.height&&!fixed){
        rung=Math.max(0,rung-1);adapted=true;lock=240
      }
      large=false;frames=prev=cooldown=0;ema=16;target=initial
    },
    size(camera){
      let now=performance.now(),moved=px!==camera.x||py!==camera.y||pz!==camera.z||ya!==camera.yaw||pi!==camera.pitch;
      px=camera.x;py=camera.y;pz=camera.z;ya=camera.yaw;pi=camera.pitch;
      if(moved)quiet=now;
      let motion=now-quiet<250;
      let w=canvas.clientWidth||canvas.offsetWidth||ow||canvas.width||640,
          h=canvas.clientHeight||canvas.offsetHeight||oh||canvas.height||360;
      const portraitFlip=touch&&ow>0&&(ow>oh)!==(w>h);
      if(portraitFlip){frames=0;ema=16;prev=0}
      ow=w;oh=h;
      this.aspect=w/h;
      // Use the surface Android actually exposes, including 720 CSS px
      // at DPR 3. Never infer extra pixels from the TV model or screen size.
      const dpr=Math.min(globalThis.devicePixelRatio||1,software?1.4:touch?2:4,maxW/w,maxH/h);
      ceiling=touch?Math.min(2050000,4*w*h):Math.min(budget,Math.round(w*h*dpr*dpr));
      const wide=!software&&!touch&&(ceiling>3100000||tv||budget<UHD);
      if(large!==wide){
        large=wide;frames=prev=cooldown=0;ema=16;target=wide?FHD:initial
      }
      if(tuned){
        // Downscale only on a sustained miss after trying cheaper rendering.
        while(rung>0&&levels[rung-1]>=ceiling)rung--;
        if(fixed)rung=levels.length-1;
        target=Math.min(levels[rung],ceiling);
      }
      if(large)target=Math.min(target,ceiling);
      if(touch&&!software)target=Math.min(target,Math.max(350000,ceiling));
      let cap=large||motion?target:software?1450000:touch?ceiling:Math.max(2300000,target);
      let scale=Math.min(dpr,Math.sqrt(cap/(w*h)));
      let width=Math.max(2,Math.round(w*scale)),height=Math.max(2,Math.round(h*scale));
      // Shrink before growing on rotation so an intermediate square buffer
      // doesn't briefly double the live pixel allocation.
      if(canvas.height>height)canvas.height=height;
      if(canvas.width!==width)canvas.width=width;
      if(canvas.height!==height)canvas.height=height;
      this.width=gl?.drawingBufferWidth||width;this.height=gl?.drawingBufferHeight||height;this.moving=motion;
      this.changed=moved;this.interval=prev?now-prev:0;
      if(!software&&(large||motion)&&prev&&now>prev&&(large||now-prev<(touch?250:90)))this.cost(now-prev);
      prev=now;
    },
    cost(ms){
      if(tuned){
        // One tab switch or a long decode is harmless. Continuous stalls on a
        // slow chip must still be able to escape the highest resolution.
        if(ms>250){if(++stalls<4){good=0;return}}else stalls=0;
        verySlow=ms>=55?Math.min(24,verySlow+1):Math.max(0,verySlow-2);
        // Isolated slow frames and scene loads must not poison a whole view.
        if(lock>0)lock--;
        if(ms>37){bad=Math.min(30,bad+1);good=0}
        else {bad=Math.max(0,bad-1);good=ms<=34?good+1:0}
        if(!adapted&&bad>=5){adapted=true;bad=0;lock=24;return}
        if(!fixed&&adapted&&!lock&&bad>=12&&rung>0){
          rung--;bad=good=0;lock=verySlow>=12?12:26;
        }else if(!lock&&good>=95){
          if(!fixed&&rung<levels.length-1&&levels[rung]<ceiling){
            rung++;lock=45
          }else if(!lean)adapted=false;
          good=bad=0
        }
        return;
      }
      ema=.8*ema+.2*Math.min(80,ms);
      // The world keeps animating when the camera stops. Maintain the
      // measured budget across starts/stops instead of allocating a new
      // UHD surface on every pause. Give a 30 Hz display some headroom.
      if(large){
        if(cooldown)cooldown--;
        if(++frames<(ema>50?8:24))return;
        frames=0;
        if(ema>38){
          target=Math.max(350000,Math.round(target*.7));cooldown=180
        }else if(ema<34&&!cooldown)target=Math.min(ceiling,Math.round(target*1.45));
        return
      }
      if(!this.moving||++frames<(software?7:touch?12:18))return;
      frames=0;
      if(software){
        if(ema>20)target=Math.max(135000,Math.round(target*.76));
        if(ema<10.5)target=Math.min(1200000,Math.round(target*1.28));
      }else{
        if(ema>32)target=Math.max(350000,Math.round(target*.72));
        if(ema<19)target=Math.min(3100000,Math.round(target*1.18));
      }
    }
  }
}
const pow2=n=>1<<Math.ceil(Math.log2(Math.min(4096,Math.max(1,n))));
function mipmaps(source) {
  let sw=source.width|0,sh=source.height|0,w=pow2(sw),h=pow2(sh);
  const tex=[];
  let data=ArrayBuffer.isView(source.data)?source.data:null;
  if(!data){
    const ctx=source.getContext?.('2d',{willReadFrequently:true});
    if(ctx)data=ctx.getImageData(0,0,sw,sh).data;
    else{
      const tmp=document.createElement('canvas');tmp.width=sw;tmp.height=sh;
      const tmpctx=tmp.getContext('2d',{willReadFrequently:true});
      tmpctx.drawImage(source,0,0);data=tmpctx.getImageData(0,0,sw,sh).data;
    }
  }
  const raw=data.BYTES_PER_ELEMENT===4?data:new Uint32Array(data.buffer,data.byteOffset,sw*sh);
  let pixels=raw;
  if(sw!==w||sh!==h){
    pixels=new Uint32Array(w*h);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++)pixels[i++]=raw[((y+.5)*sh/h|0)*sw+((x+.5)*sw/w|0)];
  }
  for(;;){
    tex.push({w,h,pixels});
    if(w===1&&h===1)return tex;
    const dw=Math.max(1,w>>1),dh=Math.max(1,h>>1),dx=w>1?1:0,dy=h>1?w:0;
    const next=new Uint32Array(dw*dh);
    for(let y=0,i=0;y<dh;y++)for(let x=0;x<dw;x++){
      const j=(y*w+x)*2,a=pixels[j],b=pixels[j+dx],c=pixels[j+dy],d=pixels[j+dy+dx];
      const aa=a>>>24,ab=b>>>24,ac=c>>>24,ad=d>>>24,at=aa+ab+ac+ad;
      if(at===1020){
        next[i++]=0xff000000|((((a&0xff00ff)+(b&0xff00ff)+(c&0xff00ff)+(d&0xff00ff)+0x20002)>>2)&0xff00ff)
                    |((((a&0xff00)+(b&0xff00)+(c&0xff00)+(d&0xff00)+512)>>2)&0xff00);
      }else if(!at)next[i++]=0;
      else next[i++]=(((at+2)>>2)<<24)
          |(((a&255)*aa+(b&255)*ab+(c&255)*ac+(d&255)*ad)/at+.5)
          |((((a>>>8&255)*aa+(b>>>8&255)*ab+(c>>>8&255)*ac+(d>>>8&255)*ad)/at+.5)<<8)
          |((((a>>>16&255)*aa+(b>>>16&255)*ab+(c>>>16&255)*ac+(d>>>16&255)*ad)/at+.5)<<16);
    }
    pixels=next;w=dw;h=dh;
  }
}
// CPU renderer: near-plane clipping, perspective UVs, reciprocal-depth z-buffer,
// scanline mip selection, linear compositing of additive effects after opaque geometry.
function softwareRenderer(canvas){
  let ctx=canvas.getContext('2d',{alpha:false,desynchronized:true});
  if(!ctx)throw new Error('Не удалось создать область для трёхмерного обзора.');
  const touch=touchScreen(),dim=viewport(canvas,true,touch),textures=[],bounds=new WeakMap(),order=[],pending=[];
  let saved=null;
  let fogCurve=0;
  const motion=[];
  let W,H,frame,pixels,depth,halfW,halfH,focal,invFar,lit,skyFogR,skyFogG,skyFogB,detail;
  const poly=new Float64Array(8*8),clip=new Float64Array(8*8);
  let xcam,ycam,zcam,cy,sy,cp,sp,farX,farY,cameraFar;
  const solid=[{pixels:new Uint32Array([0xffffffff]),w:1,h:1}];
  function texture(id,source){
    if(!id||!source)return;
    textures[id]=mipmaps(source);saved=null;
  }
  function raster(a,b,c,material,mode){
    let temp;
    if(poly[a+1]>poly[b+1]){temp=a;a=b;b=temp}
    if(poly[b+1]>poly[c+1]){temp=b;b=c;c=temp}
    if(poly[a+1]>poly[b+1]){temp=a;a=b;b=temp}
    const ax=poly[a],ay=poly[a+1],bx=poly[b],by=poly[b+1],cx=poly[c],cy=poly[c+1];
    const y0=Math.max(0,Math.ceil(ay-.5)),y1=Math.min(H,Math.ceil(cy-.5));
    if(y0>=y1)return;
    const xAB=bx-ax,xAC=cx-ax,yAB=by-ay,yAC=cy-ay;
    const area=xAB*yAC-xAC*yAB;
    if(Math.abs(area)<.027)return;
    const invArea=1/area,mx=yAC*invArea,nx=-yAB*invArea,my=-xAC*invArea,ny=xAB*invArea;
    const az=poly[a+2],bz=poly[b+2],cz=poly[c+2],
          au=poly[a+3],bu=poly[b+3],cu=poly[c+3],
          av=poly[a+4],bv=poly[b+4],cv=poly[c+4],
          ar=poly[a+5],ag=poly[a+6],ab=poly[a+7];
    const zdx=(bz-az)*mx+(cz-az)*nx,zdy=(bz-az)*my+(cz-az)*ny,
      udx=(bu-au)*mx+(cu-au)*nx,udy=(bu-au)*my+(cu-au)*ny,
      vdx=(bv-av)*mx+(cv-av)*nx,vdy=(bv-av)*my+(cv-av)*ny,
      rdx=(poly[b+5]-ar)*mx+(poly[c+5]-ar)*nx,rdy=(poly[b+5]-ar)*my+(poly[c+5]-ar)*ny,
      gdx=(poly[b+6]-ag)*mx+(poly[c+6]-ag)*nx,gdy=(poly[b+6]-ag)*my+(poly[c+6]-ag)*ny,
      bdx=(poly[b+7]-ab)*mx+(poly[c+7]-ab)*nx,bdy=(poly[b+7]-ab)*my+(poly[c+7]-ab)*ny;
    // Projected UV footprint scales with inverse depth cubed.
    const ratio=material===solid?0:Math.abs((au*(bv*cz-cv*bz)+bu*(cv*az-av*cz)+cu*(av*bz-bv*az))*invArea)*material[0].w*material[0].h;
    const slopeA=xAC/yAC,slopeB=yAB?xAB/yAB:0,slopeC=by!==cy?(cx-bx)/(cy-by):0;
    for(let y=y0;y<y1;y++){
      const dy=y+.5-ay;
      const edgeA=ax+dy*slopeA,edgeB=y+.5<by?ax+dy*slopeB:bx+(y+.5-by)*slopeC;
      const left=Math.max(0,Math.ceil(Math.min(edgeA,edgeB)-.5)),right=Math.min(W,Math.ceil(Math.max(edgeA,edgeB)-.5));
      if(right<=left)continue;
      const dx=left+.5-ax;
      let q=az+zdy*dy+zdx*dx,u=au+udy*dy+udx*dx,v=av+vdy*dy+vdx*dx,
        r=ar+rdy*dy+rdx*dx,g=ag+gdy*dy+gdx*dx,bvtx=ab+bdy*dy+bdx*dx;
      let mid=q+zdx*(right-left-1)*.5,L=0;
      if(ratio>mid*mid*mid)L=Math.min(material.length-1,Math.max(0,(Math.log2(ratio/(mid*mid*mid))*.5+.10)|0));
      const mip=material[L],w=mip.w,h=mip.h,T=mip.pixels,maskX=w-1,maskY=h-1;
      const end=y*W+right,high=detail&&mode!==2&&mode!==4&&w>1&&material!==solid;
      for(let j=y*W+left;j<end;j++,q+=zdx,u+=udx,v+=vdx,r+=rdx,g+=gdx,bvtx+=bdx){
        if(q<invFar||q<depth[j]-(mode===2||mode===4?.000004:0))continue;
        const iz=1/q;
        let t=0xffffffff;
        if(material!==solid){
          let U=u*iz*w,V=v*iz*h;
          if(high){
            // Bilinear colour filtering. Keep alpha from the nearest texel so
            // fine cutout edges remain crisp against the sky.
            let ii=Math.floor(U-.5),jj=Math.floor(V-.5),f=((U-.5-ii)*128)|0,e=((V-.5-jj)*128)|0;
            let a1=ii&maskX,a2=(ii+1)&maskX,b1=(jj&maskY)*w,b2=((jj+1)&maskY)*w;
            let p=T[b1+a1],q1=T[b1+a2],p2=T[b2+a1],q2=T[b2+a2];
            let fg=128-f,eg=128-e;
            let aRB=(((p&0xff00ff)*fg+(q1&0xff00ff)*f)>>>7)&0xff00ff,
                bRB=(((p2&0xff00ff)*fg+(q2&0xff00ff)*f)>>>7)&0xff00ff,
                aG=(((p&0xff00)*fg+(q1&0xff00)*f)>>>7)&0xff00,
                bG=(((p2&0xff00)*fg+(q2&0xff00)*f)>>>7)&0xff00;
            t=(((aRB*eg+bRB*e)>>>7)&0xff00ff)|(((aG*eg+bG*e)>>>7)&0xff00)
              |(T[(e>=64?b2:b1)+(f>=64?a2:a1)]&0xff000000);
          }else t=T[(Math.floor(U)&maskX)+(Math.floor(V)&maskY)*w];
          if((t>>>24)<105&&mode!==2&&mode!==4)continue;
        }
        let R,G,B;
        if(mode===4){
          const a=(t>>>24)*(iz/255),p=pixels[j];
          if(a<=0)continue;
          R=(p&255)*(1-r*a);G=(p>>>8&255)*(1-g*a);B=(p>>>16&255)*(1-bvtx*a);
        }else if(mode===2){
          const a=(t>>>24)*(iz/255),p=pixels[j];
          if(a<=0)continue;
          // Screen blend retains the mortar and grain in strong light.
          const R0=p&255,G0=p>>>8&255,B0=p>>>16&255;
          R=R0+(t&255)*r*a*1.32*(1-R0/255);
          G=G0+(t>>>8&255)*g*a*1.32*(1-G0/255);
          B=B0+(t>>>16&255)*bvtx*a*1.32*(1-B0/255);
        }else{
          depth[j]=q;
          const z=Math.min(1,iz*invFar+Math.max(0,iz-18)**2*fogCurve),mist=mode===3?0:z*z*(2-z),k=(1-mist)*iz;
          R=(t&255)*r*k+skyFogR*mist;
          G=(t>>>8&255)*g*k+skyFogG*mist;
          B=(t>>>16&255)*bvtx*k+skyFogB*mist;
        }
        pixels[j]=0xff000000|limit(R+.5,0,255)|(limit(G+.5,0,255)<<8)|(limit(B+.5,0,255)<<16);
      }
    }
  }
  function emit(batch,base){
    const mode=batch[base+9]|0,material=textures[batch[base+8]|0]||solid;
    const lx=mode?1:lit[0],ly=mode?1:lit[1],lz=mode?1:lit[2];
    let mask=63,cut=false;
    for(let i=base,k=0;i<base+30;i+=10,k+=8){
      let dx=batch[i]-xcam,dy=batch[i+1]-ycam,dz=batch[i+2]-zcam;
      let x=cy*dx-sy*dz,forward=sy*dx+cy*dz,y=cp*dy-sp*forward,z=cp*forward+sp*dy;
      let ex=farX*z,ey=farY*z;
      mask&=(x< -ex?1:0)|(x>ex?2:0)|(y< -ey?4:0)|(y>ey?8:0)|(z<NEAR?16:0)|(z>cameraFar?32:0);
      if(z<NEAR)cut=true;
      clip[k]=x;clip[k+1]=y;clip[k+2]=z;clip[k+3]=batch[i+3];clip[k+4]=batch[i+4];
      clip[k+5]=batch[i+5]*lx;clip[k+6]=batch[i+6]*ly;clip[k+7]=batch[i+7]*lz;
    }
    if(mask)return;
    let count=24,source=clip;
    if(cut){
      count=0;source=poly;
      for(let a=16,b=0;b<24;a=b,b+=8){
        const za=clip[a+2],zb=clip[b+2];
        if((za<NEAR)!==(zb<NEAR)){
          const t=(NEAR-za)/(zb-za);
          for(let j=0;j<8;j++)poly[count+j]=clip[a+j]+(clip[b+j]-clip[a+j])*t;
          poly[count+2]=NEAR; count+=8
        }
        if(zb>=NEAR){for(let j=0;j<8;j++)poly[count+j]=clip[b+j];count+=8}
      }
    }
    for(let k=0;k<count;k+=8){
      let q=1/source[k+2],s=q*focal;
      poly[k]=halfW+s*source[k];poly[k+1]=halfH-s*source[k+1];poly[k+2]=q;
      poly[k+3]=source[k+3]*q;poly[k+4]=source[k+4]*q;
      poly[k+5]=source[k+5]*q;poly[k+6]=source[k+6]*q;poly[k+7]=source[k+7]*q;
    }
    raster(0,8,16,material,mode);if(count===32)raster(0,16,24,material,mode)
  }
  function prepare(batch){
    let b=bounds.get(batch);if(b)return b;
    let l=Infinity,m=l,n=l,r=-l,s=r,t=r;
    for(let i=0;i<batch.length;i+=10){
      let x=batch[i],y=batch[i+1],z=batch[i+2];
      l=Math.min(l,x);r=Math.max(r,x);m=Math.min(m,y);s=Math.max(s,y);n=Math.min(n,z);t=Math.max(t,z)
    }
    b={x:(l+r)/2,y:(m+s)/2,z:(n+t)/2,r:Math.hypot(r-l,s-m,t-n)/2,batch,d:0};
    if(!batch.dynamic)bounds.set(batch,b);
    return b
  }
  function render(batches,camera,sky={}){
    const time=performance.now();dim.size(camera);
    if(dim.width!==W||dim.height!==H){
      W=dim.width;H=dim.height;frame=ctx.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H);
      halfW=W/2;halfH=H/2
    }
    detail=!dim.moving;
    let fog=sky.fog||HAZE,top=sky.top||SKY,bottom=sky.bottom||fog;lit=sky.light||WHITE;
    skyFogR=fog[0]*255;skyFogG=fog[1]*255;skyFogB=fog[2]*255;
    cy=Math.cos(camera.yaw);sy=Math.sin(camera.yaw);cp=Math.cos(camera.pitch);sp=Math.sin(camera.pitch);
    focal=halfH/Math.tan(camera.fov*.5);cameraFar=camera.far||65;invFar=1/(camera.hazeStart||cameraFar);fogCurve=(1-cameraFar*invFar)/(cameraFar-18)**2;
    xcam=camera.x;ycam=camera.y;zcam=camera.z;
    farX=halfW/focal;farY=halfH/focal;
    function skyRows(){
    for(let y=0;y<H;y++){
      let v=(halfH-y-.5)/focal,k=limit((sp+cp*v)/Math.sqrt(1+v*v),0,1),q=255*(1-k),t=255*k;
      let rgb=0xff000000|(bottom[0]*q+top[0]*t)|((bottom[1]*q+top[1]*t)<<8)|((bottom[2]*q+top[2]*t)<<16);
      pixels.fill(rgb,y*W,(y+1)*W)
    }
    }
    order.length=pending.length=motion.length=0;
    let hx=Math.sqrt(1+farX*farX),hy=Math.sqrt(1+farY*farY);
    for(let j=0;j<batches.length;j++){
      const batch=batches[j];if(!batch?.length)continue;
      const o=prepare(batch),dx=o.x-xcam,dy=o.y-ycam,dz=o.z-zcam;
      const x=cy*dx-sy*dz,base=sy*dx+cy*dz,y=cp*dy-sp*base,z=cp*base+sp*dy;
      if(z+o.r<NEAR||z-o.r>cameraFar||Math.abs(x)>z*farX+o.r*hx||Math.abs(y)>z*farY+o.r*hy)continue;
      o.d=z-o.r*.3;(detail&&batch.dynamic?motion:order).push(o)
    }
    function submit(order) {
    order.sort((a,b)=>a.d-b.d);
    for(let i=0;i<order.length;i++){
      let batch=order[i].batch;
      for(let j=0;j+29<batch.length;j+=30){
        if(batch[j+9]===2||batch[j+9]===4)pending.push(batch,j);else emit(batch,j)
      }
    }
    }
    // A still view only needs animated batches replayed. Cache depth too, so
    // characters and magic continue to pass correctly behind static objects.
    let key=detail?[W,H,xcam,ycam,zcam,camera.yaw,camera.pitch,camera.fov,Math.round(cameraFar*10),...[...top,...bottom,...fog,...lit].map(n=>Math.round(n*50))].join('|'):'';
    if(detail&&saved&&saved.key===key&&saved.order.length===order.length&&order.every((o,j)=>saved.order[j]===o)){
      pixels.set(saved.rgb);depth.set(saved.z);

    }else{
      saved=null;depth.fill(0);skyRows();
      const orig=detail?order.slice():null;
      submit(order);
      if(detail){
        // Composite unchanging light and shadow layers once before moving objects.
        for(let i=0;i<pending.length;i+=2)emit(pending[i],pending[i+1]);
        pending.length=0;
        saved={key,order:orig,rgb:pixels.slice(),z:depth.slice()}
      }
    }
    if(detail)submit(motion);
    for(let i=0;i<pending.length;i+=2)emit(pending[i],pending[i+1]);
    ctx.putImageData(frame,0,0);
    dim.cost(performance.now()-time)
  }
  return {render,texture,touch,backend:'canvas',dispose(){textures.length=order.length=pending.length=0;frame=pixels=depth=saved=null;motion.length=0}}
}
// WebGL2 variant. Upload static room geometry only on a room-set change.
// Repack dynamic vertices every frame. A material index keeps draw calls low.
const SUN_VS=`#version 300 es
precision highp float;
out float screenY;
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);screenY=p.y;
}`;
const SUN_FS=`#version 300 es
precision highp float;
in float screenY;
uniform vec3 zenith, horizon, direction;
#ifdef AFTERGLOW
uniform float twilight;
#endif
out vec4 color;
void main(){
 float v=screenY*direction.x;
 float k=clamp((direction.y+direction.z*v)*inversesqrt(1.+v*v),0.,1.);
 color=vec4(mix(horizon,zenith,k),1.);
 #ifdef AFTERGLOW
 // A soft rose band between the amber horizon and the blue upper sky.
 float h=(1.-k)*(1.-k);
 color.rgb+=vec3(.147,.021,.074)*(7.*k*h*h*h*twilight);
 #endif
}`;
const ROOM_VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec2 uv;
layout(location=2) in vec3 tint;
layout(location=3) in float emission;
layout(location=4) in float material;
uniform vec4 finishes, polished;
out vec3 viewVector;
flat out vec2 patina;
uniform vec4 turn, lens;
uniform vec3 locationEye, light;
#ifdef FIRELIGHT
uniform vec4 lampA, lampB;
float pool(vec4 lamp){
  vec3 d=point-lamp.xyz;
  float f=max(0.,1.-.342*dot(d,d));
  return lamp.w*f*f;
}
#endif
out vec2 sampleUV;
out vec3 paint;
flat out int mode;
void main(){
  vec3 v=point-locationEye;
  float x=v.x*turn.x-v.z*turn.y,f=v.x*turn.y+v.z*turn.x;
  float y=v.y*turn.z-f*turn.w,z=v.y*turn.w+f*turn.z;
  gl_Position=vec4(lens.x*x,lens.y*y,lens.z*z+lens.w,z);
  sampleUV=uv;mode=int(emission+.5);paint=mode==0?tint*light:tint;
  #ifdef FIRELIGHT
  if(lampA.w>0. && mode==0){
    float glow=pool(lampA)+pool(lampB);
    paint+=tint*vec3(1.,.63,.235)*glow;
  }
  #endif
  viewVector=-v;
  bool glazed=material==finishes.x||material==finishes.y;
  bool brass=material==polished.z||((material==0.||material==finishes.z)&&tint.r>.38&&tint.g>tint.b*1.34&&tint.g>tint.r*.59);
  bool stone=material==finishes.w||material==polished.w;
  bool wood=material==polished.x,marble=material==polished.y;
  // Reflectance and relief height (metres) for the finish.
  patina=vec2(brass?.54:material==finishes.z?.235:glazed?.24:stone?.082:wood?.132:marble?.29:0.,
    stone?.009:material==finishes.x?.005:wood?.002:marble?.001:0.);
}`;
const ROOM_FS=`#version 300 es
precision highp float;
in vec2 sampleUV;
in vec3 paint;
flat in int mode;
in vec3 viewVector;
flat in vec2 patina;
uniform sampler2D tex;
#ifdef RELIEF
uniform sampler2D detailMap;
#endif
uniform vec4 haze;
uniform vec3 woodland;
out vec4 color;
void main(){
  #ifdef PLAIN
  vec4 pigment=vec4(1.);
  #else
  vec4 pigment=texture(tex,sampleUV);
  #endif
  #ifdef GLOW
  if(mode==4){color=vec4(0.,0.,0.,pigment.a*paint.r);return;}
  if(mode==2){color=vec4(pigment.rgb*paint*pigment.a*1.32,0.);return;}
  #else
  #ifdef CUTOUT
  if(pigment.a<.41)discard;
  #endif
  float z=1./gl_FragCoord.w;
  float fade=max(z-woodland.x,0.)*woodland.y;
  float s=clamp(haze.w*z+fade*fade*woodland.z,0.,1.);
  vec3 albedo=pigment.rgb*paint;
  #ifdef RELIEF
  // Packed tangent-space XY slope + roughness. Derivatives before divergent
  // branches keep texture lookup and projected tangent frames well defined.
  vec3 samples=texture(detailMap,sampleUV).rgb;
  vec2 dUVx=dFdx(sampleUV),dUVy=dFdy(sampleUV);
  float coarse=clamp(1.14-0.16*log2(max(1.,512.*max(length(dUVx),length(dUVy)))),0.,1.);
  #endif
  // Facet normals from the projected triangle. Both windings are used by
  // the procedural models; orient the result toward the viewer.
  if(mode==0 && patina.x>0.){
    vec3 v=normalize(viewVector);
    vec3 dx=-dFdx(viewVector),dy=-dFdy(viewVector);
    vec3 n=cross(dx,dy);
    n*=inversesqrt(max(dot(n,n),1.e-22));
    if(dot(n,v)<0.)n=-n;
    float grain=dot(pigment.rgb,vec3(.27,.56,.17));
    #ifdef RELIEF
    vec3 tx=cross(dy,n),ty=cross(n,dx);
    vec3 tanU=tx*dUVx.x+ty*dUVy.x,tanV=tx*dUVx.y+ty*dUVy.y;
    float inv=inversesqrt(max(1.e-20,max(dot(tanU,tanU),dot(tanV,tanV))));
    vec2 relief=(samples.xy-vec2(.502))*.78*coarse;
    vec3 bump=(tanU*relief.x+tanV*relief.y)*inv*sign(dot(dx,tx));
    n=normalize(n+bump);
    albedo*=clamp(1.+dot(bump,vec3(.44,.69,-.31)),.76,1.24);
    #else
    // Project the height change back onto the world surface. Mipmapping
    // softens small relief with distance without another texture lookup.
    if(patina.y>0.){
      vec3 du=cross(dy,n),dv=cross(n,dx);
      float det=dot(dx,du);
      vec3 slope=(du*dFdx(grain)+dv*dFdy(grain))*(patina.y*sign(det)/max(abs(det),1.e-9));
      slope*=inversesqrt(max(1.,dot(slope,slope)*24.));
      n=normalize(n-slope);
      albedo*=1.-dot(slope,vec3(.42,.64,-.32));
    }
    #endif
    vec3 r=reflect(-v,n);
    float grazing=1.-max(0.,dot(n,v));
    float edge=grazing*grazing*grazing;
    float warm=max(dot(r,vec3(.449,.622,-.641)),0.);
    float cool=max(dot(r,vec3(-.823,.444,.352)),0.);
    warm*=warm;warm*=warm;warm*=warm;
    cool*=cool;cool*=cool;cool*=cool;
    float grainLift=clamp(2.25*grain-1.12,.015,1.);
    vec3 shine=vec3(1.,.76,.41)*warm*warm+vec3(.50,.70,1.)*cool;
    shine+=edge*vec3(.22,.25,.30);
    #ifdef RELIEF
    float polish=1.-samples.b;
    shine=mix(shine,shine*shine,polish*.53)*(.37+1.42*polish);
    grainLift=mix(.75,grainLift,.53);
    // Broaden the low-angle reflection on polished edges. Fade the small
    // bright lobe with the same footprint as the relief to avoid shimmer.
    shine+=vec3(.59,.72,.96)*edge*polish*.38;
    shine*=.76+.24*coarse;
    #endif
    albedo+=min(1.,dot(paint,vec3(.6)))*shine*patina.x*grainLift;
  }
  color=vec4(mix(albedo,haze.rgb,mode==3?0.:s*s*(2.-s)),1.);
  #endif
}`;
// The packed TV already contains baked edge shading, ambient occlusion,
// sunlight, window decals and candle tint. No surface derivatives, reflection,
// normal map, or varying world position are needed to display that lighting.
const BAKED_VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec2 uv;
layout(location=2) in vec3 tint;
layout(location=3) in float emission;
uniform vec3 locationEye,light;
uniform vec4 turn,lens;
out vec2 sampleUV;
out mediump vec3 paint;
flat out mediump int mode;
void main(){
  vec3 d=point-locationEye;
  vec2 xz=vec2(dot(d.xz,vec2(turn.x,-turn.y)),dot(d.xz,turn.yx));
  float y=d.y*turn.z-xz.y*turn.w,z=d.y*turn.w+xz.y*turn.z;
  gl_Position=vec4(lens.x*xz.x,lens.y*y,lens.z*z+lens.w,z);
  sampleUV=uv;
  mode=int(emission+.5);
  paint=mode==0?tint*light:tint;
}`;
const BAKED_FS=`#version 300 es
precision highp float;
in vec2 sampleUV;
in mediump vec3 paint;
flat in mediump int mode;
uniform sampler2D tex;
uniform vec4 haze;
uniform vec3 woodland;
out mediump vec4 color;
void main(){
#ifdef PLAIN
 mediump vec4 base=vec4(1.);
#else
 mediump vec4 base=texture(tex,sampleUV);
#endif
#ifdef GLOW
 color=mode==4?vec4(0.,0.,0.,base.a*paint.r):vec4(base.rgb*paint*base.a*1.32,0.);
#else
#ifdef CUTOUT
 if(base.a<.41)discard;
#endif
 float z=1./gl_FragCoord.w;
 float f=max(z-woodland.x,0.)*woodland.y;
 mediump float w=clamp(z*haze.w+f*f*woodland.z,0.,1.);
 color=vec4(mix(base.rgb*paint,haze.rgb,mode==3?0.:w*w*(2.-w)),1.);
#endif
}`;
// At most two practical lights, selected per frame, evaluated per vertex.
// Fade the runners-up to zero at ties with the third light, so walking
// along a table never makes one end flash as the nearest pair changes.
function nearbyLights(camera,sky,A,B){
  let first=null,second=null,a=18,b=18,c=18;
  const lights=camera.zone?.firelight;
  A[3]=B[3]=0;
  if(!lights?.length)return;
  for(const p of lights){
    const d=(p[0]-camera.x)**2+(p[1]-camera.y)**2+(p[2]-camera.z)**2;
    if(d<a){c=b;b=a;second=first;a=d;first=p}
    else if(d<b){c=b;b=d;second=p}
    else c=Math.min(c,d)
  }
  function set(out,p,d){
    if(!p)return;
    const s=sky.seconds||0;
    const pulse=.955+.03*Math.sin(5.43*s+2*p[2]+5*p[0])+.015*Math.sin(9.87*s-p[0]);
    out.set(p);
    out[3]=(.33-.135*(sky.day??1))*pulse*limit((c-d)*.22,0,1)*limit((18-d)*.085,0,1)
  }
  set(A,first,a);set(B,second,b)
}
function graphicsRenderer(canvas,gl){
  const touch=touchScreen(),dim=viewport(canvas,false,touch,gl),assets=[],inputs=[],listeners=new AbortController();
  const slopes=[],slopeInputs=[];
  const profile=tvPrefs().tvProfile||'auto';
  const packed=tvPrefs().tvPacked==='1'&&television();
  const fast=packed&&profile!=='detail',rich=packed&&!fast;
  const stats={width:0,height:0,tier:'',tris:0,draws:0};
  let extras=null,boundTexture=null;
  const statNames={auto:'Авто',smooth:'Плавность',detail:'Детали',fhd:'Full HD'};
  const lampA=new Float32Array(4),lampB=new Float32Array(4);
  let reliefProgram=null,detailOn=true,over=0,recover=0;
  let animation,programs,active,adaptive,sun,aniso,anisotropy,paused=false,dead=false;
  const tiles=new Map();
  function program(vs,fs,names){
    const program=gl.createProgram();
    for(let code of [vs,fs]){
      const shader=gl.createShader(code===vs?gl.VERTEX_SHADER:gl.FRAGMENT_SHADER);
      gl.shaderSource(shader,code);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
        const log=gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);gl.deleteProgram(program);throw new Error(log)
      }
      gl.attachShader(program,shader);gl.deleteShader(shader)
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      const log=gl.getProgramInfoLog(program);gl.deleteProgram(program);throw new Error(log)
    }
    const out={program};for(let n of names.split(' '))out[n]=gl.getUniformLocation(program,n);
    return out
  }
  function family(){
    let f={vao:gl.createVertexArray(),vertices:gl.createBuffer(),indices:gl.createBuffer(),cached:[],opaque:[],glow:[],tmp:new Float32Array(256),idx:new Uint32Array(64)};
    gl.bindVertexArray(f.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,f.vertices);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f.indices);
    for(let [i,n,o] of [[0,3,0],[1,2,12],[2,3,20],[3,1,36],[4,1,32]]){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)
    }
    gl.bindVertexArray(null);
    return f
  }
  function upload(f,list,immutable){
    // Retained TV animations use immutable batches; upload a pose once.
    if((immutable||fast)&&list.length===f.cached.length&&list.every((b,i)=>f.cached[i]===b))return;
    if(immutable||fast)f.cached=list;
    f.opaque.length=f.glow.length=0;
    let total=0;
    for(let b of list)total+=b.length;
    if(!total)return;
    // A single immutable room or animation mesh is already packed. Avoid
    // retaining an extra full-size copy just to pass it to WebGL.
    const direct=list.length===1;
    if(!direct&&f.tmp.length<total)f.tmp=new Float32Array(Math.ceil(total*1.25));
    // Keep baked vertices shared. Reorder only the original element IDs
    // into material passes; dynamic arrays retain triangle-list semantics.
    const original=immutable&&direct?list[0].elements:null;
    const count=original?original.length:total/10;
    if(f.idx.length<count)f.idx=new Uint32Array(immutable?count:Math.ceil(count*1.25));
    const data=direct?list[0]:f.tmp,index=f.idx,groups=new Map();
    if(!direct){
      let k=0;
      for(let b of list){data.set(b,k);k+=b.length}
    }
    for(let n=0;n+2<count;n+=3){
      const i=10*(original?original[n]:n);
      const id=data[i+8]|0,additive=data[i+9]===2||data[i+9]===4,key=additive?-id-1:id;
      let group=groups.get(key);
      if(!group){group={id,additive,count:0,head:0,cursor:0};groups.set(key,group)}
      group.count+=3
    }
    let first=0;
    for(let g of groups.values()){
      g.head=first*4;g.cursor=first;first+=g.count;(g.additive?f.glow:f.opaque).push(g)
    }
    for(let n=0;n+2<count;n+=3){
      const i=10*(original?original[n]:n);
      const id=data[i+8]|0,g=groups.get(data[i+9]===2||data[i+9]===4?-id-1:id);
      if(original){
        index[g.cursor++]=original[n];index[g.cursor++]=original[n+1];index[g.cursor++]=original[n+2]
      }else{
        index[g.cursor++]=n;index[g.cursor++]=n+1;index[g.cursor++]=n+2
      }
    }
    if(immutable){
      for(const g of groups.values())g.parts=ranges(data,index,g)
    }
    const usage=immutable?gl.STATIC_DRAW:gl.STREAM_DRAW;
    gl.bindVertexArray(f.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,f.vertices);
    gl.bufferData(gl.ARRAY_BUFFER,data,usage,0,total);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,usage,0,first);
    gl.bindVertexArray(null)
  }
  function texture(id,source){
    if(dead||(!source&&id))return;
    if(id)inputs[id]=source;
    if(paused)return;
    const t=assets[id]||(assets[id]=gl.createTexture());
    const target=gl.TEXTURE_2D;
    gl.bindTexture(target,t);
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.REPEAT);
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,fast?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR_MIPMAP_LINEAR);
    if(aniso)gl.texParameterf(target,aniso.TEXTURE_MAX_ANISOTROPY_EXT,anisotropy);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    if(id===0)gl.texImage2D(target,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    else gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.generateMipmap(target)
  }
  function detailPair(id,color,packed){
    if(dead)return;
    slopeInputs[id]=packed;
    texture(id,color);
    if(paused)return;
    gl.activeTexture(gl.TEXTURE1);
    const target=gl.TEXTURE_2D;
    gl.bindTexture(target,slopes[id]||(slopes[id]=gl.createTexture()));
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,fast?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,packed);
    gl.generateMipmap(target);
    gl.activeTexture(gl.TEXTURE0)
  }
  function initialize(){
    dim.limits();
    // Only perforated surfaces need an alpha test. Separate programs let
    // the GPU reject hidden fragments of stone, timber or metal early.
    const define=(src,name)=>src.replace('#version 300 es','#version 300 es\n#define '+name);
    function material(kind){
      if(fast)return program(BAKED_VS,define(BAKED_FS,kind),'turn lens locationEye light haze woodland tex');
      const lit=rich&&kind!=='GLOW'&&kind!=='CUTOUT';
      const fields='turn lens locationEye light haze woodland tex finishes polished';
      return program(lit?define(ROOM_VS,'FIRELIGHT'):ROOM_VS,define(ROOM_FS,kind),
        fields+(lit?' lampA lampB':'')+(kind==='RELIEF'?' detailMap':''))
    }
    programs=['PLAIN','SOLID','CUTOUT','GLOW'].map(material);
    reliefProgram=null;
    if(rich)try{
      reliefProgram=material('RELIEF');
      programs.push(reliefProgram)
    }catch(e){console.warn('Material fallback',e)}
    sun=program(SUN_VS,rich?define(SUN_FS,'AFTERGLOW'):SUN_FS,'direction zenith horizon'+(rich?' twilight':''));
    tiles.clear();

    adaptive=fast?null:motionTarget(gl,program,SUN_VS);
    animation=family();extras=fast?family():null;
    aniso=fast?null:gl.getExtension('EXT_texture_filter_anisotropic');
    if(aniso)anisotropy=Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
    gl.disable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);
    gl.activeTexture(gl.TEXTURE0);
    texture(0,null);
    slopes.length=0;
    inputs.forEach((source,id)=>slopeInputs[id]?detailPair(id,source,slopeInputs[id]):texture(id,source))
  }
  const opaque=new Set();
  let planes;
  function bind(g,texture){
    const mapped=reliefProgram&&detailOn&&slopes[g.id]&&!g.additive;
    const shader=mapped?reliefProgram:programs[g.additive?3:!g.id?0:opaque.has(g.id)?1:2];
    if(active!==shader){gl.useProgram(shader.program);active=shader}
    if(mapped){
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,slopes[g.id]);gl.activeTexture(gl.TEXTURE0)
    }
    if(boundTexture!==texture){gl.bindTexture(gl.TEXTURE_2D,texture);boundTexture=texture}
  }
  function submit(count,offset){
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,offset);
    stats.tris+=count/3;stats.draws++
  }
  function draw(buf,groups){
    if(!groups.length)return;
    gl.bindVertexArray(buf.vao);
    for(let g of groups){
      const texture=assets[g.id]||assets[0];
      if(!g.parts){
        bind(g,texture);
        submit(g.count,g.head);
        continue
      }
      // Merge adjacent visible pieces. Never reorder surfaces with equal
      // depth, or overlapping candle glows and contact shadows.
      let start=-1,end=0,bound=false;
      for(let i=0;i<g.parts.length;i++){
        const part=g.parts[i];
        if(!inView(planes,part))continue;
        if(!bound){bind(g,texture);bound=true}
        if(start<0)start=part.start;
        else if(part.start-end>576){
          submit(end-start,start*4);
          start=part.start
        }
        end=part.stop
      }
      if(start>=0)submit(end-start,start*4)
    }
    gl.bindVertexArray(null)
  }
  function release(buf){
    gl.deleteBuffer(buf.vertices);gl.deleteBuffer(buf.indices);gl.deleteVertexArray(buf.vao);
    buf.cached.length=0;buf.tmp=buf.idx=null
  }
  // Retain a small number of recently hidden ranges when looking back
  // through a door. Limit by bytes as well as count; never delay eviction
  // of a single large room at the expense of the entire VAO pool.
  const roomBytes=mesh=>mesh.byteLength+(mesh.elements?mesh.elements.length*4:mesh.length*.4);
  function roomBuffers(statics){
    const active=new Set(statics);
    let keep=(touch?38:58)*1024*1024,free=72;
    for(const mesh of statics)keep-=roomBytes(mesh);
    for(const mesh of [...tiles.keys()].reverse()){
      if(active.has(mesh))continue;
      const bytes=roomBytes(mesh);
      if(free&&keep>=bytes){keep-=bytes;free--}
      else{release(tiles.get(mesh));tiles.delete(mesh)}
    }
    return statics.map(mesh=>{
      let buf=tiles.get(mesh);
      if(buf)tiles.delete(mesh);
      else{
        buf=family();
        upload(buf,[mesh],true);
        buf.idx=buf.tmp=null
      }
      tiles.set(mesh,buf);
      return buf
    })
  }
  function render(batches,camera,sky={}){
    if(paused||dead)return false;
    dim.size(camera);
    if(rich){
      const ms=dim.interval;
      if(ms>0&&ms<250){
        over=ms>37?over+1:Math.max(0,over-1);
        recover=ms<32?recover+1:0;
        if(over>=9){detailOn=false;over=0}
        if(recover>=150){detailOn=true;recover=0}
      }
    }
    const sw=dim.width,sh=dim.height;
    stats.width=sw;stats.height=sh;stats.tris=stats.draws=0;
    stats.tier=(statNames[profile]||'Авто')+(fast&&dim.pressure()?' · экономия':'');
    const statics=[],dynamic=[],ambient=[];
    for(let b of batches)if(b?.length)(b.dynamic?fast&&b.ambient?ambient:dynamic:statics).push(b);
    if(fast)upload(extras,ambient,false);
    planes=viewPlanes(camera,dim.aspect);
    const rooms=roomBuffers(statics);upload(animation,dynamic,false);
    let dist=camera.far||65,tan=Math.tan(camera.fov*.5),cosP=Math.cos(camera.pitch),sinP=Math.sin(camera.pitch),mist=sky.fog||HAZE;
    const lightPass=adaptive?.begin(dim);
    gl.viewport(0,0,sw,sh);gl.depthMask(true);gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
    gl.useProgram(sun.program);
    if(rich){
      gl.uniform1f(sun.twilight,detailOn?sky.twilight||0:0);
      if(detailOn)nearbyLights(camera,sky,lampA,lampB);
      else lampA[3]=lampB[3]=0
    }
    gl.uniform3f(sun.direction,tan,sinP,cosP);
    gl.uniform3fv(sun.zenith,sky.top||SKY);gl.uniform3fv(sun.horizon,sky.bottom||mist);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.DEPTH_TEST);
    for(const room of programs){
      gl.useProgram(room.program);
      if(room.lampA!=null){
        gl.uniform4f(room.lampA,...lampA);
        gl.uniform4f(room.lampB,...lampB)
      }
      if(room===reliefProgram)gl.uniform1i(room.detailMap,1);
      gl.uniform1i(room.tex,0);gl.uniform3f(room.locationEye,camera.x,camera.y,camera.z);
      gl.uniform3fv(room.light,sky.light||WHITE);
      if(!fast){
        gl.uniform4f(room.finishes,...(sky.finishes||[-1,-1,-1,-1]));
        gl.uniform4f(room.polished,...(sky.polished||[-1,-1,-1,-1]));
      }
      gl.uniform4f(room.turn,Math.cos(camera.yaw),Math.sin(camera.yaw),cosP,sinP);
      gl.uniform4f(room.lens,1/(dim.aspect*tan),1/tan,(dist+NEAR)/(dist-NEAR),-2*dist*NEAR/(dist-NEAR));
      const farHaze=camera.hazeStart||dist;
      gl.uniform4f(room.haze,mist[0],mist[1],mist[2],1/farHaze);
      gl.uniform3f(room.woodland,18,1/(dist-18),1-dist/farHaze);
    }
    active=null;boundTexture=null;
    for(const buf of rooms)draw(buf,buf.opaque);
    draw(animation,animation.opaque);if(fast)draw(extras,extras.opaque);
    gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE_MINUS_DST_COLOR,gl.ONE_MINUS_SRC_ALPHA);
    for(const buf of rooms)draw(buf,buf.glow);
    draw(animation,animation.glow);if(fast)draw(extras,extras.glow);
    gl.depthMask(true);gl.disable(gl.BLEND);
    if(lightPass)adaptive.present()
  }
  initialize();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true},{signal:listeners.signal});
  canvas.addEventListener('webglcontextrestored',()=>{paused=false;assets.length=0;initialize()},{signal:listeners.signal});
  function dispose(){
    dead=true;listeners.abort();adaptive?.dispose();

    for(const buf of tiles.values())release(buf);
    tiles.clear();release(animation);if(extras)release(extras);
    gl.deleteProgram(sun.program);for(const room of programs)gl.deleteProgram(room.program);
    slopes.forEach(t=>gl.deleteTexture(t));slopes.length=slopeInputs.length=0;
    assets.forEach(t=>gl.deleteTexture(t));assets.length=inputs.length=0
  }
  return {render,texture,dispose,touch,opaque,detailPair,indexed:true,stats,pressure:()=>dim.pressure(),resetClock:()=>dim.reset(),backend:'webgl2'}
}
export function makeRenderer(canvas){
  let gl=null;
  if(typeof WebGL2RenderingContext!=='undefined'){
    // Avoid allocating multisampled colour and depth buffers at UHD.
    const fast=television()&&tvPrefs().tvPacked==='1'&&tvPrefs().tvProfile!=='detail';
    const antialias=!fast&&(touchScreen()||canvas.clientWidth*canvas.clientHeight*(globalThis.devicePixelRatio||1)**2<=3100000);
    try{gl=canvas.getContext('webgl2',{antialias,alpha:false,depth:true,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true})}catch{}
  }
  return gl?graphicsRenderer(canvas,gl):softwareRenderer(canvas)
}
