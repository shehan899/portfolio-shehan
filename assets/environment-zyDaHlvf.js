import{i as e,n as t,r as n}from"./index-B9G1LNsR.js";var r=`#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;
uniform mat4 uMvp;
out vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = uMvp * vec4(aPos, 0.0, 1.0);
}`,i=`#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uMap;
uniform float uOpacity;
out vec4 color;
void main() {
  vec4 tex = texture(uMap, vUv);
  float alpha = smoothstep(0.02, 0.92, tex.a) * uOpacity;
  color = vec4(tex.rgb, alpha);
}`;function a(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`Fleet shader compile failed: `+t)}return r}function o(e,t,n){let r=a(e,e.VERTEX_SHADER,t),i=a(e,e.FRAGMENT_SHADER,n),o=e.createProgram();if(e.attachShader(o,r),e.attachShader(o,i),e.linkProgram(o),e.deleteShader(r),e.deleteShader(i),!e.getProgramParameter(o,e.LINK_STATUS)){let t=e.getProgramInfoLog(o);throw e.deleteProgram(o),Error(`Fleet program link failed: `+t)}return o}function s(e,t,n,r,i,a,o,s,c){let l=1/Math.tan(Math.PI/12),u=l/t,d=l,f=-1.0015637216575448,p=Math.cos(a),m=Math.sin(a),h=Math.cos(o),g=Math.sin(o),_=Math.cos(s),v=Math.sin(s),y=h*_,b=-h*v,x=g,S=p*v+m*g*_,C=p*_-m*g*v,w=-m*h,T=m*v-p*g*_,E=m*_+p*g*v,D=p*h,O=y,k=S,A=T,j=b*c,M=C*c,N=E*c,P=x,F=w,I=D;e[0]=u*O,e[1]=d*k,e[2]=f*A,e[3]=-A,e[4]=u*j,e[5]=d*M,e[6]=f*N,e[7]=-N,e[8]=u*P,e[9]=d*F,e[10]=f*I,e[11]=-I,e[12]=u*n,e[13]=d*r,e[14]=f*i+-.10007818608287725,e[15]=-i}function c(e){let t=o(e,r,i),n=e.getUniformLocation(t,`uMvp`),a=e.getUniformLocation(t,`uMap`),c=e.getUniformLocation(t,`uOpacity`),l=e.createVertexArray(),u=e.createBuffer();e.bindVertexArray(l),e.bindBuffer(e.ARRAY_BUFFER,u);let d=new Float32Array([-.5,-.5,0,0,.5,-.5,1,0,-.5,.5,0,1,.5,.5,1,1]);e.bufferData(e.ARRAY_BUFFER,d,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,16,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,16,8),e.bindVertexArray(null);let f=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`),p=f?e.getParameter(f.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,m=new Float32Array(16),h=new AbortController,g=null,_=1,v=0,y=!1,b=!1;async function x(){y=!0;try{let t=await fetch(`./orbit/orbiter.webp`,{signal:h.signal,priority:`low`});if(!t.ok)return;let n=await t.blob(),r;if(typeof createImageBitmap==`function`)r=await createImageBitmap(n);else{r=new Image,r.src=URL.createObjectURL(n);try{await r.decode()}finally{URL.revokeObjectURL(r.src)}}if(b||h.signal.aborted){r.close?.();return}_=r.height/r.width;let i=e.createTexture();e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,1),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),f&&e.texParameterf(e.TEXTURE_2D,f.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,p)),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D),r.close?.(),g=i}catch{}}return{prepare({time:e,width:t,height:n,progress:r,px:i,py:a},o=!0){if(!o||t<=700||b||(!y&&e>4&&x(),!g))return!1;let c=1-Math.cos(e*2*Math.PI/28),l=(e+28)%33/33,u=1.11-l*.72,d=.245+.68*l*l,f=Math.min(1,(u-.605)*16,(1.11-u)*14,Math.max((r-.7)*4,(c-1.02)*4));if(f<=0)return!1;let p=n/(2*Math.tan(Math.PI/12)),h=(l-.41)*Math.PI,S=p/Math.min(t*.132,n*.165)*(1.17-.24*Math.cos(h*2)),C=Math.sin(h);return s(m,t/n,(u-.5)*t*S/p,(.5-d)*n*S/p,-S,.065*C+a*.012,-.1*C+i*.015,.24+.15*C,_),v=f,!0},draw(){g&&!b&&(e.useProgram(t),e.bindVertexArray(l),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,g),e.uniform1i(a,3),e.uniform1f(c,v),e.uniformMatrix4fv(n,!1,m),e.drawArrays(e.TRIANGLE_STRIP,0,4))},dispose(){b||(b=!0,h.abort(),g&&e.deleteTexture(g),e.deleteBuffer(u),e.deleteVertexArray(l),e.deleteProgram(t))}}}var l=`#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`,u=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D dayMap, nightMap, clouds;
uniform float time;
uniform float detail;
uniform float fade;
const float PI = 3.14159265;
void main() {
  vec2 p = vec2(uv.x - 0.56, (uv.y - 0.79) * 0.25 + 1.82) / 1.82;
  float depth = 1.0 - length(p);
  float sun = smoothstep(-0.27, 0.26, p.x);
  float edge = max(0.000001, fwidth(depth));
  if (depth < -edge) {
    float air = (0.76 * exp(depth * 740.0) + 0.21 * exp(depth * 140.0)) * smoothstep(0.0, 0.1, 1.0 - uv.y);
    color = vec4(mix(vec3(0.14, 0.46, 1.0), vec3(0.44, 0.78, 1.0), sun), air * (0.45 + 0.55 * sun) * fade);
    return;
  }
  vec3 n = vec3(p, sqrt(max(0.0, 1.0 - dot(p, p))));
  vec3 axis = normalize(vec3(-0.19, 0.84, -0.51));
  vec3 east = normalize(cross(axis, vec3(0.0, 1.0, 0.0)));
  vec3 front = cross(east, axis);
  vec2 st = vec2(
    0.56 + atan(dot(n, east), dot(n, front)) / (2.0 * PI) - time * 0.00082,
    0.5 - asin(dot(n, axis)) / PI
  );
  vec3 land = texture(dayMap, st).rgb;
  float sea = smoothstep(0.025, 0.15, land.b - land.r);
  vec2 cloudUV = st + vec2(time * 0.000182 - 0.133, -0.067);
  float c = texture(clouds, cloudUV).r;
  float shadow = detail > 0.5 ? texture(clouds, cloudUV + vec2(-0.0006, 0.0008)).r : c * 0.65;
  float incidence = dot(n, normalize(vec3(0.98, 0.068, -0.12)));
  float daylight = smoothstep(-0.12, 0.19, incidence);
  float glint = 0.0;
  if (detail > 0.5) {
    vec3 light = normalize(vec3(0.41, 0.89, -0.55));
    glint = pow(max(0.0, dot(n, normalize(light + vec3(0.0, 0.0, 1.0)))), 90.0);
  }
  vec3 water = vec3(0.032, 0.145, 0.28) + glint * 0.51 * vec3(1.0, 0.87, 0.68);
  vec3 surface = mix(land * vec3(0.49, 0.59, 0.69), water, sea);
  vec3 city = texture(nightMap, st).rgb;
  vec3 night = vec3(0.009, 0.032, 0.076) + vec3(1.0, 0.69, 0.35) * pow(city.r, 1.36) * 2.05;
  vec3 base = mix(night, surface * (1.0 - 0.68 * shadow), daylight);
  vec3 cloud = mix(vec3(0.05, 0.10, 0.18), vec3(0.97, 0.98, 1.0), daylight);
  base = mix(base, cloud, clamp(c * 1.78 - shadow * 0.49, 0.0, 1.0));
  float haze = exp(-n.z * 7.6);
  base = mix(base, vec3(0.13, 0.46, 0.87), haze * (0.54 + 0.45 * sun));
  base += vec3(0.075, 0.19, 0.33) * exp(-n.z * 4.0) + vec3(0.58, 0.7, 0.82) * exp(-depth * 790.0) * (0.46 + 0.5 * sun);
  vec3 rim = mix(vec3(0.14, 0.46, 1.0), vec3(0.44, 0.78, 1.0), sun);
  float coverage = smoothstep(-edge, edge, depth);
  color = vec4(mix(rim, base, coverage), smoothstep(0.0, 0.16, uv.y) * mix(0.45 + 0.5 * sun, 1.0, coverage) * fade);
}`;function d(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`Earth shader compile failed: `+t)}return r}function f(e,t,n){let r=d(e,e.VERTEX_SHADER,t),i=d(e,e.FRAGMENT_SHADER,n),a=e.createProgram();if(e.attachShader(a,r),e.attachShader(a,i),e.linkProgram(a),e.deleteShader(r),e.deleteShader(i),!e.getProgramParameter(a,e.LINK_STATUS)){let t=e.getProgramInfoLog(a);throw e.deleteProgram(a),Error(`Earth program link failed: `+t)}return a}async function p(e){if(typeof createImageBitmap==`function`)return createImageBitmap(e,{colorSpaceConversion:`none`});let t=new Image;t.src=URL.createObjectURL(e);try{return await t.decode(),t}finally{URL.revokeObjectURL(t.src)}}function m(e,t,n=4){let r=f(e,l,u),i=e.createVertexArray(),a=e.getUniformLocation(r,`time`),o=e.getUniformLocation(r,`detail`),s=e.getUniformLocation(r,`fade`),c=e.getUniformLocation(r,`dayMap`),d=e.getUniformLocation(r,`nightMap`),m=e.getUniformLocation(r,`clouds`),h=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`),g=h?e.getParameter(h.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,_=Math.min(n,g),v=[null,null,null],y=[],b=new AbortController,x=0,S=!1,C=[{unit:0,name:`day`,width:t?1536:3072},{unit:1,name:`night`,width:t?1536:2048},{unit:2,name:`clouds`,width:t?2048:3072}];async function w({unit:e,name:t,width:n}){let r=`./orbit/`+t+`-`+n+`.webp`,i=await fetch(r,{signal:b.signal,priority:`low`});if(!i.ok)throw Error(`Earth map unavailable: `+r);let a=await p(await i.blob());if(b.signal.aborted||S){a.close?.();return}y.push({unit:e,image:a})}Promise.all(C.map(w)).catch(()=>{b.abort()});function T(){if(!y.length||b.signal.aborted||S)return;let{unit:t,image:n}=y.shift(),r=e.createTexture();e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,0),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),h&&_>1&&e.texParameterf(e.TEXTURE_2D,h.TEXTURE_MAX_ANISOTROPY_EXT,_),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,n),e.generateMipmap(e.TEXTURE_2D),n.close?.(),v[t]=r,x++}return{prepare(){T()},setAnisotropy(t){if(!h||S)return;let n=Math.min(Math.max(1,t),g);if(n!==_){_=n;for(let t=0;t<v.length;t++)v[t]&&(e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,v[t]),e.texParameterf(e.TEXTURE_2D,h.TEXTURE_MAX_ANISOTROPY_EXT,_))}},get ready(){return x===3&&!S},draw(t,n=1,l=1){S||x<3||(e.useProgram(r),e.bindVertexArray(i),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,v[0]),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,v[1]),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,v[2]),e.uniform1i(c,0),e.uniform1i(d,1),e.uniform1i(m,2),e.uniform1f(a,t),e.uniform1f(o,n),e.uniform1f(s,l),e.drawArrays(e.TRIANGLES,0,3))},dispose(){if(!S){for(S=!0,b.abort();y.length;)y.pop().image.close?.();for(let t of v)t&&e.deleteTexture(t);e.deleteVertexArray(i),e.deleteProgram(r)}}}}function h(e){return e<=0?0:e>=1?1:e*e*(3-2*e)}var g=e=>Math.round(e*4)/4;function _(r,i){let a=r.getContext(`webgl2`,{alpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:i.low?`low-power`:`default`,desynchronized:!1});if(!a)return;a.disable(a.DEPTH_TEST),a.disable(a.STENCIL_TEST),a.enable(a.BLEND),a.blendFuncSeparate(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA),a.clearColor(0,0,0,0);let o=r.parentElement,s=document.documentElement,l=o.querySelector(`.rising-moon`),u=o.querySelector(`.sky`),d=document.querySelector(`#hero`),f=d.querySelector(`.horizon`),p=document.querySelector(`.degree img`),_=document.getElementById(`contact`),v=e(i,a),y=m(a,v.compact,v.tier.anisotropy),b=c(a),x={width:0,height:0,time:0,progress:0,px:0,py:0},S=0,C,w=0,T=!0,E=-1,D=``,O=``,k=``,A=!1,j=!1,M=1,N=1,P=1,F=0,I=0,ee=0,L=!1;function te(){let{clientWidth:e,clientHeight:n}=o;x.width=e,x.height=n,N=Math.max(1,d.offsetHeight),P=f.offsetWidth,F=f.offsetTop+.0525*P,I=_.offsetTop+_.offsetHeight,ee=p.parentElement.getBoundingClientRect().top+scrollY,M=Math.max(1,document.documentElement.scrollHeight);let{width:i,pixels:a,dpr:s,name:c,fps:l,anisotropy:u}=v.tier;if(o.dataset.quality=c,t(l),y.setAnisotropy(u),l===0){B();return}let m=Math.min(devicePixelRatio,s,i/e,Math.sqrt(a/(e*n))),h=Math.max(1,Math.round(e*m)),g=Math.max(1,Math.round(n*m));(r.width!==h||r.height!==g)&&(r.width=h,r.height=g),T=!1}function R(e,t,n,{x:c,y:d}){if(L)return;y.ready&&x.progress<.6&&v.sample(n,e)&&(T=!0),S+=n;let f=v.tier.fps||30,m=1e3/(x.progress>.6?Math.min(30,f):f);if(!T&&S<m-1)return;let _=Math.min(S,100)/1e3;if(S=S>m*1.5?0:Math.max(0,S-m),T&&(te(),L))return;let{width:R,height:z}=x;if(x.time=e,!i.touch){let e=1-Math.exp(-_*4);x.px+=(c-x.px)*e,x.py+=(d-x.py)*e}x.progress=scrollY/N;let{progress:ne,px:B,py:V}=x,H=Math.sin(e*.19),U=`translate3d(${g(-B*5+H*4)}px,${g(-V*4+Math.cos(e*.13)*5-scrollY/M*z*.1)}px,0)`;U!==D&&(u.style.transform=U,D=U);let W=h((scrollY+z-ee)/z);if(W>0||O!==`0`){let e=W===0?`0`:W.toFixed(3),t=(.5+W*.5).toFixed(3),n=g(B*4+H*3),r=g(V*3),i=W===0?`0`:`${e}|${t}|${n}|${r}`;i!==O&&(p.style.opacity=e,W>0&&(p.style.transform=`translate3d(${n}px,${r}px,0) scale(${t})`),O=i)}let G=1-h(ne/.72),K=h((e-20)/95);if(e>9&&!l.hasAttribute(`src`)&&(l.src=`./orbit/luna.webp`),e>20&&(G>0||k!==`0`)){let t=G>0?+(G*h((e-20)/52)*.84).toFixed(3):0,n=(.48+.52*K).toFixed(3),r=g(B*3+Math.sin(e*.026)*9-R*.05*K),i=g(V*2+z*(.05-.115*K)+Math.cos(e*.04)*6),a=t===0?`0`:`${t}|${n}|${r}|${i}`;a!==k&&(l.style.opacity=String(t),t>0&&(l.style.transform=`translate3d(${r}px,${i}px,0) scale(${n})`),k=a)}let q=h(1-(I-z-scrollY)/(z*.88)),J=Math.max(G,q*.75),re=F+(1-G)*z*.48+V*3+H*2,Y=q>0?z*(1.15-.31*q):re,X=r.width/R;(Y<z*1.15||J>0)&&y.prepare();let Z=y.ready&&J>.002&&Y<z*1.15,Q=b.prepare(x,v.tier.secondaryCraft);if(!Z&&!Q&&!A)return;if(A=Z||Q,a.viewport(0,0,r.width,r.height),a.clear(a.COLOR_BUFFER_BIT),Z){C??=e,w=Math.min(1,w+_/.65);let t=Math.max(R+16,P*(.84+.16*G)),n=Math.round(((R-t)/2+B*5)*X),i=Math.round((z-Y-t*.1975)*X),o=Math.round(t*X),s=Math.round(t*.25*X);a.viewport(n,i,o,s),y.draw(e-C,v.tier.shaderDetail,h(w)*J),a.viewport(0,0,r.width,r.height)}y.ready&&w>=.85&&!j&&(j=!0,o.classList.add(`live-earth`),s.classList.add(`live-earth`)),Q&&b.draw();let $=Z||Q?1:0;E!==$&&(r.style.opacity=String($),E=$)}let z=new ResizeObserver(()=>{T=!0});z.observe(o),z.observe(document.querySelector(`main`)),z.observe(d);let ne=n(R);function B(){if(!L){L=!0,ne(),z.disconnect(),b.dispose(),y.dispose(),o.classList.remove(`live-earth`),s.classList.remove(`live-earth`),o.dataset.quality=`fallback`,r.style.opacity=`0`;for(let e of[u,p,l])e.removeAttribute(`style`)}}return B}export{_ as start};