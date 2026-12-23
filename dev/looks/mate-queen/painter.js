/* ---- the board painted by the graphics card, before and after the move: squares, letters, pieces. A few quads, so it costs nothing at the start ---- */
const VPIC=`#version 300 es
layout(location=0) in vec2 p;uniform vec4 uR,uT;uniform vec2 uO,uCS;out vec2 q,t;/* uR = middle and half side, uO = point it turns round */
void main(){vec2 a=p*uR.zw;q=p;t=uT.xy+(p*.5+.5)*uT.zw;vec2 b=a-uO;b=vec2(b.x*uCS.x-b.y*uCS.y,b.x*uCS.y+b.y*uCS.x)+uO+uR.xy;gl_Position=vec4(b/4.,0.,1.);}`;
const FPIC=`#version 300 es
precision highp float;in vec2 q,t;uniform sampler2D uS;uniform vec4 uC;uniform float uK;out vec4 o;
void main(){if(uK<.5)o=vec4(uC.rgb,1.);else if(uK<1.5)o=texture(uS,t);else{/* the red of the king, as .chk */float r=length(q)/1.4142;o=r<.35?mix(vec4(1.,.165,.165,1.),vec4(vec3(.902,0.,0.)*.6,.6),r/.35):vec4(vec3(.902,0.,0.)*.6,.6)*max(0.,1.-(r-.35)/.37);}}`;
function Painter(gl){const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);return x;},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VPIC));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FPIC));gl.linkProgram(p);
  const U={};for(const n of['uR','uT','uO','uCS','uS','uC','uK'])U[n]=gl.getUniformLocation(p,n);const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  const AT={t:gl.createTexture()},LB={t:gl.createTexture(),key:''},fb=gl.createFramebuffer(),ORD='KQRBNP';gl.activeTexture(gl.TEXTURE0);
  const up=(t,c,mip)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);};
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
  return{/* the pieces of the set in use */atlas(IMG){const[c,x]=cv(2048,1024),m=8;for(const k in IMG){const i=(k[0]==='b'?6:0)+ORD.indexOf(k[1]);x.drawImage(IMG[k],i%6*340+m,(i/6|0)*512+m,340-2*m,340-2*m);}up(AT.t,c,1);},
    /* the letters and numbers of the squares, as they are on the real board */
    labels(L){const key=JSON.stringify(L);if(key===LB.key)return;const[c,x]=cv(1024,1024);x.textBaseline='middle';x.textAlign='center';for(const[s,X,Y,z,w,f,col]of L){x.fillStyle=col;x.font=`${w} ${z*1024}px ${f}`;x.fillText(s,X*1024,Y*1024);}up(LB.t,c,1);LB.key=key;},
    /* cols: 64 colours 0..1; ps: [[piece,[x,z]]]; fallen = the king's square, on its side as .km leaves it */
    paint(tx,n,cols,ps,fallen,bare){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);gl.viewport(0,0,n,n);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(p);gl.bindVertexArray(va);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(U.uS,0);
      const q=(x,y,h,k,o=[0,0],a=0)=>{gl.uniform1f(U.uK,k);gl.uniform4f(U.uR,x,y,h,h);gl.uniform2f(U.uO,o[0],o[1]);gl.uniform2f(U.uCS,Math.cos(a),Math.sin(a));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
      gl.bindTexture(gl.TEXTURE_2D,AT.t);cols.forEach((c,i)=>{gl.uniform4f(U.uC,c[0],c[1],c[2],1);q(i%8-3.5,(i>>3)-3.5,.5,0);});if(fallen)q(fallen[0],fallen[1],.5,2);
      gl.uniform4f(U.uT,0,0,1,1);gl.bindTexture(gl.TEXTURE_2D,LB.t);if(!bare)q(0,0,4,1);gl.bindTexture(gl.TEXTURE_2D,AT.t);
      for(const[k,s]of ps){const i=(k[0]==='b'?6:0)+ORD.indexOf(k[1]),m=8,f=fallen&&s[0]===fallen[0]&&s[1]===fallen[1];gl.uniform4f(U.uT,(i%6*340+m)/2048,((i/6|0)*512+m)/1024,(340-2*m)/2048,(340-2*m)/1024);f?q(s[0]-.03,s[1]+.06,.5,1,[0,.08],-88*Math.PI/180):q(s[0],s[1],.5,1);}
      gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,tx);gl.generateMipmap(gl.TEXTURE_2D);}};}
