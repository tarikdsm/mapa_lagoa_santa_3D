import { Mat } from './batch.ts'
import { signRows, signStart } from './lettering.ts'

/** The surface byte selects a finish within a draw call. Only compile the
 * options that this family of meshes can use. Keep the derivative-based
 * filtering inside the same flat material branch as the full shader. */
const finishes:{ids:number[];glsl:string}[]=[
  {ids:[Mat.Ground],glsl:`
  if(m==1.){
    vec3 ground=texture2D(uSoil,vUv).rgb;
    if(uPhotoMix>.001){
      vec3 photo=texture2D(uPhoto,vUv).rgb;
      if(uPhotoMix>.99 && uContours<.01){
        gl_FragColor=vec4(photo,1.);
        return;
      }
      ground=mix(ground,photo,uPhotoMix);
    }
    float near=(1.-smoothstep(49.,263.,dist))*(1.-uPhotoMix);
    c=ground;
    if(near>.0){
      // Satellite colour is independent of the surface blend. The north
      // row of the coverage buffer is the first row of the DataTexture.
      vec2 weights=uHasCover>.5?texture2D(uCover,vec2(vUv.x,1.-vUv.y)).rg:
        vec2(smoothstep(.003,.061,ground.g-ground.r),0.);
      vec2 q=mat2(.842,.539,-.539,.842)*p;
      float mottle=.64*noise(q*.253)+.36*noise(p*1.67);
      float tufts=lum(tile(q/1.31,3.));
      float grass=lum(tile(p/3.85,2.));
      float clay=lum(tile(q/5.23,10.));
      float grit=lum(tile(p.yx/1.67,10.));
      float floorTile=lum(tile(p/5.,5.));
      float green=sat(weights.r+weights.r*(1.-weights.r)*(1.43*(mottle-.5)+2.4*(tufts-.234)));
      float soil=(1.-green)*sat(weights.g/max(.001,1.-weights.r));
      float hard=1.-green-soil;
      float g=clamp(1.+1.83*(grass-.372)+2.61*(tufts-.235),.58,1.48);
      float e=clamp(1.+3.71*(clay-.306)+3.86*(grit-.307),.57,1.48);
      vec3 palette=green*mix(vec3(.567,.528,.288),vec3(.338,.458,.202),sat(.18+mottle*.74+.37*weights.r))+
        soil*vec3(.663,.425,.258)+hard*vec3(.671,.646,.598);
      vec3 mixed=mix(ground,palette,.482);
      float detail=green*g+soil*e+hard*(.298+1.43*floorTile);
      mixed*=detail*(1.+.26*(mottle-.5)*(1.-hard));
      c=mix(c,mixed,near);
    }
    c*=1.+.04*(1.-uPhotoMix);
    if(uContours>0.){
      float h=vPos.y+uDatum;
      c=mix(c,vec3(.77,.55,.20),lines(h*.2,.021)*.45*uContours);
      c=mix(c,vec3(.97,.845,.39),lines(h*.05,.009)*.87*uContours);
    }
  }
`},
  {ids:[Mat.Horizon],glsl:`
  if(m==2.){
    c=texture2D(uOuter,vUv).rgb;
    // Reintroduce small-scale variation on the hills outside the playable
    // cut. At the seam, sample the last strip of the city soil texture.
    vec2 outer=max(abs(p)-uSize*.5,vec2(0.));
    float blend=smoothstep(.0,48.,length(outer));
    vec2 landUv=clamp(vec2(p.x,-p.y)/uSize+.5,vec2(0.),vec2(1.));
    c=mix(texture2D(uSoil,landUv).rgb*1.04,c,blend);
    if(dist<3200.){
      float mottled=.33*noise(p*.82)+.44*noise(p*.25)+.23*noise(p*.042)-.5;
      float green=smoothstep(-.045,.073,c.g-c.r);
      c*=1.+(.25+.27*green)*mottled*(1.-smoothstep(860.,3200.,dist));
    }
    n.y=abs(n.y);
  }
`},
  {ids:[Mat.Wall,Mat.Tower,Mat.Shop],glsl:`
  if(m==3.||m==4.||m==5.){
    c=windows(c,m,eye,n,glow);
  }
`},
  {ids:[Mat.Ceramic],glsl:`
  if(m==6.){
    vec3 t=tile(vUv/2.86,6.);
    c*=.28+1.99*lum(t);
    gloss=.096;
  }
`},
  {ids:[Mat.Slab,Mat.Plaster,Mat.WallBase],glsl:`
  if(m==7.||m==16.||m==27.){
    c*=.395+1.15*lum(tile(vUv/2.45,8.));
    if(m==7.)c*=.94+.13*noise(vUv*.29);
    if(m==7.&&distance(p,vec2(534.065,-2097.006))<37.8){
      // Large concrete pours, fine saw cuts and a burnished riding surface.
      vec2 q=mat2(.781575977,-.623810061,-.623810061,-.781575977)*(p-vec2(534.065,-2097.006));
      q+=vec2(.02,.013)*noise(q*1.8);
      float joint=max(lines(q.x/3.14,.0019),lines((q.y-.131)/3.,.0019));
      float spots=lum(tile((q+vPos.y*.27)/4.721,8.));
      float riding=(1.-smoothstep(-5.,-3.4,q.y))*smoothstep(1.,3.,q.x);
      c*=.915+spots*.181-mix(.143,.065,riding)*joint;
      gloss=.103;
    }
  }
`},
  {ids:[Mat.Metal,Mat.Blind],glsl:`
  if(m==8.||m==35.){
    float ribs=lines(vUv[m==8.?1:0]*4.85,.076);
    c*=(.766+.49*lum(tile(vUv/3.,8.)))*(.98-.39*ribs);
    gloss=.162;
  }
`},
  {ids:[Mat.Asphalt,Mat.Runway,Mat.Blacktop],glsl:`
  if(m==9.||m==32.||m==33.){
    vec3 a=tile(p/5.4,0.);
    float wear=lum(tile(p.yx/17.,1.));
    float grit=lum(tile(p*.52,0.));
    float t=.075+1.70*lum(a)+.63*wear+.455*grit;
    float mottled=dist<160.?noise(p*.237):.5;
    c*=t*mix(.925,1.13,mottled);
    c=mix(c,c*vec3(.845,.875,.918),uStorm);
    gloss=.082+.49*uStorm;
  }
`},
  {ids:[Mat.Paver],glsl:`
  if(m==10.){
    float t=lum(tile(p/2.95,4.));
    c*=.357+t*1.76;
    c*=.966+.081*noise(p*.295);
  }
`},
  {ids:[Mat.Flag],glsl:`
  if(m==56.){
    if(!gl_FrontFacing)discard;
    c=texture2D(uSign,vUv).rgb;
    glow=c*(.115+.47*(1.-uDay)+.21*uDay*max(0.,-dot(n,uSun)));
  }
`},
  {ids:[Mat.Earth],glsl:`
  if(m==11.){
    c*=.28+2.47*lum(tile(p/5.22,10.));
  }
`},
  {ids:[Mat.Track],glsl:`
  if(m==54.){
    // A narrow single track is worn down the middle. The wider country
    // roads have paired wheel paths, coarse shoulders and exposed gravel.
    vec2 q=mat2(.912,.410,-.410,.912)*p;
    float grit=lum(tile(q*1.78,10.))-.307;
    float clay=lum(tile(p*.231,10.))-.306;
    float stone=lum(tile(p.yx*1.655,1.));
    float fleck=noise(p*.329)*.43+noise(q*.08)*.57-.5;
    float d=abs(vUv.x+.42*fleck+.36*clay);
    float paired=smoothstep(1.15,1.61,vUv.y);
    float lane=mix(.0,.79+.18*fleck,paired);
    float verge=smoothstep(.58,1.03,d/max(.78,vUv.y)-.19*fleck-1.1*grit);
    float wear=1.-smoothstep(.09,.56+abs(fleck)*.52,abs(d-lane)-.46*grit);
    vec3 sand=mix(vec3(.565,.354,.203),vec3(.778,.57,.382),sat(.41+fleck*1.27+wear*.44));
    vec3 weed=mix(vec3(.472,.411,.195),vec3(.38,.42,.172),noise(q*.62));
    c=mix(sand,weed,verge*.68);
    float speck=(stone-.34)*(1.-.71*wear);
    c*=clamp(.952+3.46*clay+4.3*grit+1.47*speck+.157*fleck,.49,1.55);
    c*=1.-.158*uStorm;
    gloss=.017+.18*wear*uStorm;
  }
`},
  {ids:[Mat.Cycle,Mat.Stripe],glsl:`
  if(m==12.||m==13.){
    c*=.608+1.08*lum(tile(p/2.59,0.));
  }
`},
  {ids:[Mat.Glass,Mat.ShopGlass],glsl:`
  if(m==14.||m==30.){
    float lit;
    vec2 q=fract(vUv/vec2(1.19,2.84));
    vec3 glass=panes(eye,n,q,.612,lit);
    float joint=max(lines(vUv.x/1.19,.013),lines(vUv.y/2.84,.009));
    c=mix(glass*.686+c*.235,vec3(.18,.198,.195),joint);
    gloss=.58;
    if(m==30.)glow+=(1.-uDay)*vec3(.44,.322,.18)*(1.-joint);
  }
`},
  {ids:[Mat.Display],glsl:`
  if(m==58.){
    // Recessed displays. Boxes, rails and the backing use a common pane
    // reflection; the metal frames and projecting handles stay outside it.
    vec3 r=reflect(eye,n);
    float az=atan(r.x,-r.z);
    float skyline=.092+.093*noise(vec2(floor(az*6.),4.5));
    vec3 reflection=mix(vec3(.186,.202,.201)*(.23+.77*uDay),sky(r),smoothstep(skyline-.022,skyline+.026,r.y));
    float fres=pow(1.-min(1.,abs(dot(n,eye))),3.);
    glow=reflection*(.143+.31*fres)+c*(.174+.49*(1.-uDay))*vec3(1.,.903,.745);
    c*=.71;
    gloss=.14;
  }
`},
  {ids:[Mat.Lamp],glsl:`
  if(m==15.){
    glow=mix(vec3(1.,.742,.526),vec3(.14),uDay);
  }
`},
  {ids:[Mat.Brick],glsl:`
  if(m==17.){
    c=mix(c,tile(vUv*1.5,9.),.904);
  }
`},
  {ids:[Mat.Sign,Mat.LitSign],glsl:`
  if(m==18.||m==31.){
    float id=floor(vUv.x+.00001);
    vec2 at=vec2((mod(id,4.)+fract(vUv.x))*.25,1.-(floor(id/4.)+1.-vUv.y)/${signRows}.);
    float letters=texture2D(uSign,at).a;
    c=mix(c,vec3(.998,.985,.934),letters);
    glow=c*(1.-uDay)*(m==31.?.94:.45)*(id>=${signStart}.?letters:1.);
  }
`},
  {ids:[Mat.Wood],glsl:`
  if(m==19.){
    c*=.64+.561*lum(tile(vUv/vec2(.77,3.),11.))-.41*lines(vUv.x*6.,.019);
  }
`},
  {ids:[Mat.Bark],glsl:`
  if(m==20.) {
    c*=.18+1.42*lum(tile(vUv/vec2(1.,1.76),11.));
  }
`},
  {ids:[Mat.Palm],glsl:`
  if(m==21.){
    float side=abs(vUv.x-.5)*2.;
    float len=vUv.y;
    float cut=fract(len*38.-side*1.24);
    float width=sqrt(sat(1.-(len-.42)*(len-.42)*3.1));
    if(side>width|| (side>.078&&cut<.135+.26*side))discard;
    c*=.72+.47*cut;
  }
`},
  {ids:[Mat.Grate],glsl:`
  if(m==22.) {
    if(max(lines(vUv.x*7.,.095),lines(vUv.y*1.48,.022))<.33)discard;
  }
`},
  {ids:[Mat.Net],glsl:`
  if(m==28.){
    // Keep the wire fine even when several links fall within one pixel.
    vec2 q=vec2(vUv.x-vUv.y,vUv.x+vUv.y)*11.;
    vec2 footprint=max(fwidth(q),vec2(.001));
    vec2 delta=abs(fract(q+.5)-.5);
    // Pixel coverage across the two wire directions. Widening the strands
    // at a distance darkens the view through successive fences.
    vec2 aa=min(footprint*.5,vec2(.5));
    vec2 wire=(min(delta+aa,vec2(.024))-max(delta-aa,vec2(-.024)))/(2.*aa);
    wire=mix(max(vec2(0.),wire),vec2(.048),smoothstep(.36,.92,footprint));
    float cover=(wire.x+wire.y-wire.x*wire.y)*(1.-smoothstep(6.,32.,dist));
    float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
    if(cover<=threshold)discard;
  }
`},
  {ids:[Mat.Garage,Mat.WaterTank],glsl:`
  if(m==23.||m==24.){
    float ribs=lines((m==23.?vUv.x:vUv.y)*9.,.061);
    c*=.934+.125*cos(vUv.x*56.55)-.33*ribs;
    gloss=.087;
  }
`},
  {ids:[Mat.Grass],glsl:`
  if(m==25.){
    vec2 rotated=mat2(.8,-.6,.6,.8)*p;
    float detail=1.36*lum(tile(p/2.77,2.))+.76*lum(tile(rotated/4.21,2.));
    if(abs(p.x-115.)<98.&&abs(p.y+573.)<123.){
      float wear=noise(p*.173)+.381*noise(rotated*.747);
      c=mix(vec3(.362,.458,.204),vec3(.719,.569,.359),smoothstep(.395,.98,wear));
    }
    c*=(.18+detail)*(.888+.224*noise(p*.776));
  }
`},
  {ids:[Mat.Leaves],glsl:`
  if(m==29.){
    vec3 p0=vPos/1.642;
    vec3 w=pow(abs(n),vec3(5.));
    w/=max(.001,dot(w,vec3(1.)));
    vec3 leaves=tile(p0.zy,12.)*w.x+tile(p0.xz,12.)*w.y+tile(p0.xy,12.)*w.z;
    c=mix(leaves,vec3(lum(leaves)),.16)*(.375+c*1.267)*(.854+.257*noise(vPos.xz*2.713));
  }
`},
  {ids:[Mat.Mosaic,Mat.Fountain],glsl:`
  if(m==36.||m==37.){
    vec2 q=vUv*23.;
    float grout=max(lines(q.x,.032),lines(q.y,.033));
    float shimmer=noise(vUv*vec2(1.6,16.)+vec2(0.,uClock*1.51));
    c=c*(.72+.44*noise(floor(q)))+grout*vec3(.18,.187,.183);
    if(m==37.){
      c=mix(c,vec3(.159,.329,.54),.261+shimmer*.21);
      c+=.166*pow(shimmer,4.);
      glow+=(1.-uDay)*vec3(.031,.109,.265)*(.62+shimmer);
    }
    gloss=.68;
  }
`},
  {ids:[Mat.Canvas],glsl:`
  if(m==38.){
    float band=lines(vUv.x,.021);
    c*=.933+.105*lum(tile(vUv*.14,8.))-.096*band;
    glow+=vec3(.204,.202,.181)*(1.-uDay);
  }
`},
  {ids:[Mat.Stone],glsl:`
  if(m==39.){
    float seam=max(lines(vUv.x*2.,.0094),lines(vUv.y*2.,.0094));
    c*=(.444+1.16*lum(tile(vUv/3.8,5.)))*(.945+.11*noise(floor(vUv*2.)))*(1.-seam*.152);
    gloss=.12;
  }
`},
  {ids:[Mat.Bronze],glsl:`
  if(m==40.){
    c*=.68+noise(vUv*5.)*.5;
    gloss=.86;
  }
`},
  {ids:[Mat.Painting],glsl:`
  if(m==41.){
    c=texture2D(uMural,vUv).rgb;
    c=mix(c,vec3(.853,.772,.679),.049);
    glow+=(1.-uDay)*c*.524;
  }
`},
  {ids:[Mat.Stained],glsl:`
  if(m==42.){
    c*=.887+noise(vUv*4.13)*.132;
    glow+=c*(.218+.357*(1.-uDay));
    gloss=.647;
  }
`},
  {ids:[Mat.Marble],glsl:`
  if(m==43.){
    float vein=noise(vPos.xz*.817+vPos.y*1.61);
    c*=.838+vein*.13+noise(vUv*3.495)*.081;
    c*=1.-.15*max(lines(vUv.x/.75,.004),lines(vUv.y/.75,.004));
    gloss=.247;
  }
`},
  {ids:[Mat.Solar],glsl:`
  if(m==34.){
    c=mix(c,vec3(.68,.736,.78),max(lines(vUv.x*1.76,.013),lines(vUv.y*2.2,.017)));
    gloss=.54;
  }
`},
  {ids:[Mat.Gallery],glsl:`
  if(m==47.)c=texture2D(uGallery,vUv).rgb;
`},
  {ids:[Mat.Exhibit],glsl:`
  if(m==49.)c=texture2D(uExhibit,vUv).rgb;
`},
  {ids:[Mat.Shoot],glsl:`
  if(m==50.){
    vec4 shoot=texture2D(uBranches,vec2(vUv.x,1.-vUv.y),-.572);
    if(shoot.a<.36)discard;
    c*=shoot.rgb;
    n=normalize(n+vec3(.0,.54,.0));
    glow+=c*(.106+.166*pow(sat(dot(eye,uSun)),3.))*uDay;
  }
`},
  {ids:[Mat.LagoonTile],glsl:`
  if(m==52.){
    vec2 p=vUv*.84;
    // Refracted caustics across the lining, separate from the moving surface.
    vec2 q=p*7.9+vec2(.41*sin(p.y*3.6+uClock*.47),.49*cos(p.x*3.3-uClock*.51));
    float a=sin(q.x+.95*sin(q.y+uClock*.11))*.5+sin(q.y+cos(q.x-uClock*.44))*.5;
    float b=sin(dot(q,vec2(.7,.77))+a*2.51-uClock*.51);
    float play=pow(max(0.,1.-abs(a+b*.4)),6.)+.57*pow(max(0.,1.-abs(b+.36*a)),4.);
    float grout=max(lines(vUv.x*10.,.026),lines(vUv.y*10.,.026));
    c=c*(.87+.20*noise(floor(vUv*10.)))+.056*grout;
    glow+=(.17*c+play*vec3(.058,.149,.166))*uDay+vec3(.0,.098,.241)*(1.-uDay);
    gloss=.16;
  }
`},
  {ids:[Mat.Aluminium],glsl:`
  if(m==59.){
    vec3 r=reflect(eye,n);
    float a=dot(p,vec2(.74214,.67025));
    float grain=noise(vec2(a*17.5,vPos.y*28.1));
    float stain=noise(vec2(a*4.12,vPos.y*.77));
    c*=.921+.072*grain+.052*stain;
    glow=c*(.071+.104*smoothstep(-.4,.83,r.y))*uDay;
    gloss=.386;
  }
`},
  {ids:[Mat.AutoPaint,Mat.AutoGlass],glsl:`
  if(m==60.||m==61.){
    vec3 reflected=reflect(eye,n);
    float f=pow(1.-abs(dot(eye,n)),3.);
    float horizon=smoothstep(-.027,.25,reflected.y);
    vec3 lightBand=mix(vec3(.106,.112,.099)*(.19+.81*uDay),sky(reflected),horizon);
    float clearcoat=m==60.?.053+.17*f:.246+.462*f;
    glow+=lightBand*clearcoat;
    c*=1.-clearcoat;
    gloss=m==60.?.342:.435;
  }
`},
  {ids:[Mat.Neon],glsl:`
  if(m==63.){
    glow=c*mix(1.27,.193,uDay);
    gloss=.162;
  }
`},
  {ids:[Mat.Linen],glsl:`
  if(m==64.){
    vec2 q=vUv*13.;
    vec2 band=mix(.5+.5*tanh(4.*sin(6.283185*q)),vec2(.5),smoothstep(.18,.62,fwidth(q)));
    float check=.29*(band.x+band.y)+.24*band.x*band.y;
    c=mix(c,vec3(.952,.875,.756),check)*(.932+.144*noise(vUv*248.));
    gloss=.035;
  }
`},
  {ids:[Mat.Packet],glsl:`
  if(m==65.){
    // Small labels share each solid bundle. Fade toward the colour of the
    // whole pack beyond the aisle, where single labels are smaller than a pixel.
    vec2 q=vUv*vec2(6.98,3.421);
    vec2 uv=fract(q);
    float variation=noise(floor(q)*7.31);
    float design=hash(c.rg+c.b);
    float wrap=1.-smoothstep(.217,.273,abs(uv.y-.561+(design-.5)*.32*(uv.x-.5)));
    float logo=1.-smoothstep(.159,.241,length((uv-vec2(.53,.585))*vec2(.775,1.35)));
    if(design<.335){
      wrap=.87*(1.-smoothstep(.33,.39,abs(uv.x-.5)));
      logo=1.-smoothstep(.104,.128,abs(uv.y-.613+.079*cos(uv.x*5.)));
    }else if(design<.634){
      wrap=1.-smoothstep(.16,.21,abs(uv.y-.672));
      logo=1.-smoothstep(.06,.1,abs(uv.y-.651));
    }
    float near=(1.-smoothstep(.087,.51,length(fwidth(q))))*(1.-step(.83,abs(n.y)));
    vec3 label=mix(vec3(.913,.855,.693),vec3(.611,.391,.071),step(.754,variation));
    float tag=(1.-smoothstep(.278,.321,abs(uv.x-.5)))*(1.-smoothstep(.032,.046,abs(uv.y-.357)));
    vec3 pack=mix(c,label,(.341+design*.579)*wrap*(1.-logo))*(1.-tag*.631);
    pack*=.53+.52*pow(max(0.,sin(uv.x*3.14159)),.39);
    pack*=.71+.302*smoothstep(.0,.147,uv.y)*(1.-smoothstep(.793,1.,uv.y));
    pack*=1.-.57*max(lines(q.x,.019),lines(q.y,.036));
    c=mix(c,pack,near);
    gloss=.16;
  }
`},
  {ids:[Mat.Cladding],glsl:`
  if(m==66.){
    float u=vUv.x*6.7;
    float fade=1.-smoothstep(.17,.87,fwidth(u));
    c*=1.-(.075+.05*sin(6.28318*u))*fade-.263*lines(u,.12)*fade;
    c*=.97+.052*noise(vUv*vec2(6.7,.27));
    gloss=.135;
  }
`},
  {ids:[Mat.FloorTile],glsl:`
  if(m==67.){
    vec2 q=vUv/.60;
    c*=.974+.06*noise(floor(q)*2.141)-.138*max(lines(q.x,.006),lines(q.y,.006));
    gloss=.21;
  }
`},
  {ids:[Mat.Striped],glsl:`
  if(m==69.){
    float stripe=67.*(vUv.x+.0026*sin(47.*vUv.y));
    float fine=1.-smoothstep(.21,.63,fwidth(stripe));
    c*=1.+.186*cos(6.283185*stripe)*fine+.022*noise(vUv*132.);
    gloss=.069;
  }
`},
  {ids:[Mat.Veneer],glsl:`
  if(m==68.){
    float band=vUv.y+.017*noise(vUv*vec2(2.,5.))+.003*sin(6.6*vUv.x);
    float cut=noise(vec2(vUv.x*1.93,band*132.));
    c*=.949+.057*noise(vec2(vUv.x*.664,band*15.))+.047*cut;
    gloss=.237;
  }
`},
  {ids:[Mat.Tire],glsl:`
  if(m==62.){
    float tread=1.-smoothstep(.067,.078,abs(vUv.x));
    float cut=lines(vUv.x*31.,.078);
    float block=lines(vUv.y*64.+.407*abs(sin(vUv.x*63.)),.094);
    c*=1.-tread*max(.61*cut,.29*block);
    gloss=.019;
  }
`},
  {ids:[Mat.Airskin],glsl:`
  if(m==46.){
    vec2 q=vec2(dot(vPos.xz,vec2(.870936,-.491397)),vPos.y);
    float aged=noise(q*1.94)*.55+noise(q*vec2(12.,5.))*.28+noise(q*57.)*.17;
    float streak=noise(q*vec2(20.24,.45)+vec2(0.,aged));
    c=mix(c,vec3(.241,.218,.158),smoothstep(.485,.779,aged+.128*streak)*.44);
    c*=.893+.212*noise(q*vec2(46.,3.21));
    gloss=.19;
  }
`},
  {ids:[Mat.Enamel],glsl:`
  if(m==45.){
    glow+=c*mix(.755,.146,uDay);
    gloss=.394;
  }
`},
]

export function finishesFor(materials:ReadonlySet<number>){
  return finishes.filter(f=>f.ids.some(n=>materials.has(n))).map(f=>f.glsl).join('')
}
