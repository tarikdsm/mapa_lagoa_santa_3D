import { chapel } from './sites/rosario.ts'
import { sanctuary } from './sites/dome.ts'
import { socorro } from './sites/socorro.ts'

/** Local light in rooms. The outdoor sun shadow map alone cannot give back
 * light from the wooden floor, candles or the opal glass sconces. Distances
 * are in metres. Evaluated only on fragments inside each building. */
export const interiors=`
float lampFalloff(vec3 ray, vec3 n, float size){
  float d2=dot(ray,ray);
  return size/(size+d2)*(.22+.78*max(0.,dot(ray,n)*inversesqrt(d2+.006)));
}
// The transepts and the sanctuary receive light through a fan of green panes.
// Use the local frame of the chapel to keep the lights on the hanging fixtures.
vec3 socorroLight(vec3 p,vec3 n,float mat,vec3 base,vec3 scene){
  vec2 side=vec2(${socorro.dx},${socorro.dz}),outward=vec2(side.y,-side.x);
  vec2 d=p.xz-vec2(${socorro.x},${socorro.z});
  vec3 q=vec3(dot(d,side),p.y-${socorro.y},dot(d,outward));
  float x=abs(q.x),y=q.y,t=q.z;
  float transept=length(vec2(max(0.,x-4.24),t+10.125));
  float chancel=length(vec2(x,t+14.06));
  bool within=t< -3.66&&t>=-14.061&&x<4.075&&y<7.47-.265*x;
  within=within||(transept<2.92&&y<5.36-.33*transept)||(chancel<3.3&&y<5.82-.32*chancel);
  if(!within||y<-.006)return scene;
  if(mat==15.)return vec3(1.56,1.263,.714);
  if(mat==42.){
    if(dot(n.xz,d+outward*9.)>0.)return scene*.89;
    return base*vec3(.81,1.01,.982)+vec3(.147,.183,.158)*uDay;
  }
  vec3 v=vec3(dot(n.xz,side),n.y,dot(n.xz,outward));
  vec3 cord=vec3(0.,3.97,t< -8.925?-11.407:-6.443)-q;
  float glow=lampFalloff(cord,v,5.73);
  float altar=lampFalloff(vec3(0.,1.98,-13.39)-q,v,1.97);
  float glass=smoothstep(2.,4.1,x)+smoothstep(13.,16.,-t);
  float falloff=smoothstep(0.,.38,y-.316*smoothstep(11.91,12.3,-t));
  vec3 ambient=vec3(.949,.91,.864)*(.366+.178*uDay+.098*v.y);
  ambient+=vec3(.432,.859,.846)*uDay*glass*.209;
  ambient+=vec3(1.,.714,.38)*(.846*glow+.755*altar);
  float ao=mix(.66,1.,max(falloff,v.y));
  if(y<.036&&t< -4.79&&t> -9.46){
    float row=abs(fract((t+5.182)/.982+.5)-.5);
    float pew=smoothstep(.482,.901,x)*(1.-smoothstep(2.92,3.255,x));
    ao*=1.-pew*(.56-.29*smoothstep(.12,.5,row));
  }
  vec3 c=base*ambient*ao+scene*.075;
  if(mat==19.||mat==40.||mat==43.){
    vec3 r=reflect(normalize(p-cameraPosition),n);
    vec3 refl=vec3(dot(r.xz,side),r.y,dot(r.xz,outward));
    float hot=pow(max(0.,dot(refl,cord)*inversesqrt(dot(cord,cord)+.001)),28.);
    c+=vec3(1.,.758,.482)*hot*(mat==40.?.581:.194);
  }
  vec3 high=max(c-.798,vec3(0.));
  return c-high+high/(1.+high*2.63);
}
// The circular lobby receives side light through two storeys. The breakfast
// room has strip lights in the wood ceiling, the guest room two reading lamps.
vec3 atlanticaLight(vec3 p,vec3 n,float mat,vec3 c,vec3 scene){
  vec2 d=p.xz-vec2(-1584.674,-102.993),u=vec2(.25325145,-.96740049),v=vec2(u.y,-u.x);
  float s=dot(d,u),t=dot(d,v),h=p.y-25.078;
  bool lobby=abs(s)<6.677&&t> -10.993&&h>=-.006&&h<6.364&&
       (t<.017||length(vec2(s,t+4.42))<8.05);
  bool cafe=s>=6.62&&s<17.892&&t<-.988&&t> -10.936&&h>=-.006&&h<3.251;
  bool suite=s> -13.571&&s< -4.103&&t> -19.333&&t< -11.102&&h>=9.39&&h<12.267;
  if(!(lobby||cafe||suite))return scene;
  if(mat==15.)return vec3(1.297,1.154,.887);
  vec3 a=vec3(dot(n.xz,u),n.y,dot(n.xz,v));
  vec3 q=vec3(s,h,t),ray;
  float sky,ambient=1.,spot=0.;
  if(suite){
    ray=vec3(s< -8.615?-10.988:-6.234,12.21,t< -15.43?-17.73:-13.13)-q;
    spot=.66*lampFalloff(vec3(-13.217,10.805,t< -14.45?-16.036:-12.864)-q,a,2.341);
    sky=smoothstep(11.6,19.145,-t);
    ambient*=.64+.36*smoothstep(.0,.361,h-9.39+min(min(-4.17-s,s+13.497),-11.13-t));
    if(h<9.41){
      vec2 b=max(abs(q.xz+vec2(12.36,14.45))-vec2(1.13,1.085),.0);
      vec2 r=max(abs(q.xz+vec2(6.226,17.4))-vec2(1.657,1.517),.0);
      ambient*=.37+.63*smoothstep(.0,.51,min(length(b),length(r)));
    }
  }else if(cafe){
    ray=vec3(clamp(s,7.1,17.436),3.103,clamp(t,-10.56,-6.19))-q;
    sky=smoothstep(-9.197,-1.,t);
    spot=.54*lampFalloff(vec3(clamp(s,7.1,17.4),2.62,-10.41)-q,a,1.37);
    ambient*=.725+.275*smoothstep(.01,.47,h+min(17.706-s,t+10.839));
  }else{
    ray=t< -5.02?vec3(sign(s)*3.99,2.95,clamp(t,-10.14,-6.1))-q:
      (s<0.?vec3(-4.48,2.92,-2.94):vec3(4.163,2.64,-.779))-q;
    sky=smoothstep(-8.08,3.33,t);
    spot=.58*lampFalloff(vec3(-3.23,.69,clamp(t,-3.55,.15))-q,a,2.272);
    if(h<.041){
      float feet=length(vec2(abs(s-4.163)-1.144,abs(t+.779)-.967));
      vec2 counter=max(abs(q.xz+vec2(3.668,1.694))-vec2(.377,2.012),.0);
      ambient*=.371+.629*smoothstep(.01,.659,min(length(counter),max(.0,feet-.271)));
    }
  }
  float light=lampFalloff(ray,a,4.63);
  if(suite)ambient*=.805+.102*smoothstep(1.77,2.767,q.y-9.391);
  if(mat==53.)return scene;
  vec3 fill=vec3(1.,.828,.611)*(.495+.472*light+spot)+uFill*(.424+.464*sky);
  vec3 base=mat==16.||mat==19.?mix(c,vStyle.rgb,.485):c;
  vec3 result=base*fill*ambient+.085*scene;
  if(lobby&&s>3.2)result*=.83+.25*lampFalloff(vec3(6.07,5.974,-1.61)-q,a,6.);
  if(lobby&&h<1.143&&h>.11&&s< -3.25&&t> -3.7)result+=vec3(.123,.097,.069)*spot;
  if(mat==43.||mat==39.||mat==53.)result+=vec3(.123,.091,.065)*light;
  vec3 excess=max(vec3(.0),result-.759);
  return result-excess+excess/(1.+excess*2.871);
}
// Vary the warm edge spots and skylight along the two glass entrance halls.
vec3 receptionLight(vec3 p,vec3 n,float mat,vec3 c,vec3 scene){
  vec2 offset=p.xz-vec2(-1584.9,181.1),u=vec2(-.32910253,-.94429419),v=vec2(u.y,-u.x);
  vec3 q=vec3(dot(offset,u)+5.684,p.y-16.264,dot(offset,v));
  if(abs(q.x)>4.105||q.z>0.||q.z< -17.42||q.y>3.534||q.y<-.004)return scene;
  vec3 a=vec3(dot(n.xz,u),n.y,dot(n.xz,v));
  if(mat==15.)return vec3(1.332,1.186,1.052);
  vec3 source=vec3(.903,3.421,-3.111+clamp(round((q.z+3.111)/3.577),-3.,0.)*3.577);
  float diffuse=lampFalloff(source-q,a,5.16);
  vec3 spot=vec3(sign(q.x)*3.579,3.419,mod(-q.z+.04,2.147)-1.073+q.z);
  diffuse+=lampFalloff(spot-q,a,1.381);
  float door=(1.-smoothstep(.0,9.6,-q.z))*(.303+.697*uDay);
  vec3 warm=vec3(.966,.763,.596)*(.449+.433*diffuse);
  vec3 wall=mat==16.?mix(vStyle.rgb,c,.41):c;
  float ao=.711+.289*smoothstep(.0,.541,min(4.067-abs(q.x),17.278+q.z)+q.y);
  vec3 color=wall*ao*(warm+uFill*(.42+.46*door));
  if(mat==43.)color+=vec3(.104,.088,.067)*diffuse;
  return scene*.121+color;
}
vec3 hotelLight(vec3 p,vec3 n,float mat,vec3 c,vec3 scene){
  vec2 off=p.xz-vec2(-1369.98246,-192.94737),u=vec2(-.31862846,.94787969);
  vec2 v=vec2(u.y,-u.x);
  float x=dot(off,u),t=dot(off,v),h=p.y-3.842;
  bool hall=abs(x)<8.14&&t< -20.26&&t> -39.66&&h<9.527&&h>-.01;
  bool dining=x> -16.84&&x< -10.30&&t<5.44&&t> -19.14&&h<3.079&&h>-.021;
  vec3 result=scene;
  if(hall||dining){
    vec3 q=vec3(x,h,t),a=vec3(dot(n.xz,u),n.y,dot(n.xz,v));
    float f=hall ? lampFalloff(vec3(4.135,9.28,-34.25)-q,a,5.49) :
       lampFalloff(vec3(-14.37,3.02,clamp(round((t-2.97)/3.91),-5.,0.)*3.91+2.97)-q,a,4.7);
    if(hall&&abs(x)<1.63)f+=.414*lampFalloff(vec3(0.,h+1.82,t+.523)-q,a,3.45);
    float outside=hall?smoothstep(4.,10.,abs(t+30.)):smoothstep(-16.84,-10.31,x);
    vec3 warm=vec3(1.,.878,.723)*(.324+.387*f);
    result=mat==15.?vec3(1.,.944,.812):mix(scene,c*(warm+uFill*(.42+.34*outside)),.727);
  }else if(abs(x)<29.&&t> -40.1&&t<14.5&&h>-.001){
    // The bright, three-sided courtyard bounces skylight in from both wings.
    float bounce=(1.-smoothstep(11.,18.,abs(x)))*(1.-smoothstep(9.,16.,h));
    if(mat==16.)result=mix(scene,c*vec3(1.,.99,.95)*(.624+.51*sat(dot(n,uSun)))*uDay,.257*uDay);
    result+=c*vec3(.231,.213,.171)*bounce*uDay;
    if(mat==14.)result=mix(result,vec3(.857,.642,.32),.46*(1.-uDay)*smoothstep(.45,.85,hash(floor(vec2(x+t,h)/3.145))));
    if(h<3.45)result+=c*vec3(.33,.254,.186)*(1.-uDay)*(.5+.5*cos(.77*t))*bounce;
  }
  return result;
}
vec3 museumLight(vec3 p,vec3 n,float mat,vec3 c,vec3 scene){
  vec2 u=p.xz-vec2(-593.94,-1622.47);
  vec2 tangent=vec2(-.93969262,.34202014),normal=vec2(.34202014,.93969262);
  vec3 v=vec3(dot(n.xz,tangent),n.y,dot(n.xz,-normal));
  float s=dot(u,tangent),t=dot(u,-normal),h=p.y-34.754;
  if(t<.209&&t>-.245&&s> -7.979&&s<1.694&&h<3.45&&h>0.){
    // Side light reflected off the very pale opposite frontage.
    return scene+c*vec3(.263,.241,.203)*(.07+.93*uDay)*max(.2,-v.z);
  }
  if(s< -7.795||s>1.519||t<.209||t>10.073||h>2.988||h<-.014)return scene;
  if(mat==49.||mat==47.)return c*vec3(.991,.97,.946)+.068*scene;
  if(mat==15.)return vec3(1.675,1.365,.977);
  float wall=s< -3.211?-5.49:-.764;
  float along=t>3.5?6.681:1.833;
  vec3 bulb=vec3(wall-s,2.723-h,along-t);
  float spotlight=0.;
  for(float i=-1.;i<=1.;i+=1.){
    vec3 top=bulb+vec3(i*1.314,0.,0.);
    float d=t>3.5?2.223:1.;
    spotlight+=lampFalloff(top+vec3(0.,0.,d),v,1.24);
    spotlight+=lampFalloff(top-vec3(0.,0.,d),v,1.24);
  }
  vec3 lamp=vec3(1.,.827,.62)*spotlight*.536;
  vec3 ambient=vec3(.476,.452,.417)*(.963+v.y*.073);
  float daylight=lampFalloff(vec3(-s,1.587-h,-t),v,5.11);
  vec3 color=mat==16.?mix(c,vStyle.rgb,.766):c;
  vec3 outLight=ambient+lamp+vec3(.559,.621,.701)*daylight*uDay;
  float wallX=min(2.179-abs(s-wall),1.82);
  float fade=.832+.168*smoothstep(.0,.341,max(h,wallX));
  return color*fade*outLight+scene*.07;
}
vec3 marketLight(vec3 p,vec3 n,float mat,vec3 c,vec3 scene){
  vec2 u=p.xz-vec2(-2575.25,1389.9);
  vec2 tangent=vec2(.986682,.16266),normal=vec2(.16266,-.986682);
  vec3 v=vec3(dot(n.xz,tangent),n.y,dot(n.xz,-normal));
  float x=dot(u,tangent),s=abs(x),t=dot(u,-normal),h=p.y-50.587;
  if(x< -34.87||x>35.93||t<.249||h<-.008||t>65.527||h>6.526||(x>27.748&&t>59.385))return scene;
  if(mat==47.)return c*vec3(1.055,1.004,.981)+vec3(.021,.018,.014);
  if(mat==15.)return vec3(1.424,1.276,.992);
  float spot=0.;
  if(s<3.42&&t>37.1&&t<57.44){
    float dz=mod(t-37.631,3.213)-1.607;
    vec3 ray=vec3(sign(x)*2.11-x,3.03-h,-dz);
    spot=lampFalloff(ray,v,1.967);
  }
  vec3 toDoor=vec3(-x,1.7-h,-t);
  float gate=lampFalloff(toDoor,v,36.)+lampFalloff(toDoor+vec3(0.,0.,65.8),v,30.);
  gate+=lampFalloff(vec3(sign(x)*35.5-x,1.75-h,31.217-t),v,21.);
  float aisle=lampFalloff(vec3(sign(x)*2.19-x,4.31-h,mod(2.722-t,6.5)-3.25),v,5.);
  float edge=1.-smoothstep(4.26,7.04,s);
  float pendant=lampFalloff(vec3(mod(5.15-x,10.3)-5.15,4.85-h,31.29-t),v,9.);
  float side=lampFalloff(vec3(mod(5.851-x,11.7)-5.851,5.71-h,mod(3.5-t,7.)-3.5),v,8.);
  vec3 light=vec3(.451,.414,.371)*(.917+v.y*.124);
  light+=vec3(.77,.878,1.)*gate*(.163+.546*uDay);
  light+=vec3(1.,.736,.471)*(spot*.916+edge*aisle*.731+pendant*.576);
  light+=vec3(.349,.317,.266)*side;
  float occlusion=.78+.22*smoothstep(.0,.679,h);
  if(h<.05){
    float counter=abs(s-4.91);
    occlusion*=.699+.301*smoothstep(.0,.913,counter);
    if(s<7.)occlusion+=.293*edge;
  }
  vec3 result=c*light*occlusion+scene*.109;
  if(mat==43.&&h<.05)result+=vec3(.17,.12,.081)*edge*(.45+.55*sin(1.1*t));
  return result;
}
vec3 aircraftLight(vec3 p,vec3 n,float mat,vec3 c,vec3 scene){
  vec2 tangent=vec2(.8709359,-.4913966);
  vec2 normal=vec2(tangent.y,-tangent.x);
  vec2 u=p.xz-vec2(-2503.1,1425.372);
  float s=dot(u,tangent),x=dot(u,normal),t=abs(x),y=p.y-49.094;
  if(s<1.9||s>24.28||t>1.742||y<-.019||y>2.224||mat==46.)return scene;
  if(mat==15.)return vec3(1.288,1.277,1.15);
  vec3 v=vec3(dot(n.xz,tangent),n.y,dot(n.xz,normal));
  float windows=lampFalloff(vec3(.0,1.034-y,sign(x)*1.745-x),v,1.14);
  float arch=lampFalloff(vec3(4.48-s,.912-y,-1.77-x),v,1.64);
  float roof=lampFalloff(vec3(.0,2.05-y,sign(x)*.42-x),v,.82);
  float wall=1.-smoothstep(1.41,1.89,t);
  vec3 light=vec3(.397,.388,.359)*(.747+.21*wall+.086*v.y);
  light+=vec3(.81,.919,1.)*uDay*(.572*windows+.625*arch);
  light+=vec3(1.,.831,.659)*(.734*roof);
  light*=.79+.21*smoothstep(.0,.26,y);
  return c*light+scene*.119;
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

// A cool ring of windows lights the ground level. Warm indirect light
// follows the gallery cornice and the pointed chancel arch above the altar.
vec3 sanctuaryLight(vec3 p, vec3 n, float mat, vec3 base, vec3 scene){
  vec2 tangent=vec2(${sanctuary.dx},${sanctuary.dz});
  vec2 normal=vec2(tangent.y,-tangent.x);
  vec2 d=p.xz-vec2(${sanctuary.x},${sanctuary.z});
  vec3 q=vec3(dot(d,tangent),p.y-${sanctuary.y},dot(d,normal));
  float x=abs(q.x),y=q.y,t=q.z,r=length(q.xz);
  float sphere=dot(q/vec3(11.54,10.939,11.86),q/vec3(11.54,10.939,11.86));
  float arch=8.76-8.76*pow(x/5.8,1.37);
  float axial=t>0.?min(arch,7.61-7.61*pow(x/5.8,1.37)):arch;
  if(y<-.008||t>15.66||t< -13.19||(mat!=41.&&mat!=44.&&mat!=43.&&sphere>.997&&y>axial-.022))return scene;
  if(mat==15.)return vec3(1.32,1.184,.857);
  if(mat==42.)return base*vec3(.924,1.174,1.37)+uDay*vec3(.241,.321,.341);
  if(mat==41.)return base*vec3(1.032,.98,.911)*(.961+.095*uDay)+vec3(.052,.045,.033);
  vec3 v=vec3(dot(n.xz,tangent),n.y,dot(n.xz,normal));
  float perimeter=smoothstep(6.,10.8,r);
  float altar=smoothstep(4.5,12.5,-t);
  float chandelier=lampFalloff(vec3(0.,6.35,-4.181)-q,v,11.);
  float ring=lampFalloff(vec3(0.,9.96,.0)-q,v,9.);
  float chapel=lampFalloff(vec3(0.,5.8,-9.4)-q,v,6.81);
  float ground=max(0.,y-.68*altar);
  float sky=smoothstep(2.86,4.88,y);
  float joint=smoothstep(.08,.68,ground);
  float under=smoothstep(7.8,9.,r)*(1.-smoothstep(2.41,3.,y));
  vec3 color=base;
  if(mat==16.)color=mix(color,vStyle.rgb,.741);
  vec3 light=vec3(1.,.976,.944)*(.534+.229*uDay+.122*v.y-.117*under);
  light+=vec3(.402,.626,.996)*perimeter*uDay*(.366-.221*sky);
  light+=vec3(1.,.716,.381)*(.563*chandelier+.386*ring+altar*(.186+.564*chapel));
  light+=vec3(.978,.881,.766)*sky*.072;
  float ao=mix(.648,1.,mix(joint,1.,max(0.,v.y)));
  if(y<.064&&t<9.1&&t> -5.32){
    float rows=abs(fract((t+4.91)/1.018+.5)-.5);
    float inside=smoothstep(.753,1.165,x)*(1.-smoothstep(4.477,4.902,x))+smoothstep(6.,6.376,x);
    ao*=1.-inside*(.517-.229*smoothstep(.141,.489,rows));
  }
  vec3 result=color*light*ao+scene*.046;
  if(mat==43.||mat==19.||mat==40.){
    vec3 shine=reflect(normalize(p-cameraPosition),n);
    vec3 local=vec3(dot(shine.xz,tangent),shine.y,dot(shine.xz,normal));
    float strength=mat==40.?.455:(mat==43.?.144:.174);
    result+=strength*vec3(1.,.81,.58)*pow(max(0.,dot(local,normalize(vec3(0.,6.35,-4.181)-q))),26.);
  }
  if(sphere>.87&&y>2.8&&t> -9.)result+=vec3(.092,.074,.047);
  vec3 excess=max(vec3(.0),result-.754);
  return result-excess+excess/(1.+excess*2.94);
}
`
