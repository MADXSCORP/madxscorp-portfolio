/* The room behind everything: one WebGL shader, no libraries.
   It draws the MADxSCORP artwork on a concrete wall, the name sprayed over it
   in white, three hard lights, black shallow water and smoke in the air. */
window.Room = (() => {
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `
precision highp float;
uniform vec2 uRes;uniform float uTime,uTall,uNeon,uSpray,uDim,uLx;uniform vec3 uCam,uLook,uLamp,uTorch;uniform vec4 uRip[8];
uniform sampler2D tWall,tInk,tSmoke,tArt;
const vec3 WARM=vec3(1.,.925,.81),COOL=vec3(.86,.84,.82),WHITE=vec3(1.,.975,.925);
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* ceiling lights */
float lamp(vec3 p,float x){vec3 v=p-vec3(x,6.05,1.25);float d=length(v),c=dot(v/d,vec3(0.,-.963,-.27));return pow(smoothstep(.80,.985,c),1.2)*min(2.4,24./(d*d*d*.42+2.));}
float key(vec3 p){return lamp(p,-uLx)*uLamp.x*.8+lamp(p,0.)*uLamp.y*1.15+lamp(p,uLx)*uLamp.z*.8;}
/* the sprayed name: x = paint, revealed letter by letter as if someone is spraying it */
float ink(vec2 p){vec2 u=uTall>.5?vec2(p.x/5.7,(p.y-2.93)/5.7)+.5:vec2(p.x/11.2,(p.y-2.303)/4.256)+.5;
  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;vec2 a=texture2D(tInk,u).rg;return max(0.,a.x-.04)*1.04*smoothstep(a.y-.02,a.y+.07,uSpray*1.12);}
/* how far a point is from the name, so the smoke stays off it */
float board(vec2 p){vec2 d=abs(p-vec2(0.,uTall>.5?2.65:2.55))-(uTall>.5?vec2(2.7,2.3):vec2(5.4,1.1));return length(max(d,0.))+min(max(d.x,d.y),0.);}
/* light carried by the pointer */
float torch(vec3 p){vec2 q=p.xy-uTorch.xy;return exp(-dot(q,q)*.55)*uTorch.z*smoothstep(3.,0.,p.z);}
vec2 wuv(vec2 p){return vec2(p.x/17.+.5,p.y/6.8);}
vec3 wall(vec3 p,float detail){
  vec2 u=wuv(p.xy);vec3 t=texture2D(tWall,u).rgb;
  vec2 e=vec2(1.4/2560.,1.4/1024.);
  float gx=texture2D(tWall,u+vec2(e.x,0.)).g-texture2D(tWall,u-vec2(e.x,0.)).g,gy=texture2D(tWall,u+vec2(0.,e.y)).g-texture2D(tWall,u-vec2(0.,e.y)).g;
  vec3 n=normalize(vec3(-gx*1.7,-gy*1.7,1.));
  float k=key(p),tc=torch(p);k=k/(1.+.75*k);
  vec3 L=normalize(vec3(0.,1.7,1.));float bump=max(0.,dot(n,L)/L.z);
  vec2 td=uTorch.xy-p.xy;vec3 L2=normalize(vec3(td,.9));float b2=max(0.,dot(n,L2)/max(.35,L2.z));
  /* the artwork, printed into the concrete */
  vec2 q=uTall>.5?vec2(p.x/9.4+.5,(p.y-2.95)/6.65+.5):vec2(p.x/11.2+.5,(p.y-2.60)/7.918+.5);
  vec3 art=texture2D(tArt,1.-abs(1.-mod(q,2.))).rgb;
  vec3 alb=(pow(art,vec3(1.45))*1.05+.005)*mix(.72,1.22,t.r)*(1.-.35*t.b*vec3(0.,.12,.3));
  float a=ink(p.xy)*(.16+.84*uNeon);alb*=1.-.45*smoothstep(1.1,-.2,board(p.xy))*uNeon; /* the wall steps back behind the name */
  bump=mix(bump,1.,a*.72);alb=mix(alb,WHITE*.97*mix(.93,1.03,t.r),clamp(a*1.12,0.,1.));
  float ao=(smoothstep(0.,.5,p.y)*.35+.65)*mix(.70,1.,smoothstep(0.,1.8,p.y));
  vec3 c=alb*(COOL*.115+WARM*(k*bump*1.75+tc*b2*.55))*ao;
  return c+WHITE*a*a*.62*uNeon*(.6+.4*bump);
}
vec3 ceil_(vec3 p){
  vec3 t=texture2D(tWall,vec2(p.x/17.+.5,p.z/6.8)).rgb;vec3 c=vec3(pow(t.r,1.3))*COOL*.075;
  for(int i=0;i<3;i++){float x=(float(i)-1.)*uLx,b=i==0?uLamp.x:i==1?uLamp.y:uLamp.z;float d=length(p.xz-vec2(x,1.25));
    c+=WARM*b*(exp(-d*2.4)*.35);c=mix(c,vec3(.02),smoothstep(.36,.33,d));c=mix(c,vec3(1.3,1.27,1.2)*b,smoothstep(.29,.25,d));}
  return c;}
vec3 hit(vec3 o,vec3 d,out vec3 p){
  float tw=d.z<0.?-o.z/d.z:1e4,tc=d.y>0.?(6.1-o.y)/d.y:1e4;
  if(tw<tc){p=o+d*tw;return wall(p,1.);}p=o+d*tc;return ceil_(p)*exp(-max(0.,p.z-3.)*.12);}
float ripples(vec2 q){float h=0.;for(int i=0;i<8;i++){float a=uTime-uRip[i].z;if(a<0.||a>4.)continue;float d=length(q-uRip[i].xy)-a*1.5;h+=sin(d*11.)*exp(-d*d*7.)*uRip[i].w*exp(-a*1.1);}return h;}
float water(vec2 q){float t=uTime*.012;return texture2D(tSmoke,q*vec2(.10,.16)+t).r*.75+texture2D(tSmoke,q*vec2(.23,.34)-t*1.6).g*.34+ripples(q)*.10;}
float smoke(vec3 p,float s){vec2 q=p.xy*.052+vec2(s*.37,s*.21);vec2 m=p.xy-uTorch.xy;q+=m*exp(-dot(m,m)*.35)*.022*uTorch.z;
  float a=texture2D(tSmoke,q+vec2(uTime*.0050,uTime*.0012)).r,b=texture2D(tSmoke,q*1.85+vec2(-uTime*.0082,uTime*.003)+a*.09).g;
  return smoothstep(.44,.92,a*.62+b*.55);}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-uRes)/uRes.y;
  vec3 f=normalize(uLook-uCam),r=normalize(cross(f,vec3(0.,1.,0.))),up=cross(r,f);
  vec3 d=normalize(f+(r*u.x+up*u.y)*.3249);
  vec3 p,c;
  float tw=-uCam.z/d.z,tf=d.y<0.?-uCam.y/d.y:1e4;
  if(tf<tw){
    p=uCam+d*tf;vec2 q=p.xz;float e=.05;float h0=water(q);
    vec2 g=vec2(water(q+vec2(e,0.))-h0,water(q+vec2(0.,e))-h0)/e;
    vec3 n=normalize(vec3(-g.x*.05,1.,-g.y*.085));vec3 rd=reflect(d,n);rd.y=abs(rd.y)+.001;vec3 hp;
    c=hit(p,rd,hp);
    vec3 r2=normalize(rd+vec3((h21(gl_FragCoord.xy)-.5)*.03,.018,0.));vec3 h2;c=(c+hit(p,r2,h2))*.5;
    float F=.10+.72*pow(1.-max(0.,-d.y),4.);c=pow(c,vec3(1.2))*F*(uTall>.5?.55:1.);
    /* on wide screens the name sits above the mirrored strip, so it is folded down into the water */
    if(uTall<.5)c+=WHITE*ink(vec2(hp.x,1.15+hp.y*1.75))*.42*uNeon*F*smoothstep(0.,.5,p.z);
    /* shallow: the floor just shows through */
    c+=pow(texture2D(tWall,vec2(q.x/17.+.5,q.y/6.8)).r,1.6)*WARM*key(vec3(q.x,0.,q.y))*.028;
    c*=mix(.55,1.,smoothstep(0.,.10,p.z));
  }else{c=hit(uCam,d,p);}
  /* smoke in the air, lit by the lamps */
  float T=1.;vec3 S=vec3(0.);
  for(int i=0;i<6;i++){float z=.7+float(i)*1.15;float t=(z-uCam.z)/d.z;if(t<0.)continue;vec3 s=uCam+d*t;if(s.y<0.||s.y>6.1||s.z<p.z)continue;
    float a=smoke(s,float(i)+1.)*mix(.25,.07,smoothstep(0.,4.,s.y))*smoothstep(0.,1.1,s.y);a*=mix(.10,.8,smoothstep(-.1,1.3,board(s.xy)));vec3 l=COOL*.045+WARM*(key(s)*.62+torch(vec3(s.xy,0.))*.08)+WHITE*uNeon*.03;
    S+=l*a*2.4;T*=1.-a*.55;}
  /* beams */
  float bm=0.;for(int i=0;i<5;i++){float z=.35+float(i)*.5;float t=(z-uCam.z)/d.z;vec3 s=uCam+d*t;if(s.y>0.&&s.y<6.05)bm+=key(s)*smoothstep(0.,1.,s.y);}
  c=c*T+S+WARM*bm*.024*mix(.6,1.,smoothstep(-.1,.9,board(p.xy)));
  c*=uDim;c=1.-exp(-c*1.75);
  vec2 w=gl_FragCoord.xy/uRes-.5;c*=1.-dot(w,w)*.95;c=mix(c,c*vec3(1.03,1.,.955),.8);
  c+=(h21(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.022;
  gl_FragColor=vec4(c,1.);}`;

  const cv = document.getElementById('room');
  let gl, U = {}, tex = {}, W = 1, H = 1, dpr = 1, tall = false, D = 11, raf = 0, last = 0, t = 30, started = -1, slow = 0, timer = 0;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cam = { x: 0, y: 2.95, ly: 2.5, dim: 1, neon: 1 }, to = { x: 0, y: 2.95, ly: 2.5, dim: 1, neon: 1, zoom: 1 }; let zoom = 1;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, torch = [0, 3, 0], torchTo = [0, 3, 0];
  const rip = new Float32Array(32).fill(-99); let ripN = 0;

  function program() {
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uRes', 'uTime', 'uTall', 'uNeon', 'uSpray', 'uDim', 'uLx', 'uCam', 'uLook', 'uLamp', 'uTorch', 'uRip', 'tWall', 'tInk', 'tSmoke', 'tArt']) U[n] = gl.getUniformLocation(p, n);
    ['tWall', 'tInk', 'tSmoke', 'tArt'].forEach((n, i) => gl.uniform1i(U[n], i));
  }
  function upload(unit, img, wrap, mip, old) {
    const x = old || gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); 
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return x;
  }
  /* textures come from the assets folder; opened straight from disk, browsers refuse that, so a copy is used */
  let offline;
  const loadOffline = () => offline ||= window.OFFLINE_TEXTURES ? Promise.resolve(window.OFFLINE_TEXTURES) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/offline-textures.js'; s.onload = () => ok(window.OFFLINE_TEXTURES); s.onerror = no; document.head.append(s); });
  const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function get(name, ext = 'jpg') {
    if (location.protocol !== 'file:' && !window.OFFLINE_TEXTURES) try { const r = await fetch(`assets/${name}.${ext}`); if (r.ok) return await image(URL.createObjectURL(await r.blob())); } catch {}
    return image((await loadOffline())[name]);
  }
  const names = {};
  async function nameTex() { // one long line on wide screens, two lines on tall ones
    const k = tall ? 'ink-tall' : 'ink-wide'; names[k] ||= get(k);
    const im = await names[k]; if (k !== (tall ? 'ink-tall' : 'ink-wide')) return;
    tex.name = upload(1, im, gl.CLAMP_TO_EDGE, gl instanceof (window.WebGL2RenderingContext || Object), tex.name);
  }
  function size() {
    if (!gl) return; W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    const a = W / H, was = tall; tall = a < 1.1; const wide = tall ? 5.8 : 12.1; D = Math.max(wide / a, 6.9) / (2 * .3249);
    if (was !== tall && started >= 0) nameTex();
  }
  const camera = () => { const z = D * zoom; return { o: [cam.x + mouse.x * .55, cam.y - mouse.y * .22, z], l: [cam.x * .4 + mouse.x * .12, cam.ly, 0] }; };
  /* where on the wall is this screen point? */
  function onWall(px, py) {
    const { o, l } = camera(), ux = (px * 2 - W) / H, uy = (H - py * 2) / H; let f = [l[0] - o[0], l[1] - o[1], l[2] - o[2]]; const n = v => { const m = Math.hypot(...v); return v.map(q => q / m); };
    f = n(f); const r = n([-f[2], 0, f[0]]), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const d = f.map((q, i) => q + (r[i] * ux + u[i] * uy) * .3249), tf = d[1] < 0 ? -o[1] / d[1] : 1e4, tw = -o[2] / d[2];
    return tf < tw ? { floor: true, x: o[0] + d[0] * tf, z: o[2] + d[2] * tf } : { x: o[0] + d[0] * tw, y: o[1] + d[1] * tw };
  }
  const setDpr = v => { if (Math.abs(v - dpr) > .01) { dpr = v; size(); } }; let home = true, sharp = 1;
  function draw() {
    const s = started < 0 ? 0 : calm ? 9 : (t - started), on = k => Math.min(1, Math.max(0, (s - k) / .9)), { o, l } = camera();
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uTime, t); gl.uniform1f(U.uTall, tall ? 1 : 0); gl.uniform1f(U.uLx, tall ? 2.6 : 4.1);
    gl.uniform1f(U.uSpray, Math.min(1, Math.max(0, (s - .9) / 2.6))); gl.uniform1f(U.uNeon, cam.neon); // the name sprays on, then stays bright on the home page
    gl.uniform1f(U.uDim, cam.dim * Math.min(1, s * 1.6)); gl.uniform3f(U.uLamp, on(.5), on(.05), on(.8));
    gl.uniform3f(U.uCam, ...o); gl.uniform3f(U.uLook, ...l); gl.uniform3f(U.uTorch, ...torch); gl.uniform4fv(U.uRip, rip);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function step(dt) {
    t += dt; const e = 1 - Math.exp(-dt * 2.6);
    for (const k of ['x', 'y', 'ly', 'dim', 'neon']) cam[k] += (to[k] - cam[k]) * e; zoom += (to.zoom - zoom) * e;
    mouse.x += (mouse.tx - mouse.x) * e; mouse.y += (mouse.ty - mouse.y) * e;
    for (let i = 0; i < 3; i++) torch[i] += (torchTo[i] - torch[i]) * (1 - Math.exp(-dt * 7));
    if (!calm && Math.random() < dt * .35) ripple((Math.random() - .5) * 8, 1 + Math.random() * 4, .7);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(.06, (now - last) / 1000);
    /* the home page always gets the sharp picture; behind the glass sheets the room is dark, so it runs smaller and calmer */
    if ((api.quiet || !home) && dt < .038) return; last = now;
    if (home) { slow = dt > .034 ? slow + 1 : Math.max(0, slow - 2); if (slow > 60 && sharp > 1) { sharp = Math.max(1, sharp - .15); slow = -60; setDpr(sharp); } }
    step(dt); draw();
  }
  function ripple(x, z, a) { rip.set([x, z, t, a], ripN * 4); ripN = (ripN + 1) % 8; }

  const api = {
    quiet: false, ready: false, onWall, ripple,
    async start(progress) {
      const opt = { antialias: false, alpha: false, powerPreference: 'high-performance' };
      gl = cv.getContext('webgl2', opt) || cv.getContext('webgl', opt); if (!gl) throw Error('no webgl');
      const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
      dpr = sharp = Math.max(1, Math.min(devicePixelRatio || 1, 1.35)); program(); size();
      let n = 0; const tick = x => { progress(++n / 4); return x; };
      const [a, b, g] = await Promise.all([get('concrete').then(tick), get('smoke').then(tick), get('artwork').then(tick), nameTex().then(tick)]);
      tex.wall = upload(0, a, two ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE, two); tex.smoke = upload(2, b, gl.REPEAT, true); tex.graf = upload(3, g, gl.CLAMP_TO_EDGE, two);
      started = t; api.ready = true; last = performance.now(); if (!window.__still) raf = requestAnimationFrame(loop);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); document.body.classList.add('nogl'); });
    },
    view(v) { // the camera and the light move with the page
      home = v === 'home'; slow = 0; clearTimeout(timer); if (home) setDpr(sharp); else timer = setTimeout(() => { if (!home) setDpr(.7); }, 900); // drop the size only once the room has gone dark
      Object.assign(to, { home: { x: 0, y: 2.95, ly: 2.5, dim: 1, neon: 1, zoom: 1 }, projects: { x: -.5, y: 3.1, ly: 2.3, dim: .30, neon: .0, zoom: .93 }, info: { x: .5, y: 3.0, ly: 2.35, dim: .34, neon: .0, zoom: .92 }, project: { x: 0, y: 2.9, ly: 2.5, dim: .22, neon: .0, zoom: .86 } }[v] || { x: .4, y: 2.9, ly: 2.5, dim: .5, neon: .1, zoom: .97 });
    },
    point(px, py, lit) { mouse.tx = px / W * 2 - 1; mouse.ty = py / H * 2 - 1; const h = onWall(px, py); if (h.floor) { if (Math.random() < .25) ripple(h.x, h.z, .8); torchTo[2] = 0; } else { torchTo[0] = h.x; torchTo[1] = h.y; torchTo[2] = lit ? 1 : 0; } },
    _test: { step, draw, size, set(d) { dpr = d; size(); }, begin(s) { started = t - s; } }
  };
  addEventListener('resize', size);
  return api;
})();
