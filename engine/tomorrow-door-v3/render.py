"""Native EGL/OpenGL ES 3 renderer of the actual Three.js geometry and animation.
No Blender, no 2D drawing, no generated frames. Uses Mesa software rasterizer if no GPU."""
import ctypes as C, os, sys, json, pathlib, subprocess, time
import numpy as np
from PIL import Image
P=pathlib.Path(__file__).resolve().parent
os.environ.setdefault('EGL_PLATFORM','surfaceless')
os.environ.setdefault('LP_NUM_THREADS','5')
E=C.CDLL('libEGL.so.1'); G=C.CDLL('libGLESv2.so.2')
I=C.c_int; U=C.c_uint; F=C.c_float; PVOID=C.c_void_p; S=C.c_char_p
def fn(lib,name,ret,args):
 f=getattr(lib,name); f.restype=ret;f.argtypes=args;return f
def egl(name,ret,*args):return fn(E,'egl'+name,ret,args)
def gl(name,ret,*args):return fn(G,'gl'+name,ret,args)
gp=egl('GetProcAddress',PVOID,S); getplatform=C.CFUNCTYPE(PVOID,U,PVOID,PVOID)(gp(b'eglGetPlatformDisplayEXT'));d=getplatform(0x31DD,None,None)
a,b=I(),I();assert egl('Initialize',U,PVOID,PVOID,PVOID)(d,C.byref(a),C.byref(b));assert egl('BindAPI',U,U)(0x30A0)
W,H=(540,960) if '--preview' in sys.argv or '--test' in sys.argv else (1080,1920)
attrs=(I*15)(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038,0,0)
cfg=PVOID();n=I();assert egl('ChooseConfig',U,PVOID,PVOID,PVOID,I,PVOID)(d,attrs,C.byref(cfg),1,C.byref(n)) and n.value
surf=egl('CreatePbufferSurface',PVOID,PVOID,PVOID,PVOID)(d,cfg,(I*5)(0x3057,W,0x3056,H,0x3038));ctx=egl('CreateContext',PVOID,PVOID,PVOID,PVOID,PVOID)(d,cfg,None,(I*3)(0x3098,3,0x3038));assert ctx and surf;assert egl('MakeCurrent',U,PVOID,PVOID,PVOID,PVOID)(d,surf,surf,ctx)
print('GL:',gl('GetString',S,U)(0x1F02).decode(),gl('GetString',S,U)(0x1F01).decode(),flush=True)
CreateShader=gl('CreateShader',U,U); ShaderSource=gl('ShaderSource',None,U,I,PVOID,PVOID);CompileShader=gl('CompileShader',None,U);GetShaderiv=gl('GetShaderiv',None,U,U,PVOID);GetShaderInfoLog=gl('GetShaderInfoLog',None,U,I,PVOID,PVOID)
CreateProgram=gl('CreateProgram',U);AttachShader=gl('AttachShader',None,U,U);LinkProgram=gl('LinkProgram',None,U);GetProgramiv=gl('GetProgramiv',None,U,U,PVOID);GetProgramInfoLog=gl('GetProgramInfoLog',None,U,I,PVOID,PVOID)
def shader(typ,src):
 v=CreateShader(typ);s=S(src.encode());ShaderSource(v,1,C.byref(s),None);CompileShader(v);ok=I();GetShaderiv(v,0x8B81,C.byref(ok));log=C.create_string_buffer(6000)
 if not ok.value:GetShaderInfoLog(v,6000,None,log);raise Exception(log.value.decode())
 return v
def program(v,f):
 p=CreateProgram();AttachShader(p,shader(0x8B31,v));AttachShader(p,shader(0x8B30,f));LinkProgram(p);ok=I();GetProgramiv(p,0x8B82,C.byref(ok))
 if not ok.value:
  log=C.create_string_buffer(6000);GetProgramInfoLog(p,6000,None,log);raise Exception(log.value.decode())
 return p
