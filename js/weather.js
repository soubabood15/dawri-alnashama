'use strict';
/* ============ الطقس: المطر بيغيّر الجو والعشب وسرعة الكرة ============ */
let WEATHER=store.get('weather','clear');
const rainU={value:0},rainM=new THREE.MeshBasicMaterial({color:'#c9dcec',transparent:true,opacity:.24,depthWrite:false,fog:false,side:THREE.DoubleSide}),rainO={value:new THREE.Vector3()};
rainM.onBeforeCompile=s=>{s.uniforms.uT=rainU;s.uniforms.uO=rainO;s.vertexShader='uniform float uT;uniform vec3 uO;\n'+s.vertexShader.replace('#include <project_vertex>',`vec3 o_=instanceMatrix[3].xyz;vec3 B_=vec3(520.,300.,520.);o_.y-=uT*620.;o_.x+=uT*70.;o_=mod(o_-uO+B_*.5,B_)-B_*.5+uO;vec4 mvPosition=viewMatrix*vec4(o_,1.);vec3 up_=normalize((viewMatrix*vec4(-.11,1.,0.,0.)).xyz);float nr_=smoothstep(110.,260.,-mvPosition.z);mvPosition.xyz+=up_*position.y*nr_;mvPosition.x+=position.x*nr_;gl_Position=projectionMatrix*mvPosition;`)};
const RAINN=TOUCH?700:2200,rainMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,15),rainM,RAINN);{const o=new THREE.Object3D();for(let i=0;i<RAINN;i++){o.position.set(R()*520,R()*300,R()*520);o.updateMatrix();rainMesh.setMatrixAt(i,o.matrix)}}rainMesh.frustumCulled=false;rainMesh.visible=false;rainMesh.renderOrder=5;scene.add(rainMesh);
function setWeather(k){WEATHER=k;const r=k==='rain';rainMesh.visible=r;rainMesh.count=Math.round(RAINN*(PRE[Q.pre].rain||1));grassU.uWet.value=r?1:0;KG=r?.33:.42;daylight(NIGHT);
 if(r&&!NIGHT){sun.intensity*=.42;hemi.intensity*=1.25;scene.fog.color.set('#8f9aa1');scene.fog.near=900;scene.fog.far=6200;gradeM.uniforms.sat.value*=.86;skyU.value=.55}else if(r)scene.fog.far=3800;fxLight();S.rain&&S.rain(r)}
function flash_(t){const e=$('#flash');e.textContent=t;e.className='';void e.offsetWidth;e.className='on'}
