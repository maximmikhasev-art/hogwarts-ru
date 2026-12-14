// When sustained camera movement exceeds the budget for hardware MSAA,
// draw into a single-sample colour texture at the current render size.
// The resolve pass only softens strong edges. Idle frames always go
// straight to the browser's multisampled canvas at full resting detail.
const RESOLVE=`#version 300 es
precision highp float;
uniform sampler2D image;
out vec4 color;
float lum(vec3 x){return dot(x,vec3(.25,.625,.125));}
void main(){
 vec2 stepUV=1./vec2(textureSize(image,0));
 vec2 p=gl_FragCoord.xy*stepUV;
 vec3 c=texture(image,p).rgb;
 vec3 l=textureOffset(image,p,ivec2(-1,0)).rgb;
 vec3 r=textureOffset(image,p,ivec2(1,0)).rgb;
 vec3 u=textureOffset(image,p,ivec2(0,1)).rgb;
 vec3 d=textureOffset(image,p,ivec2(0,-1)).rgb;
 float a=lum(l),b=lum(r),f=lum(u),g=lum(d),v=lum(c);
 float hi=max(v,max(max(a,b),max(f,g))),lo=min(v,min(min(a,b),min(f,g)));
 float edge=smoothstep(.06,.21,hi-lo);
 float h=abs(a+b-2.*v),k=abs(f+g-2.*v);
 // Soften horizontal and vertical contrast, leaving flat regions alone.
 vec3 across=mix(l+r,u+d,k/(h+k+.0001))*.5;
 color=vec4(mix(c,across,.32*edge),1.);
}`;
export function motionTarget(gl,program,vertex){
 if(!gl.getContextAttributes?.()?.antialias||typeof gl.createFramebuffer!=='function')return null;
 let frame,texture,depth,resolve,w,h,off=false,fast=false,pressure=0,recovery=0,hidden=0;
 function clear(){
   if(frame)gl.deleteFramebuffer(frame);
   if(texture)gl.deleteTexture(texture);
   if(depth)gl.deleteRenderbuffer(depth);
   frame=depth=texture=null
 }
 function attach(width,height){
   if(frame&&w===width&&h===height)return true;
   clear();
   w=width;h=height;
   const target=gl.TEXTURE_2D,fb=gl.FRAMEBUFFER,rb=gl.RENDERBUFFER;
   frame=gl.createFramebuffer();texture=gl.createTexture();depth=gl.createRenderbuffer();
   if(!frame||!texture||!depth){clear();return false}
   gl.bindTexture(target,texture);
   gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texStorage2D(target,1,gl.RGBA8,w,h);
   gl.bindTexture(target,null);
   gl.bindRenderbuffer(rb,depth);
   gl.renderbufferStorage(rb,gl.DEPTH_COMPONENT24,w,h);
   gl.bindRenderbuffer(rb,null);
   gl.bindFramebuffer(fb,frame);
   gl.framebufferTexture2D(fb,gl.COLOR_ATTACHMENT0,target,texture,0);
   gl.framebufferRenderbuffer(fb,gl.DEPTH_ATTACHMENT,rb,depth);
   const ok=gl.checkFramebufferStatus(fb)===gl.FRAMEBUFFER_COMPLETE;
   gl.bindFramebuffer(fb,null);
   if(!ok)clear();
   return ok
 }
 function begin(dim){
   if(off)return false;
   if(!dim.moving){
     if(++hidden>60&&frame)clear();
     return false
   }
   hidden=0;
   if(dim.changed&&dim.interval>0&&dim.interval<250){
     if(!fast){
       pressure=Math.max(0,pressure+(dim.interval>33?1:-1));
       if(pressure>=6){fast=true;recovery=pressure=0}
     }else{
       recovery=dim.interval<20?recovery+1:0;
       if(recovery>=60){fast=false;recovery=0}
     }
   }
   if(!fast)return false;
   if(!resolve){
     // Drivers that reject the optional filter can still draw to the canvas.
     try{resolve=program(vertex,RESOLVE,'image')}
     catch{off=true;return false}
   }
   if(!attach(dim.width,dim.height)){off=true;return false}
   gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
   return true
 }
 function present(){
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.disable(gl.DEPTH_TEST);
   gl.useProgram(resolve.program);
   gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(resolve.image,0);
   gl.drawArrays(gl.TRIANGLES,0,3);
   gl.bindTexture(gl.TEXTURE_2D,null)
 }
 return {begin,present,dispose(){clear();if(resolve)gl.deleteProgram(resolve.program)}}
}
