// The sculpture is a closed, fluted ribbon. All normals, light strips and
// interference colours are evaluated on the GPU. No external textures.
const vertex = `#version 300 es
precision highp float;
in vec2 uv;
uniform vec3 rotation;
uniform float zoom;

out vec3 vNormal;
out vec3 vPoint;

out vec2 vUV;
const float TAU=6.28318530718;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 spine(float t){
  float r=.538+.185*cos(3.*t);
  return vec3(r*cos(2.*t),r*sin(2.*t),.272*sin(3.*t));
}
vec3 shell(vec2 coords){
  float t=coords.x*TAU, v=coords.y*TAU;
  vec3 center=spine(t);
  vec3 tangent=normalize(spine(t+.002)-spine(t-.002));
  vec3 a=normalize(cross(tangent,vec3(0.,0.,1.))), b=normalize(cross(a,tangent));
  vec2 radius=vec2(.245,.139);
  float twist=.68*sin(3.*t+.25)-t;
  float bevel=1.+.009*sin(4.*v+.6*sin(3.*t));
  vec2 d=rot(twist)*(radius*vec2(cos(v),sin(v)))*bevel;
  return center+d.x*a+d.y*b;
}
vec3 turn(vec3 pos){
  pos.yz=rot(rotation.x)*pos.yz;
  pos.xz=rot(rotation.y)*pos.xz;
  pos.xy=rot(rotation.z)*pos.xy;
  return pos;
}
void main(){
  vPoint=turn(shell(uv));
  vec3 du=shell(uv+vec2(.0003,0.))-shell(uv-vec2(.0003,0.));
  vec3 dv=shell(uv+vec2(0.,.0004))-shell(uv-vec2(0.,.0004));
  vNormal=turn(normalize(cross(du,dv)));
  vUV=uv;
  float w=1.-vPoint.z*.095;
  gl_Position=vec4(zoom*vPoint.xy,-vPoint.z*.72,w);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vPoint;

in vec2 vUV;
out vec4 outColor;
uniform float lightMode;
uniform float phase;
const float TAU=6.28318530718;
float square(float x){return x*x;}
float band(float v, float w){return exp(-square(v/w));}
float peak(float v, float w){return 1./(1.+square(v/w));}
vec3 studio(vec3 r, vec3 p){
  r=normalize(r+p*.38);
  float a=r.y+.38*r.x-.12*r.z;
  float b=r.x-.34*r.y+.28*r.z;
  float c=r.z+.26*r.x-.45*r.y;
  vec3 l=vec3(.01,.024,.075);
  l+=vec3(.17,.32,.81)*band(a-.37,.39);
  l+=vec3(.73,.86,1.)*(band(a-.61,.108)+.63*peak(a-.80,.017));
  l+=vec3(.51,.61,1.)*.6*band(b+.78,.14);
  l+=vec3(.76,.87,1.)*1.08*peak(b+.72,.032);
  l+=vec3(.32,.32,.93)*band(a+.75,.16);
  l+=vec3(.72,.54,1.)*(.76*peak(a+.71,.027)+.24*band(a+.49,.15));
  l+=vec3(.26,.52,1.)*(.93*peak(c+.51,.036)+.49*band(c+.72,.19));
  l+=vec3(.93,.92,1.)*(1.2*peak(c+.63,.009)+.63*peak(b-.24,.018)*smoothstep(.5,.91,r.z));
  return l;
}
void main(){
  vec3 n=normalize(vNormal);
  vec3 p=vPoint;
  vec3 eye=normalize(vec3(0.,0.,10.52)-p);
  if(dot(n,eye)<0.) n=-n;
  float nv=max(0.,dot(n,eye));
  float fres=pow(1.-nv,2.);
  float t=vUV.x*TAU;
  float v=vUV.y*TAU;
  float w=v+.09*sin(t*3.+.6);
  float rib=w*124.;
  float visible=1.-smoothstep(1.6,5.,fwidth(rib));
  float grain=visible*(.5+.5*cos(rib));

  vec3 r=reflect(-eye,n);
  vec3 refr=refract(-eye,n,.69);
  vec3 inner=normalize(refr+n*.36+p*.27);
  float k=dot(inner,vec3(.94,-.35,.48))+.26*sin(w*3.+phase);
  float g=dot(refr,vec3(-.5,1.,.43))+.18*cos(w*5.-.5)+p.x*.2;
  float hue=.5+.5*sin(p.x*3.-p.y*2.1+n.z*2.+k*2.+phase);
  vec3 ice=mix(vec3(.52,.31,1.),vec3(.15,.48,1.),hue);
  vec3 color=vec3(.003,.004,.011);
  color+=ice*(.54*band(k+.22,.117)+.21*band(k+.43,.054));
  color+=vec3(.91,.92,1.)*(.95*peak(k+.293,.012)+.4*peak(k+.14,.004));
  color+=vec3(.12,.085,.49)*(.56*band(g+.43,.23)+.6*peak(g+.23,.011));
  color+=ice*.49*peak(g+.5,.022);
  vec3 refl=studio(r,p);
  color+=pow(refl,vec3(2.62))*(.55+.8*fres);
  float fibre=pow(grain,8.)*.42+.046*grain;
  float grooves=sin(w*4.+.22*sin(t*3.));
  color*=.48+.45*grooves+.07*grain;
  float lens=dot(r,vec3(-.1,.93,-.23))+.1*r.x;
  float caustic=cos(v*3.+sin(2.*t+.2))*.1+dot(r, vec3(.03,.13,.42));
  float rim=peak(abs(caustic)-.34,.004);
  color+=vec3(.58,.76,1.)*(rim*.13+peak(lens-.34,.006)*.17);
  color+=vec3(.94,.86,1.)*(band(lens+.55,.2)*.21+peak(lens+.46,.027)*.57)*smoothstep(.5,.9,nv);
  color+=vec3(.98,.68,.5)*(.12*peak(k+.299,.008)+.063*band(g+.24,.012));
  color+=vec3(.44,.68,1.)*pow(max(0.,dot(n,normalize(vec3(-.17,.4,.42)))),15.)*.54;
  color+=vec3(.96,.95,1.)*pow(max(0.,dot(n,normalize(vec3(-.18,.38,.47)))),95.);
  color+=fibre*(.07+.48*smoothstep(.45,.98,cos(w*5.+.8)))*mix(ice,vec3(1.),.52);
  color+=vec3(.12,.49,1.)*peak(abs(grooves)-.88,.012)*.21;
  float ao=smoothstep(-.39,.39,p.z+.19*length(p.xy));
  color*=.12+.88*ao;
  color+=fres*(.29*ice+.15*refl);
  color+=vec3(.84,.84,1.)*peak(nv,.064)*.88;
  float rimLine=(.58*peak(nv-.19,.017)+.3*peak(nv-.27,.014))*(.67+.33*sin(t*11.+v));
  color+=vec3(.66,.8,1.)*rimLine;
  color+=ice*.38*band(nv-.26,.17);
  color+=vec3(.48,.63,1.)*pow(grain,7.)*.42*band(nv-.69,.2);
  color+=vec3(.89,.95,1.)*peak(1.-dot(n,normalize(vec3(-.39,.57,.45))),.018);
  color+=lightMode*(vec3(.18,.21,.36)*fres+vec3(.06,.095,.19))*(1.-color);
  color=1.-exp(-max(color,vec3(.0005))*1.68);
  outColor=vec4(pow(color,vec3(.89,.85,.76)),1.);
}`;

