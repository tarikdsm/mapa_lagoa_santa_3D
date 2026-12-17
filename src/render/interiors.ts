import { chapel } from './sites/rosario.ts'

/** Local light in rooms. The outdoor sun shadow map alone cannot give back
 * light from the wooden floor, candles or the opal glass sconces. Distances
 * are in metres. Evaluated only on fragments inside each building. */
export const interiors=`
float lampFalloff(vec3 ray, vec3 n, float size){
  float d2=dot(ray,ray);
  return size/(size+d2)*(.22+.78*max(0.,dot(ray,n)*inversesqrt(d2+.006)));
}
vec3 chapelLight(vec3 p, vec3 n, float mat, vec3 base, vec3 scene){
  vec2 tangent=vec2(${chapel.dx},${chapel.dz});
  vec2 outToStreet=vec2(tangent.y,-tangent.x);
  vec2 toLocal=p.xz-vec2(${chapel.x},${chapel.z});
  vec3 q=vec3(dot(toLocal,tangent),p.y-${chapel.y},-dot(toLocal,outToStreet));
  vec3 v=vec3(dot(n.xz,tangent),n.y,-dot(n.xz,outToStreet));
  float x=abs(q.x),h=q.y,t=q.z;
  if(x>3.401||t<.259||t>18.04||h<-.006||h>6.779-.39*x)return scene;
  if(mat==15.)return vec3(1.43,1.173,.756);
  if(mat==16.)base=mix(base,vStyle.rgb,.782);
  if(mat==19.)base=mix(base,vStyle.rgb,.289);
  // An arched threshold and the high windows admit indirect daylight.
  vec3 door=vec3(-q.x,1.64-h,-t);
  float through=lampFalloff(door,v,15.3);
  float high=lampFalloff(door+vec3(0.,2.9,0.),v,19.);
  float ambience=.536+.078*uDay+.111*v.y;
  vec3 radiant=vec3(.969,.92,.866)*ambience;
  radiant+=uDay*(through*.253+high*.136)*vec3(.972,1.04,1.16);
  // Two chandeliers and four matching pairs of wall lamps.
  vec3 nearWall=vec3(sign(q.x)*3.124-q.x,2.91-h,1.331+4.22*clamp(floor((t+.779)/4.22),0.,3.)-t);
  vec3 chandelier=vec3(-q.x,3.73-h,t<8.69?5.281-t:12.117-t);
  float wall=lampFalloff(nearWall,v,.372);
  float gold=lampFalloff(chandelier,v,3.866);
  float reach=dot(nearWall,nearWall);
  radiant+=vec3(1.,.692,.397)*(.957*wall+.667*gold);
  float chancel=smoothstep(11.,14.,t);
  radiant+=chancel*vec3(.112,.177,.193)*(.51+.217*uDay);
  // Broad occlusion near footings, benches, platform and trim.
  float floorY=t>11.074?.32:0.;
  float raised=smoothstep(.03,.46,h-floorY);
  float wallJoint=smoothstep(.0,.36,3.37-x);
  float edgelight=mix(.74,1.,mix(raised,wallJoint,max(0.,v.y)));
  float row=abs(fract((t-1.747)/1.021+.5)-.5);
  if(t>1.134&&t<9.42&&h<.07){
    float across=smoothstep(.508,.879,x)*(1.-smoothstep(2.459,2.839,x));
    edgelight*=1.-across*(.536-.279*smoothstep(.224,.521,row));
  }
  vec3 reflection=reflect(normalize(p-cameraPosition),n);
  vec3 reflected=vec3(dot(reflection.xz,tangent),reflection.y,-dot(reflection.xz,outToStreet));
  float shine=pow(max(0.,dot(reflected,chandelier)*inversesqrt(dot(chandelier,chandelier)+.001)),24.);
  vec3 bright=vec3(1.,.739,.434);
  vec3 lighted=base*radiant*edgelight;
  if(mat==40.||mat==19.)lighted+=bright*shine*(mat==40.?.481:.099);
  lighted+=bright*(.066/(.125+reach));
  if(mat==0.&&base.r>.91&&base.b>.57&&h>4.12)lighted+=uDay*.22;
  lighted+=scene*.047;
  // Soft highlight roll-off keeps the white and gold carving distinct at noon.
  vec3 excess=max(vec3(.0),lighted-.762);
  return lighted-excess+excess/(1.+excess*3.05);
}
`
