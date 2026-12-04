/* A continuous, seek-safe studio choreography. No remote assets, no render loop. */
export function createBrandWorld({ THREE, canvas, width = 1920, height = 1080, accent = "#126aff", climax = "#0752dc" }) {
  const clamp = (v, a=0, b=1) => Math.max(a, Math.min(b, v));
  const mix = (a,b,p) => a + (b-a)*p;
  const ease = v => {v=clamp(v);return v*v*(3-2*v);};
  const phase = (t,a,b) => ease((t-a)/(b-a));
  const TAU = Math.PI*2;
  const accentColor = new THREE.Color(accent);
  const paleAccent = accentColor.clone().lerp(new THREE.Color(0xffffff), .68);
  const iceAccent = accentColor.clone().lerp(new THREE.Color(0xffffff), .90);
  // Shader color is explicitly in display space, like the original studio backdrop.
  const climaxColor = new THREE.Color(climax).convertLinearToSRGB();
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(1);
  renderer.setSize(width,height,false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .91;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xf5f6f8,0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36,width/height,.1,100);
  const studio = new THREE.Group(); scene.add(studio);

  // A procedural photographic light tent. Broad, unequal light banks give the
  // ribbon real reflective surfaces rather than an emissive/neon appearance.
  const ew=512,eh=256, data=new Float32Array(ew*eh*4);
  for(let y=0;y<eh;y++) for(let x=0;x<ew;x++) {
    const u=x/ew,v=y/eh;
    const bank=(cx,cy,sx,sy,k)=>k*Math.exp(-(((u-cx)/sx)**8+((v-cy)/sy)**8));
    const light=bank(.23,.36,.067,.28,5.1)+bank(.71,.34,.095,.34,3.4)+bank(.47,.08,.32,.075,2.2);
    const bg=.23+.14*Math.cos(v*Math.PI);
    const i=(y*ew+x)*4;
    data[i]=bg+light;data[i+1]=bg*.99+light*1.015;data[i+2]=bg*1.06+light*1.055;data[i+3]=1;
  }
  const envTex = new THREE.DataTexture(data,ew,eh,THREE.RGBAFormat,THREE.FloatType);
  envTex.mapping=THREE.EquirectangularReflectionMapping;envTex.needsUpdate=true;
  const pmrem=new THREE.PMREMGenerator(renderer);
  const env=pmrem.fromEquirectangular(envTex);scene.environment=env.texture;pmrem.dispose();envTex.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0xb5c1d4,.8));
  const key=new THREE.DirectionalLight(0xffffff,2.55);key.position.set(-4,8,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=8;key.shadow.camera.bottom=-8;key.shadow.camera.near=.2;key.shadow.camera.far=30;key.shadow.bias=-.0004;key.shadow.normalBias=.035;key.shadow.radius=5;scene.add(key);
  const rim=new THREE.DirectionalLight(0xa2dbff,1.6);rim.position.set(5,1,-4);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xc7ddff,.45);fill.position.set(-6,0,3);scene.add(fill);

  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.ShaderMaterial({
    depthWrite:false,uniforms:{uIce:{value:0},uBlue:{value:0},uClimax:{value:climaxColor}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform float uIce;uniform float uBlue;uniform vec3 uClimax;float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=mix(vec3(.939,.948,.962),vec3(.875,.941,.979),uIce*.46);float pool=exp(-pow(length((vUv-vec2(.518,.51))*vec2(16.,22.)),2.));c+=vec3(.035,.031,.024)*pool;vec3 deep=uClimax+vec3(.022,.039,.08)*pool;c=mix(c,deep,uBlue);c+=(hash(gl_FragCoord.xy)-.5)*.0035;gl_FragColor=vec4(c,1.);}`
  }));backdrop.position.set(0,0,-10);scene.add(backdrop);

  const satin = new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,metalness:.48,roughness:.28,clearcoat:.65,clearcoatRoughness:.27,side:THREE.DoubleSide,envMapIntensity:1.06});
  const pearl = new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.31,metalness:.045,clearcoat:.3,clearcoatRoughness:.3,side:THREE.DoubleSide});
  const silver = new THREE.MeshPhysicalMaterial({color:0xdce9f4,metalness:.74,roughness:.29,clearcoat:.22});
  const blueMat = new THREE.MeshPhysicalMaterial({color:accentColor,metalness:.24,roughness:.25,clearcoat:.8});
  const inkMat = new THREE.MeshStandardMaterial({color:0x698298,roughness:.48,metalness:.05});
  const paleBlue = new THREE.MeshPhysicalMaterial({color:paleAccent,metalness:.28,roughness:.23,clearcoat:.6});

  const hero=new THREE.Group();studio.add(hero);
  const SEG=240,ACROSS=10;
  const pos=new Float32Array((SEG+1)*(ACROSS+1)*3),colors=new Float32Array((SEG+1)*(ACROSS+1)*3),uv=new Float32Array((SEG+1)*(ACROSS+1)*2),indices=[];
  for(let i=0;i<=SEG;i++)for(let j=0;j<=ACROSS;j++){const k=i*(ACROSS+1)+j;uv[2*k]=i/SEG;uv[2*k+1]=j/ACROSS;if(i<SEG&&j<ACROSS){const a=k,b=k+ACROSS+1;indices.push(a,b,a+1,b,b+1,a+1);}}
  const ribbonGeo=new THREE.BufferGeometry();ribbonGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));ribbonGeo.setAttribute('color',new THREE.BufferAttribute(colors,3));ribbonGeo.setAttribute('uv',new THREE.BufferAttribute(uv,2));ribbonGeo.setIndex(indices);
  const ribbon=new THREE.Mesh(ribbonGeo,satin);ribbon.frustumCulled=false;ribbon.castShadow=true;ribbon.receiveShadow=false;hero.add(ribbon);
  const cb0=accentColor.clone(),cb1=paleAccent.clone(),cb2=iceAccent.clone(),cc=new THREE.Color();
  const p0=new THREE.Vector3(),p1=new THREE.Vector3(),tangent=new THREE.Vector3(),radial=new THREE.Vector3(),side=new THREE.Vector3(),normal=new THREE.Vector3();
  function spine(s,t,target){
    const settled=phase(t,1.9,5.7),works=phase(t,6.05,7.2)*(1-phase(t,9.55,10.8));
    const arc=mix(2.76*Math.PI,TAU,settled),a=s*arc-.34;
    const radius=1.51 + .13*Math.cos(3*a+.2) + (1-settled)*(.38*s-.15);
    const x=Math.cos(a)*radius*(1+works*.26);
    const y=Math.sin(a)*(1.72+.08*Math.cos(3*a))*(1-works*.19);
    const z=.38*Math.sin(a*2+.5)+(1-settled)*(s-.5)*2.65;
    target.set(x,y,z);return target;
  }
  function updateRibbon(t){
    const settled=phase(t,1.9,5.7),works=phase(t,6.05,7.2)*(1-phase(t,9.55,10.8));
    const width=mix(.66,.89,settled)*(1-works*.21);
    const finale=phase(t,9.48,10.1);
    for(let i=0;i<=SEG;i++){
      const s=i/SEG;spine(s,t,p0);spine(s+.0001,t,p1);tangent.subVectors(p1,p0).normalize();
      radial.set(p0.x,p0.y,0).normalize();normal.crossVectors(tangent,radial).normalize();radial.crossVectors(normal,tangent).normalize();
      const twist=s*Math.PI + .19 + .22*Math.sin(t*.58);
      side.copy(radial).multiplyScalar(Math.cos(twist)).addScaledVector(normal,Math.sin(twist));
      const taper=.90+.10*Math.pow(Math.sin(s*Math.PI),2);
      for(let j=0;j<=ACROSS;j++){
        const w=(j/ACROSS-.5)*width*taper,k=(i*(ACROSS+1)+j)*3;
        const crown=.055*(1-Math.pow(j/ACROSS*2-1,2))*Math.sin(s*Math.PI);
        pos[k]=p0.x+side.x*w+normal.x*crown;
        pos[k+1]=p0.y+side.y*w+normal.y*crown;
        pos[k+2]=p0.z+side.z*w+normal.z*crown;
        const band=.5+.5*Math.sin(s*TAU-1.65);const cross=.5+.5*Math.sin(j/ACROSS*Math.PI);
        cc.copy(cb0).lerp(cb1,.025+band*.43+cross*.035).lerp(cb2,finale*(.72+.18*band));
        colors[k]=cc.r;colors[k+1]=cc.g;colors[k+2]=cc.b;
      }
    }
    ribbonGeo.attributes.position.needsUpdate=true;ribbonGeo.attributes.color.needsUpdate=true;ribbonGeo.computeVertexNormals();
  }

  function roundedRect(w,h,r){const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s;}
  function plate(w,h,depth=.045,mat=pearl){const p=new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(w,h,.055),{depth,bevelEnabled:true,bevelThickness:.018,bevelSize:.017,bevelSegments:3,curveSegments:6,steps:1}),mat);p.castShadow=true;p.receiveShadow=true;return p;}
  function bar(w,h,d,mat){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.castShadow=true;b.receiveShadow=true;return b;}
  function shadow(sx,sy,opacity){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uOpacity:{value:opacity}},vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 uv0;uniform float uOpacity;void main(){vec2 p=(uv0-.5)*2.;float a=exp(-dot(p,p)*4.8)*smoothstep(1.,.45,length(p));gl_FragColor=vec4(.25,.36,.48,a*uOpacity);}`}));m.rotation.x=-Math.PI/2;m.scale.set(sx,sy,1);m.position.y=-2.25;scene.add(m);return m;}
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({color:0x31547a,opacity:.028}));ground.rotation.x=-Math.PI/2;ground.position.y=-2.26;ground.receiveShadow=true;scene.add(ground);
  const heroShadow=shadow(8,4,.145);heroShadow.position.x=2.1;

  // Blank paper as physical material, with curled edges and little raised ink.
  const loose=[];
  for(let n=0;n<7;n++){
    const g=new THREE.Group(),w=.58+(n%3)*.19,h=.9+(n%2)*.26;
    const geo=new THREE.PlaneGeometry(w,h,8,16);const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const yy=p.getY(i)/h,xx=p.getX(i)/w;p.setZ(i,.15*Math.pow(yy+.5,2)+.045*Math.sin(xx*3+yy*2));}
    geo.computeVertexNormals();g.add(new THREE.Mesh(geo,pearl));
    for(let k=0;k<4;k++){const line=bar(w*(.60-.07*(k%2)),.019,.006,k===0?paleBlue:inkMat);line.position.set(-w*.045,h*.18-k*.105,.045);g.add(line);}
    const a=n*2.39996;loose.push({g,a,r:2.45+(n%3)*.26});studio.add(g);
  }

  // Three artifacts: a typeset report, an architectural chart, a visual board.
  const works=new THREE.Group();studio.add(works);
  const report=new THREE.Group();report.add(plate(1.47,2.10,.055));
  let line=bar(.24,.042,.009,blueMat);line.position.set(-.43,.75,.079);report.add(line);
  for(let j=0;j<3;j++){line=bar(j===2?.54:.91,.029,.009,j===0?inkMat:silver);line.position.set(-.11+(j===2?-.185:0),.58-j*.095,.079);report.add(line);}
  const reportTile=plate(.98,.58,.012,paleBlue);reportTile.position.set(0,-.03,.07);report.add(reportTile);
  for(let j=0;j<4;j++){line=bar(.89-(j%2)*.18,.024,.009,silver);line.position.set(j%2?-.09:0,-.51-j*.11,.079);report.add(line);}
  works.add(report);
  const chart=new THREE.Group();const plinth=plate(1.80,.9,.08);plinth.rotation.x=-Math.PI/2;plinth.position.y=-.80;chart.add(plinth);
  const columns=[];[.48,.79,1.14,1.56].forEach((h,i)=>{const b=bar(.28,h,.38,i===3?blueMat:(i===2?paleBlue:pearl));b.position.set(-.59+i*.39,-.78+h/2,.02);chart.add(b);columns.push({b,h});});
  works.add(chart);
  const board=new THREE.Group();board.add(plate(2.0,1.32,.045));
  const visual=plate(.64,.88,.022,blueMat);visual.position.set(-.49,0,.064);board.add(visual);
  const orb=new THREE.Mesh(new THREE.SphereGeometry(.24,28,20),paleBlue);orb.scale.set(1,1,.38);orb.position.set(-.49,.0,.12);board.add(orb);
  for(let j=0;j<5;j++){line=bar(j===0?.54:(j===4?.32:.61),j===0?.04:.018,.008,j===0?inkMat:silver);line.position.set(.35-(j===4?.145:0),.35-j*.135,.067);board.add(line);}
  works.add(board);
  const worksShadow=shadow(6,3,.12);worksShadow.position.set(3.0,-2.3,.45);

  // Material flecks: finite physical slivers, never a particle-starfield.
  const flecks=[];const fg=new THREE.SphereGeometry(.035,10,8);
  for(let i=0;i<18;i++){const m=new THREE.Mesh(fg,i%3===0?blueMat:silver);m.scale.set(1,(i%3)+.6,.5);studio.add(m);flecks.push(m);}
  const target=new THREE.Vector3();
  function renderAt(time){
    const t=clamp(time,0,15),pull=phase(t,.18,3.05),bloom=phase(t,3.05,6.25),compose=phase(t,6.05,7.3),gather=phase(t,9.45,11.5),out=phase(t,11.65,12.30);
    canvas.style.opacity=String(1-out);
    backdrop.material.uniforms.uBlue.value=phase(t,9.48,10.02);
    scene.environmentRotation.y=-.20+t*.075;
    backdrop.material.uniforms.uIce.value=phase(t,6.0,7.0)*(1-phase(t,10.5,12.0));
    camera.fov=mix(33,36,pull)-compose*1.4+gather*1.5;camera.updateProjectionMatrix();
    camera.position.set(mix(.1,-.05,compose)+gather*.1,.40+compose*.26,12.9);
    const orbit=phase(t,7.1,9.35)*(1-phase(t,9.45,10.0));
    camera.position.x+=orbit*.95;
    target.set(compose*.06,0,0);camera.lookAt(target);
    hero.position.set(mix(4.85,2.20,pull)+compose*.22-gather*.36,.20+compose*.10-gather*.16,0);
    const hScale=mix(2.68,1.13,pull)*(1-compose*.18+gather*.23)*(1-out*.24);hero.scale.setScalar(hScale);
    hero.rotation.set(.04+compose*.20,-.35+bloom*.6-compose*.63+gather*.38,-.27+bloom*.24+compose*.1-gather*.2);
    hero.rotation.y+=Math.sin(t*.68)*.045+orbit*.20;hero.rotation.z+=Math.sin(t*.53)*.022;
    updateRibbon(t);
    heroShadow.position.x=hero.position.x;heroShadow.scale.set(7*hScale,3.6*hScale,1);heroShadow.material.uniforms.uOpacity.value=.13*(1-out);
    for(let i=0;i<loose.length;i++){
      const o=loose[i],a=o.a+t*.18,r=o.r,m=1-phase(t,5.65+i*.035,6.55+i*.035),spread=mix(.5,1,pull);
      o.g.position.set(2.28+Math.cos(a)*r*.75*spread,.1+Math.sin(a)*r*.74,Math.sin(a+.65)*1.45-1.0);
      o.g.rotation.set(.16*Math.sin(a),-.28+Math.sin(a)*.3,Math.cos(a)*.2+t*.05);o.g.scale.setScalar((.66+i*.035)*m);
      o.g.visible=m>.001;
    }
    const show=phase(t,6.15,7.08)*(1-phase(t,9.6,10.5));works.visible=show>.001;
    works.rotation.y=-.06+.09*Math.sin(t*.45)+orbit*.14;works.position.set(0,0,0);works.scale.setScalar(1);
    const shrink=1-phase(t,9.6,10.5);const rEnter=phase(t,6.12,6.88),bEnter=phase(t,6.30,7.05),cEnter=phase(t,6.44,7.20);
    report.position.set(mix(3.0,1.2,rEnter)+(1-shrink)*.9,mix(-.5,.2,rEnter)*shrink,.95);report.rotation.set(-.1,-.32,-.12);report.scale.setScalar(rEnter*shrink);
    board.position.set(mix(2.7,4.02,bEnter)-(1-shrink)*1.65,mix(-.4,1.05,bEnter)*shrink,-.26);board.rotation.set(-.13,-.45,.065);board.scale.setScalar(bEnter*shrink);
    chart.position.set(mix(2.7,3.78,cEnter)-(1-shrink)*1.40,-.97*shrink,1.3);chart.rotation.set(0,-.44,0);chart.scale.setScalar(cEnter*shrink);
    columns.forEach(({b,h},i)=>{const f=phase(t,6.63+i*.085,7.22+i*.085);b.scale.y=.05+.95*f;b.position.y=-.78+h*b.scale.y/2;});
    worksShadow.material.uniforms.uOpacity.value=.11*show;
    for(let i=0;i<flecks.length;i++){
      const a=i*2.39996+t*.20,r=2.7+(i%4)*.32,m=phase(t,2.0,3.0)*(1-phase(t,9.2,10.45));
      flecks[i].position.set(2.25+Math.cos(a)*r,.15+Math.sin(a)*r*.72,Math.sin(a*1.3)*1.25-1.6);
      flecks[i].scale.setScalar(m*(.72+(i%3)*.21));flecks[i].rotation.set(a,a*.7,a*.4);
    }
    renderer.render(scene,camera);
  }
  renderAt(0);
  return {renderAt,renderer,scene,camera};
}