vertex="""#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 col;layout(location=3) in vec2 kindEm;
uniform mat4 model,vp,lp;out vec3 world,normal,base,local;out vec4 shadowPos;out vec2 ke;
void main(){vec4 q=model*vec4(p,1.);world=q.xyz;local=p;normal=normalize(transpose(inverse(mat3(model)))*n);base=col;ke=kindEm;shadowPos=lp*q;gl_Position=vp*q;}
"""
frag="""#version 300 es
precision highp float;
in vec3 world,normal,base,local;in vec4 shadowPos;in vec2 ke;uniform sampler2D shadowMap;uniform vec3 sun,eye;uniform float ext;out vec4 color;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float shadow(vec3 N){vec3 p=shadowPos.xyz/shadowPos.w*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;float bias=max(.00045,.0025*(1.-dot(N,sun)));float v=0.;vec2 tex=1./vec2(textureSize(shadowMap,0));for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)v+=p.z-bias<=texture(shadowMap,p.xy+vec2(float(x),float(y))*tex*1.7).r?1.:0.;return v/9.;}
void main(){vec3 N=normalize(normal),V=normalize(eye-world),B=base;float type=ke.x;
float grain=noise(world.xz*38.+world.y*27.0)-.5;
if(type==1.){float siding=1.-smoothstep(.015,.047,fract(world.y*5.5));B*=1.-.17*siding;B*=1.+grain*.036;}
if(type==2.){float w=noise(vec2(world.x*12.+world.z*7.,world.y*1.7+world.z*2.))+ .22*sin(world.x*180.+world.z*40.+noise(world.xz*7.)*13.);B*=.85+.24*w;}
if(type==4.)B*=.87+.22*noise(world.xz*8.+world.y*4.);
if(type==5.||type==6.)B*=.92+.18*noise(world.xz*31.);
if(type==7.){B*=.83+.17*smoothstep(.05,.12,fract(world.z*4.5));}
if(type==8.){B*=.96+.07*grain+.027*sin((world.x+world.y+world.z)*180.);}
float diffuse=max(dot(N,sun),0.);float sh=shadow(N);if(ext<.5)sh=.35+.65*sh;float hemi=.47+.25*(N.y*.5+.5);vec3 illum=vec3(.83,.92,1.04)*hemi+vec3(1.0,.90,.74)*diffuse*sh*(ext>.5?1.32:1.12);
vec3 halfv=normalize(sun+V);float spec=pow(max(dot(N,halfv),0.),type==3.?42.:24.)*sh*(type==3.?.19:.025);
float rim=pow(1.-max(dot(N,V),0.),3.)*.045;vec3 lamp=vec3(-.98,1.95,-2.54)-world;float lampAmt=ext<.5?max(dot(N,normalize(lamp)),0.)*.24/(.25+dot(lamp,lamp)):0.;vec3 rgb=B*(illum+lampAmt*vec3(1.,.60,.27))+spec+rim*B+base*ke.y;rgb=rgb/(1.+.20*rgb);rgb=pow(max(rgb,vec3(0.)),vec3(1./2.2));color=vec4(rgb,1.);}
"""
depthv="""#version 300 es
layout(location=0) in vec3 p;uniform mat4 model,vp;void main(){gl_Position=vp*model*vec4(p,1.);}"""
depthf="""#version 300 es
precision highp float;void main(){}"""
main=program(vertex,frag);depth=program(depthv,depthf)
GenBuffers=gl('GenBuffers',None,I,PVOID);BindBuffer=gl('BindBuffer',None,U,U);BufferData=gl('BufferData',None,U,C.c_ssize_t,PVOID,U)
GenVertexArrays=gl('GenVertexArrays',None,I,PVOID);BindVertexArray=gl('BindVertexArray',None,U);EnableVertexAttribArray=gl('EnableVertexAttribArray',None,U);VertexAttribPointer=gl('VertexAttribPointer',None,U,I,U,C.c_ubyte,I,PVOID)
vao=U();GenVertexArrays(1,C.byref(vao));BindVertexArray(vao);vbo=U();GenBuffers(1,C.byref(vbo));BindBuffer(0x8892,vbo);data=np.fromfile(P/'geometry.bin',dtype=np.float32);BufferData(0x8892,data.nbytes,data.ctypes.data,0x88E4)
for j,sz,off in [(0,3,0),(1,3,12),(2,3,24),(3,2,36)]:EnableVertexAttribArray(j);VertexAttribPointer(j,sz,0x1406,0,44,PVOID(off))
GenTextures=gl('GenTextures',None,I,PVOID);BindTexture=gl('BindTexture',None,U,U);TexImage2D=gl('TexImage2D',None,U,I,I,I,I,I,U,U,PVOID);TexParameteri=gl('TexParameteri',None,U,U,I)
tex=U();GenTextures(1,C.byref(tex));BindTexture(0x0DE1,tex);SH=1536;TexImage2D(0x0DE1,0,0x81A6,SH,SH,0,0x1902,0x1405,None)
for key,val in [(0x2801,0x2600),(0x2800,0x2600),(0x2802,0x812F),(0x2803,0x812F)]:TexParameteri(0x0DE1,key,val)
GenFramebuffers=gl('GenFramebuffers',None,I,PVOID);BindFramebuffer=gl('BindFramebuffer',None,U,U);FramebufferTexture2D=gl('FramebufferTexture2D',None,U,U,U,U,I);CheckFramebufferStatus=gl('CheckFramebufferStatus',U,U)
fbo=U();GenFramebuffers(1,C.byref(fbo));BindFramebuffer(0x8D40,fbo);FramebufferTexture2D(0x8D40,0x8D00,0x0DE1,tex,0);gl('DrawBuffers',None,I,PVOID)(1,(U*1)(0));gl('ReadBuffer',None,U)(0);assert CheckFramebufferStatus(0x8D40)==0x8CD5
BindFramebuffer(0x8D40,0)
Enable=gl('Enable',None,U);Disable=gl('Disable',None,U);Enable(0x0B71);# depth
Enable(0x0B44);gl('CullFace',None,U)(0x0405)
Viewport=gl('Viewport',None,I,I,I,I);Clear=gl('Clear',None,U);ClearColor=gl('ClearColor',None,F,F,F,F);UseProgram=gl('UseProgram',None,U);GetUniformLocation=gl('GetUniformLocation',I,U,S);UniformMatrix4fv=gl('UniformMatrix4fv',None,I,I,C.c_ubyte,PVOID);Uniform3f=gl('Uniform3f',None,I,F,F,F);Uniform1f=gl('Uniform1f',None,I,F);Uniform1i=gl('Uniform1i',None,I,I);DrawArrays=gl('DrawArrays',None,U,I,I);ReadPixels=gl('ReadPixels',None,I,I,I,I,U,U,PVOID)
def loc(prog,k):return GetUniformLocation(prog,k.encode())
def matrix(prog,k,arr):UniformMatrix4fv(loc(prog,k),1,0,(F*16)(*arr))
identity=np.eye(4,dtype=np.float32).ravel().tolist()
dat=json.load(open(P/'frames.json')); print('Geometry',len(data)//11,'vertices',flush=True)
def draw(frame,prog):
 matrix(prog,'model',identity); first,count=dat['static'][0 if frame['ext'] else 1];DrawArrays(0x0004,first,count)
 for r,m in zip(dat['dynamic'],frame['dynamic']):
  if m is not None:matrix(prog,'model',m);DrawArrays(0x0004,*r)
pixels=np.empty((H,W,4),np.uint8)
def render(f):
 frame=dat['frames'][f]
 BindFramebuffer(0x8D40,fbo);Viewport(0,0,SH,SH);Clear(0x00000100);UseProgram(depth);matrix(depth,'vp',frame['lp']);draw(frame,depth)
 BindFramebuffer(0x8D40,0);Viewport(0,0,W,H);ClearColor(.46,.64,.75,1);Clear(0x00004000|0x00000100);UseProgram(main);matrix(main,'vp',frame['vp']);matrix(main,'lp',frame['lp']);Uniform3f(loc(main,'sun'),*frame['sun']);Uniform3f(loc(main,'eye'),*frame['cam']);Uniform1f(loc(main,'ext'),float(frame['ext']));gl('ActiveTexture',None,U)(0x84C0);BindTexture(0x0DE1,tex);Uniform1i(loc(main,'shadowMap'),0);draw(frame,main)
 ReadPixels(0,0,W,H,0x1908,0x1401,pixels.ctypes.data);return pixels[::-1,:,:3].copy()
if '--test' in sys.argv:
 for f in [20,65,95,144,177,208,245,285]:Image.fromarray(render(f)).save(P/f'test_{f}.jpg',quality=94)
else:
 partial='--final-shot' in sys.argv;out=P.parent/('last_shot.mp4' if partial else 'Tomorrow_Door_V3_3D.mp4');cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate','30','-i','-','-i',str(P/'sound.wav'),'-c:v','libx264','-crf','18','-preset','veryfast','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',str(out)];pr=subprocess.Popen(cmd,stdin=subprocess.PIPE);st=time.time()
 for f in range(228 if partial else 0,len(dat['frames'])):
  im=render(f);pr.stdin.write(im.tobytes())
  if f%30==0:print(f,round(time.time()-st,1),'s',flush=True)
 pr.stdin.close();assert pr.wait()==0;print(out,flush=True)