function shader(gl, type, source) {
  const id = gl.createShader(type);
  gl.shaderSource(id, source);
  gl.compileShader(id);
  if (!gl.getShaderParameter(id, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(id));
  return id;
}

function geometry(gl, program, count = 336, rings = 112) {
  const vertices = new Float32Array((count + 1) * (rings + 1) * 2);
  const indices = new Uint16Array(count * rings * 6);
  let pos = 0, idx = 0;
  for (let i = 0; i <= count; i++) {
    for (let j = 0; j <= rings; j++) {
      vertices[pos++] = i / count;
      vertices[pos++] = j / rings;
      if (i === count || j === rings) continue;
      const a = i * (rings + 1) + j, b = a + rings + 1;
      indices[idx++] = a;
      indices[idx++] = b;
      indices[idx++] = a + 1;
      indices[idx++] = b;
      indices[idx++] = b + 1;
      indices[idx++] = a + 1;
    }
  }
  const id = gl.getAttribLocation(program, 'uv');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(id);
  gl.vertexAttribPointer(id, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  return indices.length;
}

export function sculpture(canvas, compact = false) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  const u = name => gl.getUniformLocation(program, name);
  const rotation = u('rotation'), mode = u('lightMode'), phase = u('phase'), zoom = u('zoom');
  const size = compact ? geometry(gl, program, 192, 80) : geometry(gl, program);
  return ({ x = 0, y = 0, z = 0, light = false, time = 0, scale = 1 }) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(rotation, x, y, z);
    gl.uniform1f(mode, light ? 1 : 0);
    gl.uniform1f(phase, time);
    gl.uniform1f(zoom, scale);
    gl.drawElements(gl.TRIANGLES, size, gl.UNSIGNED_SHORT, 0);
  };
}
