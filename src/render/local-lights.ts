/** Local light and contact shadow terms in world metres. Shared blocks
 * (for example, the hotel above the pharmacy) use one set of lights. */
export const localLights={
  atlantica:`
  if(abs(vPos.x+1573.)<30.&&abs(vPos.z+104.)<33.)outRgb=atlanticaLight(vPos,n,m,c,outRgb);
`,
  lagoon:`
  if(abs(vPos.x+1574.)<15.&&abs(vPos.z-184.)<15.)outRgb=receptionLight(vPos,n,m,c,outRgb);
`,
  esuites:`
  if(abs(vPos.x+1370.)<53.&&abs(vPos.z+193.)<45.)outRgb=hotelLight(vPos,n,m,c,outRgb);
`,
  caale:`
  if(abs(vPos.x+593.)<8.&&abs(vPos.z+1628.)<8.)outRgb=museumLight(vPos,n,m,c,outRgb);
`,
  mercadao:`
  if(abs(vPos.x+2580.)<43.&&abs(vPos.z-1422.)<41.)outRgb=marketLight(vPos,n,m,c,outRgb);
`,
  ppsma:`
  if(abs(vPos.x+2490.)<17.&&abs(vPos.z-1419.)<11.)outRgb=aircraftLight(vPos,n,m,c,outRgb);
`,
  rosario:`
  if(abs(vPos.x+479.)<13.&&abs(vPos.z+1459.)<12.)outRgb=chapelLight(vPos,n,m,c,outRgb);
`,
  socorro:`
  if(abs(vPos.x+1069.)<11.&&abs(vPos.z+1011.)<11.)outRgb=socorroLight(vPos,n,m,c,outRgb);
`,
  meubhar:`
  if(abs(p.x+16.)<14.&&abs(p.y+1518.)<14.){
    vec2 st=mat2(-.83016198,.55752227,.55752227,.83016198)*(p+vec2(12.601,1512.898));
    float width=1.-smoothstep(6.91,7.679,abs(st.x-.249));
    float tent=width*(1.-smoothstep(6.37,7.51,abs(st.y+6.652)));
    float warm=.434+.091*cos(st.x*2.6395)*cos(st.y*2.359);
    float lip=width*(1.-smoothstep(.074,1.126,abs(st.y)))*(1.-smoothstep(1.18,1.895,vPos.y));
    float spot=.14+.86*pow(.5+.5*cos((st.x-.553)*5.388),2.);
    float blue=max(0.,1.-length(vec3(.532*st.x,st.y,vPos.y-5.147)));
    outRgb+=c*(tent*warm*(1.-smoothstep(4.867,6.242,vPos.y))+lip*spot*1.99)*mix(vec3(1.199,.895,.619),vec3(.247,.221,.201),uDay);
    outRgb+=vec3(.054,.261,.572)*blue*mix(1.,.11,uDay);
  }
`,
  cabana:`
  if(abs(p.x+36.)<26.&&abs(p.y+1504.)<26.){
    vec2 st=mat2(-.75154313,.65968396,.65968396,.75154313)*(p+vec2(24.323,1502.056));
    float room=(1.-smoothstep(7.81,8.88,abs(st.x-.41)))*(1.-smoothstep(4.,6.12,abs(st.y+8.4)));
    float tent=(1.-smoothstep(6.771,8.47,abs(st.x-16.48)))*(1.-smoothstep(4.995,7.,abs(st.y+5.97)));
    float door=max(0.,1.-.177*distance(st,vec2(.17,-1.87)));
    float yard=max(0.,1.-.159*distance(st,vec2(13.26,-14.56)));
    float light=(room*.569+tent*.483+door*.637+yard*.519)*(.856+.152*cos(st.x*1.779)*cos(st.y*1.526));
    outRgb+=c*light*mix(vec3(1.28,.923,.611),vec3(.271,.231,.186),uDay)*(1.-smoothstep(4.78,7.42,vPos.y));
  }
`,
  rubao:`
  if(abs(p.x+1137.)<55.&&abs(p.y+1519.)<48.){
    vec2 st=mat2(.79473253,-.606959802,-.606959802,-.79473253)*(p+vec2(1126.45,1447.16));
    // Red concession apron in the branch photo. Preserve the service
    // lane's original walkable triangles and all neighbouring roads.
    if(m==9.&&abs(st.y-69.7)<3.9&&st.x>17.&&st.x<51.1){
      float paint=smoothstep(17.,20.2,st.x)*(1.-smoothstep(47.5,51.1,st.x));
      outRgb*=mix(vec3(1.),vec3(1.777,.771,.741),paint*(.701+.193*noise(st*.69)));
    }
    vec2 pump=mat2(.99985,-.017278,.017278,.99985)*(st-vec2(39.906,46.674));
    float roof=(1.-smoothstep(6.978,9.431,abs(pump.x)))*(1.-smoothstep(11.873,14.98,abs(pump.y)));
    vec2 a=vec2(min(abs(abs(pump.x)-5.983),abs(abs(pump.x)-1.616)),mod(pump.y+2.404,4.808)-2.404);
    float light=roof*(.511+.237*exp(-.363*dot(a,a)))*(1.-smoothstep(50.211,50.539,vPos.y));
    outRgb+=c*light*mix(vec3(1.136,1.047,.934),vec3(.224,.203,.187),uDay);
    float laundry=(1.-smoothstep(1.966,2.173,abs(st.x-9.769)))*(1.-smoothstep(3.776,4.233,abs(st.y-38.774)));
    float room=(1.-smoothstep(5.087,5.713,abs(st.y-47.717)))*(1.-smoothstep(5.713,6.068,abs(st.x-14.008)));
    float shop=laundry*(1.-smoothstep(49.347,49.498,vPos.y))+room*(1.-smoothstep(49.217,49.751,vPos.y));
    outRgb+=c*shop*(.651+.099*cos(st.x*2.527)*cos(st.y*2.339))*mix(vec3(.963,1.014,1.084),vec3(.276,.302,.315),uDay);
    float lip=exp(-.952*abs(st.y-34.913)-.327*abs(st.x-9.76));
    outRgb+=c*lip*(1.-uDay)*.612*vec3(.871,1.157,1.194)*(1.-smoothstep(50.1,50.5,vPos.y));
    float parts=(1.-smoothstep(13.899,14.38,abs(st.x-29.778)))*(1.-smoothstep(5.771,8.44,abs(st.y-83.76)));
    float lamps=.51+.161*cos((st.y-77.946)*2.567)*cos((st.x-29.778)*2.507);
    outRgb+=c*lamps*parts*(1.-smoothstep(48.63,48.99,vPos.y))*mix(vec3(1.036,1.069,1.121),vec3(.367,.352,.352),uDay);
    if(m==67.&&abs(st.y-83.3)<6.6&&abs(st.x-29.778)<14.42){
      vec2 a=abs(st-vec2(27.536,81.776));
      float d=length(max(vec2(abs(a.x-1.999)-.50,a.y-1.16),vec2(0.)));
      d=min(d,length(max(abs(st-vec2(27.923,86.66))-vec2(3.384,.51),vec2(0.))));
      d=min(d,length(max(abs(st-vec2(41.208,82.952))-vec2(.47,3.286),vec2(0.))));
      d=min(d,length(max(abs(st-vec2(36.881,81.927))-vec2(1.55,.25),vec2(0.))));
      outRgb*=1.-.42*exp(-2.53*d);
    }
    if(st.y>76.981&&st.y<77.713&&abs(st.x-29.778)<14.6)
      outRgb+=vec3(.024,.074,.311)*c*(1.-uDay)*smoothstep(48.678,49.096,vPos.y);
  }
`,
  renata:`
  if(abs(p.x+1099.1)<19.&&abs(p.y+1474.55)<19.){
    vec2 st=mat2(.783444049,-.621462325,-.621462325,-.783444049)*(p+vec2(1099.106,1474.552));
    float room=(1.-smoothstep(11.94,12.23,abs(st.x)))*smoothstep(-12.35,-12.01,st.y)*(1.-smoothstep(.045,1.129,st.y));
    room*=smoothstep(45.79,45.974,vPos.y)*(1.-smoothstep(48.794,49.085,vPos.y));
    vec2 lit=mod(st+vec2(1.6595,2.8005),vec2(3.319,3.083))-vec2(1.6595,1.5415);
    float entrance=exp(-.71*abs(st.y-.533))*(1.-smoothstep(11.968,12.922,abs(st.x)))*(1.-smoothstep(48.95,49.6,vPos.y));
    outRgb+=c*(room*(.656+.202*exp(-.784*dot(lit,lit)))+.428*entrance)*mix(vec3(.967,.904,.817),vec3(.381,.364,.367),uDay);
    if(m==67.&&room>.5){
      float d=length(max(abs(st-vec2(3.876,-7.287))-vec2(.894,.193),vec2(0.)));
      d=min(d,length(max(abs(st-vec2(3.867,-9.027))-vec2(.80,.828),vec2(0.))));
      d=min(d,min(11.551-abs(st.x),11.743+st.y));
      d=min(d,length(max(abs(st-vec2(.922,-8.42))-vec2(.398,2.876),vec2(0.))));
      vec2 seat=vec2(min(abs(8.838-st.x),abs(8.746-st.x)),abs(abs(st.y+6.83)-1.21));
      d=min(d,length(max(seat-vec2(1.141,.489),vec2(0.))));
      for(int k=0;k<4;k++){
        float s=k==0?-8.84:(k==1?-5.694:(k==2?4.091:8.669));
        d=min(d,length(max(abs(st-vec2(s,-2.626))-vec2(.86,.824),vec2(0.))));
      }
      outRgb*=1.-.439*exp(-2.976*max(d,0.));
    }
  }
`,
  martminas:`
  if(abs(p.x+1115.)<63.&&abs(p.y+1424.)<65.){
    vec2 st=mat2(.79473253,-.606959802,-.606959802,-.79473253)*(p+vec2(1126.45,1447.16));
    float side=st.y> -8.?-30.:-41.54-.534*st.y;
    float width=smoothstep(side-.47,side+.09,st.x)*(1.-smoothstep(24.23,24.7,st.x));
    float hall=width*smoothstep(-69.4,-68.91,st.y)*(1.-smoothstep(-.52,2.63,st.y));
    float ceiling=st.y> -10.76?51.39:58.20-abs(st.y+32.24)*.062;
    hall*=smoothstep(47.16,47.55,vPos.y)*(1.-smoothstep(ceiling-.12,ceiling+.19,vPos.y));
    vec2 lamps=mod(st-vec2(21.24,-11.548)+vec2(2.608,3.4485),vec2(5.216,6.897))-vec2(2.608,3.4485);
    float flux=.576+.196*exp(-.194*dot(lamps,lamps));
    float porch=exp(-.22*distance(st,vec2(-22.95,1.16)))*(1.-smoothstep(50.44,51.97,vPos.y));
    outRgb+=c*(hall*flux+.408*porch)*mix(vec3(.946,.944,.889),vec3(.308,.327,.332),uDay);
    // Contact shadows on the continuous tile floor, even in the shaded hall.
    if(m==67.){
      float i=clamp(floor((st.x+20.46)/5.223+.5),0.,7.);
      float row=abs(st.x+20.46-5.223*i);
      float front=i<2.?28.32:16.213;
      float end=i<1.?35.16:(i<2.?44.06:(i<3.?52.734:(i<4.?60.525:62.936)));
      float edge=max(st.y+front,-st.y-end);
      if(i>=2.)edge=max(edge,2.184-abs(st.y+34.4455));
      float gap=length(max(vec2(row-.76,edge),vec2(0.)));
      vec2 till=vec2(12.492-3.374*clamp(floor((12.492-st.x)/3.374+.5),0.,7.),-7.493);
      gap=min(gap,length(max(abs(st-till)-vec2(.482,1.825),vec2(0.))));
      vec2 bin=vec2(-20.412+5.24*clamp(floor((st.x+20.412)/5.24+.5),-1.,1.),-17.473);
      if(st.y< -20.04&&bin.x> -24.)bin.y=-22.605;
      gap=min(gap,length(max(abs(st-bin)-vec2(.869,1.87),vec2(0.))));
      outRgb*=.441+.559*(1.-exp(-gap*2.17));
    }
    float face=st.x< -25.?2.24:-.33;
    float wash=exp(-.22*abs(57.-vPos.y)-1.56*abs(st.y-face))*smoothstep(51.91,53.,vPos.y);
    outRgb+=c*wash*(1.-uDay)*(.262+.095*cos(st.x*1.54));
  }
`,
  hotellund:`
  if(abs(p.x+1616.95)<16.&&abs(p.y-440.75)<18.){
    vec2 st=mat2(-.2465813611,-.969122094,-.969122094,.2465813611)*(p+vec2(1616.95,-440.75));
    float inside=smoothstep(-9.347,-9.101,st.y)*(1.-smoothstep(-.134,.116,st.y));
    float flight=(1.-smoothstep(.782,.858,abs(st.x-2.497)))*smoothstep(-7.475,-7.246,st.y);
    float floor2=smoothstep(21.749,21.929,vPos.y);
    float room=(1.-smoothstep(8.473,8.653,abs(st.x)))*(1.-smoothstep(24.819,24.954,vPos.y));
    room*=inside*max(flight,floor2);
    vec2 lamp=mod(st+vec2(.26,3.512),vec2(3.94,3.196))-vec2(1.97,1.598);
    float sunlit=exp(-.59*abs(st.y))*(1.-flight)*uDay;
    float light=room*(.69+.191*exp(-.568*dot(lamp,lamp))+.497*sunlit);
    outRgb+=c*light*mix(vec3(.944,.866,.77),vec3(.436,.421,.409),uDay);
    if(m==67.&&room>.4&&vPos.y<22.022){
      vec2 offset=abs(st-vec2(-4.626,-1.115-1.878*clamp(floor((-st.y-.18)/1.878),0.,2.)));
      float gap=length(max(offset-vec2(.939,.426),vec2(0.)));
      gap=min(gap,length(max(abs(st-vec2(-.56,-2.998))-vec2(1.567,.269),vec2(0.))));
      gap=min(gap,length(max(abs(st-vec2(-1.842,-1.995))-vec2(.288,.751),vec2(0.))));
      gap=min(gap,length(max(abs(st-vec2(4.016,-3.663))-vec2(.461,.931),vec2(0.))));
      gap=min(gap,length(max(abs(st-vec2(7.873,-3.422))-vec2(.461,.931),vec2(0.))));
      gap=min(gap,min(8.359-abs(st.x),9.001+st.y));
      outRgb*=1.-.527*exp(-3.3*max(gap,0.));
    }
    float aisle=inside*(1.-smoothstep(5.201,5.441,abs(st.x+3.796)))*(1.-smoothstep(21.035,21.24,vPos.y));
    vec2 bulb=mod(st+vec2(.632,1.815),vec2(2.589,2.861))-vec2(1.2945,1.4305);
    float wash=(1.-smoothstep(12.28,13.003,abs(st.x+3.468)))*exp(-.756*abs(st.y-1.21))*(1.-smoothstep(22.749,23.12,vPos.y));
    outRgb+=c*(aisle*(.647+.186*exp(-.591*dot(bulb,bulb)))+wash*(.36+.171*cos(st.x*2.448-.692)))*mix(vec3(.883,.863,.831),vec3(.301,.301,.318),uDay);
    if(m==67.&&aisle>.47&&vPos.y<18.071){
      vec2 row=vec2(abs(abs(st.x+4.4645)-1.2895),abs(st.y+3.296));
      float gap=length(max(row-vec2(.354,1.714),vec2(0.)));
      gap=min(gap,length(max(abs(st-vec2(-3.489,-6.774))-vec2(3.177,.335),vec2(0.))));
      outRgb*=1.-.47*exp(-3.968*gap);
    }
  }
`,
  rone:`
  if(abs(p.x+594.923)<22.&&abs(p.y+2060.621)<23.){
    vec2 st=mat2(.7960427,.6052405,.6052405,-.7960427)*(p+vec2(594.923,2060.621));
    float cap=(1.-smoothstep(3.38,7.6,abs(st.x)))*(1.-smoothstep(9.55,12.057,abs(st.y)));
    vec2 bulb=vec2(abs(st.x)-2.41,mod(st.y+2.0864,4.1728)-2.0864);
    float area=(.41+.247*exp(-.511*dot(bulb,bulb)))*cap*(1.-smoothstep(14.47,14.701,vPos.y));
    area+=.327*(1.-smoothstep(11.56,13.25,abs(st.x)))*(1.-smoothstep(2.79,4.79,abs(st.y+15.11)))*(1.-smoothstep(13.57,13.93,vPos.y));
    outRgb+=c*area*mix(vec3(.914,.979,1.),vec3(.242),uDay);
    if(m==7.){
      float gap=length(max(vec2(abs(st.x)-.692,min(abs(st.y),abs(abs(st.y)-6.736))-1.903),vec2(0.)));
      outRgb*=1.-.428*exp(-3.318*gap);
    }
  }
`,
  rancho:`
  if(abs(p.x+1631.33)<15.&&abs(p.y-460.53)<15.){
    vec2 st=mat2(.425653682,-.904886149,-.904886149,-.425653682)*(p+vec2(1631.33,-460.53));
    float cap=(1.-smoothstep(5.79,9.81,abs(st.x)))*(1.-smoothstep(6.88,10.27,abs(st.y)));
    vec2 bulb=vec2(mod(st.x,3.459)-1.7295,mod(st.y+2.649,5.02)-2.51);
    float aura=(.446+.293*exp(-.634*dot(bulb,bulb)))*cap*(1.-smoothstep(22.49,22.957,vPos.y));
    outRgb+=c*aura*mix(vec3(.956,.939,.862),vec3(.231,.232,.239),uDay);
    if(m==7.){
      float row=abs(abs(st.y+.402)-3.189);
      float ledge=length(max(vec2(abs(st.x)-5.202,row),vec2(0.)));
      outRgb*=1.-.496*exp(-3.*max(ledge-.625,0.));
    }
  }
`,
  preferido:`
  if(abs(p.x+1623.6)<24.&&abs(p.y+482.17)<48.){
    vec2 st=mat2(.98891243,-.14849984,-.14849984,-.98891243)*(p+vec2(1623.6,482.17));
    float ceiling=1.-smoothstep(32.58,32.79,vPos.y);
    float coverage=(1.-smoothstep(4.18,7.48,abs(st.x)))*(1.-smoothstep(13.61,17.88,abs(st.y)));
    vec2 bulbs=vec2(abs(st.x)-2.374,mod(st.y,4.72)-2.36);
    float spill=(.454+.285*exp(-.283*dot(bulbs,bulbs)))*coverage*ceiling;
    float shop=(1.-smoothstep(5.79,6.39,abs(st.x)))*(1.-smoothstep(3.78,6.93,abs(st.y+32.6)));
    float lime=exp(-.767*abs(abs(st.y)-14.72)-.64*abs(vPos.y-32.62))*(1.-smoothstep(4.48,6.37,abs(st.x)));
    outRgb+=c*(spill+shop*.674*(1.-smoothstep(30.54,30.85,vPos.y)))*mix(vec3(1.134,1.13,.953),vec3(.241,.257,.211),uDay);
    outRgb+=vec3(.054,.239,.024)*lime*(1.-uDay);
  }
`,
  nabrasa:`
  if(abs(p.x+71.)<25.&&abs(p.y+1461.)<26.){
    vec2 st=mat2(-.70710678,.70710678,.70710678,.70710678)*(p+vec2(64.324,1454.687));
    float room=(1.-smoothstep(9.66,10.37,abs(st.x)))*(1.-smoothstep(5.42,7.18,abs(st.y+13.94)));
    float patio=(1.-smoothstep(14.48,16.21,abs(st.x+2.84)))*(1.-smoothstep(3.716,6.37,abs(st.y+4.116)));
    float beam=room*(.63+.112*cos(st.x*1.345)*cos((st.y+11.825)*1.468));
    beam+=patio*(.404+.099*cos(st.x*1.47)*cos(st.y*1.453))*(1.-smoothstep(3.76,5.3,vPos.y));
    outRgb+=c*beam*mix(vec3(1.158,.957,.735),vec3(.281,.264,.244),uDay)*(.834+.166*max(n.y,0.))*(1.-smoothstep(5.48,6.57,vPos.y));
  }
`,
  donbiondini:`
  if(abs(p.x+78.)<23.&&abs(p.y+1487.)<23.){
    vec2 st=mat2(.60868185,.7934144,.7934144,-.60868185)*(p+vec2(70.525,1492.284));
    float hall=(1.-smoothstep(8.5,9.34,abs(st.x-1.18)))*(1.-smoothstep(8.,9.16,abs(st.y+8.24)));
    float pool=.493+.119*cos(1.75*st.x+.92)*cos(1.77*st.y+2.72);
    float fascia=(1.-smoothstep(.18,1.23,abs(st.y)))*(1.-smoothstep(3.41,4.166,abs(st.x+3.91)));
    float spots=.76+.24*cos(5.1628*(st.x+.853));
    float light=hall*pool*(1.-smoothstep(6.01,8.31,vPos.y));
    outRgb+=c*light*mix(vec3(1.17,.716,.398),vec3(.294,.249,.216),uDay)*(.77+.23*max(n.y,0.));
    outRgb+=c*fascia*spots*mix(.815,.138,uDay)*smoothstep(2.69,4.92,vPos.y)*(1.-smoothstep(5.23,5.53,vPos.y))*vec3(.787,.867,1.);
    float backWall=(1.-smoothstep(.33,1.7,abs(st.y+16.68)))*(1.-smoothstep(5.95,6.46,vPos.y));
    outRgb+=c*backWall*(.342+.061*cos(3.927*(st.x-7.059)))*vec3(1.21,1.,.82);
    // Diffuse contact under the rows of chairs and tables.
    if(m==39.&&n.y>.8&&vPos.y<3.237&&st.y<0.){
      vec2 low=vec2(min(abs(st.x+.412),abs(st.x-4.527-2.04*clamp(round((st.x-4.527)/2.04),0.,2.))),
                    min(abs(st.y+1.394),abs(st.y+3.719)));
      vec2 high=vec2(min(min(abs(st.x+5.235)-1.009,abs(st.x+.52)),abs(st.x-4.712-2.035*clamp(round((st.x-4.712)/2.035),0.,2.))),
                     min(abs(st.y+8.369),abs(st.y+11.244)));
      vec2 u=(st.y< -6.?high:low)*vec2(1.478,.984);
      outRgb*=1.-.53*exp(-dot(u,u)*2.5);
    }
  }
`,
  rodoviaria:`
  if(abs(p.x+1047.43)<42.&&abs(p.y+1480.57)<42.){
    vec2 st=mat2(.98928459,-.146,-.146,-.98928459)*(p+vec2(1047.43,1480.57));
    vec2 hall=abs(st-vec2(2.5,-3.));
    vec2 wing=abs(mat2(.866,-.5,.5,.866)*(st-vec2(11.6,21.3)));
    vec2 bus=abs(st-vec2(11.676,-9.493));
    float bay=(1.-smoothstep(7.,13.,hall.x))*(1.-smoothstep(16.,25.,hall.y));
    float wait=(1.-smoothstep(11.,19.,wing.x))*(1.-smoothstep(6.,12.,wing.y));
    float cabin=(1.-smoothstep(1.,1.9,bus.x))*(1.-smoothstep(5.7,6.9,bus.y));
    float roof=1.-smoothstep(45.84,47.49,vPos.y);
    float rows=.55+.125*cos(.979*hall.x)*cos(.693*st.y+1.845);
    float wash=max(bay,wait)*rows*mix(1.,.18,uDay);
    float led=cabin*(.461+.117*cos(2.938*bus.y))*mix(1.,.182,uDay);
    outRgb+=roof*c*(wash*vec3(.991,.986,.966)+led*vec3(.903,.982,1.))*(.634+.366*max(n.y,0.));
    if(m==9.)outRgb*=1.-.66*(1.-smoothstep(.73,1.73,bus.x))*(1.-smoothstep(4.9,6.37,bus.y));
  }
`,
  ninho:`
  if(uDay<.995&&abs(p.x-534.)<45.&&abs(p.y+2097.)<45.){
    vec2 q=mat2(.781575977,-.623810061,-.623810061,-.781575977)*(p-vec2(534.065,-2097.006));
    float fall=(1.-smoothstep(31.,42.,length(q)))*(1.-smoothstep(39.,45.,vPos.y));
    float flood=.55+.11*cos(.429*q.x)*cos(.26*q.y)+.113*cos(.266*q.x+.429*q.y);
    vec2 entry=abs(mat2(.718126,.695913,-.695913,.718126)*(q+vec2(16.92,16.69)));
    float warm=(1.-smoothstep(2.85,6.,entry.x))*(1.-smoothstep(5.,12.7,entry.y));
    outRgb+=fall*c*(1.-uDay)*(.61+.39*max(n.y,0.))*
      mix(flood*vec3(.933,.985,1.),vec3(.812,.657,.498),warm);
  }
`,
  areiao:`
  if(uDay<.995&&abs(p.x-115.)<98.&&abs(p.y+573.)<123.){
    vec2 st=mat2(2.,1.,1.,-2.)*(p-vec2(122.06,-591.2))*.4472135955;
    vec2 soccer=abs(st-vec2(.125,.155)),volley=abs(st-vec2(4.07,-51.485));
    vec2 small=abs(st-vec2(9.91,-89.73));
    float wash=(1.-smoothstep(10.,22.,soccer.x))*(1.-smoothstep(17.,27.,soccer.y));
    wash+=(1.-smoothstep(7.,17.,volley.x))*(1.-smoothstep(10.,21.,volley.y));
    wash+=(1.-smoothstep(4.,13.,small.x))*(1.-smoothstep(19.,28.,small.y));
    float drop=1.-smoothstep(5.4,9.,vPos.y);
    float lamps=.582+.157*sin(st.y*.482)*sin(st.x*.3);
    vec2 gate=abs(st-vec2(6.25,-29.287));
    float amber=(1.-smoothstep(10.,17.,gate.x))*(1.-smoothstep(2.,6.8,gate.y))*.59;
    amber+=1.-smoothstep(3.,12.,length(st-vec2(-7.206,44.172)));
    outRgb+=c*drop*(1.-uDay)*(vec3(.912,.961,1.)*wash*lamps*(.524+.476*max(n.y,0.))+
      vec3(1.,.772,.451)*amber);
  }
`,
  fluminense:`
  if(uDay<.995&&abs(p.x-740.146)<87.&&abs(p.y+186.495)<81.){
    vec2 st=mat2(.93440593,-.35621,-.35621,-.93440593)*(p-vec2(740.146,-186.495));
    vec2 q=abs(st);
    float turf=(1.-smoothstep(46.,54.,q.x))*(1.-smoothstep(33.,43.,q.y));
    float wash=.59+.18*cos((st.x+.8)*.168)+.171*smoothstep(3.,29.,q.y);
    vec2 court=abs(st-vec2(61.,-31.));
    float sand=(1.-smoothstep(9.,13.,court.x))*(1.-smoothstep(7.,11.,court.y));
    vec2 lounge=abs(st-vec2(-12.,43.));
    vec2 hall=abs(st-vec2(57.78,-7.));
    float indoor=(1.-smoothstep(9.6,12.8,lounge.x))*(1.-smoothstep(3.,5.1,lounge.y));
    indoor+=.93*(1.-smoothstep(5.5,8.1,hall.x))*(1.-smoothstep(8.,11.,hall.y));
    float gate=1.-smoothstep(2.,10.,length(st-vec2(59.,9.5)));
    float drop=1.-smoothstep(22.,28.,vPos.y);
    outRgb+=c*(1.-uDay)*drop*(.531+.469*max(n.y,0.))*(
      vec3(.921,.982,1.)*(turf*wash+.53*sand)+vec3(.993,.819,.631)*(.644*indoor+.65*gate));
  }
`,
  estadio:`
  if(uDay<.995&&abs(vPos.x+767.16)<86.&&abs(vPos.z+1664.38)<88.){
    vec2 st=mat2(.7889,-.61452159,-.61452159,-.7889)*(vPos.xz+vec2(767.16,1664.38));
    vec2 pitch=abs(st+vec2(1.35,1.8));
    float outer=(1.-smoothstep(30.,39.,pitch.x))*(1.-smoothstep(46.,58.,pitch.y));
    float wash=.54+.29*smoothstep(2.,28.,pitch.x)+.09*cos(pitch.y*.172);
    vec2 court=abs(st-vec2(52.04,-31.815));
    float side=(1.-smoothstep(8.,12.4,court.x))*(1.-smoothstep(17.,24.,court.y));
    float drop=1.-smoothstep(38.,48.,vPos.y);
    outRgb+=c*vec3(.933,.976,1.)*(1.-uDay)*drop*(outer*wash+.63*side)*(.48+.52*max(n.y,0.));
  }
  // One submerged RGB light. The central plume rises from the upper bowl,
  // overflows accelerate downwards and the landing ring spreads outwards.
`,
  niloStores:`
  if(abs(p.x+1594.)<22.&&abs(p.y-381.)<22.){
    vec2 st=mat2(.408343686,-.912828261,-.912828261,-.408343686)*(p+vec2(1606.474,-411.043));
    float y=vPos.y-17.492-.0222*st.x;
    float roof=smoothstep(18.694,19.,st.x)*(1.-smoothstep(47.842,47.987,st.x))*smoothstep(-10.31,-10.115,st.y);
    float interior=roof*(1.-smoothstep(2.04,4.68,st.y));
    float porch=roof*smoothstep(1.825,3.58,st.y)*(1.-smoothstep(4.744,6.476,st.y));
    float litFloor=smoothstep(-.36,.07,y)*(1.-smoothstep(3.084,3.58,y));
    if(m==36.){
      vec2 q=floor(vUv*23.)/23.;
      float wave=sin(12.7*q.y+1.89*sin(q.x*4.11));
      float fade=smoothstep(.007,.112,fwidth(vUv.x)+fwidth(vUv.y));
      outRgb*=mix(.262+.738*smoothstep(-.2,.13,wave),.704,fade);
      c*=.841;
    }
    float panel=.84+.149*cos(3.258*(st.y-.952));
    vec3 watt=mix(vec3(1.,.943,.869),vec3(.441,.41,.39),uDay);
    outRgb+=c*watt*(litFloor*(interior*.736*panel+porch*.39));
  }
`,
  florenca:`
  if(abs(p.x+1606.474)<29.&&abs(p.y-411.043)<29.){
    vec2 st=mat2(.408343686,-.912828261,-.912828261,-.408343686)*(p+vec2(1606.474,-411.043));
    float rear=st.x>1.37?-17.626:(st.x< -7.36?-5.058:-6.481);
    float shell=smoothstep(-18.51,-18.13,st.x)*(1.-smoothstep(18.571,18.76,st.x));
    float light=shell*smoothstep(rear-.06,rear+.129,st.y)*(1.-smoothstep(.151,3.47,st.y));
    light*=smoothstep(17.77,18.20,vPos.y)*(1.-smoothstep(21.26,21.44,vPos.y));
    vec2 tile=mod(st+vec2(st.x< -7.36?2.431:0.,2.128),vec2(2.89,2.228))-vec2(1.445,1.114);
    float spots=.571+.256*exp(-.873*dot(tile,tile));
    outRgb+=light*c*spots*mix(vec3(1.,.933,.822),vec3(.397,.394,.38),uDay);
    if(m==67.){
      float edge=min(min(18.734-st.x,st.x+18.378),st.y-rear);
      float row=abs(st.x-3.844-4.114*clamp(floor((st.x-3.844)/4.114+.5),0.,3.));
      float gap=length(max(vec2(row-.763,abs(st.y+11.294)-3.58),vec2(0.)));
      float dist=length(max(abs(st-vec2(-4.507,-3.931))-vec2(3.636,.434),vec2(0.)));
      outRgb*=.641+.359*smoothstep(-.044,.622,min(edge,min(dist,gap)));
    }
    if(st.y>.1&&vPos.y>21.12){
      float post=mod(st.x+1.055,2.11)-1.055;
      float spill=exp(-.396*post*post-.49*pow(abs(vPos.y-22.79),2.)-1.49*abs(st.y-.65));
      outRgb+=shell*(1.-uDay)*spill*c*vec3(.89,.852,.741);
    }
  }
`,
  floriano:`
  if(abs(vPos.x+516.66)<3.58&&abs(vPos.z+1640.77)<3.58){
    vec2 delta=p-vec2(-516.66,-1640.77);
    float r=length(delta),h=vPos.y-33.4471;
    vec3 led=.531+.397*cos(.35*uClock+vec3(2.8,1.,-.26));
    float night=1.-uDay;
    if(m==37.){
      float ring=abs(r-1.66),foam=smoothstep(.48,.81,vColour.r);
      float a=sin(26.*ring-5.74*uClock+1.67*noise(delta*8.));
      float fall=6.3*sqrt(max(0.,2.13-h))-uClock*9.1;
      float pour=noise(delta*27.+vec2(h>2.13?h*10.-uClock*11.:fall,0.));
      vec3 spray=mix(vColour,vec3(.95,.994,1.),pow(pour,3.))*(.724+.55*pour);
      vec3 ripple=vColour*(.96+.13*a)+vec3(.27,.326,.335)*exp(-4.7*ring);
      outRgb=mix(ripple,spray,foam)*(lit*.854+.139)+.18*pow(pour,5.);
      outRgb+=led*night*(.2+.451*foam+.42*exp(-r))*(.72+.523*pour);
    }else if(h<2.2){
      outRgb+=led*c*night*(.08+.324*exp(-.67*r))*(1.-smoothstep(3.1,3.54,r));
    }
  }
`,
  matriz:`
  if(abs(vPos.x+246.)<13.&&abs(vPos.z+1658.)<17.)outRgb=sanctuaryLight(vPos,n,m,c,outRgb);
`,
  piedade:`
  if(length(vPos.xz-vec2(-250.41,-1698.54))<2.4){
    vec3 spot=vec3(-251.16,25.88,-1699.97)-vPos;
    float hit=.313+.754*max(0.,dot(normalize(spot),n));
    float fade=1.-smoothstep(1.93,2.38,length(vPos.xz-vec2(-250.41,-1698.54)));
    float weight=(1.-uDay)*fade;
    vec3 flood=c*vec3(1.,.837,.711)*hit*.846;
    outRgb=mix(outRgb,outRgb*.577+flood,weight);
  }
`,
}
export type LightZone=keyof typeof localLights
