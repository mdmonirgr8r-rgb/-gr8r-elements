/** The drawing code of all gradients. One scene for every collection. Time only enters as whole turns, so each of them closes into a loop without a seam. */
export const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const HEAD = `precision highp float;
uniform vec2 R;uniform float T,S,G,L;uniform vec3 C[5];uniform vec4 K,V;
#define TAU 6.2831853
float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float cy(vec2 i,vec2 f){float r=ha(i+.137),a=TAU*(r+T*(r>.5?1.:-1.));return dot(vec2(cos(a),sin(a)),f);}
float no(vec2 p){p+=S*7.31;vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(cy(i,f),cy(i+vec2(1,0),f-vec2(1,0)),u.x),mix(cy(i+vec2(0,1),f-vec2(0,1)),cy(i+1.,f-1.),u.x),u.y);}
float fb(vec2 p){float v=0.,a=.6;for(int i=0;i<4;i++){v+=a*no(p);p=ro(.6)*p*1.95+3.1;a*=.5;}return v;}
vec3 lin(vec3 c){float l=c.x+.3963*c.y+.2158*c.z,m=c.x-.1056*c.y-.0639*c.z,s=c.x-.0895*c.y-1.2915*c.z;l*=l*l;m*=m*m;s*=s*s;return vec3(4.0767*l-3.3077*m+.231*s,-1.2685*l+2.6098*m-.3413*s,-.0042*l-.7034*m+1.7076*s);}
vec3 lab(float x){x=clamp(x,0.,1.)*4.;vec3 c=mix(C[0],C[1],smoothstep(0.,1.,x));c=mix(c,C[2],smoothstep(1.,2.,x));c=mix(c,C[3],smoothstep(2.,3.,x));return mix(c,C[4],smoothstep(3.,4.,x));}
vec3 pal(float x){return max(lin(lab(x)),0.);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
vec2 warp(vec2 p,float k){return p+k*K.y*vec2(no(p*.9+11.3),no(p*.9+4.7));}
`;
const TAIL = `
void main(){vec2 u=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);p=ro(K.z)*p*K.x;vec3 c=scene(p,u)*L;
c=c/(1.+max(vec3(0.),c-.82)*.55);c=pow(clamp(c,0.,1.),vec3(1./2.2));
float g=ha(gl_FragCoord.xy*.731+fract(floor(T*96.)*.618)*61.7)-.5;c+=g*(G*.24*(.35+.65*(1.-abs(2.*dot(c,vec3(.333))-1.)))+.006);gl_FragColor=vec4(c,1.);}`;
/** p: centered, turned and scaled. u: 0 to 1 over the picture. V: four numbers of their own for each scene. */
export const SCENES = {
  satin: `float H(vec2 p){vec2 q=warp(p,.9);float a=q.x*1.3+q.y*.55+no(q*1.1)*1.5;return sin(a*V.x*1.45)*.42+sin(a*V.x*.6+1.7+no(q*.7)*2.)*.42+.1*sin(a*V.x*4.1+no(q*1.6)*3.);}
vec3 scene(vec2 p,vec2 u){float e=.012,h=H(p);vec2 d=vec2(H(p+vec2(e,0))-h,H(p+vec2(0,e))-h)/e;vec3 n=normalize(vec3(-d*V.y,1.));float l=max(0.,dot(n,normalize(vec3(-.55,.6,.62)))),r=pow(max(0.,dot(n,normalize(vec3(-.3,.45,.9)))),V.z*30.);
return pal(.06+l*.62+h*.16)*(.35+.8*l)+pal(1.)*r*.42;}`,
  drape: `vec3 scene(vec2 p,vec2 u){float y=p.y,b=no(vec2(p.x*.8,y*.5))*1.5*K.y,x=p.x*V.x*1.5+b+no(vec2(p.x*2.1,3.+y*.4))*.8,f=.5+.5*sin(x*TAU),g=.5+.5*sin(x*TAU*3.+2.*no(vec2(p.x*2.,8.))),h=.5+.5*sin(x*TAU*.5+1.);
float e=V.y-.5+.2*no(vec2(p.x*1.4,2.))+.1*f,d=y-e,w=d>0.?.3+.5*V.z:.16+.2*V.z,lit=exp(-d*d/(w*w));float fold=mix(.12,1.,f*f*(3.-2.*f))*mix(.72,1.,g)*mix(.7,1.,h),a=lit*fold;vec3 k=pal(a*1.02)*(.16+a*1.2);return k+pal(.45)*lit*.07+pal(1.)*pow(f*g,7.)*lit*lit*.3;}`,
  daybreak: `vec3 scene(vec2 p,vec2 u){float r=V.x;vec2 q=p-vec2(V.y,-r+V.z);float d=length(q)-r,a=atan(q.x,q.y),e=ss(.5,0.,abs(d)/r);float n=.5+.5*no(vec2(p.x*1.6,d*2.5+4.));float z=.5+.5*sin(a*V.w+.9*sin(TAU*T)*.4+no(p*.8)*1.1*e),sd=mix(.12,1.,z*z);
float up=step(0.,d),o=exp(-max(d,0.)*(6.5-3.6*z))*up,w=exp(-max(d,0.)*(2.3-.7*z))*up,i=exp(min(d,0.)*(17.-8.*z)*(1.3-.6*n))*(1.-up),rim=exp(-abs(d)*(d>0.?70.:190.));vec3 k=pal(.03)*.5+pal(.16+w*.4*sd)*w*sd*.62;k+=pal(.3+o*.55*sd)*o*sd*.95+pal(.2+i*.62)*i*sd*.8;return k+pal(1.)*rim*(.1+sd*1.25);}`,
  shaft: `vec3 scene(vec2 p,vec2 u){vec2 s=vec2(V.x,V.y);vec2 q=p-s;float a=atan(q.y,q.x),r=length(q);float b=0.;for(int i=0;i<5;i++){float f=float(i),c=V.z+(f-2.)*.21+.09*sin(TAU*T+f*2.4)+ha(vec2(f,S))*.16,w=.035+.075*ha(vec2(S,f+3.));float d=mod(a-c+TAU*.5,TAU)-TAU*.5;b+=exp(-d*d/(w*w*(1.+.35*sin(TAU*T+f))))*(.42+.4*ha(vec2(f,S+2.)));}
float m=.72+.56*fb(p*1.7*K.y+vec2(3.));float v=b*m*exp(-r*V.w)*1.5+exp(-r*2.3)*.75;return pal(v*.72)*(.1+v*1.05)+pal(.35)*.05;}`,
  reeded: `vec3 scene(vec2 p,vec2 u){float n=V.x,x=p.x*n,i=floor(x),f=x-i-.5;vec2 q=p;q.x+=f*V.y*(1.-.25*f*f);q.x+=.02*sin(i*1.7);float a=0.;for(int k=0;k<4;k++){float j=float(k),h=ha(vec2(j,S)),g=ha(vec2(S+4.,j));vec2 c=vec2((h-.5)*2.,(g-.5)*1.25)+.2*K.y*vec2(cos(TAU*(T+h)),sin(TAU*(T*(g>.5?1.:-1.)+g)));vec2 d=(q-c)*vec2(1.,.75);a+=exp(-dot(d,d)*(4.2+4.*h))*(.5+.5*g);}
a=a/(1.+a*.62);float e=ss(.5,.34,abs(f)),s=pow(max(0.,1.-abs(f+.27)*5.),3.);return pal(a*1.02)*(.3+a*.72)*mix(.42,1.,e)*(1.-.16*f)+pal(1.)*s*a*.2;}`,
  drift: `vec3 scene(vec2 p,vec2 u){vec2 q=warp(p,1.3);q=warp(q*1.05+2.,.9);float a=ss(-.55,.62,no(q*V.x)),b=ss(-.5,.55,no(q*V.x*.85+9.4)),c=ss(-.45,.5,no(q*V.x*.7+17.));vec3 k=mix(C[1],C[2],a);k=mix(k,C[3],ss(.25,.95,b));k=mix(k,C[0],ss(.5,1.,c*(1.1-.45*b))*(.35+.65*V.z));k=mix(k,C[4],ss(.5,1.,(1.-c)*(.35+.75*a))*V.y*1.25);return max(lin(k),0.);}`,
  quicksilver: `float H(vec2 p){vec2 q=warp(p,1.1);return fb(q*V.x)+.5*sin(q.x*2.1+no(q*1.3)*4.);}
vec3 scene(vec2 p,vec2 u){float e=.01,h=H(p);vec2 d=vec2(H(p+vec2(e,0))-h,H(p+vec2(0,e))-h)/e;vec3 n=normalize(vec3(-d*V.y,1.)),r=reflect(vec3(0,0,-1),n);float y=r.y*.62+r.x*.3,b=ss(-.05,.06,y)*ss(.72,.1,y)+.9*ss(.52,.6,y+.12*sin(r.x*5.))*ss(.95,.66,y)+.32*ss(-.32,-.42,y)*ss(-.95,-.4,y);
float f=pow(1.-n.z,1.7);vec3 k=pal(.03+b*.84)*(.14+b*1.05);return k+pal(.62+.3*r.x)*f*V.z;}`,
  incense: `vec3 scene(vec2 p,vec2 u){vec2 q=p*V.x*vec2(1.,.8);vec2 w=vec2(no(q*.9+1.7),no(q*.9+8.2));q+=w*1.1*K.y;w=vec2(no(q*1.5+3.),no(q*1.5+12.));q+=w*.62*K.y;float a=no(q*1.15),b=no(q*2.3+w*1.2+6.),c=.5+.5*no(q*.7+2.);
float r=exp(-abs(a)*(7.-3.*c)),r2=exp(-abs(b+a*.5)*8.),d=r*.72+r2*.34*c+.3*ss(-.3,.6,a+b*.4);float m=exp(-dot((u-vec2(.5,V.z))*vec2(1.5,1.7),(u-vec2(.5,V.z))*vec2(1.5,1.7)));d*=mix(.28,1.12,m)*V.y;return pal(d*.98)*(.07+d*1.12)+pal(.3)*.05*m;}`,
  flare: `vec3 scene(vec2 p,vec2 u){vec2 q=p-vec2(V.x,V.y);float r=length(q),a=atan(q.y,q.x)/TAU;float n=V.z,s=0.;for(int i=0;i<3;i++){float f=float(i),k=n*(1.+f*1.4),x=a*k,j=floor(x),t=x-j;float z=ha(vec2(mod(j,k),S+f)),z2=ha(vec2(mod(j+1.,k),S+f));float v=mix(.5+.5*sin(TAU*(T+z)),.5+.5*sin(TAU*(T+z2)),t*t*(3.-2.*t));s+=v*(.55-.14*f);}
float g=exp(-r*V.w*1.55),b=pow(s,2.7)*exp(-r*V.w*.62)*1.1*ss(.0,.4,r),v=g*.95+b;v=v/(1.+v*.34);return pal(v*1.02)*(.06+v*1.06)+pal(1.)*exp(-r*r*60.)*.6;}`,
  isoline: `float H(vec2 p){vec2 q=warp(p,.8);return clamp((no(q*V.x)*1.05+.2*no(q*V.x*2.+4.)+.5),0.,1.)*V.y;}
vec3 scene(vec2 p,vec2 u){float h=H(p),i=floor(h),f=h-i,t=(i+.5)/V.y,g=H(p+vec2(-.022,.03)*K.x),up=max(0.,floor(g)-i);float sh=up>0.?ss(-.02,.7,fract(g)+up-1.+.12):0.;float g2=H(p+vec2(-.05,.07)*K.x);sh=max(sh*.8,.5*clamp(g2-i-1.,0.,1.));vec3 k=pal(t)*(.86+.2*f);k*=1.-sh*V.z*.72;float e=H(p+vec2(.004,-.005)*K.x);return k+pal(1.)*step(floor(e),i-1.)*.2;}`,
  screenprint: `float D(vec2 p,vec2 g,float a,float n,float v){vec2 q=ro(a)*g*n,f=fract(q)-.5;float r=sqrt(clamp(v,0.,1.))*.72;return ss(r+.07,r-.07,length(f));}
vec3 scene(vec2 p,vec2 u){vec2 q=warp(p,.85),g=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);float a=.5+.8*no(q*V.x),b=.5+.8*no(q*V.x*.75+7.),c=ss(V.z+.5,-.35,length(p-vec2(.25*cos(TAU*T),.2*sin(TAU*T)-.1)));vec3 k=pal(.04+.26*b);k=mix(k,pal(.5),D(p,g,.26,V.y,a*c*1.15));k=mix(k,pal(.74),D(p,g,1.31,V.y,(b*c-.12)*1.05));return mix(k,pal(1.),D(p,g,.78,V.y,(a*b*c*2.1-.42)));}`,
  typeset: `float bit(float n,vec2 c){c=floor(c);if(c.x<0.||c.x>4.||c.y<0.||c.y>4.)return 0.;return mod(floor(n/exp2(c.x+5.*c.y)),2.);}
vec3 scene(vec2 p,vec2 u){float n=V.x,m0=min(R.x,R.y);vec2 g=gl_FragCoord.xy/m0*n,i=floor(g),f=fract(g);vec2 c=((i+.5)/n*m0-.5*R)/m0;c=ro(K.z)*c*K.x;vec2 q=warp(c,1.2);float a=no(q*V.y*1.3),h=exp(-abs(a)*4.2)*.75+.5*ss(-.2,.7,a+.4*no(q*2.6));h*=mix(1.,1.3-length(c)*.95,V.z);h=clamp(h,0.,1.);float l=floor(h*7.99),m=0.;
if(l>6.5)m=33080895.;else if(l>5.5)m=11512810.;else if(l>4.5)m=18157905.;else if(l>3.5)m=4357252.;else if(l>2.5)m=145536.;else if(l>1.5)m=4194308.;else if(l>.5)m=4096.;
float b=bit(m,(f-.1)/.8*5.);vec3 k=pal(h*.42)*(.12+.3*h);return k+pal(.3+h*.72)*b*(.3+h*1.05);}`,
  oilslick: `float H(vec2 p){vec2 q=warp(p,1.05);q=warp(q*1.05+5.,.75);return no(q*V.x*1.5)*V.y*.62+.16*sin(q.x*3.+q.y*2.);}
vec3 scene(vec2 p,vec2 u){float e=.012,h=H(p);vec2 d=vec2(H(p+vec2(e,0))-h,H(p+vec2(0,e))-h)/e;vec3 n=normalize(vec3(-d*.42*V.w,1.));float l=max(0.,dot(n,normalize(vec3(-.45,.6,.66)))),x=h*1.25+n.x*.5+n.y*.32+.12*p.y;x=.5-.5*cos(x*TAU*.5+1.1);vec3 k=pal(x)*(.26+.92*l*l+.12*x);float y=.5+.5*sin(h*9.+n.x*5.);k+=pal(fract(x+.42))*pow(1.-n.z,1.3)*.55*y;return k+pal(1.)*pow(max(0.,dot(n,normalize(vec3(-.25,.42,.87)))),42.)*V.z*1.3;}`,
  undertow: `vec3 scene(vec2 p,vec2 u){vec3 k=pal(.02+.14*u.y);float y=p.y+.12;for(int i=0;i<7;i++){float f=float(i),z=f/6.;float w=(.34-z*.76)*V.z+.19*sin(p.x*(V.x+z*1.3)+TAU*T*(mod(f,2.)<.5?1.:-1.)+f*1.9+S)*K.y+.1*no(vec2(p.x*1.2+f*3.,f));float d=w-y;float a=ss(-.004,.006,d);vec3 c=pal(.16+z*.62+.24*exp(-d*V.y))*(.5+.75*exp(-d*V.y*.8));k=mix(k*(1.-.5*exp(-max(-d,0.)*13.)),c,a);k+=pal(1.)*exp(-abs(d)*150.)*.24*(.4+z);}return k;}`,
  ripple: `vec3 scene(vec2 p,vec2 u){vec2 q=p-vec2(V.x,V.y);q+=.07*K.y*vec2(no(p*1.4),no(p*1.4+5.));float r=length(q),x=r*V.z-T,i=floor(x),f=x-i;float a=atan(q.y,q.x),l=.5+.5*cos(a-2.2+sin(TAU*T)*.35),b=pow(f,1.7),v=exp(-r*V.w*.85);float s=b*mix(.22,1.,l)*(.25+v*1.05);vec3 k=pal(s*.95)*(.13+s*1.1);k+=pal(1.)*ss(.9,.985,f)*ss(1.,.99,f)*l*l*v*.7*ss(.03,.09,r);k+=pal(.35)*v*.16*(1.-f);return k*(.35+.65*ss(0.,.05,f))*ss(-.02,.12,r);}`,
  tessera: `vec3 scene(vec2 p,vec2 u){float n=V.x;vec2 g=(gl_FragCoord.xy-.5*R)/min(R.x,R.y)*n,i=floor(g),f=fract(g);vec2 c=ro(K.z)*(i+.5)/n*K.x;float z=ha(i+S),w=.5+.5*sin(TAU*(T+z));vec2 q=warp(c,1.);float h=.5+.75*no(q*V.y)+(c.y*V.z)+(z-.5)*.2+w*.09-.045;h=clamp(h,0.,1.);float b=ss(0.,.1,f.x)*ss(0.,.1,f.y),t=ss(.86,1.,f.y)+.55*ss(.14,0.,f.x),o=ss(.14,0.,f.y)+.6*ss(.86,1.,f.x);vec3 k=pal(h)*(.72+.42*h+.12*(f.y-f.x));return k*(1.+t*V.w)*(1.-o*.42*V.w);}`,
  droplet: `vec3 N;float F(vec3 p){float s=0.;N=vec3(0.);for(int i=0;i<6;i++){float f=float(i),a=ha(vec2(f,S)),b=ha(vec2(S,f+9.)),g=ha(vec2(a,b));vec3 c=vec3((fract(f*.618+a*.3)-.5)*2.1,(b-.5)*1.1,(g-.5)*.3)+.2*K.y*vec3(cos(TAU*(T+b)),sin(TAU*(T*(a>.5?1.:-1.)+a)),.3*sin(TAU*(T+g)));vec3 q=p-c;float l=length(q),w=exp(-15.*(l-V.x*(.5+.9*g)));s+=w;N+=w*q/l;}N=normalize(N);return -log(s)/15.;}
vec3 scene(vec2 p,vec2 u){float z=.75,d=0.,m=9.;for(int i=0;i<22;i++){d=F(vec3(p,z));m=min(m,d);if(d<.003||z<-.6)break;z-=d;}vec3 n=N;float hit=ss(.012,.002,d);float gl=.5+.5*no(p*.9);vec3 bg=pal(.03+.3*ss(-.7,.9,p.y*.8+gl*.5-.25))*(.5+.4*u.y)*(1.-.5*exp(-max(m,0.)*9.)*(1.-u.y*.5));
float fr=pow(1.-clamp(n.z,0.,1.),2.4),l=max(0.,dot(n,normalize(vec3(-.5,.7,.5)))),s=pow(max(0.,dot(n,normalize(vec3(-.32,.5,.8)))),90.),s2=ss(.86,.93,dot(n,normalize(vec3(-.55,.62,.42))))*.35,b=pow(max(0.,dot(n,normalize(vec3(.45,-.75,.3)))),3.),t=.5+.5*no(p*1.1+n.xy*.6*V.y);
vec3 k=pal(.2+.42*t+.3*l)*(.3+.62*l)+pal(.95)*fr*V.z*.9+pal(1.)*(s*1.3+s2)+pal(.72)*b*.5;return mix(bg,k,hit);}`,
} as const;
export type SceneId = keyof typeof SCENES;
export const frag = (s: SceneId) => HEAD + SCENES[s] + TAIL;
