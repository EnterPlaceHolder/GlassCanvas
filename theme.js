// LiquidMusic — theme.js
// 1. Light/dark mode (auto follows Windows)  2. Blurred artwork backdrop  3. Accent colour from the album art.
// The colour helpers below are pure and unit-tested (tests/color.test.js); the runtime only runs inside Spotify.
// Kawarp 1.3.1 (https://github.com/better-lyrics/kawarp, MIT licence, (c) Better Lyrics), bundled as is so the theme
// stays a single file with no build step. To update: npm pack @kawarp/core, then
// npx esbuild dist/index.js --minify --format=iife --global-name=__lmK, and replace the line below.
if (typeof window !== "undefined") window.__lmKawarp = (function () {
var __lmK=(()=>{var _=Object.defineProperty;var v=Object.getOwnPropertyDescriptor;var E=Object.getOwnPropertyNames;var F=Object.prototype.hasOwnProperty;var b=(h,e)=>{for(var i in e)_(h,i,{get:e[i],enumerable:!0})},S=(h,e,i,t)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of E(e))!F.call(h,r)&&r!==i&&_(h,r,{get:()=>e[r],enumerable:!(t=v(e,r))||t.enumerable});return h};var R=h=>S(_({},"__esModule",{value:!0}),h);var O={};b(O,{Kawarp:()=>T,default:()=>C});const f={sampleWidth:128,sampleHeight:72,downsampleFactor:2,frameRate:0,smoothing:0},A=.25,I=8,c=(h,e,i,t)=>typeof h=="number"&&Number.isFinite(h)?Math.min(t,Math.max(i,h)):e,x=h=>"naturalWidth"in h?[h.naturalWidth,h.naturalHeight]:"videoWidth"in h?[h.videoWidth,h.videoHeight]:"displayWidth"in h?[h.displayWidth,h.displayHeight]:[h.width,h.height],d=`
  attribute vec2 a_position;
  attribute vec2 a_texCoord;
  varying vec2 v_texCoord;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_texCoord = a_texCoord;
  }
`,P=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform vec2 u_resolution;
  uniform float u_offset;
  varying vec2 v_texCoord;

  void main() {
    highp vec2 texelSize = 1.0 / u_resolution;
    highp vec4 color = vec4(0.0);

    color += texture2D(u_texture, v_texCoord + vec2(-u_offset, -u_offset) * texelSize);
    color += texture2D(u_texture, v_texCoord + vec2(u_offset, -u_offset) * texelSize);
    color += texture2D(u_texture, v_texCoord + vec2(-u_offset, u_offset) * texelSize);
    color += texture2D(u_texture, v_texCoord + vec2(u_offset, u_offset) * texelSize);

    gl_FragColor = color * 0.25;
  }
`,B=`
  precision highp float;
  uniform sampler2D u_texture1;
  uniform sampler2D u_texture2;
  uniform float u_blend;
  varying vec2 v_texCoord;

  void main() {
    vec4 color1 = texture2D(u_texture1, v_texCoord);
    vec4 color2 = texture2D(u_texture2, v_texCoord);
    gl_FragColor = mix(color1, color2, u_blend);
  }
`,w=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform vec3 u_tintColor;
  uniform float u_tintIntensity;
  varying vec2 v_texCoord;

  void main() {
    vec4 color = texture2D(u_texture, v_texCoord);
    float luma = dot(color.rgb, vec3(0.299, 0.587, 0.114));

    // darkMask: 1.0 for black, 0.0 for luma >= 0.5
    float darkMask = 1.0 - smoothstep(0.0, 0.5, luma);

    // Blend dark areas toward tint color
    color.rgb = mix(color.rgb, u_tintColor, darkMask * u_tintIntensity);

    gl_FragColor = color;
  }
`,y=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform float u_time;
  uniform float u_intensity;
  varying vec2 v_texCoord;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                        -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m; m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = v_texCoord;
    float t = u_time * 0.05;

    vec2 center = uv - 0.5;
    float centerWeight = 1.0 - smoothstep(0.0, 0.7, length(center));

    // Large-scale movement (slow, big blobs)
    float n1 = snoise(uv * 0.35 + vec2(t, t * 0.7));
    float n2 = snoise(uv * 0.35 + vec2(-t * 0.8, t * 0.5) + vec2(50.0, 50.0));

    // Medium-scale detail (adds organic movement)
    float n3 = snoise(uv * 0.9 + vec2(t * 1.2, -t) + vec2(100.0, 0.0));
    float n4 = snoise(uv * 0.9 + vec2(-t, t * 1.1) + vec2(0.0, 100.0));

    // Combine two octaves
    vec2 warp = vec2(
      n1 * 0.65 + n3 * 0.35,
      n2 * 0.65 + n4 * 0.35
    ) * centerWeight;

    vec2 warpedUV = uv + warp * u_intensity;
    warpedUV = clamp(warpedUV, 0.0, 1.0);

    gl_FragColor = texture2D(u_texture, warpedUV);
  }
`,U=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform float u_saturation;
  uniform float u_dithering;
  uniform float u_time;
  uniform float u_scale;
  uniform vec2 u_resolution;
  varying vec2 v_texCoord;

  highp float hash(highp vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    vec2 uv = (v_texCoord - 0.5) / u_scale + 0.5;
    uv = clamp(uv, 0.0, 1.0);

    vec4 color = texture2D(u_texture, uv);

    vec2 center = v_texCoord - 0.5;
    float vignette = 1.0 - dot(center, center) * 0.3;
    color.rgb *= vignette;

    float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    color.rgb = mix(vec3(gray), color.rgb, u_saturation);

    highp vec2 pixelPos = floor(v_texCoord * u_resolution);
    highp float noise = hash(vec3(pixelPos, floor(u_time * 60.0)));
    color.rgb += (noise - 0.5) * u_dithering;

    gl_FragColor = color;
  }
`,L=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform vec2 u_texelSize;
  varying vec2 v_texCoord;

  void main() {
    vec2 offset = u_texelSize * 0.25;
    gl_FragColor = 0.25 * (
      texture2D(u_texture, v_texCoord + vec2(-offset.x, -offset.y)) +
      texture2D(u_texture, v_texCoord + vec2(offset.x, -offset.y)) +
      texture2D(u_texture, v_texCoord + vec2(-offset.x, offset.y)) +
      texture2D(u_texture, v_texCoord + vec2(offset.x, offset.y))
    );
  }
`,D=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform sampler2D u_history;
  uniform float u_response;
  uniform float u_minStep;
  varying vec2 v_texCoord;

  void main() {
    vec4 history = texture2D(u_history, v_texCoord);
    vec4 current = texture2D(u_texture, v_texCoord);
    vec4 blended = mix(history, current, u_response);
    vec4 remaining = current - history;
    vec4 minimal = history + sign(remaining) * min(abs(remaining), vec4(u_minStep));
    gl_FragColor = mix(
      minimal,
      blended,
      step(abs(minimal - history), abs(blended - history))
    );
  }
`;class T{canvas;gl;halfFloatExt=null;halfFloatLinearExt=null;blurProgram;blendProgram;tintProgram;warpProgram;outputProgram;positionBuffer;texCoordBuffer;sourceTexture;blurFBO1;blurFBO2;currentAlbumFBO;nextAlbumFBO;warpFBO;animationId=null;lastFrameTime=0;accumulatedTime=0;isPlaying=!1;disposed=!1;isTransitioning=!1;transitionStartTime=0;_transitionDuration;_warpIntensity;_blurPasses;_animationSpeed;_targetAnimationSpeed;_saturation;_tintColor;_tintIntensity;_dithering;_scale;hasImage=!1;gl2;halfFloatRenderTargets=!1;float32RenderTargets=!1;floatLinearFiltering=!1;_highPrecisionOutput=!1;highPrecisionInputRequested;activeSourceTexture;imageSourceWidth=0;imageSourceHeight=0;videoFrameWidth=0;videoFrameHeight=0;video=null;videoLoadCount=0;shownVideoLoad=0;videoOptions={...f};videoCallbackId=null;videoUploadTexture=null;videoStages=[];videoHistory=[];videoHistoryIndex=0;hasVideoHistory=!1;videoSmoothingTarget=null;videoSmoothingTargetAt=0;videoSmoothedAt=0;videoHistoryStep=0;videoSampleSlot=Number.NEGATIVE_INFINITY;videoTargetsStale=!0;videoSourceWidth=0;videoSourceHeight=0;videoFrameTime=0;videoMediaTime=0;videoFrameShown=!1;videoFramePending=!1;retainedVideoFrame=null;samplingPrograms=null;sampleTargets=[];sampleTargetsLayout=[0,0,0];pendingSampleSize=0;samplePixelBuffer=null;pendingSample=null;attribs;uniforms;constructor(e,i={}){this.canvas=e;const t={alpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!0,powerPreference:"low-power"},r=i.highPrecisionInput||i.highPrecisionOutput?e.getContext("webgl2",t):null,s=r??e.getContext("webgl",t);if(!s)throw new Error("WebGL not supported");this.gl=s,this.gl2=r,this.highPrecisionInputRequested=!!r&&!!i.highPrecisionInput,this.halfFloatExt=s.getExtension("OES_texture_half_float"),this.halfFloatLinearExt=s.getExtension("OES_texture_half_float_linear"),r&&(this.float32RenderTargets=!!r.getExtension("EXT_color_buffer_float"),this.halfFloatRenderTargets=this.float32RenderTargets||!!r.getExtension("EXT_color_buffer_half_float"),this.floatLinearFiltering=!!r.getExtension("OES_texture_float_linear")),this._warpIntensity=i.warpIntensity??1,this._blurPasses=i.blurPasses??8,this._animationSpeed=i.animationSpeed??1,this._targetAnimationSpeed=this._animationSpeed,this._transitionDuration=i.transitionDuration??1e3,this._saturation=i.saturation??1.5,this._tintColor=i.tintColor??[.157,.157,.235],this._tintIntensity=i.tintIntensity??.15,this._dithering=i.dithering??.008,this._scale=i.scale??1,this.blurProgram=this.createProgram(d,P),this.blendProgram=this.createProgram(d,B),this.tintProgram=this.createProgram(d,w),this.warpProgram=this.createProgram(d,y),this.outputProgram=this.createProgram(d,U),this.attribs={position:s.getAttribLocation(this.blurProgram,"a_position"),texCoord:s.getAttribLocation(this.blurProgram,"a_texCoord")},this.uniforms={blur:{resolution:s.getUniformLocation(this.blurProgram,"u_resolution"),texture:s.getUniformLocation(this.blurProgram,"u_texture"),offset:s.getUniformLocation(this.blurProgram,"u_offset")},blend:{texture1:s.getUniformLocation(this.blendProgram,"u_texture1"),texture2:s.getUniformLocation(this.blendProgram,"u_texture2"),blend:s.getUniformLocation(this.blendProgram,"u_blend")},warp:{texture:s.getUniformLocation(this.warpProgram,"u_texture"),time:s.getUniformLocation(this.warpProgram,"u_time"),intensity:s.getUniformLocation(this.warpProgram,"u_intensity")},tint:{texture:s.getUniformLocation(this.tintProgram,"u_texture"),tintColor:s.getUniformLocation(this.tintProgram,"u_tintColor"),tintIntensity:s.getUniformLocation(this.tintProgram,"u_tintIntensity")},output:{texture:s.getUniformLocation(this.outputProgram,"u_texture"),saturation:s.getUniformLocation(this.outputProgram,"u_saturation"),dithering:s.getUniformLocation(this.outputProgram,"u_dithering"),time:s.getUniformLocation(this.outputProgram,"u_time"),scale:s.getUniformLocation(this.outputProgram,"u_scale"),resolution:s.getUniformLocation(this.outputProgram,"u_resolution")}},this.positionBuffer=this.createBuffer(new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1])),this.texCoordBuffer=this.createBuffer(new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1])),this.sourceTexture=this.createTexture(),this.activeSourceTexture=this.sourceTexture,this.blurFBO1=this.createFramebuffer(128,128,!0),this.blurFBO2=this.createFramebuffer(128,128,!0),this.currentAlbumFBO=this.createFramebuffer(128,128,!0),this.nextAlbumFBO=this.createFramebuffer(128,128,!0);const a=Math.max(1,e.width||640),n=Math.max(1,e.height||360);this.warpFBO=this.createFramebuffer(a,n,!0),i.highPrecisionOutput&&this.applyFloatDrawingBuffer()}get highPrecisionOutput(){return this._highPrecisionOutput}get highPrecisionInput(){return this.highPrecisionInputRequested&&this.float32RenderTargets}get warpIntensity(){return this._warpIntensity}set warpIntensity(e){this._warpIntensity=Math.max(0,Math.min(1,e))}get blurPasses(){return this._blurPasses}set blurPasses(e){const i=Math.max(0,Math.min(40,Math.floor(e)));i!==this._blurPasses&&(this._blurPasses=i,this.hasImage&&this.reblurCurrentImage())}get animationSpeed(){return this._targetAnimationSpeed}set animationSpeed(e){this._targetAnimationSpeed=Math.max(0,Math.min(16,e))}get transitionDuration(){return this._transitionDuration}set transitionDuration(e){this._transitionDuration=Math.max(0,Math.min(5e3,e))}get saturation(){return this._saturation}set saturation(e){this._saturation=Math.max(0,Math.min(3,e))}get tintColor(){return this._tintColor}set tintColor(e){const i=e.map(r=>Math.max(0,Math.min(1,r)));i.some((r,s)=>r!==this._tintColor[s])&&(this._tintColor=i,this.hasImage&&this.reblurCurrentImage())}get tintIntensity(){return this._tintIntensity}set tintIntensity(e){const i=Math.max(0,Math.min(1,e));i!==this._tintIntensity&&(this._tintIntensity=i,this.hasImage&&this.reblurCurrentImage())}get dithering(){return this._dithering}set dithering(e){this._dithering=Math.max(0,Math.min(.1,e))}get scale(){return this._scale}set scale(e){this._scale=Math.max(.01,Math.min(4,e))}setOptions(e){e.warpIntensity!==void 0&&(this.warpIntensity=e.warpIntensity),e.blurPasses!==void 0&&(this.blurPasses=e.blurPasses),e.animationSpeed!==void 0&&(this.animationSpeed=e.animationSpeed),e.transitionDuration!==void 0&&(this.transitionDuration=e.transitionDuration),e.saturation!==void 0&&(this.saturation=e.saturation),e.tintColor!==void 0&&(this.tintColor=e.tintColor),e.tintIntensity!==void 0&&(this.tintIntensity=e.tintIntensity),e.dithering!==void 0&&(this.dithering=e.dithering),e.scale!==void 0&&(this.scale=e.scale)}getOptions(){return{warpIntensity:this._warpIntensity,blurPasses:this._blurPasses,animationSpeed:this._targetAnimationSpeed,transitionDuration:this._transitionDuration,saturation:this._saturation,tintColor:this._tintColor,tintIntensity:this._tintIntensity,dithering:this._dithering,scale:this._scale}}async loadImage(e){if(!e)return;const i=this.videoLoadCount;let t=null;try{const a=await fetch(e,{mode:"cors"});if(a.ok){const n=await a.blob();t=await createImageBitmap(n)}}catch{}if(t||(t=await new Promise((a,n)=>{const o=new Image;o.crossOrigin="anonymous",o.onload=()=>a(o),o.onerror=()=>n(new Error(`Failed to load image: ${e}`)),o.src=e})),this.disposed||this.shownVideoLoad>i){"close"in t&&t.close();return}const r=!!this.video&&this.videoLoadCount!==i,s=this.gl;s.bindTexture(s.TEXTURE_2D,this.sourceTexture),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,0),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,t),[this.imageSourceWidth,this.imageSourceHeight]=x(t),"close"in t&&typeof t.close=="function"&&t.close(),this.processNewImage(this.sourceTexture,r)}loadImageElement(e){this.showImageElement(e,!1)}showImageElement(e,i){this.gl.bindTexture(this.gl.TEXTURE_2D,this.sourceTexture),this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,this.gl.RGBA,this.gl.UNSIGNED_BYTE,e),[this.imageSourceWidth,this.imageSourceHeight]=x(e),this.processNewImage(this.sourceTexture,i)}loadImageData(e,i,t){this.gl.bindTexture(this.gl.TEXTURE_2D,this.sourceTexture),this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,i,t,0,this.gl.RGBA,this.gl.UNSIGNED_BYTE,e instanceof Uint8ClampedArray?new Uint8Array(e.buffer):e),this.imageSourceWidth=i,this.imageSourceHeight=t,this.processNewImage()}loadFromImageData(e){this.loadImageData(e.data,e.width,e.height)}async loadBlob(e){const i=this.videoLoadCount,t=await createImageBitmap(e);if(this.disposed||this.shownVideoLoad>i){t.close();return}const r=!!this.video&&this.videoLoadCount!==i;this.showImageElement(t,r),t.close()}loadBase64(e){const i=e.startsWith("data:")?e:`data:image/png;base64,${e}`;return this.loadImage(i)}async loadArrayBuffer(e,i="image/png"){const t=new Blob([e],{type:i});return this.loadBlob(t)}loadGradient(e,i=135){const r=document.createElement("canvas");r.width=512,r.height=512;const s=r.getContext("2d");if(!s)return;const a=i*Math.PI/180,n=512/2-Math.cos(a)*512,o=512/2-Math.sin(a)*512,l=512/2+Math.cos(a)*512,u=512/2+Math.sin(a)*512,m=s.createLinearGradient(n,o,l,u);e.forEach((g,p)=>{m.addColorStop(p/(e.length-1),g)}),s.fillStyle=m,s.fillRect(0,0,512,512),this.loadImageElement(r)}loadVideo(e,i={}){if(this.disposed)return;if(typeof e.requestVideoFrameCallback!="function")throw new Error("Video sources require requestVideoFrameCallback");const t=this.video!==e;t&&(this.videoLoadCount++,this.unloadVideo(),this.video=e,this.videoFrameShown=!1,this.hasVideoHistory=!1,this.videoSampleSlot=Number.NEGATIVE_INFINITY);const r={sampleWidth:Math.round(c(i.sampleWidth,f.sampleWidth,1,1024)),sampleHeight:Math.round(c(i.sampleHeight,f.sampleHeight,1,1024)),downsampleFactor:c(i.downsampleFactor,f.downsampleFactor,1.25,4),frameRate:c(i.frameRate,f.frameRate,0,240),smoothing:c(i.smoothing,f.smoothing,0,1e4),onError:i.onError},s=this.videoOptions;(t||r.sampleWidth!==s.sampleWidth||r.sampleHeight!==s.sampleHeight||r.downsampleFactor!==s.downsampleFactor||r.smoothing>0!=s.smoothing>0)&&(this.videoTargetsStale=!0),this.videoOptions=r,this.requestVideoFrame(),e.readyState>=e.HAVE_CURRENT_DATA&&(t||e.paused&&this.videoTargetsStale)&&this.processVideoFrame(performance.now(),e.currentTime)}unloadVideo(){const e=this.video;e&&(this.videoCallbackId!==null&&(e.cancelVideoFrameCallback(this.videoCallbackId),this.videoCallbackId=null),e.removeEventListener("pause",this.resumeVideoCallbacks),this.video=null,this.videoFramePending=!1,this.releaseVideoTargets(),this.videoUploadTexture&&(this.gl.deleteTexture(this.videoUploadTexture),this.videoUploadTexture=null))}sampleSource(e=32){if(this.disposed||!this.hasImage)return Promise.resolve(null);const i=Math.round(c(e,32,1,128));if(this.pendingSample)return this.pendingSampleSize===i?this.pendingSample:this.pendingSample.then(()=>this.sampleSource(i));const t=this.gl,[r,s]=this.activeSourceTexture===this.sourceTexture?[this.imageSourceWidth,this.imageSourceHeight]:[this.videoFrameWidth,this.videoFrameHeight];this.prepareSampleTargets(r,s,i);let a=this.activeSourceTexture;for(const m of this.sampleTargets)this.drawDownsample(a,m),a=m.texture;const n=new Uint8Array(i*i*4),o=this.gl2;if(!o)return t.readPixels(0,0,i,i,t.RGBA,t.UNSIGNED_BYTE,n),Promise.resolve(n);this.samplePixelBuffer??=o.createBuffer(),o.bindBuffer(o.PIXEL_PACK_BUFFER,this.samplePixelBuffer),o.bufferData(o.PIXEL_PACK_BUFFER,n.byteLength,o.STREAM_READ),o.readPixels(0,0,i,i,o.RGBA,o.UNSIGNED_BYTE,0),o.bindBuffer(o.PIXEL_PACK_BUFFER,null);const l=o.fenceSync(o.SYNC_GPU_COMMANDS_COMPLETE,0);if(!l)return Promise.resolve(null);o.flush();const u=new Promise(m=>{const g=()=>{if(this.disposed){o.deleteSync(l),m(null);return}const p=o.clientWaitSync(l,0,0);if(p===o.TIMEOUT_EXPIRED){setTimeout(g,4);return}if(o.deleteSync(l),p===o.WAIT_FAILED){m(null);return}o.bindBuffer(o.PIXEL_PACK_BUFFER,this.samplePixelBuffer),o.getBufferSubData(o.PIXEL_PACK_BUFFER,0,n),o.bindBuffer(o.PIXEL_PACK_BUFFER,null),m(n)};setTimeout(g,0)}).finally(()=>{this.pendingSample=null});return this.pendingSample=u,this.pendingSampleSize=i,u}prepareSampleTargets(e,i,t){const[r,s,a]=this.sampleTargetsLayout;if(e===r&&i===s&&t===a)return;for(const l of this.sampleTargets)this.deleteFramebuffer(l);this.sampleTargets=[];let n=e,o=i;for(;n>t*2||o>t*2;)n=Math.max(t,Math.ceil(n/2)),o=Math.max(t,Math.ceil(o/2)),this.sampleTargets.push(this.createByteFramebuffer(n,o));this.sampleTargets.push(this.createByteFramebuffer(t,t)),this.sampleTargetsLayout=[e,i,t]}createByteFramebuffer(e,i){return this.gl2?this.createSizedFramebuffer(e,i,this.gl2.RGBA8):this.createFramebuffer(e,i)}requestVideoFrame(){!this.video||this.videoCallbackId!==null||(this.videoCallbackId=this.video.requestVideoFrameCallback(this.handleVideoFrame))}handleVideoFrame=(e,i)=>{this.videoCallbackId=null;const t=this.video;if(!t||this.disposed)return;if(!this.isPlaying&&!t.paused){this.videoFramePending=!0,t.addEventListener("pause",this.resumeVideoCallbacks,{once:!0});return}this.requestVideoFrame();const{frameRate:r}=this.videoOptions;if(r>0&&!t.paused){const s=1e3/r;if(e<this.videoSampleSlot+s*.75)return}this.processVideoFrame(e,i.mediaTime)};resumeVideoCallbacks=()=>{this.requestVideoFrame()};processVideoFrame(e,i){const t=this.video;if(!t||t.readyState<t.HAVE_CURRENT_DATA||t.videoWidth===0||t.videoHeight===0)return;const r=this.gl,s=e-this.videoFrameTime;try{this.prepareVideoTargets(t.videoWidth,t.videoHeight),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,this.videoUploadTexture),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,t)}catch(u){const{onError:m}=this.videoOptions;this.unloadVideo(),m?.(u);return}finally{r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1)}let a=this.videoUploadTexture;for(const u of this.videoStages)this.drawDownsample(a,u),a=u.texture;const{smoothing:n}=this.videoOptions;let o=!1;if(n>0){const u=s/1e3*t.playbackRate,m=Math.abs(i-this.videoMediaTime-u)>A;!this.hasVideoHistory||!this.videoFrameShown||!this.isPlaying||t.paused||m?(a=this.drawSmoothing(a,1),this.videoSmoothingTarget=null):(this.videoSmoothingTarget||(this.videoSmoothedAt=e),this.videoSmoothingTarget=a,this.videoSmoothingTargetAt=e,o=!0),this.hasVideoHistory=!0}else this.hasVideoHistory=!1;const{frameRate:l}=this.videoOptions;if(l>0){const u=1e3/l;this.videoSampleSlot=e-this.videoSampleSlot>u*2?e:this.videoSampleSlot+u}this.videoFrameTime=e,this.videoMediaTime=i,this.videoFrameWidth=this.videoOptions.sampleWidth,this.videoFrameHeight=this.videoOptions.sampleHeight,o||this.showVideoFrame(a)}advanceVideoSmoothing(e){const i=this.videoSmoothingTarget;if(!i)return;const{smoothing:t}=this.videoOptions,r=e-this.videoSmoothingTargetAt>=t*I,s=Math.max(0,e-this.videoSmoothedAt);this.videoSmoothedAt=e;const a=r?1:1-Math.exp(-s/t);this.activeSourceTexture=this.drawSmoothing(i,a),this.releaseRetainedVideoFrame(),this.blurSourceInto(this.nextAlbumFBO),r&&(this.videoSmoothingTarget=null)}showVideoFrame(e){this.videoFrameShown?(this.activeSourceTexture=e,this.releaseRetainedVideoFrame(),this.blurSourceInto(this.nextAlbumFBO)):(this.videoFrameShown=!0,this.shownVideoLoad=this.videoLoadCount,this.processNewImage(e),this.isPlaying||(this.isTransitioning=!1)),this.isPlaying||this.render(this.accumulatedTime)}prepareVideoTargets(e,i){if(!this.videoTargetsStale&&e===this.videoSourceWidth&&i===this.videoSourceHeight)return;this.releaseVideoTargets(),this.videoUploadTexture??=this.createTexture();const{sampleWidth:t,sampleHeight:r,downsampleFactor:s,smoothing:a}=this.videoOptions;let n=e,o=i;for(;n>t*s||o>r*s;){const l=Math.max(t,Math.ceil(n/s)),u=Math.max(r,Math.ceil(o/s));if(l===n&&u===o)break;n=l,o=u,this.videoStages.push(this.createFramebuffer(n,o,!0))}if(this.videoStages.push(this.createFramebuffer(t,r,!0)),a>0){const l=this.highPrecisionInputRequested&&this.float32RenderTargets;for(let m=0;m<2;m++)this.videoHistory.push(this.gl2&&l?this.createSizedFramebuffer(t,r,this.gl2.RGBA32F):this.createFramebuffer(t,r,!0));const u=this.gl2?this.halfFloatRenderTargets:!!(this.halfFloatExt&&this.halfFloatLinearExt);this.videoHistoryStep=l?this.float32RenderTargets?0:1/255:u?1/1024:1/255}this.hasVideoHistory=!1,this.videoSourceWidth=e,this.videoSourceHeight=i,this.videoTargetsStale=!1}releaseVideoTargets(){for(const e of[...this.videoStages,...this.videoHistory])e.texture===this.activeSourceTexture?(this.releaseRetainedVideoFrame(),this.retainedVideoFrame=e):this.deleteFramebuffer(e);this.videoStages=[],this.videoHistory=[],this.videoSmoothingTarget=null,this.videoTargetsStale=!0}releaseRetainedVideoFrame(){!this.retainedVideoFrame||this.retainedVideoFrame.texture===this.activeSourceTexture||(this.deleteFramebuffer(this.retainedVideoFrame),this.retainedVideoFrame=null)}getSamplingPrograms(){if(this.samplingPrograms)return this.samplingPrograms;const e=this.gl,i=this.createProgram(d,L),t=this.createProgram(d,D);return this.samplingPrograms={downsample:i,smoothing:t,downsampleUniforms:{texture:e.getUniformLocation(i,"u_texture"),texelSize:e.getUniformLocation(i,"u_texelSize")},smoothingUniforms:{texture:e.getUniformLocation(t,"u_texture"),history:e.getUniformLocation(t,"u_history"),response:e.getUniformLocation(t,"u_response"),minStep:e.getUniformLocation(t,"u_minStep")}},this.samplingPrograms}drawDownsample(e,i){const t=this.gl,r=this.getSamplingPrograms();t.useProgram(r.downsample),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,i.framebuffer),t.viewport(0,0,i.width,i.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,e),t.uniform1i(r.downsampleUniforms.texture,0),t.uniform2f(r.downsampleUniforms.texelSize,1/i.width,1/i.height),t.drawArrays(t.TRIANGLES,0,6)}drawSmoothing(e,i){const t=this.gl,r=this.getSamplingPrograms(),s=this.videoHistory[this.videoHistoryIndex];this.videoHistoryIndex=1-this.videoHistoryIndex;const a=this.videoHistory[this.videoHistoryIndex];return!s||!a?e:(t.useProgram(r.smoothing),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,a.framebuffer),t.viewport(0,0,a.width,a.height),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,s.texture),t.uniform1i(r.smoothingUniforms.history,1),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,e),t.uniform1i(r.smoothingUniforms.texture,0),t.uniform1f(r.smoothingUniforms.response,i),t.uniform1f(r.smoothingUniforms.minStep,this.videoHistoryStep),t.drawArrays(t.TRIANGLES,0,6),a.texture)}processNewImage(e=this.sourceTexture,i=!1){if(e===this.sourceTexture&&!i&&this.unloadVideo(),this.activeSourceTexture=e,this.releaseRetainedVideoFrame(),!this.hasImage){this.blurSourceInto(this.nextAlbumFBO),this.blurSourceInto(this.currentAlbumFBO),this.hasImage=!0,this.isTransitioning=!1;return}const t=this.currentAlbumFBO;this.currentAlbumFBO=this.nextAlbumFBO,this.nextAlbumFBO=t,this.blurSourceInto(this.nextAlbumFBO),this.isTransitioning=!0,this.transitionStartTime=performance.now()}reblurCurrentImage(){this.blurSourceInto(this.nextAlbumFBO)}blurSourceInto(e){const i=this.gl;i.useProgram(this.tintProgram),this.setupAttributes(),i.bindFramebuffer(i.FRAMEBUFFER,this.blurFBO1.framebuffer),i.viewport(0,0,128,128),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,this.activeSourceTexture),i.uniform1i(this.uniforms.tint.texture,0),i.uniform3fv(this.uniforms.tint.tintColor,this._tintColor),i.uniform1f(this.uniforms.tint.tintIntensity,this._tintIntensity),i.drawArrays(i.TRIANGLES,0,6),i.useProgram(this.blurProgram),this.setupAttributes(),i.uniform2f(this.uniforms.blur.resolution,128,128),i.uniform1i(this.uniforms.blur.texture,0);let t=this.blurFBO1,r=this.blurFBO2;for(let s=0;s<this._blurPasses;s++){i.bindFramebuffer(i.FRAMEBUFFER,r.framebuffer),i.viewport(0,0,128,128),i.bindTexture(i.TEXTURE_2D,t.texture),i.uniform1f(this.uniforms.blur.offset,s+.5),i.drawArrays(i.TRIANGLES,0,6);const a=t;t=r,r=a}i.bindFramebuffer(i.FRAMEBUFFER,e.framebuffer),i.viewport(0,0,128,128),i.bindTexture(i.TEXTURE_2D,t.texture),i.uniform1f(this.uniforms.blur.offset,0),i.drawArrays(i.TRIANGLES,0,6)}resize(){const e=Math.max(1,this.canvas.width),i=Math.max(1,this.canvas.height);(this.warpFBO.width!==e||this.warpFBO.height!==i)&&(this.warpFBO&&this.deleteFramebuffer(this.warpFBO),this.warpFBO=this.createFramebuffer(e,i,!0))}start(){this.disposed||this.isPlaying||(this.isPlaying=!0,this.lastFrameTime=performance.now(),this.video&&(this.video.removeEventListener("pause",this.resumeVideoCallbacks),this.requestVideoFrame(),this.videoFramePending&&(this.videoFramePending=!1,this.processVideoFrame(this.lastFrameTime,this.video.currentTime))),this.animationId=requestAnimationFrame(this.renderLoop))}stop(){this.isPlaying=!1,this.animationId!==null&&(cancelAnimationFrame(this.animationId),this.animationId=null)}renderFrame(e){const i=performance.now();if(e!==void 0)this.render(e,i);else{const t=(i-this.lastFrameTime)/1e3;this.lastFrameTime=i,this._animationSpeed+=(this._targetAnimationSpeed-this._animationSpeed)*.05,this.accumulatedTime+=t*this._animationSpeed,this.render(this.accumulatedTime,i)}}dispose(){if(this.disposed)return;this.disposed=!0,this.stop(),this.unloadVideo();const e=this.gl;this.retainedVideoFrame&&this.deleteFramebuffer(this.retainedVideoFrame);for(const i of this.sampleTargets)this.deleteFramebuffer(i);this.samplingPrograms&&(e.deleteProgram(this.samplingPrograms.downsample),e.deleteProgram(this.samplingPrograms.smoothing)),this.gl2?.deleteBuffer(this.samplePixelBuffer),e.deleteProgram(this.blurProgram),e.deleteProgram(this.blendProgram),e.deleteProgram(this.tintProgram),e.deleteProgram(this.warpProgram),e.deleteProgram(this.outputProgram),e.deleteBuffer(this.positionBuffer),e.deleteBuffer(this.texCoordBuffer),e.deleteTexture(this.sourceTexture),this.deleteFramebuffer(this.blurFBO1),this.deleteFramebuffer(this.blurFBO2),this.deleteFramebuffer(this.currentAlbumFBO),this.deleteFramebuffer(this.nextAlbumFBO),this.deleteFramebuffer(this.warpFBO)}renderLoop=e=>{if(!this.isPlaying)return;const i=(e-this.lastFrameTime)/1e3;this.lastFrameTime=e,this._animationSpeed+=(this._targetAnimationSpeed-this._animationSpeed)*.05,this.accumulatedTime+=i*this._animationSpeed,this.render(this.accumulatedTime,e),this.animationId=requestAnimationFrame(this.renderLoop)};render(e,i=performance.now()){if(this.disposed||!this.hasImage)return;this.advanceVideoSmoothing(i);const t=this.gl,r=Math.max(1,this.canvas.width),s=Math.max(1,this.canvas.height);(this.warpFBO.width!==r||this.warpFBO.height!==s)&&(this.deleteFramebuffer(this.warpFBO),this.warpFBO=this.createFramebuffer(r,s,!0));let a=1;if(this.isTransitioning){const o=Math.max(0,i-this.transitionStartTime);a=this._transitionDuration>0?Math.min(1,o/this._transitionDuration):1,a>=1&&(this.isTransitioning=!1)}let n;if(this.isTransitioning&&a<1){t.useProgram(this.blendProgram),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,this.blurFBO1.framebuffer),t.viewport(0,0,128,128),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.currentAlbumFBO.texture),t.uniform1i(this.uniforms.blend.texture1,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.nextAlbumFBO.texture),t.uniform1i(this.uniforms.blend.texture2,1);const o=.5-.5*Math.cos(a*Math.PI);t.uniform1f(this.uniforms.blend.blend,o),t.drawArrays(t.TRIANGLES,0,6),n=this.blurFBO1.texture}else n=this.nextAlbumFBO.texture;t.useProgram(this.warpProgram),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,this.warpFBO.framebuffer),t.viewport(0,0,r,s),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,n),t.uniform1i(this.uniforms.warp.texture,0),t.uniform1f(this.uniforms.warp.time,e),t.uniform1f(this.uniforms.warp.intensity,this._warpIntensity),t.drawArrays(t.TRIANGLES,0,6),t.useProgram(this.outputProgram),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,r,s),t.bindTexture(t.TEXTURE_2D,this.warpFBO.texture),t.uniform1i(this.uniforms.output.texture,0),t.uniform1f(this.uniforms.output.saturation,this._saturation),t.uniform1f(this.uniforms.output.dithering,this._dithering),t.uniform1f(this.uniforms.output.time,e),t.uniform1f(this.uniforms.output.scale,this._scale),t.uniform2f(this.uniforms.output.resolution,r,s),t.drawArrays(t.TRIANGLES,0,6)}setupAttributes(){const e=this.gl;e.bindBuffer(e.ARRAY_BUFFER,this.positionBuffer),e.enableVertexAttribArray(this.attribs.position),e.vertexAttribPointer(this.attribs.position,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,this.texCoordBuffer),e.enableVertexAttribArray(this.attribs.texCoord),e.vertexAttribPointer(this.attribs.texCoord,2,e.FLOAT,!1,0,0)}createShader(e,i){const t=this.gl,r=t.createShader(e);if(!r)throw new Error("Failed to create shader");if(t.shaderSource(r,this.gl2&&e===t.FRAGMENT_SHADER?`precision highp sampler2D;
${i}`:i),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS)){const s=t.getShaderInfoLog(r);throw t.deleteShader(r),new Error(`Shader compile error: ${s}`)}return r}createProgram(e,i){const t=this.gl,r=this.createShader(t.VERTEX_SHADER,e),s=this.createShader(t.FRAGMENT_SHADER,i),a=t.createProgram();if(!a)throw new Error("Failed to create program");if(t.attachShader(a,r),t.attachShader(a,s),t.linkProgram(a),!t.getProgramParameter(a,t.LINK_STATUS)){const n=t.getProgramInfoLog(a);throw t.deleteProgram(a),new Error(`Program link error: ${n}`)}return t.deleteShader(r),t.deleteShader(s),a}createBuffer(e){const i=this.gl,t=i.createBuffer();if(!t)throw new Error("Failed to create buffer");return i.bindBuffer(i.ARRAY_BUFFER,t),i.bufferData(i.ARRAY_BUFFER,e,i.STATIC_DRAW),t}createTexture(){const e=this.gl,i=e.createTexture();if(!i)throw new Error("Failed to create texture");return e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),i}createFramebuffer(e,i,t=!1){if(this.gl2)return this.createSizedFramebuffer(e,i,t&&this.halfFloatRenderTargets?this.gl2.RGBA16F:this.gl2.RGBA8);const r=this.gl,s=this.createTexture(),n=t&&this.halfFloatExt&&this.halfFloatLinearExt?this.halfFloatExt.HALF_FLOAT_OES:r.UNSIGNED_BYTE;r.texImage2D(r.TEXTURE_2D,0,r.RGBA,e,i,0,r.RGBA,n,null);const o=r.createFramebuffer();if(!o)throw new Error("Failed to create framebuffer");return r.bindFramebuffer(r.FRAMEBUFFER,o),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,s,0),{framebuffer:o,texture:s,width:e,height:i}}createSizedFramebuffer(e,i,t){const r=this.gl2,s=this.createTexture(),a=t===r.RGBA32F?r.FLOAT:t===r.RGBA16F?r.HALF_FLOAT:r.UNSIGNED_BYTE;t===r.RGBA32F&&!this.floatLinearFiltering&&(r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST)),r.texImage2D(r.TEXTURE_2D,0,t,e,i,0,r.RGBA,a,null);const n=r.createFramebuffer();if(!n)throw new Error("Failed to create framebuffer");return r.bindFramebuffer(r.FRAMEBUFFER,n),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,s,0),t!==r.RGBA8&&r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE&&(t===r.RGBA32F?this.float32RenderTargets=!1:this.halfFloatRenderTargets=!1,r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,e,i,0,r.RGBA,r.UNSIGNED_BYTE,null)),{framebuffer:n,texture:s,width:e,height:i}}applyFloatDrawingBuffer(){const e=this.gl2;!e?.drawingBufferStorage||!this.halfFloatRenderTargets||(e.drawingBufferStorage(e.RGBA16F,Math.max(1,this.canvas.width),Math.max(1,this.canvas.height)),this._highPrecisionOutput=e.drawingBufferFormat===e.RGBA16F)}deleteFramebuffer(e){this.gl.deleteFramebuffer(e.framebuffer),this.gl.deleteTexture(e.texture)}}var C=T;return R(O);})();
	return __lmK.Kawarp;
})();

(function liquidMusic() {
	"use strict";

	const FALLBACK_ACCENT = { r: 250, g: 45, b: 72 }; // Apple Music red #FA2D48
	const CONTENT_BG = { dark: { r: 22, g: 22, b: 24 }, light: { r: 255, g: 255, b: 255 } };
	const MIN_CONTRAST = 4.5;
	const ON_ACCENT_WHITE_MIN = 3; // icons and semibold text on the accent, like Apple's white-on-red
	const PREFERENCE = {
		dark: ["VIBRANT", "LIGHT_VIBRANT", "PROMINENT", "DESATURATED"],
		light: ["DARK_VIBRANT", "VIBRANT", "PROMINENT"],
	};
	const WHITE = { r: 255, g: 255, b: 255 };
	const BLACK = { r: 0, g: 0, b: 0 };
	// The translucent layers between the artwork and the text (mirror the user.css tokens)
	const SURFACES = {
		dark: {
			scrim: { rgb: BLACK, alpha: 0.45 },
			content: { rgb: { r: 22, g: 22, b: 24 }, alpha: 0.62 },
			glass: { rgb: { r: 30, g: 30, b: 32 }, alpha: 0.55 },
			label2: { rgb: { r: 235, g: 235, b: 245 }, alpha: 0.6 },
		},
		light: {
			scrim: { rgb: WHITE, alpha: 0.5 },
			content: { rgb: WHITE, alpha: 0.68 },
			glass: { rgb: { r: 250, g: 250, b: 252 }, alpha: 0.6 },
			label2: { rgb: { r: 60, g: 60, b: 67 }, alpha: 0.6 },
		},
	};
	const LIQUID_SURFACES = {
		dark: {
			scrim: { rgb: BLACK, alpha: 0.45 },
			content: { rgb: { r: 22, g: 22, b: 24 }, alpha: 0.28 },
			glass: { rgb: { r: 30, g: 30, b: 32 }, alpha: 0.24 },
			label2: { rgb: { r: 235, g: 235, b: 245 }, alpha: 0.78 },
		},
		light: {
			scrim: { rgb: WHITE, alpha: 0.5 },
			content: { rgb: WHITE, alpha: 0.36 },
			glass: { rgb: { r: 250, g: 250, b: 252 }, alpha: 0.32 },
			label2: { rgb: { r: 60, g: 60, b: 67 }, alpha: 0.78 },
		},
	};
	const MAX_SURFACE_ALPHA = 0.96;
	// Spicetify neutrals swapped at runtime in "auto" mode; must match color.ini [dark] / [light] (tested)
	const NEUTRALS = {
		dark: {
			text: "#FFFFFF", subtext: "#98989F", main: "#161618", "main-elevated": "#2C2C2E",
			highlight: "#2C2C2E", "highlight-elevated": "#3A3A3C", sidebar: "#000000", player: "#1C1C1E",
			card: "#2C2C2E", shadow: "#000000", "selected-row": "#FFFFFF", "button-disabled": "#48484A",
			"tab-active": "#3A3A3C", "notification-error": "#FF453A", misc: "#8E8E93",
		},
		light: {
			text: "#000000", subtext: "#6E6E73", main: "#FFFFFF", "main-elevated": "#F2F2F7",
			highlight: "#E5E5EA", "highlight-elevated": "#D1D1D6", sidebar: "#F2F2F7", player: "#FFFFFF",
			card: "#F2F2F7", shadow: "#000000", "selected-row": "#000000", "button-disabled": "#C7C7CC",
			"tab-active": "#E5E5EA", "notification-error": "#FF3B30", misc: "#8E8E93",
		},
	};

	// ------------------------------------------------------------------ pure helpers

	function parseColor(str) {
		if (typeof str !== "string") return null;
		const s = str.trim();
		let m = /^#([0-9a-f]{3})$/i.exec(s);
		if (m) {
			const [r, g, b] = m[1].split("").map((c) => parseInt(c + c, 16));
			return { r, g, b };
		}
		m = /^#([0-9a-f]{6})$/i.exec(s);
		if (m) {
			const n = parseInt(m[1], 16);
			return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
		}
		m = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/i.exec(s);
		if (m) {
			const [r, g, b] = m.slice(1, 4).map(Number);
			if (r <= 255 && g <= 255 && b <= 255) return { r, g, b };
		}
		return null;
	}

	function toHex({ r, g, b }) {
		return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
	}

	function relativeLuminance({ r, g, b }) {
		const lin = (v) => {
			const c = v / 255;
			return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		};
		return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
	}

	function contrastRatio(a, b) {
		const la = relativeLuminance(a);
		const lb = relativeLuminance(b);
		return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
	}

	function rgbToHsl({ r, g, b }) {
		const rn = r / 255;
		const gn = g / 255;
		const bn = b / 255;
		const max = Math.max(rn, gn, bn);
		const min = Math.min(rn, gn, bn);
		const l = (max + min) / 2;
		if (max === min) return { h: 0, s: 0, l };
		const d = max - min;
		const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		let h;
		if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
		else if (max === gn) h = (bn - rn) / d + 2;
		else h = (rn - gn) / d + 4;
		return { h: h * 60, s, l };
	}

	function hslToRgb({ h, s, l }) {
		const c = (1 - Math.abs(2 * l - 1)) * s;
		const hp = (((h % 360) + 360) % 360) / 60;
		const x = c * (1 - Math.abs((hp % 2) - 1));
		const [r1, g1, b1] =
			hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
		const m = l - c / 2;
		return { r: Math.round((r1 + m) * 255), g: Math.round((g1 + m) * 255), b: Math.round((b1 + m) * 255) };
	}

	function pickAccent(swatches, mode) {
		if (!swatches || typeof swatches !== "object") return null;
		for (const key of PREFERENCE[mode] || PREFERENCE.dark) {
			const rgb = parseColor(swatches[key]);
			if (rgb && rgbToHsl(rgb).s >= 0.15) return rgb;
		}
		return null;
	}

	function ensureContrast(rgb, bg, min) {
		const lighten = relativeLuminance(bg) < 0.5;
		let hsl = rgbToHsl(rgb);
		let out = { ...rgb };
		for (let i = 0; i < 40 && contrastRatio(out, bg) < min; i++) {
			hsl = { ...hsl, l: Math.min(1, Math.max(0, hsl.l + (lighten ? 0.025 : -0.025))) };
			out = hslToRgb(hsl);
		}
		return out;
	}

	function onAccent(rgb) {
		return contrastRatio(rgb, WHITE) >= ON_ACCENT_WHITE_MIN ? WHITE : BLACK;
	}

	function compositeOver(top, alpha, bottom) {
		const mix = (t, b) => Math.round(t * alpha + b * (1 - alpha));
		return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b) };
	}

	// The artwork's dominant colour stands in for the blurred backdrop behind the panels.
	function representativeColor(swatches) {
		if (!swatches || typeof swatches !== "object") return null;
		for (const key of ["PROMINENT", "VIBRANT", "DARK_VIBRANT", "LIGHT_VIBRANT", "DESATURATED"]) {
			const rgb = parseColor(swatches[key]);
			if (rgb) return rgb;
		}
		return null;
	}

	// Secondary text must stay as readable as on the opaque reference surface: 4.5:1 in dark mode; in light mode
	// Apple's own secondary label only reaches ~3.5:1 on white, so the reference itself is the bar.
	function labelTarget(mode, liquid = false) {
		const materials = liquid ? LIQUID_SURFACES : SURFACES;
		const s = materials[mode] || materials.dark;
		const onOpaque = (surface) => contrastRatio(compositeOver(s.label2.rgb, s.label2.alpha, surface.rgb), surface.rgb);
		const reference = Math.min(onOpaque(s.content), onOpaque(s.glass));
		return Math.min(MIN_CONTRAST, Math.round((reference - 0.1) * 100) / 100);
	}

	// Smallest opacity, from the design's base value up, at which secondary text is readable on the surface.
	function surfaceOver(surface, backdrop, label, target) {
		for (let alpha = surface.alpha; ; alpha = Math.min(MAX_SURFACE_ALPHA, alpha + 0.02)) {
			const effective = compositeOver(surface.rgb, alpha, backdrop);
			const text = compositeOver(label.rgb, label.alpha, effective);
			if (contrastRatio(text, effective) >= target || alpha >= MAX_SURFACE_ALPHA) {
				return { rgb: surface.rgb, alpha: Math.round(alpha * 100) / 100, effective };
			}
		}
	}

	// Content panel and glass panels over a given artwork colour; `worst` is the rendered surface the accent must
	// contrast with (the brighter one in dark mode, the darker one in light mode).
	function adaptSurfaces(artwork, mode, liquid = false) {
		const materials = liquid ? LIQUID_SURFACES : SURFACES;
		const s = materials[mode] || materials.dark;
		const backdrop = compositeOver(s.scrim.rgb, s.scrim.alpha, artwork);
		const target = labelTarget(mode, liquid);
		const content = surfaceOver(s.content, backdrop, s.label2, target);
		const glass = surfaceOver(s.glass, backdrop, s.label2, target);
		const brighter = relativeLuminance(content.effective) >= relativeLuminance(glass.effective) ? content : glass;
		const darker = brighter === content ? glass : content;
		return { content, glass, worst: (mode === "light" ? darker : brighter).effective };
	}

	// Spotify's GraphQL `fetchExtractedColors` entry → the palette keys pickAccent() understands.
	function swatchesFromExtracted(entry) {
		if (!entry || typeof entry !== "object") return null;
		const usable = (c) => (c && !c.isFallback && typeof c.hex === "string" ? c.hex : null);
		const raw = usable(entry.colorRaw);
		const light = usable(entry.colorLight);
		const dark = usable(entry.colorDark);
		const swatches = {};
		if (raw) Object.assign(swatches, { VIBRANT: raw, PROMINENT: raw });
		if (light) swatches.LIGHT_VIBRANT = light;
		if (dark) swatches.DARK_VIBRANT = dark;
		return Object.keys(swatches).length ? swatches : null;
	}

	// Pages that need their own treatment, exposed to CSS as html[data-lm-page] (cheaper than :has() lookups)
	function pageKind(pathname) {
		if (typeof pathname !== "string") return "other";
		if (/^\/lyrics\/?$/.test(pathname)) return "lyrics";
		if (pathname === "/") return "home";
		return "other";
	}

	// Kawarp's animation speed for a moment of the song, from Spotify's audio analysis (as Spicy Lyrics does): the
	// current section's tempo (against 120 BPM) times its loudness, plus a pulse that decays through each confident
	// beat. Clamped to 0.1-3.
	function speedFromAnalysis(seconds, data) {
		const active = (list) => list?.find((el) => seconds >= el.start && seconds < el.start + el.duration) || null;
		const loudness = (dB) => 0.5 + Math.max(0, (dB + 40) / 40) * 0.7;
		const source = active(data.sections) || data.track;
		let speed = ((source?.tempo || 120) / 120) * loudness(source?.loudness ?? -20);
		const beat = active(data.beats);
		if (beat && beat.confidence > 0.4) {
			speed += 1.5 * Math.exp(-5 * ((seconds - beat.start) / beat.duration)) * beat.confidence;
		}
		return Math.max(0.1, Math.min(speed, 3));
	}

	function artworkUrl(imageUri) {
		if (typeof imageUri !== "string" || !imageUri) return null;
		if (imageUri.startsWith("spotify:image:")) return "https://i.scdn.co/image/" + imageUri.slice("spotify:image:".length);
		if (imageUri.startsWith("https://")) return imageUri;
		return null;
	}

	// "dark" and "light" are fixed; anything else (auto, unset, or "marketplace" before the Marketplace sets the
	// scheme it installed) follows the system.
	function resolveMode(scheme, prefersLight) {
		const name = String(scheme || "").toLowerCase();
		if (name === "dark" || name === "light") return { auto: false, mode: name };
		return { auto: true, mode: prefersLight ? "light" : "dark" };
	}

	// user.css styles Spotify through the readable class names Spicetify adds from its class map (css-map). When
	// the map doesn't know the running Spotify (1.3.3 renamed nearly every hashed class), those names are missing
	// and the theme falls apart. Each hook finds the same element through markers Spotify keeps between versions
	// (ids, data-testid, structure) and gives it back its name. Order matters: a hook may build on names added by
	// the hooks above it.
	// The player pill, re-gridded by user.css: one name missing and its part falls out of the grid (without
	// main-nowPlayingBar-left the artwork and titles dropped under the pill, full size). Spicetify's class map can
	// cover the rest of a Spotify build and not these, so they run even when the map is present (see startClassHooks).
	// Only the pill's own elements: the track info names are shared with the Now Playing panel.
	const PILL_HOOKS = [
		["Root__now-playing-bar", ":has(> [data-testid='now-playing-bar'])"],
		["main-nowPlayingBar-container", "[data-testid='now-playing-bar']"],
		["main-nowPlayingBar-nowPlayingBar", "[data-testid='now-playing-bar'] > :has([data-testid='player-controls'])"],
		// Spotify 1.3.6 renamed the widget now-playing-widget-v2: its artwork sits in cover-art-container and the artists
		// are the second line of the titles' column. 1.3.10 adds an empty line before the title and puts the quality
		// badge beside the artists (now-playing-widget-v2-byline): the v2 lines are found by what they hold
		["main-nowPlayingBar-left", ".main-nowPlayingBar-nowPlayingBar > :has([data-testid='now-playing-widget'], [data-testid='now-playing-widget-v2'])"],
		["main-nowPlayingBar-center", ".main-nowPlayingBar-nowPlayingBar > :has([data-testid='player-controls'])"],
		["main-nowPlayingBar-right", ".main-nowPlayingBar-nowPlayingBar > :has([data-testid='volume-bar'], [data-testid='control-button-queue'])"],
		["main-nowPlayingBar-extraControls", ".main-nowPlayingBar-right > *"],
		["main-nowPlayingBar-volumeBar", "[data-testid='volume-bar']"],
		["main-nowPlayingWidget-nowPlaying", "[data-testid='now-playing-widget'], [data-testid='now-playing-widget-v2']"],
		["main-coverSlotCollapsed-container", "[data-testid='CoverSlotCollapsed__container'], [data-testid='now-playing-widget-v2'] > [data-testid='cover-art-container']"],
		["main-nowPlayingWidget-coverArt", ":has(> [data-testid='cover-art-button'])"],
		["main-nowPlayingWidget-coverArtContainer", "[data-testid='cover-art-button']"],
		["main-trackInfo-container", "[data-testid='now-playing-widget'] > [data-testid='CoverSlotCollapsed__container'] + *, [data-testid='now-playing-widget-v2'] > [data-testid='cover-art-container'] + *"],
		// In now-playing-widget-v2 the lines are found by content: Spotify 1.3.10 added an empty first line, which made
		// the title take the artists' name and left the artists as an unnamed last line (hidden as a badge line)
		["main-trackInfo-name", "[data-testid='now-playing-widget'] .main-trackInfo-container > :first-child, [data-testid='now-playing-widget-v2'] .main-trackInfo-container > :has([data-testid='context-item-link'])"],
		["main-trackInfo-artists", "[data-testid='now-playing-widget'] .main-trackInfo-container > :nth-child(3), [data-testid='now-playing-widget-v2'] .main-trackInfo-container > :has([data-testid$='-byline'], a[href*='/artist/'])"],
		["main-nowPlayingWidget-actionButtonWrapper", ":is([data-testid='now-playing-widget'], [data-testid='now-playing-widget-v2']) > :last-child:has(button)"],
		["player-controls", "[data-testid='player-controls']"],
		["player-controls__buttons", "[data-testid='general-controls']"],
		["player-controls__left", "[data-testid='general-controls'] > :first-child"],
		["playback-bar", "[data-testid='player-controls'] > :has([data-testid='playback-position'])"],
		["progress-bar", "[data-testid='now-playing-bar'] [data-testid='progress-bar']"],
	];

	const CLASS_HOOKS = [
		// Layout
		["Root__top-container", ".Root > :has(> #main-view)"],
		["Root__globalNav", "#global-nav-bar"],
		["Root__nav-bar", "#Desktop_LeftSidebar_Id"],
		["Root__main-view", "#main-view"],
		["Root__right-sidebar", ".Root__top-container > :has(> .LayoutResizer__inline-start)"],
		["Root__right-sidebar-peek", ".Root__right-sidebar > :not(.LayoutResizer__resize-bar)"],
		["Root__right-sidebar-overlayWrapper", ".Root__right-sidebar-peek > *"],
		["Root__right-sidebar-peekContent", ".Root__right-sidebar-overlayWrapper > :has(aside)"],
		["main-nowPlayingView-container", ":has(> .NowPlayingView)"],
		// Library (left). Its row images get no hook: artists' round images can't be told from square ones
		["main-navBar-mainNav", ".Root__nav-bar > nav"],
		["main-yourLibraryX-library", ".Root__nav-bar > nav > :has(.YourLibraryX)"],
		["main-yourLibraryX-libraryContainer", ".YourLibraryX"],
		["main-yourLibraryX-collapseButton", ".YourLibraryX header > * > :first-child:has(button)"],
		["main-yourLibraryX-libraryRootlist", ".YourLibraryX [data-overlayscrollbars-viewport] > :first-child"],
		// Toolbar
		["main-globalNav-historyButtonsWrapper", "#global-nav-bar > div:first-of-type"],
		["main-globalNav-historyButtons", ".main-globalNav-historyButtonsWrapper > * > :has(> button + button)"],
		["main-globalNav-searchSection", "#global-nav-bar > :has([role='search'])"],
		["main-globalNav-searchContainer", ".main-globalNav-searchSection > :has([role='search'])"],
		["main-globalNav-link-icon", ".main-globalNav-searchContainer > button"],
		["main-globalNav-searchInputSection", ".main-globalNav-searchContainer > :has(> [role='search'])"],
		["main-globalNav-searchInputWrapper", ".main-globalNav-searchContainer > :has(> [role='search'])"],
		["main-globalNav-searchInputContainer", "#global-nav-bar [role='search']"],
		["main-globalNav-searchInputKBDWrapper", "#global-nav-bar [role='search'] :has(> kbd)"],
		["main-globalNav-contentRight", "#global-nav-bar > :last-child > :has(> [data-testid='user-widget-link'])"],
		["main-actionButtons", ".main-globalNav-contentRight > :has(> button[data-encore-id='buttonTertiary'])"],
		// Not styled by the theme: Spicetify only adds extensions' top-bar buttons (Spicetify.Topbar) once it finds
		// this button to copy its look from. Friend activity, or the group's last icon when it's turned off
		["main-globalNav-buddyFeed", ".main-actionButtons > button[data-restore-focus-key='buddy_feed'], .main-actionButtons:not(:has(> [data-restore-focus-key='buddy_feed'])) > button[data-encore-id='buttonTertiary']:last-of-type"],
		...PILL_HOOKS,
		// Pages: sticky top bar, header (playlist, album, artist…), action bar, track list
		["main-topBar-background", "[data-testid='topbar'] > :first-child"],
		// Not styled by the theme: the Marketplace mounts its tab bar (Extensions, Themes…) into this wrapper and
		// shows none without it
		["main-topBar-topbarContentWrapper", "[data-testid='topbar-content-wrapper']"],
		["main-topBar-overlay", ".main-topBar-background > *"],
		["main-entityHeader-container", "[data-testid='entity-header']"],
		["main-entityHeader-contentWrapper", "[data-testid='entity-header'] > .contentSpacing"],
		// The page's colour: the header's first layer, Spotify's gradient over it, the band under the header (also
		// the names the "Smooth Reveal Playlist Gradient" snippet animates)
		["main-entityHeader-backgroundColor", "[data-testid='entity-header'] > div:first-child:empty:is([style*='background-color'], [style*='--background-base'])"],
		["main-entityHeader-overlay", ".main-entityHeader-backgroundColor + div:empty"],
		["main-actionBarBackground-background", "[data-testid='entity-header'] ~ div:empty:is([style*='background-color'], [style*='--background-base']), [data-testid='entity-header'] ~ div > div:empty:first-child:is([style*='background-color'], [style*='--background-base'])"],
		// Covers that open full size (album, podcast, episode, audiobook) are a button with no test id on Spotify
		// 1.3.4. Only square artwork is one: round pictures (artist, profile) sit in a div
		["main-entityHeader-imageContainer", ".main-entityHeader-contentWrapper [data-testid$='-image'], .main-entityHeader-contentWrapper > button:has(> * > img)"],
		["main-entityHeader-image", ".main-entityHeader-imageContainer img"],
		["main-entityHeader-title", "[data-testid='entityTitle'], [data-testid='adaptiveEntityTitle']"],
		["main-entityHeader-titleInner", "[data-testid='entityTitle'] h1, [data-testid='adaptiveEntityTitle'] > *"],
		["main-entityHeader-metaData", ".main-entityHeader-contentWrapper > :last-child > div:last-child:not(:has([data-testid='entityTitle'], [data-testid='adaptiveEntityTitle']))"],
		["playlist-playlist-actionBarBackground-background", "[data-testid='entity-header'] + div:empty"],
		["main-actionBar-ActionBarRow", "[data-testid='action-bar-row']"],
		["main-trackList-trackListHeader", "#main-view [role='grid'][aria-colcount] > :has([role='columnheader'])"],
		["main-trackList-trackListHeaderRow", "#main-view [role='grid'][aria-colcount] [role='row']:has(> [role='columnheader'])"],
		["main-trackList-trackListRow", "#main-view [role='grid'][aria-colcount] [role='row'] > [draggable='true']"],
		["main-trackList-rowImage", ".main-trackList-trackListRow [aria-colindex='2'] img"],
		// Not styled by the theme: Quick Queue's "button on the left" option looks for the title cell by this name
		["main-trackList-rowSectionStart", ".main-trackList-trackListRow > [role='gridcell'][aria-colindex='2']"],
		["main-trackList-rowDuration", ".main-trackList-trackListRow [role='gridcell']:last-child [data-encore-id='text']"],
		// Cards (home, search, artist pages…); artist and profile pictures are round
		["main-card-cardContainer", "[data-encore-id='card']"],
		["main-card-imageContainer", "[data-encore-id='card'] > :has(img)"],
		// Not Spotify 1.3.10's stacked covers (recently updated playlists): the wrapper's square padding left them no height
		["main-cardImage-imageWrapper", ".main-card-imageContainer > :first-child:not(:has(> :nth-child(2) img))"],
		["main-cardImage-image", ".main-cardImage-imageWrapper img"],
		["main-cardImage-circular", "[data-encore-id='card']:has(> :is([aria-labelledby*=':artist:'], [aria-labelledby*=':user:'])) :is(.main-cardImage-imageWrapper, .main-cardImage-image)"],
		// The Library's default grid nests the play button inside the image wrapper: naming that wrapper hid the artwork
		// with the button (issue #11)
		["main-card-PlayButtonContainer", ".main-card-imageContainer > :has([data-encore-id='buttonPrimary']):not(:has(img))"],
		["main-card-cardTitle", "[data-encore-id='cardTitle']"],
		// Expanded / full-screen Now Playing: the only scroll host right under the root grid
		["main-actionBar-ActionBarContainer", ".Root__top-container > * > [data-overlayscrollbars]"],
		// Now Playing panel (right)
		["main-nowPlayingView-headerContainer", ".NowPlayingView > * > :first-child:not([data-overlayscrollbars])"],
		["main-nowPlayingView-headerWrapper", ".main-nowPlayingView-headerContainer > *"],
		["main-nowPlayingView-headerTextWrapper", ".main-nowPlayingView-headerWrapper > :has(> a)"],
		["main-nowPlayingView-mainContainer", ".NowPlayingView > * > [data-overlayscrollbars]"],
		["main-nowPlayingView-panel", "[data-testid='NPV_Panel_OpenDiv']"],
		// From the test id, not from the panel's name: the [data-npv-root] panel below has that name too, and its
		// two columns are no grid and no section (the second one, taken for a card, got a background of its own)
		["main-nowPlayingView-nowPlayingGrid", "[data-testid='NPV_Panel_OpenDiv'] > :first-child > *"],
		["main-nowPlayingView-coverArtContainer", ".main-nowPlayingView-nowPlayingGrid [data-testid='track-visual-enhancement'] [data-testid='cover-drop-target']"],
		["main-nowPlayingView-coverArt", ".main-nowPlayingView-coverArtContainer > *"],
		["main-nowPlayingView-canvasVisualEnhancement", ".main-nowPlayingView-nowPlayingGrid :has(> * > .canvasVideoContainerNPV)"],
		["main-nowPlayingView-contextItemInfo", ".main-nowPlayingView-nowPlayingGrid > :has([data-testid='minimized-track-visual-enhancement'])"],
		["main-nowPlayingView-section", "[data-testid='NPV_Panel_OpenDiv'] > :not(:first-child)"],
		["main-nowPlayingView-sectionHeader", ".main-nowPlayingView-section :has(> h2)"],
		["main-nowPlayingView-aboutArtist", ".main-nowPlayingView-section:has([style*='background-image'])"],
		// Track title and artists, in the pill and in the Now Playing panel
		["main-trackInfo-container", "[data-testid='now-playing-widget'] > [data-testid='CoverSlotCollapsed__container'] + *, .main-nowPlayingView-contextItemInfo > [data-testid='minimized-track-visual-enhancement'] + *"],
		["main-trackInfo-name", ".main-trackInfo-container > :first-child:not([data-testid='now-playing-widget-v2'] *)"],
		["main-trackInfo-artists", "[data-testid='now-playing-widget'] .main-trackInfo-container > :nth-child(3), .main-nowPlayingView-contextItemInfo .main-trackInfo-container > :nth-child(2)"],
		["progress-bar", "[data-testid='progress-bar']"],
	];

	// Spotify 1.3.3 ships a second Now Playing panel, picked per install: [data-npv-root], a header floating over a
	// scroll area that holds the artwork, the track info and the section cards. Spicetify's class map doesn't know
	// it, so these hooks run even when the map covers the rest of Spotify. Only the names whose rules fit it.
	const NPV_ROOT_HOOKS = [
		["main-nowPlayingView-headerContainer", "[data-npv-root] > :first-child:not([data-overlayscrollbars])"],
		["main-nowPlayingView-mainContainer", "[data-npv-root] > [data-overlayscrollbars]"],
		// The scroll area's content. Found by position too: the artwork's slot only carries its test id while it shows
		// the cover, so with a Canvas, a video or an ad in its place this name and the next one were lost
		["main-nowPlayingView-panel", "[data-npv-root] [data-overlayscrollbars-viewport] > :has(> * > [data-testid='cover-art-slot']), [data-npv-root] > [data-overlayscrollbars] > [data-overlayscrollbars-viewport] > :only-child"],
		// The artwork is styled through its cover-art-slot in user.css: Spotify's styles for coverArtContainer would
		// turn the slot into a flex box with a 1s aspect-ratio transition.
		// The row under the artwork with the title and artists (the cards below have an h2 title)
		["main-nowPlayingView-contextItemInfo", "[data-npv-root] :has(> [data-testid='cover-art-slot']) + * > :has(a[href*='/artist/']):not(:has(h2)), [data-npv-root] .main-nowPlayingView-panel > :first-child + * > :has(a[href*='/artist/']):not(:has(h2))"],
		// Not main-trackInfo-container on their column: Spotify's own styles for that name (the pill's grid) centred
		// the title
		["main-trackInfo-name", "[data-npv-root] .main-nowPlayingView-contextItemInfo > :first-child > :first-child"],
		["main-trackInfo-artists", "[data-npv-root] .main-nowPlayingView-contextItemInfo > :first-child > :nth-child(2)"],
	];

	// Gives each element matched by a hook its class, when it doesn't already have it. Several passes, so hooks
	// can build on classes added in the pass before. Returns how many classes were added.
	function applyClassHooks(root, hooks, shallow = false) {
		let added = 0;
		for (let pass = 0; pass < 8; pass++) {
			let addedThisPass = 0;
			for (const [name, selector] of hooks) {
				if (!root.classList?.contains(name) && root.matches?.(selector)) {
					root.classList.add(name);
					addedThisPass++;
				}
				if (!shallow && root.querySelectorAll) {
					const matches = root.querySelectorAll(selector);
					for (let i = 0; i < matches.length; i++) {
						const el = matches[i];
						if (!el.classList.contains(name)) {
							el.classList.add(name);
							addedThisPass++;
						}
					}
				}
			}
			added += addedThisPass;
			if (!addedThisPass) break;
		}
		return added;
	}

	// Of the elements that changed, those no other changed element contains (each subtree is processed once).
	function outermostNodes(nodes) {
		const set = new Set(nodes);
		return [...set].filter((node) => {
			for (let parent = node.parentElement; parent; parent = parent.parentElement) if (set.has(parent)) return false;
			return true;
		});
	}

	// Diagnostic: the theme names (from the hook table) that no element on the page carries, in table order.
	function missingClassNames(hooks, isPresent) {
		return hooks.map(([name]) => name).filter((name) => !isPresent(name));
	}

	// The lens profile of bilalgursen/liquid-glass (refractionMap.ts, MIT, https://github.com/bilalgursen/liquid-glass):
	// the backdrop is pulled inward, strongest right at the rim (ratio⁸) and anti-aliased over the edge's last pixels,
	// so it reads as a magnifying drop of glass. Pulled along the edge's normal rather than from the centre: across the
	// wide player the centre's direction ran along its long sides. Returns the offset in px and the rim's weight (0-1).
	function liquidLensOffset(px, py, width, height, radius, strength) {
		const hx = width / 2;
		const hy = height / 2;
		const cx = px - hx;
		const cy = py - hy;
		const qx = Math.abs(cx) - (hx - radius);
		const qy = Math.abs(cy) - (hy - radius);
		const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
		const ratio = Math.min(Math.max(1 - Math.abs(d) / Math.min(hx, hy), 0), 1);
		const t = Math.min(Math.max((d - 1.5) / -2, 0), 1);
		const weight = ratio ** 8 * t * t * (3 - 2 * t);
		const gx = Math.max(qx, 0) * Math.sign(cx);
		const gy = Math.max(qy, 0) * Math.sign(cy);
		const g = Math.hypot(gx, gy);
		const ux = g ? gx / g : qx > qy ? Math.sign(cx) : 0;
		const uy = g ? gy / g : qx > qy ? 0 : Math.sign(cy);
		return { x: -ux * strength * weight, y: -uy * strength * weight, weight };
	}

	// ---- Canvas & Motion Artwork helpers (pure, unit-testable)
	const CANVAS_FILE_ID_RE = /^[0-9a-f]{32}$/i;
	const CANVAS_BASE_URL_RE = /^https:\/\/video-[a-z]+\.(spotifycdn\.com|scdn\.co)\/segments\/$/;
	const CANVAS_CDN_URL_RE = /^https:\/\/video-[a-z]+\.(spotifycdn\.com|scdn\.co)\/segments\/v1\/origins\//;
	const CANVAS_TARGET_WIDTH = 720;
	const CANVAS_MAX_MEDIA_SEGMENTS = 8; // 1 manifest + 1 init + up to 8 media segments = 10 requests max
	const CANVAS_MAX_BYTES = 10 * 1024 * 1024; // 10 MB total cap
	const BASE62_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

	function isValidCanvasFileId(fileId) {
		return typeof fileId === "string" && CANVAS_FILE_ID_RE.test(fileId);
	}

	function selectCanvasProfile(profiles, targetWidth = CANVAS_TARGET_WIDTH) {
		if (!Array.isArray(profiles)) return null;
		const candidates = profiles.filter((p) => {
			if (!p || typeof p !== "object") return false;
			const id = p.id ?? p.profile_id;
			if (id === undefined || id === null || id === "") return false;
			const fileType = String(p.file_type || "").toLowerCase();
			const codec = String(p.video_codec || "").toLowerCase();
			return fileType === "webm" && codec.includes("vp9");
		});
		if (!candidates.length) return null;
		candidates.sort((a, b) => {
			const wa = Number(a.video_width ?? a.width);
			const wb = Number(b.video_width ?? b.width);
			const hasA = Number.isFinite(wa) && wa > 0;
			const hasB = Number.isFinite(wb) && wb > 0;
			if (hasA !== hasB) return hasA ? -1 : 1;
			if (hasA && hasB) {
				const da = Math.abs(wa - targetWidth);
				const db = Math.abs(wb - targetWidth);
				if (da !== db) return da - db;
				if (wa !== wb) return wb - wa;
			}
			const ba = Number(a.video_bitrate ?? a.bitrate) || 0;
			const bb = Number(b.video_bitrate ?? b.bitrate) || 0;
			return bb - ba;
		});
		return candidates[0];
	}

	function selectCanvasBaseUrl(baseUrls) {
		if (!Array.isArray(baseUrls)) return null;
		return baseUrls.find((url) => typeof url === "string" && CANVAS_BASE_URL_RE.test(url)) || null;
	}

	function isSafeCanvasTemplate(template) {
		return typeof template === "string" && template.startsWith("v1/origins/") && !template.includes("://") && !template.includes("..");
	}

	function buildCanvasSegmentUrls(manifest, targetWidth = CANVAS_TARGET_WIDTH) {
		const content = manifest?.contents?.[0];
		if (!content || typeof content !== "object") return { error: "Manifest has no contents[0]" };
		if (Array.isArray(content.encryption_infos) ? content.encryption_infos.length > 0 : !!content.encryption_infos) {
			return { error: "Canvas manifest is encrypted (DRM)" };
		}
		const profile = selectCanvasProfile(content.profiles, targetWidth);
		if (!profile) return { error: "No WebM VP9 profile in manifest" };
		const baseUrl = selectCanvasBaseUrl(content.base_urls) || selectCanvasBaseUrl(manifest.base_urls);
		if (!baseUrl) return { error: "No allowed Spotify video CDN base URL" };
		const initTpl = content.initialization_template ?? manifest.initialization_template;
		const segTpl = content.segment_template ?? manifest.segment_template;
		if (!isSafeCanvasTemplate(initTpl) || !isSafeCanvasTemplate(segTpl)) {
			return { error: "Rejected unsafe segment template" };
		}
		const profileId = String(profile.id ?? profile.profile_id);
		const fill = (tpl, ts) =>
			baseUrl +
			tpl
				.replace(/\{\{profile_id\}\}/g, profileId)
				.replace(/\{\{file_type\}\}/g, "webm")
				.replace(/\{\{segment_timestamp\}\}/g, ts !== undefined ? String(ts) : "");
		const initUrl = fill(initTpl);
		if (!CANVAS_CDN_URL_RE.test(initUrl)) return { error: "Constructed init URL failed host validation" };

		const startMillis = Number(content.start_time_millis ?? manifest.start_time_millis ?? 0);
		const endMillis = Number(content.end_time_millis ?? manifest.end_time_millis ?? 0);
		const segLen = Number(content.segment_length ?? manifest.segment_length);
		const step = Number.isFinite(segLen) && segLen > 0 ? segLen : 4;
		if (!Number.isFinite(startMillis) || !Number.isFinite(endMillis) || endMillis <= startMillis) {
			return { error: "Invalid Canvas start/end timestamps" };
		}
		const startSec = startMillis / 1000;
		const endSec = endMillis / 1000;
		const segmentUrls = [];
		const hasTs = segTpl.includes("{{segment_timestamp}}");
		for (let ts = startSec; ts < endSec && segmentUrls.length < CANVAS_MAX_MEDIA_SEGMENTS; ts = Math.round((ts + step) * 1000) / 1000) {
			const url = fill(segTpl, ts);
			if (!CANVAS_CDN_URL_RE.test(url)) return { error: "Constructed segment URL failed host validation" };
			segmentUrls.push(url);
			if (!hasTs) break;
		}
		if (!segmentUrls.length) return { error: "No Canvas media segments produced" };
		return { profile, initUrl, segmentUrls };
	}

	function extractAlbumId(item) {
		if (!item || (item.type && item.type !== "track")) return null;
		const uri = item.album?.uri ?? item.metadata?.album_uri;
		if (typeof uri !== "string" || !uri.startsWith("spotify:album:")) return null;
		const id = uri.slice("spotify:album:".length);
		return /^[0-9A-Za-z]{22}$/.test(id) ? id : null;
	}

	function base62ToHex(id) {
		if (typeof id !== "string" || !/^[0-9A-Za-z]{22}$/.test(id)) return null;
		let value = 0n;
		for (let i = 0; i < id.length; i++) {
			const idx = BASE62_ALPHABET.indexOf(id[i]);
			if (idx < 0) return null;
			value = value * 62n + BigInt(idx);
		}
		const hex = value.toString(16);
		return hex.length <= 32 ? hex.padStart(32, "0") : null;
	}

	function normalizeUpc(raw) {
		if (typeof raw !== "string" || !/^\d{8,14}$/.test(raw)) return null;
		return raw.padStart(14, "0");
	}

	function buildMotionArtworkUrl(data) {
		const base = data?.cfg?.base;
		const delivery = data?.aw?.delivery;
		const param = data?.cfg?.parcelValidation;
		const sig = data?.aw?.sig;
		if (![base, delivery, param, sig].every((p) => typeof p === "string" && p.length > 0)) return null;
		if (!base.startsWith("://")) return null;
		const url = `https${base}${delivery}?${param}=${sig}`;
		try {
			const parsed = new URL(url);
			return parsed.protocol === "https:" ? url : null;
		} catch {
			return null;
		}
	}

	// Isolates vivy's installed behind-lyrics.js runtime so it can drive #lm-backdrop when Background = "Visualizer"
	// without modifying CustomApps\visualizer or colliding with Spicy Lyrics' own vivy instance. Also adds:
	//   - window.__lmVivyPaused focus/battery/pause gate (stops rAF & suspends AudioContext while keeping last frame)
	//   - window.__lmVivyApplyPic combined Picture (brightness/contrast/saturation/transparency) + separate Darkness filter
	//   - window.__lmVivySync re-reads vivy's localStorage (knobs, colours, FPS) live whenever returning from /vivy
	function patchVivyBehindLyricsSource(src) {
		if (typeof src !== "string" || !src.includes("#SpicyLyricsPage .ContentBox")) return null;
		const syncBlock =
			'window.__lmVivySync=()=>{for(var [id,s] of p){var saved={};try{saved=JSON.parse(localStorage.getItem(j+id)||"{}")||{}}catch{}for(var k of s.knobs){var g=saved[k.key];s.values[k.key]=Array.isArray(g)&&g[1]===k.def&&Number.isFinite(g[0])?Math.min(k.max,Math.max(k.min,g[0])):k.def}}for(var [id,c] of J){try{var raw=JSON.parse(localStorage.getItem(X+id)||"null");if(raw&&typeof raw==="object"){var stops=Array.isArray(raw.stops)?raw.stops.filter(x=>typeof x==="string"&&V.test(x)).slice(0,3):[];c.colours.mode=raw.mode==="custom"?"custom":"cover";c.colours.stops=stops.length>=2?stops:["#1e3a8a","#5de6f0"];c.colours.follows=c.gradients.some(x=>x[0]===raw.follows)?raw.follows:c.gradients[0][0];c.colours.harmony=Number.isFinite(raw.harmony)?Math.min(1,Math.max(0,raw.harmony)):1}}catch{}}try{var fv=Number(localStorage.getItem("vivy:fps"));e=f.includes(fv)?fv:0}catch{}It++};';
		const replacements = [
			['"vivy:behind-lyrics"', '"lm-vivy-bg"'],
			['"vivy-behind-lyrics"', '"lm-vivy-bg"'],
			['"#SpicyLyricsPage .ContentBox"', '"#lm-backdrop .lm-backdrop-vivy-host"'],
			['"#SpicyLyricsPage.CanvasImmersive"', '"#lm-backdrop.lm-vivy-immersive-noop"'],
			['"#SpicyLyricsPage .ViewControls"', '"#lm-vivy-noop-controls"'],
			['"vivy-lyrics-canvas"', '"lm-vivy-canvas"'],
			['"vivy-lyrics-shade"', '"lm-vivy-shade"'],
			['"vivy-lyrics-see-through"', '"lm-vivy-see-through"'],
			['"VivyBehindLyricsToggle"', '"LmVivyBgToggleNoop"'],
			['e.startsWith("/vivy")', '/^\\/(?:vivy|visualizer)(?:\\/|$)/i.test(e)'],
			['r.style.filter=n.dim?`brightness(${1-n.dim})`:""', 'window.__lmVivyApplyPic?.(r,n.dim)'],
			['a.canvas.style.filter=n.dim?`brightness(${1-n.dim})`:""', '(window.__lmVivyApplyPic?.(a.canvas,n.dim),bt(t,a),n.redraw&&delete a.canvas.dataset.lmDrawn)'],
			[
				'p=()=>{if(g=c.size?requestAnimationFrame(p):0,d&&r(performance.now(),v())){',
				'p=()=>{var _p=window.__lmVivyPaused?.();if(g=c.size&&!_p?requestAnimationFrame(p):0,d&&(_p||r(performance.now(),v()))){',
			],
			[
				'n.preset.draw({ctx:n.ctx,width:h,height:u,progressSec:n.clock(l,s,o/1e3)-t.getLatencySec(),isPlaying:s,audio:e.audio(),colorRgb:m[1],palette:m.slice(0,3),coverColours:m})',
				'n.preset.draw({ctx:n.ctx,width:h,height:u,progressSec:n.clock(l,s,o/1e3)-t.getLatencySec(),isPlaying:s,audio:e.audio(),colorRgb:m[1],palette:m.slice(0,3),coverColours:m}),n.canvas.dataset.lmDrawn="1"',
			],
			[
				'c.size&&!g&&(g=requestAnimationFrame(p)),c.size||i()',
				'var _p=window.__lmVivyPaused?.(),_need=![...c.values()].every(e=>e.canvas.dataset.lmDrawn==="1");if(d?.audioSync?.audioContext){_p?d.audioSync.audioContext.suspend().catch(()=>{}):d.audioSync.audioContext.resume().catch(()=>{})}if(_p&&!_need&&g){cancelAnimationFrame(g);g=0}c.size&&!g&&(!_p||_need)&&(g=requestAnimationFrame(p)),c.size||i()',
			],
			['window.setInterval(ra,1e3)', '0'],
			['var Lt="LmVivyBgToggleNoop"', syncBlock + 'var Lt="LmVivyBgToggleNoop"'],
		];
		let out = src;
		for (const [from, to] of replacements) {
			if (!out.includes(from)) return null;
			out = out.split(from).join(to);
		}
		return out;
	}

	const helpers = {
		liquidLensOffset,
		isValidCanvasFileId,
		selectCanvasProfile,
		selectCanvasBaseUrl,
		isSafeCanvasTemplate,
		buildCanvasSegmentUrls,
		extractAlbumId,
		base62ToHex,
		normalizeUpc,
		buildMotionArtworkUrl,
		patchVivyBehindLyricsSource,
		PILL_HOOKS,
		CLASS_HOOKS,
		NPV_ROOT_HOOKS,
		applyClassHooks,
		outermostNodes,
		missingClassNames,
		resolveMode,
		parseColor,
		toHex,
		relativeLuminance,
		contrastRatio,
		rgbToHsl,
		hslToRgb,
		pickAccent,
		ensureContrast,
		onAccent,
		compositeOver,
		representativeColor,
		labelTarget,
		adaptSurfaces,
		swatchesFromExtracted,
		pageKind,
		artworkUrl,
		speedFromAnalysis,
		FALLBACK_ACCENT,
		CONTENT_BG,
		MIN_CONTRAST,
		SURFACES,
		LIQUID_SURFACES,
		NEUTRALS,
	};
	if (typeof module !== "undefined" && module.exports) {
		module.exports = helpers;
		return;
	}

	// ------------------------------------------------------------------ runtime (Spotify only)

	// Loaded twice (e.g. re-injected)? Keep the first instance: a second one would duplicate every listener.
	if (window.LiquidMusic) return;
	window.LiquidMusic = {};

	// The theme's typeface. Added as a non-blocking <link> (an @import in user.css delayed the stylesheet and
	// tipped Spicetify's startup race into crashing Spotify).
	const FONT_CSS = "https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,100..900&display=swap";
	if (!document.getElementById("lm-font")) {
		const link = document.createElement("link");
		link.id = "lm-font";
		link.rel = "stylesheet";
		link.href = FONT_CSS;
		(document.head || document.documentElement).append(link);
	}

	const LIGHT_QUERY = "(prefers-color-scheme: light)";
	// Under these preferences user.css makes every surface opaque: nothing to adapt
	const SOLID_SURFACES_QUERY = "(prefers-reduced-transparency: reduce), (prefers-contrast: more)";
	const WINDOW_BG = { dark: BLACK, light: { r: 242, g: 242, b: 247 } };
	const UNKNOWN_ARTWORK = { r: 128, g: 128, b: 128 };
	const root = document.documentElement;
	const state = { mode: "dark", auto: true, swatches: null, hasImage: false, request: 0, layer: 0, accent: FALLBACK_ACCENT, kawarp: undefined, kawarpShown: false, speed: 0, settleUntil: 0 };

	function warn(...args) {
		console.warn("[LiquidMusic]", ...args);
	}

	function safe(fn) {
		try {
			const result = fn();
			if (result && typeof result.catch === "function") result.catch(warn);
			return result;
		} catch (e) {
			warn(e);
		}
	}

	// Restores the readable class names when Spicetify's class map doesn't cover this Spotify (see CLASS_HOOKS).
	// The observer starts with the theme's script, before the extensions load: on each change it adds the names
	// right away, in the same batch, so extensions that look for them as soon as an element appears (Quick Queue
	// reads .main-trackList-trackListRow in new rows) find them. Once the main view exists it decides: with the map
	// present the main view already carries its name, and only the hooks for what the map may miss (the pill, the
	// [data-npv-root] panel) keep running.
	function startClassHooks() {
		let hooks = null;
		const decide = () => {
			const mainView = document.querySelector("#main-view, .Root__main-view");
			if (!mainView || !document.body) return false;
			const translate = !mainView.classList.contains("Root__main-view");
			hooks = (translate ? [...CLASS_HOOKS, ...NPV_ROOT_HOOKS] : [...PILL_HOOKS, ...NPV_ROOT_HOOKS]).filter(([name, selector]) => {
				try {
					document.querySelector(selector);
					return true;
				} catch {
					warn("class hook skipped (selector not supported):", name);
					return false;
				}
			});
			if (translate) root.dataset.lmClassHooks = "on";
			applyClassHooks(document.body, hooks);
			return true;
		};
		let hooksDirty = false;
		const observer = new MutationObserver((records) => {
			safe(() => {
				if (hooks === null && !decide()) return;
				if (!hooks.length) return observer.disconnect();
				// While minimized, skip all DOM hook scanning and catch up in one pass when restored.
				if (document.hidden) {
					hooksDirty = true;
					return;
				}
				// On childList mutations, scan newly added subtrees plus shallow check on the parent; on class mutations,
				// check only the mutated element itself. Ignore our own backdrop/optics nodes.
				const subtrees = [];
				const shallowTargets = new Set();
				for (let i = 0; i < records.length; i++) {
					const record = records[i];
					const target = record.target;
					if (!target || target.nodeType !== 1 || target.closest?.("#lm-backdrop, #lm-glass-optics")) continue;
					if (record.type === "childList") {
						if (record.addedNodes.length) {
							for (let j = 0; j < record.addedNodes.length; j++) {
								const added = record.addedNodes[j];
								if (added.nodeType === 1 && !added.closest?.("#lm-backdrop, #lm-glass-optics")) subtrees.push(added);
							}
						}
						shallowTargets.add(target);
					} else if (record.type === "attributes") {
						shallowTargets.add(target);
					}
				}
				if (!subtrees.length && !shallowTargets.size) return;
				const roots = outermostNodes(subtrees);
				for (let i = 0; i < roots.length; i++) {
					const node = roots[i];
					if (node.isConnected) applyClassHooks(node, hooks, false);
				}
				for (const el of shallowTargets) {
					if (el.isConnected) applyClassHooks(el, hooks, true);
				}
				observer.takeRecords();
			});
		});
		observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
		document.addEventListener("visibilitychange", () => {
			if (!document.hidden && hooksDirty && hooks?.length && document.body) {
				hooksDirty = false;
				safe(() => {
					applyClassHooks(document.body, hooks, false);
					observer.takeRecords();
				});
			}
		});
		safe(decide);
	}
	safe(startClassHooks);

	// Marks for the expanded Now Playing view and its lyrics, which user.css found with :has([style*="--…"]). An
	// inline-style test inside :has() makes Chrome re-check the :has() anchors up the tree whenever any element's style
	// attribute changes, and Spicy Lyrics animates its lines through inline styles: the whole page was restyled many
	// times a second while music played (issue #8, ~2.5 s of style work per 4 s of scrolling). The same elements are
	// marked here instead, re-checked a few times a second at most when the page changes.
	const LYRICS_COLOURS = '[style*="--lyrics-color-background"]';
	const CINEMA_COLOURS = '[style*="--cinema-mode-bg-color-from"]';
	const VIEW_COLOURS = '[style*="--cinema-mode-bg-color"]';
	// A readable class can also be mapped onto a sidebar scroll host. Lyrics in that host are a preview,
	// not the expanded view: marking them as cinema lyrics would hide the very sidebar containing them.
	const CINEMA_VIEW = ".Root__top-container > :not(.Root__right-sidebar, .Root__main-view, .Root__nav-bar) > .main-actionBar-ActionBarContainer";
	const LYRICS_MARKS = ["data-lm-view-colours", "data-lm-lyrics", "data-lm-lyrics-host", "data-lm-before-lyrics"];

	function markLyricsViews() {
		const marks = new Map(LYRICS_MARKS.map((name) => [name, new Set()]));
		// The view's direct child that holds its colour layer (`> :not(:has(--cinema-mode-bg-color-from))`)
		for (const colours of document.querySelectorAll(CINEMA_COLOURS)) {
			const viewport = colours.closest(".main-actionBar-ActionBarContainer > [data-overlayscrollbars-viewport]");
			let child = colours;
			while (viewport && child.parentElement !== viewport) child = child.parentElement;
			if (viewport) marks.get("data-lm-view-colours").add(child);
		}
		for (const lyrics of document.querySelectorAll(LYRICS_COLOURS)) {
			const container = lyrics.closest(CINEMA_VIEW);
			if (container) {
				marks.get("data-lm-lyrics").add(container); // `.main-actionBar-ActionBarContainer:has(lyrics)`
				const before = container.previousElementSibling; // `:has(+ .main-actionBar-ActionBarContainer lyrics)`
				if (before) marks.get("data-lm-before-lyrics").add(before);
			}
			// `[style*="--cinema-mode-bg-color"]:has(> lyrics)`
			if (lyrics.parentElement?.matches(VIEW_COLOURS)) marks.get("data-lm-lyrics-host").add(lyrics.parentElement);
		}
		for (const [name, elements] of marks) {
			for (const el of document.querySelectorAll(`[${name}]`)) if (!elements.has(el)) el.removeAttribute(name);
			for (const el of elements) if (!el.hasAttribute(name)) el.setAttribute(name, "");
		}
		const lyricsView = marks.get("data-lm-lyrics").size > 0;
		if (lyricsView !== root.hasAttribute("data-lm-lyrics-view")) root.toggleAttribute("data-lm-lyrics-view", lyricsView);
	}

	function watchLyricsViews() {
		let timer = 0;
		const schedule = () => {
			if (!timer && !document.hidden && canvasState.focused) timer = setTimeout(() => ((timer = 0), safe(markLyricsViews)), 400);
		};
		// Elements come and go with the view; Spotify flags cinema state on <html> (ignore unrelated root.style changes)
		const bodyObserver = new MutationObserver(schedule);
		const rootObserver = new MutationObserver(schedule);
		const connect = () => {
			if (document.hidden) return;
			bodyObserver.observe(document.body, { childList: true, subtree: true });
			rootObserver.observe(root, { attributes: true, attributeFilter: ["data-cinema-npv-postenter", "data-cinema-npv-preexit", "data-lm-page"] });
		};
		const disconnect = () => {
			bodyObserver.disconnect();
			rootObserver.disconnect();
			if (timer) {
				clearTimeout(timer);
				timer = 0;
			}
		};
		connect();
		window.addEventListener("focus", schedule);
		document.addEventListener("visibilitychange", () => {
			if (document.hidden) disconnect();
			else {
				connect();
				schedule();
			}
		});
		safe(markLyricsViews);
	}

	// ivLyrics (custom app) opens its toolbar's menus (Current track, More…) beside the button that opened them and
	// keeps them inside its page, which runs on under the floating pill: a menu opened from a low button ended under
	// it. user.css lifts the toolbar above the pill; a menu still too low moves up just enough, within the page.
	// ivLyrics places the menu when it opens or changes view (both after a click in the toolbar) and on resize;
	// it measures over a few frames, so the check follows for a few frames too.
	function keepIvLyricsMenusAbovePill() {
		const GAP = 12;
		const check = () => {
			const fly = document.querySelector(".lyrics-lyricsContainer-LyricsContainer:not(.fullscreen-active) .ivl-tb-fly");
			const pill = document.querySelector(".Root__now-playing-bar");
			if (!fly || !pill) return;
			const box = fly.getBoundingClientRect();
			const bar = pill.getBoundingClientRect();
			const overlap = box.bottom - (bar.top - GAP);
			if (overlap <= 0 || box.right <= bar.left || box.left >= bar.right) return;
			const page = fly.closest(".lyrics-lyricsContainer-LyricsContainer").getBoundingClientRect();
			const shift = Math.min(overlap, box.top - (page.top + GAP));
			if (shift > 0) fly.style.top = Math.round(parseFloat(getComputedStyle(fly).top) - shift) + "px";
		};
		let frames = 0;
		const follow = () => {
			safe(check);
			if (--frames > 0) requestAnimationFrame(follow);
		};
		const start = () => {
			if (frames <= 0) requestAnimationFrame(follow);
			frames = 6;
		};
		document.addEventListener("click", (event) => event.target.closest?.(".ivl-tb") && start(), true);
		window.addEventListener("resize", start);
	}

	// Marks a track list's column header while it is stuck under the page's sticky bar: user.css then draws one
	// glass layer behind the two (see .main-trackList-trackListHeader). CSS can't tell the bar that the header is
	// stuck, and Spotify's own mark, a class, comes late on a fast scroll: the header's background lingered after
	// it had left. Checked as the page scrolls, once per frame: a few rectangles, nothing when they haven't changed.
	function watchStuckListHeaders() {
		let pending = 0;
		const update = () => {
			pending = 0;
			const bar = document.querySelector("[data-testid='topbar']");
			const edge = bar ? bar.getBoundingClientRect().bottom : null;
			for (const header of document.querySelectorAll("#main-view .main-trackList-trackListHeader")) {
				const stuck = edge !== null && Math.abs(header.getBoundingClientRect().top - edge) < 1;
				if (stuck !== header.hasAttribute("data-lm-stuck")) header.toggleAttribute("data-lm-stuck", stuck);
			}
		};
		// Scroll events don't bubble: caught on their way down, whichever page's list is scrolling
		document.addEventListener("scroll", () => (pending ||= requestAnimationFrame(() => safe(update))), { capture: true, passive: true });
		root.dataset.lmStuckHeaders = "on";
	}
	safe(watchStuckListHeaders);

	// After a Spotify update, LiquidMusic.hooks() in the DevTools console lists the names the theme styles that are
	// missing from the current page, i.e. what broke. Some only exist on some pages (track rows on playlists,
	// cards on home) or with the right panel open: check a few pages.
	const PAGE_SPECIFIC = /^(main-entityHeader|main-trackList|main-topBar|main-actionBar|playlist-|main-card|main-nowPlayingView-(canvas|aboutArtist))/;
	window.LiquidMusic.hooks = () => {
		const missing = missingClassNames(CLASS_HOOKS, (name) => !!document.querySelector("." + CSS.escape(name)));
		// The [data-npv-root] Now Playing panel has no counterpart for some of the other panel's names
		const npvRootNames = document.querySelector("[data-npv-root]") ? new Set(NPV_ROOT_HOOKS.map(([name]) => name)) : null;
		const expected = (name) => !PAGE_SPECIFIC.test(name) && !(npvRootNames && name.startsWith("main-nowPlayingView-") && !npvRootNames.has(name));
		const report = {
			translator: root.dataset.lmClassHooks === "on" ? "on (restoring names)" : "off (Spicetify's class map covers this Spotify)",
			page: Spicetify.Platform?.History?.location?.pathname ?? location.pathname,
			// Expected on every page (with the right panel open): any name here is broken
			missing: missing.filter(expected),
			// Page headers, track lists, cards, Canvas…: only a problem on a page (or Now Playing panel) that shows them
			notOnThisPage: missing.filter((name) => !expected(name)),
		};
		console.info("[LiquidMusic]", report.missing.length ? `${report.missing.length} names missing` : "nothing missing", report);
		return report;
	};

	function setRootPropIfChanged(name, value) {
		if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
	}

	function setSpice(name, rgb) {
		setRootPropIfChanged(`--spice-${name}`, toHex(rgb));
		setRootPropIfChanged(`--spice-rgb-${name}`, `${rgb.r},${rgb.g},${rgb.b}`);
	}

	// Thickens the translucent panels just enough for the current artwork and returns the rendered surface
	// the accent has to contrast with (the opaque reference when the panels are solid).
	function applySurfaces() {
		if (matchMedia(SOLID_SURFACES_QUERY).matches) {
			root.style.removeProperty("--lm-bg-content");
			root.style.removeProperty("--lm-glass-thick-bg");
			return CONTENT_BG[state.mode];
		}
		const baseArtwork = representativeColor(state.swatches) || (state.hasImage ? UNKNOWN_ARTWORK : WINDOW_BG[state.mode]);
		// Clear panels: the backdrop is graded like Spicy Lyrics' card (user.css), so text and accent sit on the
		// graded artwork itself: darkened (× 0.6) in dark mode, lifted (0.68 × c + 0.51) in light
		if (panelsMode() === "clear") {
			root.style.removeProperty("--lm-bg-content");
			root.style.removeProperty("--lm-glass-thick-bg");
			const grade = state.mode === "dark" ? (c) => c * 0.6 : (c) => Math.min(255, c * 0.68 + 130);
			return { r: Math.round(grade(baseArtwork.r)), g: Math.round(grade(baseArtwork.g)), b: Math.round(grade(baseArtwork.b)) };
		}
		// Over a moving Canvas video, reuse adaptSurfaces with a dim-adjusted busy-backdrop estimate so text stays legible
		const artwork = isCanvasBackdropVisible() ? canvasSurfaceArtwork(baseArtwork, state.mode) : baseArtwork;
		const s = adaptSurfaces(artwork, state.mode, panelsMode() === "liquid");
		const rgba = ({ rgb, alpha }) => `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
		setRootPropIfChanged("--lm-bg-content", rgba(s.content));
		setRootPropIfChanged("--lm-glass-thick-bg", rgba(s.glass));
		return s.worst;
	}

	function applyAccent() {
		const background = applySurfaces();
		const picked = pickAccent(state.swatches, state.mode) || FALLBACK_ACCENT;
		const accent = ensureContrast(picked, background, MIN_CONTRAST);
		state.accent = accent;
		setRootPropIfChanged("--lm-accent", toHex(accent));
		setRootPropIfChanged("--lm-on-accent", toHex(onAccent(accent)));
		for (const name of ["button", "button-active", "notification"]) setSpice(name, accent);
	}

	function applyMode() {
		const appearance = appearanceMode();
		Object.assign(state, resolveMode(appearance === "default" ? Spicetify.Config?.color_scheme : appearance, matchMedia(LIGHT_QUERY).matches));
		root.dataset.lmTheme = state.mode;
		for (const [name, hex] of Object.entries(NEUTRALS[state.mode])) {
			if (state.auto || appearance !== "default") setSpice(name, parseColor(hex));
			// A fixed scheme gets its colours from color.ini (or the Marketplace): drop what auto mode set inline
			else for (const prefix of ["--spice-", "--spice-rgb-"]) root.style.removeProperty(prefix + name);
		}
		applyAccent();
	}

	// The Marketplace switches schemes live: it sets Config.color_scheme, then swaps in a
	// <style class="marketplaceScheme"> with the new colours (appended to <body> today; <head> watched too).
	function watchMarketplaceScheme() {
		const isScheme = (node) => node.nodeType === 1 && node.matches("style.marketplaceScheme");
		const observer = new MutationObserver((records) => {
			if (records.some((r) => [...r.addedNodes].some(isScheme))) safe(applyMode);
		});
		for (const parent of [document.head, document.body]) observer.observe(parent, { childList: true });
	}

	function backdrop() {
		let el = document.getElementById("lm-backdrop");
		if (!el) {
			el = document.createElement("div");
			el.id = "lm-backdrop";
			el.setAttribute("aria-hidden", "true");
			for (let i = 0; i < 2; i++) {
				const layer = document.createElement("div");
				layer.className = "lm-backdrop-layer";
				el.append(layer);
			}
			const canvas = document.createElement("canvas");
			canvas.className = "lm-backdrop-canvas";
			el.append(canvas);
			document.body.prepend(el);
		}
		return el;
	}

	function showBackdrop(url) {
		const layers = backdrop().children;
		const incoming = layers[1 - state.layer];
		incoming.style.backgroundImage = url ? `url("${url}")` : "none";
		incoming.classList.add("is-visible");
		layers[state.layer].classList.remove("is-visible");
		state.layer = 1 - state.layer;
	}

	// ---- Kawarp background (WebGL), tuned like Spicy Lyrics' "Dynamic (Kawarp)" background: same options, same
	// colour grade (user.css), speed following the song's tempo, loudness and beats, a slow drift while paused.
	// The blurred CSS layers above stay as the fallback (no WebGL, artwork that won't load).
	// Two settings, kept in localStorage and picked from the profile menu: "static" (default) lets the cross-fade
	// play and then freezes the frame; "animated" keeps it moving.
	const BG_KEY = "lm-background";
	// Preserve existing choices and the frosted-glass default; Liquid Glass is opt-in.
	const BG_MODES = [
		["classic", "Blur"],
		["static", "Fluid"],
		["animated", "Animated"],
		["canvas", "Canvas"],
		["visualizer", "Visualizer"],
	];
	const APPEARANCE_KEY = "lm-appearance";
	const APPEARANCE_MODES = [
		["default", "Default"],
		["auto", "System"],
		["dark", "Dark"],
		["light", "Light"],
	];
	const PANELS_KEY = "lm-panels";
	const PANEL_MODES = [
		["glass", "Frosted"],
		["liquid", "Liquid"],
		["clear", "Clear"],
	];
	// The player: controls at the left and the track in the middle (default), or Spotify's order (issue #10); a pill
	// or the window's whole width (issue #12)
	const PLAYER_LAYOUT_KEY = "lm-player-layout";
	const PLAYER_LAYOUTS = [
		["controls-left", "Left"],
		["controls-centre", "Centre"],
	];
	const PLAYER_WIDTH_KEY = "lm-player-width";
	const PLAYER_WIDTHS = [
		["pill", "Pill"],
		["full", "Wide"],
	];
	const BG_SCALE = 0.25; // Kawarp blurs at 128×128 internally: 0.25× on 2560×1600 still exceeds 128×128 and halves GPU load
	const BG_FPS = 20; // slow dreamy warp looks identical at 20fps and cuts GPU/compositor work on high-Hz displays
	const PAUSED_SPEED = 0.1;
	const KAWARP_OPTIONS = {
		warpIntensity: 1,
		blurPasses: 8,
		animationSpeed: PAUSED_SPEED,
		saturation: 1.5,
		dithering: 0.008,
		tintIntensity: 0,
		scale: 1,
		transitionDuration: 500, // the first cover; later ones cross-fade over KAWARP_TRANSITION
	};
	const KAWARP_TRANSITION = 1000;
	const COVER_PREVIEW_AFTER_MS = 250; // full-size cover not in by then: show the small one first
	const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
	const TRANSPARENCY_QUERY = "(prefers-reduced-transparency: reduce)";

	function storedChoice(key, modes) {
		try {
			const value = localStorage.getItem(key);
			return modes.some(([id]) => id === value) ? value : modes[0][0];
		} catch {
			return modes[0][0];
		}
	}
	let refreshSettingsMenu = () => {};
	const appearanceMode = () => storedChoice(APPEARANCE_KEY, APPEARANCE_MODES);
	const backgroundMode = () => storedChoice(BG_KEY, BG_MODES);
	const panelsMode = () => storedChoice(PANELS_KEY, PANEL_MODES);
	const playerLayout = () => storedChoice(PLAYER_LAYOUT_KEY, PLAYER_LAYOUTS);
	const playerWidth = () => storedChoice(PLAYER_WIDTH_KEY, PLAYER_WIDTHS);

	// The player's layout and width live on <html> for user.css
	function applyPlayerMode() {
		root.dataset.lmPlayerLayout = playerLayout();
		root.dataset.lmPlayerWidth = playerWidth();
	}

	// The panels' look lives on <html> for user.css; the accent is measured against what they now show
	function applyPanelsMode() {
		root.dataset.lmPanels = panelsMode();
		root.dispatchEvent(new Event("lm-material-change"));
		safe(applyAccent);
	}

	function sizeKawarp() {
		const canvas = backdrop().querySelector(".lm-backdrop-canvas");
		canvas.width = Math.max(1, Math.round(innerWidth * BG_SCALE));
		canvas.height = Math.max(1, Math.round(innerHeight * BG_SCALE));
		state.kawarp?.resize();
	}

	let kawarpResizeBound = false;

	// Free the ANGLE/WebGL context and FBO textures when Kawarp isn't needed (Canvas covering, Blur mode, or minimized)
	function disposeKawarp() {
		if (loop.id) {
			cancelAnimationFrame(loop.id);
			loop.id = 0;
		}
		state.settleUntil = 0;
		const kawarp = state.kawarp;
		if (!kawarp) return;
		const gl = kawarp.gl;
		try {
			kawarp.dispose();
		} catch {}
		try {
			gl?.getExtension("WEBGL_lose_context")?.loseContext();
		} catch {}
		state.kawarp = undefined;
		state.kawarpShown = false;
		state.kawarpStale = true;
		setKawarpActive(false);
		const host = document.getElementById("lm-backdrop");
		const oldCanvas = host?.querySelector(".lm-backdrop-canvas");
		if (oldCanvas) {
			const fresh = document.createElement("canvas");
			fresh.className = "lm-backdrop-canvas";
			oldCanvas.replaceWith(fresh);
		}
	}

	function clearBackdropLayers() {
		const host = document.getElementById("lm-backdrop");
		if (!host) return;
		const layers = host.querySelectorAll(".lm-backdrop-layer");
		for (let i = 0; i < layers.length; i++) {
			layers[i].style.backgroundImage = "none";
			layers[i].classList.remove("is-visible");
		}
	}

	// undefined = not tried yet, null = unavailable (no WebGL, bundle missing): the CSS layers take over
	function ensureKawarp() {
		if (state.kawarp !== undefined) return state.kawarp;
		state.kawarp = null;
		try {
			const Kawarp = window.__lmKawarp;
			if (!Kawarp) throw new Error("Kawarp bundle missing");
			const canvas = backdrop().querySelector(".lm-backdrop-canvas");
			sizeKawarp();
			state.kawarp = new Kawarp(canvas, KAWARP_OPTIONS);
			state.speed = PAUSED_SPEED;
			if (!kawarpResizeBound) {
				kawarpResizeBound = true;
				let pending = 0;
				addEventListener("resize", () => {
					if (!state.kawarp) return;
					cancelAnimationFrame(pending);
					pending = requestAnimationFrame(() => {
						if (!state.kawarp) return;
						if (isCanvasCovering()) {
							state.kawarpStale = true;
							return;
						}
						sizeKawarp(); // resizing clears the canvas: draw it again
						settleKawarp();
					});
				});
			}
		} catch (e) {
			warn("Kawarp unavailable, using the CSS backdrop:", e);
		}
		return state.kawarp;
	}

	function setKawarpActive(active) {
		backdrop().classList.toggle("lm-kawarp", active);
	}

	// Kawarp's own start() runs an uncapped requestAnimationFrame loop: the theme renders from its own capped loop.
	// start() still seeds Kawarp's clock (so the first frame doesn't jump by the time it was stopped); the loop it
	// queues is cancelled at once (`animationId` is private, but a plain field), as Spicy Lyrics does.
	const loop = { id: 0, last: 0 };

	function usesClassicBackdrop(mode) {
		return mode === "classic" || ((mode === "canvas" || mode === "visualizer") && matchMedia(MOTION_QUERY).matches);
	}

	function loopWanted() {
		const mode = backgroundMode();
		if (isCanvasCovering() || isVisualizerCovering()) return false;
		const allowMotion = canvasState.focused && !canvasState.onBattery;
		const animated = allowMotion && (mode === "animated" || (mode === "canvas" && !matchMedia(MOTION_QUERY).matches));
		return (
			!!state.kawarp &&
			!document.hidden &&
			!matchMedia(TRANSPARENCY_QUERY).matches &&
			(animated || performance.now() < state.settleUntil)
		);
	}

	function tick(now) {
		loop.id = 0;
		const kawarp = state.kawarp;
		if (!loopWanted()) return kawarp?.stop();
		loop.id = requestAnimationFrame(tick);
		if (now - loop.last < 1000 / BG_FPS - 2) return;
		loop.last = now;
		kawarp.renderFrame();
	}

	function syncAnimation() {
		const kawarp = state.kawarp;
		if (!kawarp) return;
		applySpeed();
		const wanted = loopWanted();
		if (wanted && !loop.id) {
			kawarp.start();
			if (kawarp.animationId != null) cancelAnimationFrame(kawarp.animationId);
			kawarp.animationId = null;
			loop.last = 0;
			loop.id = requestAnimationFrame(tick);
		} else if (!wanted && loop.id) {
			cancelAnimationFrame(loop.id);
			loop.id = 0;
			kawarp.stop();
		}
	}

	// After a new image (or a resize) the loop runs while the cross-fade plays, then a static background freezes.
	// While unfocused or on battery, draw a single instant frame and sleep at 0% GPU instead of animating a 1s cross-fade.
	function settleKawarp() {
		const kawarp = state.kawarp;
		if (!kawarp || document.hidden) return;
		if (!canvasState.focused || canvasState.onBattery) {
			const prev = kawarp.transitionDuration;
			kawarp.transitionDuration = 0;
			kawarp.renderFrame();
			kawarp.transitionDuration = state.kawarpShown ? KAWARP_TRANSITION : prev;
			state.settleUntil = 0;
			syncAnimation();
			return;
		}
		state.settleUntil = performance.now() + kawarp.transitionDuration + 150;
		syncAnimation();
	}

	// ---- Speed: the song's audio analysis (see speedFromAnalysis), the paused drift otherwise
	const analysis = { uri: null, data: null };

	async function loadAnalysis(uri, force = false) {
		analysis.uri = uri;
		analysis.data = null;
		if (document.hidden || !canvasState.focused || canvasState.onBattery) return;
		const mode = backgroundMode();
		const wantsAnalysis = mode === "animated" || (force && mode === "canvas" && !matchMedia(MOTION_QUERY).matches);
		if (!wantsAnalysis || !uri?.startsWith("spotify:track:")) return;
		if (typeof Spicetify.getAudioData !== "function") return;
		try {
			const data = await Spicetify.getAudioData(uri);
			if (analysis.uri === uri && data?.track && Array.isArray(data.sections) && Array.isArray(data.beats)) {
				analysis.data = data;
			}
		} catch {
			// Many tracks have no analysis (404): they animate at the base speed
		}
	}

	function targetSpeed() {
		if (!Spicetify.Player.isPlaying?.()) return PAUSED_SPEED;
		const seconds = (Spicetify.Player.getProgress?.() || 0) / 1000;
		const speed = analysis.data ? speedFromAnalysis(seconds, analysis.data) : 1;
		return matchMedia(MOTION_QUERY).matches ? Math.min(speed, PAUSED_SPEED) : speed; // reduced motion: the drift
	}

	// Kawarp eases between speeds itself
	function applySpeed() {
		const kawarp = state.kawarp;
		if (!kawarp) return;
		const speed = targetSpeed();
		if (speed === state.speed) return;
		state.speed = speed;
		kawarp.animationSpeed = speed;
	}

	function store(key, value) {
		try {
			localStorage.setItem(key, value);
		} catch {}
	}

	function setBackgroundMode(mode) {
		const before = backgroundMode();
		store(BG_KEY, mode);
		if (usesClassicBackdrop(mode) || mode === "visualizer") {
			disposeKawarp();
			analysis.data = null;
		} else if ((mode === "animated" || (mode === "canvas" && !matchMedia(MOTION_QUERY).matches)) && !analysis.data) {
			loadAnalysis(currentItem()?.uri);
		}
		onCanvasModeChange(mode);
		safe(syncVisualizer);
		if (
			(mode !== "visualizer" || usesClassicBackdrop(mode) || vivyState.failed) &&
			(usesClassicBackdrop(before) !== usesClassicBackdrop(mode) || (mode !== "canvas" && state.kawarpStale))
		) {
			loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
		}
		syncAnimation();
		refreshSettingsMenu();
	}

	function setPanelsMode(mode) {
		store(PANELS_KEY, mode);
		applyPanelsMode();
		refreshSettingsMenu();
	}

	// The settings window: a button in the top bar (and an entry in the profile menu) opens it. Each choice applies
	// at once, to the app and to the small preview beside the choices, drawn on the current artwork.
	const SETTINGS = [
		["Mode", APPEARANCE_MODES, appearanceMode, (mode) => {
			store(APPEARANCE_KEY, mode);
			applyMode();
		}],
		["Glass", PANEL_MODES, panelsMode, (mode) => setPanelsMode(mode)],
		["Background", BG_MODES, backgroundMode, (mode) => setBackgroundMode(mode)],
		["Controls", PLAYER_LAYOUTS, playerLayout, (mode) => {
			store(PLAYER_LAYOUT_KEY, mode);
			applyPlayerMode();
		}],
		["Player", PLAYER_WIDTHS, playerWidth, (mode) => {
			store(PLAYER_WIDTH_KEY, mode);
			applyPlayerMode();
		}],
	];
	// A music note whose head is a glass bead, with its highlight. Drawn as a mask and painted once: the button's
	// colour is translucent, and overlapping strokes came out lighter
	const SETTINGS_ICON = '<svg viewBox="1.25 1.55 13.5 13.5" width="16" height="16" aria-hidden="true"><mask id="lm-icon-note" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16"><path d="M8.2 11.75V2.6c.5 1.9 4.2 2.3 4.2 5.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5.9" cy="11.75" r="3.1" fill="#fff"/><path d="M4.3 11.2a1.7 1.7 0 0 1 1.45-1.25" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/></mask><rect width="16" height="16" fill="currentColor" mask="url(#lm-icon-note)"/></svg>';

	function resetSettings() {
		store(APPEARANCE_KEY, APPEARANCE_MODES[0][0]);
		store(PANELS_KEY, PANEL_MODES[0][0]);
		store(PLAYER_LAYOUT_KEY, PLAYER_LAYOUTS[0][0]);
		store(PLAYER_WIDTH_KEY, PLAYER_WIDTHS[0][0]);
		resetCanvasSettings();
		resetVisualizerSettings();
		applyPlayerMode();
		setBackgroundMode(BG_MODES[0][0]);
		applyPanelsMode();
		applyMode();
	}

	// The selection of a segmented control is a lens of glass, as in bilalgursen/liquid-glass's GlassTabs (MIT): it
	// slides to the chosen option on a spring, opening up (12% wider, 35% taller) and clearing while it travels or is
	// pressed, and can be dragged from one option to the next. It sits above the labels, and its rim refracts the one
	// it passes over (liquidLensOffset, no frost so the text stays sharp). Reduced motion: it jumps.
	// A refraction-only SVG filter for a small moving lens (liquidLensOffset, pulling `amount` of its half-height at the
	// rim), drawn once for its resting size: its motion is a transform. No frost, so what it bends stays sharp.
	// Null without SVG backdrop filters or with solid surfaces.
	let refractionSerial = 0;
	function refractionFilter(width, height, radius, amount) {
		if (!CSS.supports("backdrop-filter", 'url("#lm-optics-probe")') || matchMedia(SOLID_SURFACES_QUERY).matches) return null;
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(width));
		canvas.height = Math.max(1, Math.round(height));
		const ctx = canvas.getContext("2d");
		if (!ctx) return null;
		const map = ctx.createImageData(canvas.width, canvas.height);
		const strength = (Math.min(width, height) / 2) * amount;
		const offsets = [];
		let max = 0;
		for (let py = 0; py < canvas.height; py++) {
			for (let px = 0; px < canvas.width; px++) {
				const o = liquidLensOffset(px + 0.5, py + 0.5, width, height, radius, strength);
				offsets.push(o.x, o.y);
				max = Math.max(max, Math.abs(o.x), Math.abs(o.y));
			}
		}
		const scale = Math.max(max * 2, 1);
		for (let n = 0; n < offsets.length / 2; n++) {
			map.data[n * 4] = Math.round((offsets[n * 2] / scale + 0.5) * 255);
			map.data[n * 4 + 1] = Math.round((offsets[n * 2 + 1] / scale + 0.5) * 255);
			map.data[n * 4 + 2] = 128;
			map.data[n * 4 + 3] = 255;
		}
		ctx.putImageData(map, 0, 0);
		const id = `lm-refraction-${++refractionSerial}`;
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.setAttribute("width", "0");
		svg.setAttribute("height", "0");
		svg.setAttribute("aria-hidden", "true");
		svg.style.cssText = "position:absolute;pointer-events:none";
		svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${width}" height="${height}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${canvas.toDataURL()}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="lens"/><feDisplacementMap in="SourceGraphic" in2="lens" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
		return { svg, id };
	}

	const LENS_SPRINGS = { slide: { omega: 14, zeta: 0.75 }, drag: { omega: 40, zeta: 0.999 } };
	function segmentedLens(group, buttons, choose) {
		// Two layers move together: the fill and shadow under the labels, the glass (rim, refraction) over them
		const fill = document.createElement("span");
		fill.className = "lm-segmented-lens lm-segmented-lens-fill";
		const lens = document.createElement("span");
		lens.className = "lm-segmented-lens lm-segmented-lens-glass";
		const layers = [fill, lens];
		for (const layer of layers) {
			layer.setAttribute("aria-hidden", "true");
			group.append(layer);
		}
		const motion = matchMedia(MOTION_QUERY);
		const x = { x: 0, v: 0 };
		const w = { x: 0, v: 0 };
		const open = { x: 0, v: 0 };
		let goal = null;
		let base = null;
		let pressed = false;
		let dragX = null;
		let frame = 0;
		let last = 0;
		const selected = () => buttons.findIndex((button) => button.getAttribute("aria-checked") === "true");
		const box = (button) => ({ x: button.offsetLeft + button.offsetWidth / 2, y: button.offsetTop, w: button.offsetWidth, h: button.offsetHeight });

		// The refraction map is drawn once for the lens's resting size; its motion is a transform
		function optics(width, height) {
			const filter = refractionFilter(width, height, height / 2, 0.5);
			if (!filter) return;
			group.querySelector("svg")?.remove();
			group.append(filter.svg);
			lens.style.backdropFilter = `url("#${filter.id}")`;
		}

		function render() {
			const p = Math.min(Math.max(open.x, -0.12), 1.15);
			const sx = (w.x / base.w) * (1 + 0.12 * p);
			const sy = 1 + 0.35 * p;
			for (const layer of layers) {
				layer.style.transform = `translate(${(x.x - base.w / 2).toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
				layer.style.setProperty("--lm-lens-open", Math.min(Math.max(open.x, 0), 1).toFixed(3));
			}
		}
		function tick(now) {
			frame = 0;
			const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
			last = now;
			const target = dragX === null ? goal : { ...goal, x: dragX };
			const spring = dragX === null ? LENS_SPRINGS.slide : LENS_SPRINGS.drag;
			const a = stepSpring(x, target.x, spring, dt);
			const b = stepSpring(w, target.w, spring, dt);
			const traveling = dragX === null && Math.abs(x.x - goal.x) > goal.w * 0.06;
			const c = stepSpring(open, pressed || traveling ? 1 : 0, SWELL_SPRINGS.press, dt);
			render();
			if (a || b || c || pressed) frame = requestAnimationFrame(tick);
			else last = 0;
		}
		const kick = () => {
			if (!frame && lens.isConnected) frame = requestAnimationFrame(tick);
		};

		function sync() {
			const index = selected();
			if (index < 0) return;
			const next = box(buttons[index]);
			if (!next.w) return requestAnimationFrame(sync); // not laid out yet
			const first = !base;
			if (first || Math.abs(base.w - next.w) > 0.5 || Math.abs(base.h - next.h) > 0.5) {
				base = next;
				for (const layer of layers) Object.assign(layer.style, { width: `${next.w}px`, height: `${next.h}px`, top: `${next.y}px` });
				optics(next.w, next.h);
			}
			goal = next;
			if (first || motion.matches) {
				x.x = next.x;
				w.x = next.w;
				x.v = w.v = 0;
				render();
				return;
			}
			kick();
		}

		// Press and drag; a tap still clicks the option. The pointer isn't captured
		let downX = 0;
		let dragged = false;
		const local = (event) => event.clientX - group.getBoundingClientRect().left;
		const centres = () => buttons.map((button) => box(button).x);
		const onMove = (event) => {
			const at = local(event);
			if (!dragged && Math.abs(at - downX) < 4) return;
			dragged = true;
			const all = centres();
			dragX = Math.min(Math.max(at, all[0]), all[all.length - 1]);
			kick();
		};
		const onUp = () => {
			removeEventListener("pointermove", onMove);
			removeEventListener("pointerup", onUp);
			removeEventListener("pointercancel", onUp);
			pressed = false;
			if (dragged && dragX !== null) {
				const all = centres();
				const nearest = all.reduce((best, c, i) => (Math.abs(c - dragX) < Math.abs(all[best] - dragX) ? i : best), 0);
				dragX = null;
				// The click that follows the release would pick the option under the pointer: this one wins
				const swallow = (event) => event.stopPropagation();
				group.addEventListener("click", swallow, { capture: true, once: true });
				setTimeout(() => group.removeEventListener("click", swallow, { capture: true }), 0);
				choose(nearest);
			}
			dragX = null;
			kick();
		};
		group.addEventListener("pointerdown", (event) => {
			if (event.button !== 0 || motion.matches) return;
			pressed = true;
			dragged = false;
			downX = local(event);
			addEventListener("pointermove", onMove);
			addEventListener("pointerup", onUp);
			addEventListener("pointercancel", onUp);
			kick();
		});
		return { sync };
	}

	function settingsContent() {
		const el = (tag, className, text) => {
			const node = document.createElement(tag);
			if (className) node.className = className;
			if (text) node.textContent = text;
			return node;
		};
		const box = el("div", "lm-settings");
		const preview = el("div", "lm-preview");
		preview.setAttribute("aria-hidden", "true");
		const art = el("div", "lm-preview-art");
		const side = el("div", "lm-preview-panel lm-preview-side");
		const main = el("div", "lm-preview-panel lm-preview-main");
		for (let i = 0; i < 3; i++) side.append(el("i"));
		for (let i = 0; i < 4; i++) main.append(el("i"));
		const player = el("div", "lm-preview-player");
		const controls = el("div", "lm-preview-controls");
		for (let i = 0; i < 3; i++) controls.append(el("i"));
		const lcd = el("div", "lm-preview-lcd");
		const cover = el("div", "lm-preview-cover");
		const title = el("div", "lm-preview-title", Spicetify.Player.data?.item?.name || "LiquidMusic");
		lcd.append(cover, title);
		player.append(controls, lcd, el("div", "lm-preview-extra"));
		preview.append(art, side, main, player);

		const choices = el("div", "lm-settings-choices");
		let refreshCanvasControls = () => {};
		let refreshVisualizerControls = () => {};
		const rows = SETTINGS.map(([label, modes, current, apply]) => {
			const row = el("div", "lm-settings-row");
			const name = el("span", "lm-settings-label", label);
			const group = el("div", "lm-segmented");
			group.setAttribute("role", "radiogroup");
			group.setAttribute("aria-label", label);
			const buttons = modes.map(([id, text]) => {
				const button = el("button", "", text);
				button.type = "button";
				button.setAttribute("role", "radio");
				button.addEventListener("click", () => {
					safe(() => apply(id));
					update();
				});
				group.append(button);
				return [id, button];
			});
			row.append(name, group);
			if (label === "Background") {
				const controls = createCanvasSettingsControls(el, () => update());
				row.append(controls.node);
				refreshCanvasControls = controls.sync;
				const vizControls = createVisualizerSettingsControls(el, () => update());
				row.append(vizControls.node);
				refreshVisualizerControls = vizControls.sync;
			}
			choices.append(row);
			const lens = segmentedLens(group, buttons.map(([, button]) => button), (index) => {
				safe(() => apply(modes[index][0]));
				update();
			});
			return () => {
				buttons.forEach(([id, button]) => button.setAttribute("aria-checked", String(id === current())));
				lens.sync();
			};
		});
		const reset = el("button", "lm-settings-reset", "Reset");
		reset.type = "button";
		reset.addEventListener("click", () => {
			safe(resetSettings);
			update();
		});
		choices.append(reset);
		box.append(preview, choices);

		function update() {
			rows.forEach((refresh) => refresh());
			refreshCanvasControls();
			refreshVisualizerControls();
			Object.assign(preview.dataset, {
				theme: root.dataset.lmTheme || "dark",
				glass: panelsMode(),
				background: backgroundMode(),
				controls: playerLayout(),
				player: playerWidth(),
			});
			const url = state.backdropUrl;
			art.style.backgroundImage = cover.style.backgroundImage = url ? `url("${url}")` : "none";
		}
		update();
		return { box, update };
	}

	function openSettings() {
		if (!Spicetify.PopupModal?.display) return warn("Spicetify.PopupModal missing, the settings window can't open");
		const { box, update } = settingsContent();
		refreshSettingsMenu = update;
		Spicetify.PopupModal.display({ title: "LiquidMusic", content: box, isLarge: true });
	}

	// The settings button joins the custom apps' links (ivLyrics, Marketplace…) at the end of their capsule. Spicetify
	// puts it beside back and forward, where it stays when there are no custom apps. Their row is React's and can be
	// rebuilt, so the button goes back whenever it is left out
	function keepWithCustomApps(element) {
		const nav = document.querySelector("#global-nav-bar") || document.body;
		let queued = false;
		const place = () => {
			queued = false;
			const row = document.querySelector(".custom-navlinks-scrollable_container .spicetify-sc-scroller > div");
			if (row && element.parentElement !== row) row.append(element);
			// Same size and glass as the links beside it there; Spicetify's own compact look elsewhere
			const button = element.querySelector("button");
			const inRow = element.parentElement === row;
			if (!button) return;
			for (const name of ["main-globalNav-navLink", "main-globalNav-link-icon", "custom-navlink", "link-subtle"]) button.classList.toggle(name, inRow);
			if (inRow) for (const name of [...button.classList]) if (name.endsWith("button-tertiary--condensed")) button.classList.remove(name);
		};
		new MutationObserver(() => {
			if (!queued) {
				queued = true;
				requestAnimationFrame(place);
			}
		}).observe(nav, { childList: true, subtree: true });
		place();
	}

	function registerSettingsMenu() {
		const { Menu, Topbar } = Spicetify;
		if (Topbar?.Button) {
			const button = new Topbar.Button("LiquidMusic settings", SETTINGS_ICON, () => safe(openSettings), false, false);
			safe(() => keepWithCustomApps(button.element));
		}
		if (Menu?.Item) new Menu.Item("LiquidMusic", false, () => safe(openSettings)).register();
		else if (!Topbar?.Button) warn("Spicetify.Menu and Topbar missing, the settings can't be opened");
	}

	// ---- Loading the artwork into Kawarp
	// Loads run one after the other: unserialized, a slow load for the previous track could land after the current
	// one and leave the wrong cover. Each checks it is still current when its turn comes.
	let kawarpChain = Promise.resolve();
	function queueKawarpLoad(load, request) {
		const next = kawarpChain.then(async () => {
			if (request !== state.request) return false;
			await load();
			return request === state.request;
		});
		kawarpChain = next.catch(() => undefined);
		return next;
	}

	// Fetched at high priority: left to the browser at image priority, the cover can wait behind other requests
	async function fetchCover(url) {
		try {
			const res = await fetch(url, { priority: "high" });
			return res.ok ? await res.blob() : null;
		} catch {
			return null;
		}
	}

	async function loadKawarpCover(kawarp, url, previewUrl, request) {
		const alive = () => !kawarp.disposed && kawarp === state.kawarp && request === state.request;
		const shown = () => {
			if (!alive()) return;
			setKawarpActive(true);
			clearBackdropLayers();
			settleKawarp();
			if (!state.kawarpShown) {
				state.kawarpShown = true;
				setTimeout(() => {
					if (!kawarp.disposed && kawarp === state.kawarp) kawarp.transitionDuration = KAWARP_TRANSITION;
				}, KAWARP_OPTIONS.transitionDuration * 2);
			}
		};
		const full = fetchCover(url);
		const TIMED_OUT = {};
		const early = await Promise.race([full, new Promise((r) => setTimeout(() => r(TIMED_OUT), COVER_PREVIEW_AFTER_MS))]);
		if (!alive()) return;
		if (early === TIMED_OUT && previewUrl && previewUrl !== url) {
			if (await queueKawarpLoad(() => (alive() ? kawarp.loadImage(previewUrl) : undefined), request).catch(() => false)) shown();
		}
		const blob = early === TIMED_OUT ? await full : early;
		if (!alive()) return;
		if (await queueKawarpLoad(() => (alive() ? (blob ? kawarp.loadBlob(blob) : kawarp.loadImage(url)) : undefined), request)) shown();
	}

	function loadBackdrop(url, request, previewUrl, force = false) {
		Object.assign(state, { backdropUrl: url, previewUrl }); // to draw it again when the setting changes
		// Preload so the cross-fade never fades to an empty layer; a newer track cancels an older load.
		const legacy = () => {
			setKawarpActive(false);
			if (!url) return showBackdrop(null);
			const img = new Image();
			img.onload = () => request === state.request && showBackdrop(url);
			img.onerror = () => request === state.request && showBackdrop(null);
			img.src = url;
		};
		// In Visualizer mode (unless reduced motion or vivy failed), vivy owns the backdrop — never spin up Kawarp.
		// If vivy Picture transparency > 0, keep the lightweight CSS blurred cover updated behind the screen-blended canvas.
		if (!force && backgroundMode() === "visualizer" && !usesClassicBackdrop("visualizer") && !vivyState.failed) {
			state.kawarpStale = true;
			if (readVivyPicture().transparency > 0) legacy();
			return;
		}
		// In Canvas mode, avoid creating a WebGL Kawarp context until Canvas & Motion Artwork actually miss:
		// if Canvas already covers the screen, skip; otherwise show the lightweight CSS blur while Canvas loads.
		if (!force && backgroundMode() === "canvas" && !usesClassicBackdrop("canvas") && !canvasState.spicyOpen && (isCanvasCovering() || !state.kawarp)) {
			state.kawarpStale = true;
			if (!isCanvasCovering()) legacy();
			return;
		}
		state.kawarpStale = false;
		if (!url) {
			setKawarpActive(false);
			return showBackdrop(null);
		}
		const kawarp = usesClassicBackdrop(backgroundMode()) ? null : ensureKawarp();
		if (!kawarp) return legacy();
		sizeKawarp();
		loadKawarpCover(kawarp, url, previewUrl, request).catch((e) => {
			if (request !== state.request) return;
			warn("Kawarp could not load the artwork:", e);
			legacy();
		});
	}

	function ensureFallbackBackdrop() {
		if (backgroundMode() === "visualizer" && !usesClassicBackdrop("visualizer") && !vivyState.failed) return;
		const uri = currentItem()?.uri;
		if (uri && analysis.uri !== uri) loadAnalysis(uri, true);
		if (!state.kawarpStale) return;
		if (!canvasState.focused && !state.kawarp) return;
		loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
	}

	// Spicetify.Player.data stays null until the first player event (e.g. after a reload while paused);
	// PlayerAPI already knows the current item.
	function currentItem() {
		return Spicetify.Player.data?.item || safe(() => Spicetify.Platform?.PlayerAPI?.getState?.()?.item) || null;
	}

	// At a cold start Spicetify.GraphQL can be populated after the first track is known: wait for it briefly
	// rather than dropping to colorExtractor (which is broken on Spotify 1.3.x). The wait is paid once: if the
	// query never shows up, later tracks go straight to the fallback.
	let graphqlWaitSpent = false;
	async function graphqlReady(timeoutMs = 5000) {
		for (let waited = 0; ; waited += 100) {
			const gql = Spicetify.GraphQL;
			if (gql?.Request && gql.Definitions?.fetchExtractedColors) return gql;
			if (graphqlWaitSpent || waited >= timeoutMs) {
				graphqlWaitSpent = true;
				return null;
			}
			await new Promise((resolve) => setTimeout(resolve, 100));
		}
	}

	// Spicetify.colorExtractor fails on Spotify 1.3.x ("Resolver not found"); the GraphQL query Spotify
	// itself uses works, so it goes first and colorExtractor stays as the fallback for other versions.
	async function extractSwatches(item, imageUrl) {
		const gql = imageUrl && (await graphqlReady());
		if (gql) {
			const res = await gql.Request(gql.Definitions.fetchExtractedColors, { imageUris: [imageUrl] });
			return swatchesFromExtracted(res?.data?.extractedColors?.[0]);
		}
		return typeof Spicetify.colorExtractor === "function" ? Spicetify.colorExtractor(item.uri) : null;
	}

	// The expanded Now Playing view shows the title and artists at its bottom left: user.css draws them from these
	// variables, as CSS strings
	function showTrackInfo(item) {
		const cssString = (text) => `"${String(text).replace(/[\\"]/g, "\\$&").replace(/\s+/g, " ")}"`;
		const artists = item?.artists?.map((artist) => artist.name).join(", ") || item?.metadata?.artist_name || "";
		for (const [name, text] of [["--lm-track-name", item?.name], ["--lm-track-artists", artists]]) {
			if (text) root.style.setProperty(name, cssString(text));
			else root.style.removeProperty(name);
		}
	}

	async function onSongChange() {
		// Minimized deep sleep: skip all network, image, swatch, Kawarp, and Canvas work until Spotify is visible again.
		if (document.hidden) {
			state.deferredSongChange = true;
			canvasState.request++;
			canvasState.abort?.abort();
			canvasState.abort = null;
			return;
		}
		state.deferredSongChange = false;
		const request = ++state.request;
		const item = currentItem();
		const meta = item?.metadata || {};
		const isAd = meta.is_advertisement === "true" || item?.type === "ad";
		showTrackInfo(isAd ? null : item);
		const imageUrl = isAd ? null : artworkUrl(meta.image_url);
		state.hasImage = !!imageUrl;
		loadBackdrop(imageUrl, request, isAd ? null : artworkUrl(meta.image_small_url));
		loadAnalysis(isAd ? null : item?.uri);
		onCanvasSongChange(isAd ? null : item);
		if (!item?.uri || isAd) {
			state.swatches = null;
			return applyAccent();
		}
		let swatches = null;
		try {
			swatches = await extractSwatches(item, imageUrl);
		} catch (e) {
			warn("colour extraction failed for", item.uri, e);
		}
		if (request !== state.request) return; // a newer track took over while we waited
		state.swatches = swatches;
		applyAccent();
	}

	// The floating controls drawn in Liquid Glass: they get the optical layer and the swell
	const GLASS_SURFACES = ".main-globalNav-historyButtons, .main-globalNav-link-icon, .custom-navlinks-scrollable_container, .main-globalNav-searchInputContainer, .main-globalNav-contentRight > .main-actionButtons:not(.main-globalNav-contentRight), .main-globalNav-contentRight .spicetify-topbar-button, [data-testid='user-widget-link'], .main-nowPlayingBar-container";

	// Springs and swell from bilalgursen/liquid-glass (physics.ts and engine.ts' SPRINGS, glass-layer.tsx; MIT,
	// https://github.com/bilalgursen/liquid-glass). Width and height use different speeds and little damping, so
	// they overshoot out of phase and the glass wobbles like a drop as it grows.
	const SWELL_SPRINGS = { press: { omega: 16, zeta: 0.6 }, hoverX: { omega: 17, zeta: 0.42 }, hoverY: { omega: 12, zeta: 0.34 } };
	function stepSpring(s, target, { omega, zeta }, dt) {
		const d = s.x - target;
		if (zeta > 0.9995) {
			const b = s.v + omega * d;
			const e = Math.exp(-omega * dt);
			s.x = target + (d + b * dt) * e;
			s.v = (s.v - omega * b * dt) * e;
		} else {
			const wd = omega * Math.sqrt(1 - zeta * zeta);
			const b = (s.v + zeta * omega * d) / wd;
			const e = Math.exp(-zeta * omega * dt);
			const cos = Math.cos(wd * dt);
			const sin = Math.sin(wd * dt);
			const x = (d * cos + b * sin) * e;
			s.x = target + x;
			s.v = e * wd * (b * cos - d * sin) - zeta * omega * x;
		}
		const settled = Math.abs(s.x - target) < 5e-4 * Math.max(1, Math.abs(target)) && Math.abs(s.v) < 0.005;
		if (settled) {
			s.x = target;
			s.v = 0;
		}
		return !settled;
	}

	// Liquid Glass surfaces swell under the pointer (up to 4%, 6px a side) and small ones grow a little more while
	// pressed. The innermost surface swells: an icon's circle rather than its whole capsule. Not the player: its glass
	// stays still under the pointer. Off without Liquid Glass, with reduced motion or solid surfaces.
	const SWELL_SKIP = ".main-nowPlayingBar-container";
	// The player's buttons swell one by one instead, each in its own bubble of glass (user.css)
	const PLAYER_BUTTONS = ".main-nowPlayingBar-nowPlayingBar button:not([data-testid='cover-art-button'])";
	const SWELL_SURFACES = `${GLASS_SURFACES}, ${PLAYER_BUTTONS}`;
	function startGlassSwell() {
		const states = new Map();
		const motion = matchMedia(MOTION_QUERY);
		const solid = matchMedia(SOLID_SURFACES_QUERY);
		const enabled = () => root.dataset.lmPanels === "liquid" && !motion.matches && !solid.matches;
		let frame = 0;
		let last = 0;
		const state = (el) => {
			if (!states.has(el)) states.set(el, { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, press: { x: 0, v: 0 }, hovered: false, pressed: false });
			return states.get(el);
		};
		function tick(now) {
			frame = 0;
			const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
			last = now;
			const on = enabled();
			let moving = false;
			for (const [el, st] of states) {
				const w = Math.max(el.offsetWidth, 1);
				const h = Math.max(el.offsetHeight, 1);
				const hover = on && st.hovered && el.isConnected ? 1 : 0;
				const pressable = w <= 80 && h <= 80;
				const a = stepSpring(st.x, hover, SWELL_SPRINGS.hoverX, dt);
				const b = stepSpring(st.y, hover, SWELL_SPRINGS.hoverY, dt);
				const c = stepSpring(st.press, on && st.pressed && pressable ? 1 : 0, SWELL_SPRINGS.press, dt);
				if (!a && !b && !c && !hover && !st.press.x) {
					el.style.scale = "";
					states.delete(el);
					continue;
				}
				const press = Math.min(0.04, 12 / w) * st.press.x;
				const sx = 1 + Math.min(0.04, 12 / w) * st.x.x + press;
				const sy = 1 + Math.min(0.04, 12 / h) * st.y.x + press;
				el.style.scale = `${sx.toFixed(4)} ${sy.toFixed(4)}`;
				moving = true;
			}
			if (moving) frame = requestAnimationFrame(tick);
			else last = 0;
		}
		const kick = () => {
			if (!frame) frame = requestAnimationFrame(tick);
		};
		const surface = (target) => {
			const el = enabled() ? target.closest?.(SWELL_SURFACES) : null;
			return el && !el.matches(SWELL_SKIP) ? el : null;
		};
		document.addEventListener("pointerover", (event) => {
			if (!enabled() && !states.size) return;
			const el = surface(event.target);
			for (const [other, st] of states) if (other !== el) st.hovered = false;
			if (el) state(el).hovered = true;
			kick();
		}, true);
		document.addEventListener("pointerout", (event) => {
			if (event.relatedTarget || (!enabled() && !states.size)) return;
			for (const st of states.values()) st.hovered = st.pressed = false;
			kick();
		}, true);
		document.addEventListener("pointerdown", (event) => {
			if (!enabled() && !states.size) return;
			const el = surface(event.target);
			if (el) state(el).pressed = true;
			kick();
		}, true);
		const release = () => {
			if (!states.size) return;
			for (const st of states.values()) st.pressed = false;
			kick();
		};
		document.addEventListener("pointerup", release, true);
		document.addEventListener("pointercancel", release, true);
	}

	// The sliders' knobs (song progress, volume…), in Liquid Glass, are small pills of glass whose rim bends the track
	// under them; held, the knob opens into a wider, clearer lens on a spring, as in bilalgursen/liquid-glass's
	// RangeSlider (MIT; theirs is WebGL). user.css draws them; this adds the refraction and the motion of the one held.
	// Reduced motion: no opening.
	const SLIDER_SELECTOR = ".playback-progressbar-isInteractive [data-testid='progress-bar']";
	function startGlassKnobs() {
		const motion = matchMedia(MOTION_QUERY);
		let filter = null;
		const syncFilter = () => {
			const want = root.dataset.lmPanels === "liquid";
			if (want && !filter) {
				filter = refractionFilter(24, 16, 8, 0.5);
				if (filter) {
					document.body.append(filter.svg);
					root.style.setProperty("--lm-knob-optics", `url("#${filter.id}")`);
				}
			} else if (!want && filter) {
				filter.svg.remove();
				root.style.removeProperty("--lm-knob-optics");
				filter = null;
			}
		};
		root.addEventListener("lm-material-change", syncFilter);
		syncFilter();
		const open = { x: 0, v: 0 };
		let slider = null;
		let held = false;
		let frame = 0;
		let last = 0;
		function tick(now) {
			frame = 0;
			const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
			last = now;
			const on = held && root.dataset.lmPanels === "liquid" && !motion.matches;
			const moving = stepSpring(open, on ? 1 : 0, SWELL_SPRINGS.press, dt);
			const knob = slider?.querySelector(".progress-bar__slider");
			if (knob) {
				const p = Math.max(open.x, -0.12);
				knob.style.scale = open.x ? `${(1 + 0.6 * p).toFixed(4)} ${(1 + 0.5 * p).toFixed(4)}` : "";
				knob.style.setProperty("--lm-knob-open", Math.min(Math.max(open.x, 0), 1).toFixed(3));
			}
			if (moving || held) frame = requestAnimationFrame(tick);
			else last = 0;
		}
		const kick = () => {
			if (!frame) frame = requestAnimationFrame(tick);
		};
		document.addEventListener("pointerdown", (event) => {
			if (root.dataset.lmPanels !== "liquid" || motion.matches) return;
			const target = event.button === 0 ? event.target.closest?.(SLIDER_SELECTOR) : null;
			if (!target) return;
			// Another slider grabbed before the last one settled: that knob goes back to rest at once
			if (slider && slider !== target) {
				const knob = slider.querySelector(".progress-bar__slider");
				knob?.style.removeProperty("scale");
				knob?.style.removeProperty("--lm-knob-open");
				open.x = open.v = 0;
			}
			slider = target;
			held = true;
			kick();
		}, true);
		const release = () => {
			if (!held) return;
			held = false;
			kick();
		};
		document.addEventListener("pointerup", release, true);
		document.addEventListener("pointercancel", release, true);
	}

	// An optical layer on floating controls, never a filter on their foreground. The displacement map is
	// neutral in the centre and magnifies the backdrop along the rounded edge (liquidLensOffset). The body keeps
	// the mobile material's 3px frost; the rim stays sharp so the frost doesn't erase the lens.
	// Rebuild only on size changes; a bounded bitmap keeps a wide player inexpensive. Chromium supports SVG
	// backdrop filters.
	function startGlassOptics() {
		if (!CSS.supports("backdrop-filter", 'url("#lm-optics-probe")')) return;
		const selector = GLASS_SURFACES;
		const ns = "http://www.w3.org/2000/svg";
		const svg = document.createElementNS(ns, "svg");
		svg.id = "lm-glass-optics";
		svg.setAttribute("aria-hidden", "true");
		svg.setAttribute("width", "0");
		svg.setAttribute("height", "0");
		svg.style.cssText = "position:fixed;pointer-events:none;overflow:hidden";
		const defs = document.createElementNS(ns, "defs");
		svg.append(defs);
		const entries = new Map();
		const solid = matchMedia(SOLID_SURFACES_QUERY);
		let serial = 0;
		let frame = 0;
		let observing = false;
		const create = (name, attributes) => {
			const node = document.createElementNS(ns, name);
			for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
			return node;
		};
		function update(el, entry) {
			const { width, height } = el.getBoundingClientRect();
			if (width < 1 || height < 1) return;
			const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || height / 2, width / 2, height / 2);
			const key = `${Math.round(width)}:${Math.round(height)}:${radius}`;
			if (entry.key === key) return;
			entry.key = key;
			const canvas = document.createElement("canvas");
			const ratio = Math.min(1, 768 / width, 256 / height);
			canvas.width = Math.max(1, Math.round(width * ratio));
			canvas.height = Math.max(1, Math.round(height * ratio));
			const ctx = canvas.getContext("2d");
			if (!ctx) return;
			const map = ctx.createImageData(canvas.width, canvas.height);
			// Pull up to 40% of the shape's half-height at the rim
			const strength = Math.min(width, height) / 2 * 0.4;
			const count = canvas.width * canvas.height;
			const offsets = new Float32Array(count * 2);
			const masks = new Float32Array(count);
			let max = 0;
			for (let y = 0; y < canvas.height; y++) {
				for (let x = 0; x < canvas.width; x++) {
					const n = y * canvas.width + x;
					const lens = liquidLensOffset((x + 0.5) * width / canvas.width, (y + 0.5) * height / canvas.height, width, height, radius, strength);
					offsets[n * 2] = lens.x;
					offsets[n * 2 + 1] = lens.y;
					masks[n] = Math.sqrt(lens.weight);
					max = Math.max(max, Math.abs(lens.x), Math.abs(lens.y));
				}
			}
			// The map spends its 256 levels on the largest offset it actually holds
			const scale = Math.max(max * 2, 1);
			for (let n = 0; n < count; n++) {
				map.data[n * 4] = Math.round((offsets[n * 2] / scale + 0.5) * 255);
				map.data[n * 4 + 1] = Math.round((offsets[n * 2 + 1] / scale + 0.5) * 255);
				// The unused blue channel is the blend mask: clear refracted rim, lightly frosted centre.
				map.data[n * 4 + 2] = Math.round(masks[n] * 255);
				map.data[n * 4 + 3] = 255;
			}
			const margin = Math.ceil(Math.max(3 * 3, max + 2));
			ctx.putImageData(map, 0, 0);
			// Both the blur and the lens sample beyond the rim; leave room so their output isn't cut off there.
			entry.filter.setAttribute("x", -margin);
			entry.filter.setAttribute("y", -margin);
			entry.filter.setAttribute("width", width + margin * 2);
			entry.filter.setAttribute("height", height + margin * 2);
			entry.displacement.setAttribute("scale", scale);
			entry.image.setAttribute("width", width);
			entry.image.setAttribute("height", height);
			entry.image.setAttribute("href", canvas.toDataURL());
			el.style.setProperty("--lm-glass-optics", `url("#${entry.filter.id}")`);
		}
		const resize = new ResizeObserver(() => schedule());
		const observer = new MutationObserver((records) => {
			if (root.dataset.lmPanels !== "liquid" && entries.size === 0) return;
			if (records.some((record) => !svg.contains(record.target))) schedule();
		});
		const syncObserver = () => {
			const want = root.dataset.lmPanels === "liquid" && !solid.matches && !document.hidden;
			if (want && !observing) {
				if (!svg.isConnected) document.body.append(svg);
				observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
				observing = true;
			} else if (!want && observing) {
				observer.disconnect();
				observing = false;
			}
			if (root.dataset.lmPanels !== "liquid" || solid.matches) {
				if (svg.isConnected) svg.remove();
			}
		};
		function refresh() {
			frame = 0;
			syncObserver();
			if (document.hidden) return;
			for (const [el, entry] of entries) {
				if (!el.isConnected || solid.matches || root.dataset.lmPanels !== "liquid") {
					resize.unobserve(el);
					entry.filter.remove();
					el.style.removeProperty("--lm-glass-optics");
					entries.delete(el);
				}
			}
			if (solid.matches || root.dataset.lmPanels !== "liquid") return;
			for (const el of document.querySelectorAll(selector)) {
				// Custom app icons share their parent's material; do not create nested optical surfaces.
				if (el.matches(".main-globalNav-link-icon") && el.closest(".custom-navlinks-scrollable_container")) continue;
				if (!entries.has(el)) {
					const filter = create("filter", { id: `lm-lens-${++serial}`, x: 0, y: 0, width: 1, height: 1, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" });
					const image = create("feImage", { x: 0, y: 0, width: "100%", height: "100%", preserveAspectRatio: "none", result: "lens" });
					const displacement = create("feDisplacementMap", { in: "rimSource", in2: "lens", scale: "0", xChannelSelector: "R", yChannelSelector: "G", result: "refracted" });
					filter.append(
						image,
						create("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "3", result: "soft" }),
						create("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "0.6", result: "rimSource" }),
						displacement,
						create("feColorMatrix", { in: "lens", type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 0", result: "rimMask" }),
						create("feComposite", { in: "refracted", in2: "rimMask", operator: "in", result: "rim" }),
						create("feComposite", { in: "soft", in2: "rimMask", operator: "out", result: "body" }),
						create("feComposite", { in: "rim", in2: "body", operator: "arithmetic", k1: "0", k2: "1", k3: "1", k4: "0" }),
					);
					defs.append(filter);
					entries.set(el, { filter, image, displacement, key: null });
					resize.observe(el);
				}
				update(el, entries.get(el));
			}
		}
		function schedule() {
			if (!frame) frame = requestAnimationFrame(() => safe(refresh));
		}
		root.addEventListener("lm-material-change", schedule);
		solid.addEventListener("change", schedule);
		document.addEventListener("visibilitychange", () => {
			syncObserver();
			if (!document.hidden && root.dataset.lmPanels === "liquid") schedule();
		});
		schedule();
	}

	// ================================================================== Canvas & Motion Artwork background
	// Fallback chain when Background = "Canvas":
	//   1. Spotify Canvas (VP9/WebM via MediaSource)
	//   2. Motion Artwork (album UPC → signed WebM via artworkapi.spicylyrics.org, as Spicy Lyrics does)
	//   3. Animated (Kawarp) fallback
	const CANVAS_BLUR_KEY = "lm-canvas-blur";
	const CANVAS_DIM_KEY = "lm-canvas-dim";
	const CANVAS_DEFAULT_BLUR = 20;
	const CANVAS_DEFAULT_DIM = 0.35;
	const CANVAS_MIME = 'video/webm; codecs="vp9"';
	const CANVAS_CACHE_MAX = 3;
	const CANVAS_CACHE_MAX_BYTES = 4 * 1024 * 1024; // 4 MB total RAM cap across cached Canvas tracks
	const CANVAS_FADE_MS = 600;
	const HIDDEN_RELEASE_DELAY_MS = 5000; // release video decoders & WebGL FBOs after 5s minimized
	const CANVAS_MANIFEST_URL = (fileId) => `https://spclient.wg.spotify.com/manifests/v9/json/sources/${fileId}/options/supports_drm`;
	const MOTION_ALBUM_METADATA_URL = (gid) => `https://spclient.wg.spotify.com/metadata/4/album/${gid}?market=from_token`;
	const MOTION_SIGN_URL = (upc) => `https://artworkapi.spicylyrics.org/client/enqueueRequest?path=gtin14/${upc}`;
	const MOTION_SIGNED_URL_CACHE_MAX = 64;
	const MOTION_META_CACHE_MAX = 200;
	const MOTION_MISS_TTL_MS = 30 * 60 * 1000;
	const MOTION_LOAD_TIMEOUT_MS = 10000;

	const canvasCache = new Map();
	let canvasCacheBytes = 0;
	const motionUpcCache = new Map();
	const motionSignedUrls = new Map();
	const motionMissUntil = new Map();
	const canvasState = {
		initialized: false,
		destroyed: false,
		request: 0,
		abort: null,
		wrap: null,
		videos: [null, null],
		objectUrls: [null, null],
		slot: 0,
		active: false,
		source: null, // "canvas" | "motion" | null
		covering: false,
		coverTimer: 0,
		clearTimer: 0,
		hiddenReleaseTimer: 0,
		activeErrorCleanup: null,
		focused: typeof document !== "undefined" && typeof document.hasFocus === "function" ? document.hasFocus() : true,
		onBattery: false,
		deferredLoad: false,
		battery: null,
		onBatteryChange: null,
		sidebarHooked: new WeakSet(),
		spicyOpen: false,
		spicyObserver: null,
		spicyPageObserver: null,
		spicyPageEl: null,
		spicyTimer: 0,
		listeners: null,
		trackUri: null,
		loadedUri: null,
		loadedUpc: null,
		defWarned: false,
		mseWarned: false,
		gqlWaitSpent: false,
		last: {
			source: "fallback",
			trackUri: null,
			found: false,
			fromCache: false,
			fileId: null,
			profile: null,
			segments: 0,
			bytes: 0,
			albumId: null,
			upc: null,
			motionFound: false,
			motionError: null,
			error: null,
		},
	};

	function storedNumber(key, fallback, min, max) {
		try {
			const raw = localStorage.getItem(key);
			if (raw === null || raw === "") return fallback;
			const num = Number(raw);
			return Number.isFinite(num) ? Math.min(max, Math.max(min, num)) : fallback;
		} catch {
			return fallback;
		}
	}

	const canvasBlur = () => Math.round(storedNumber(CANVAS_BLUR_KEY, CANVAS_DEFAULT_BLUR, 0, 60));
	const canvasDim = () => Math.round(storedNumber(CANVAS_DIM_KEY, CANVAS_DEFAULT_DIM, 0, 0.85) * 100) / 100;

	function applyCanvasStyle() {
		const blur = canvasBlur();
		const dim = canvasDim();
		root.style.setProperty("--lm-canvas-blur", `${blur}px`);
		root.style.setProperty("--lm-canvas-blur-num", String(blur));
		root.style.setProperty("--lm-canvas-dim", String(dim));
		const tier = blur >= 30 ? "ultra" : blur >= 10 ? "high" : blur > 0 ? "mid" : "sharp";
		if (root.dataset.lmCanvasTier !== tier) root.dataset.lmCanvasTier = tier;
	}

	function setCanvasBlur(value) {
		const clamped = Math.round(Math.min(60, Math.max(0, Number(value) || 0)));
		store(CANVAS_BLUR_KEY, String(clamped));
		applyCanvasStyle();
	}

	function setCanvasDim(value) {
		const clamped = Math.round(Math.min(0.85, Math.max(0, Number(value) || 0)) * 100) / 100;
		store(CANVAS_DIM_KEY, String(clamped));
		applyCanvasStyle();
		if (isCanvasBackdropVisible()) safe(applyAccent);
	}

	function resetCanvasSettings() {
		store(CANVAS_BLUR_KEY, String(CANVAS_DEFAULT_BLUR));
		store(CANVAS_DIM_KEY, String(CANVAS_DEFAULT_DIM));
		applyCanvasStyle();
	}

	function createCanvasSettingsControls(el, onUpdate) {
		const node = el("div", "lm-canvas-controls");
		const makeSlider = (label, min, max, step, getValue, format, onInput) => {
			const row = el("label", "lm-canvas-slider");
			const head = el("span", "lm-canvas-slider-head");
			const title = el("span", "lm-canvas-slider-name", label);
			const readout = el("span", "lm-canvas-slider-value");
			head.append(title, readout);
			const input = el("input", "lm-canvas-range");
			input.type = "range";
			input.min = String(min);
			input.max = String(max);
			input.step = String(step);
			input.setAttribute("aria-label", `Canvas ${label}`);
			input.addEventListener("input", () => {
				safe(() => onInput(Number(input.value)));
				readout.textContent = format(getValue());
				onUpdate();
			});
			row.append(head, input);
			node.append(row);
			return () => {
				const v = getValue();
				input.value = String(v);
				readout.textContent = format(v);
			};
		};
		const syncBlur = makeSlider("Blur", 0, 60, 1, canvasBlur, (v) => `${v}px`, setCanvasBlur);
		const syncDim = makeSlider("Dim", 0, 0.85, 0.05, canvasDim, (v) => v.toFixed(2), setCanvasDim);
		return {
			node,
			sync: () => {
				node.hidden = backgroundMode() !== "canvas";
				syncBlur();
				syncDim();
			},
		};
	}

	function isCanvasBackdropVisible() {
		return (
			canvasState.active &&
			!canvasState.spicyOpen &&
			backgroundMode() === "canvas" &&
			!matchMedia(MOTION_QUERY).matches &&
			!matchMedia(TRANSPARENCY_QUERY).matches
		);
	}

	function isCanvasCovering() {
		return isCanvasBackdropVisible() && canvasState.covering;
	}

	// Moving Canvas video can swing brighter (in dark mode) or darker (in light mode) than the album cover's average:
	// combine with a dim-adjusted estimate so LiquidMusic's adaptSurfaces() keeps secondary text legible.
	function canvasSurfaceArtwork(artwork, mode) {
		const dim = canvasDim();
		if (mode === "light") {
			const v = Math.max(80, Math.round(160 * (1 - dim * 0.45)));
			const est = { r: v, g: v, b: v };
			return relativeLuminance(est) < relativeLuminance(artwork) ? est : artwork;
		}
		const v = Math.min(255, Math.round((180 * (1 - dim)) / 0.55));
		const est = { r: v, g: v, b: v };
		return relativeLuminance(est) > relativeLuminance(artwork) ? est : artwork;
	}

	function ensureCanvasLayer() {
		const host = backdrop();
		if (canvasState.wrap?.isConnected && host.contains(canvasState.wrap)) return canvasState.wrap;
		for (const stale of host.querySelectorAll(".lm-backdrop-video-wrap")) stale.remove();
		const wrap = document.createElement("div");
		wrap.className = "lm-backdrop-video-wrap";
		wrap.setAttribute("aria-hidden", "true");
		canvasState.videos = [0, 1].map(() => {
			const video = document.createElement("video");
			video.className = "lm-backdrop-video";
			video.muted = true;
			video.loop = true;
			video.playsInline = true;
			video.preload = "auto";
			video.disablePictureInPicture = true;
			video.setAttribute("muted", "");
			video.setAttribute("loop", "");
			video.setAttribute("playsinline", "");
			video.setAttribute("aria-hidden", "true");
			wrap.append(video);
			return video;
		});
		const dim = document.createElement("div");
		dim.className = "lm-backdrop-video-dim";
		wrap.append(dim);
		// Append after .lm-backdrop-canvas so .lm-backdrop-layer stays at children[0] and [1] for showBackdrop().
		host.append(wrap);
		canvasState.wrap = wrap;
		return wrap;
	}

	function releaseVideoSlot(index) {
		const video = canvasState.videos[index];
		if (video) {
			try {
				video.pause();
				video.classList.remove("is-visible");
				video.removeAttribute("src");
				video.load();
			} catch {}
		}
		if (canvasState.objectUrls[index]) {
			try {
				URL.revokeObjectURL(canvasState.objectUrls[index]);
			} catch {}
			canvasState.objectUrls[index] = null;
		}
	}

	function clearCanvasTimers() {
		if (canvasState.coverTimer) {
			clearTimeout(canvasState.coverTimer);
			canvasState.coverTimer = 0;
		}
		if (canvasState.clearTimer) {
			clearTimeout(canvasState.clearTimer);
			canvasState.clearTimer = 0;
		}
	}

	function syncSpicyPageObserver(page) {
		if (page === canvasState.spicyPageEl) return;
		canvasState.spicyPageObserver?.disconnect();
		canvasState.spicyPageObserver = null;
		canvasState.spicyPageEl = page || null;
		if (page) {
			canvasState.spicyPageObserver = new MutationObserver(() => safe(checkSpicyLyrics));
			canvasState.spicyPageObserver.observe(page, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
		}
	}

	function isSpicyLyricsOpen() {
		try {
			const page = document.getElementById("SpicyLyricsPage");
			syncSpicyPageObserver(page?.isConnected ? page : null);
			const path = Spicetify.Platform?.History?.location?.pathname || location.pathname || "";
			if (/^\/spicylyrics(?:\/|$)/i.test(path)) return true;
			if (!page || !page.isConnected || page.hidden) return false;
			const style = getComputedStyle(page);
			return style.display !== "none" && style.visibility !== "hidden" && parseFloat(style.opacity) !== 0;
		} catch {
			return false;
		}
	}

	function checkSpicyLyrics() {
		const open = isSpicyLyricsOpen();
		if (open === canvasState.spicyOpen) return;
		canvasState.spicyOpen = open;
		backdrop().classList.toggle("lm-canvas-spicy-hidden", open);
		syncCanvasPlayback();
		safe(syncVisualizer);
		safe(applyAccent);
		if (!open && backgroundMode() === "canvas" && !matchMedia(MOTION_QUERY).matches && !matchMedia(TRANSPARENCY_QUERY).matches) {
			const item = currentItem();
			const uri = item?.uri || null;
			if (uri && uri !== canvasState.loadedUri) safe(() => loadCanvasForItem(item));
		}
	}

	function shouldSuppressSidebarCanvas() {
		return (
			backgroundMode() === "canvas" &&
			!canvasState.spicyOpen &&
			!matchMedia(MOTION_QUERY).matches &&
			!matchMedia(TRANSPARENCY_QUERY).matches
		);
	}

	// Avoid decoding a second copy of the Canvas video inside Spotify's Right Sidebar (Now Playing panel)
	// while the full-window Canvas background is active. Pausing keeps frame 0/poster intact with 0% CPU decode.
	function syncSidebarCanvasVideos() {
		const suppress = shouldSuppressSidebarCanvas();
		const sVal = suppress ? "1" : "0";
		if (root.dataset.lmSuppressSidebarCanvas !== sVal) root.dataset.lmSuppressSidebarCanvas = sVal;
		const sidebar = document.querySelector(".Root__right-sidebar");
		if (!sidebar) return;
		const videos = sidebar.querySelectorAll("video");
		for (let i = 0; i < videos.length; i++) {
			const v = videos[i];
			if (v.closest("#SpicyLyricsNPVCard, #SpicyLyricsPage")) continue;
			if (!canvasState.sidebarHooked.has(v)) {
				canvasState.sidebarHooked.add(v);
				v.addEventListener("play", () => {
					if (shouldSuppressSidebarCanvas()) {
						try {
							v.pause();
						} catch {}
					}
				});
			}
			if (suppress) {
				if (!v.paused) {
					try {
						v.pause();
					} catch {}
				}
			} else if (v.paused && Spicetify.Player.isPlaying?.() && !document.hidden) {
				v.play().catch(() => {});
			}
		}
	}

	function shouldPlayCanvasVideo() {
		return (
			isCanvasBackdropVisible() &&
			!document.hidden &&
			canvasState.focused &&
			!canvasState.onBattery &&
			!!Spicetify.Player.isPlaying?.()
		);
	}

	function syncCanvasPlayback() {
		const host = backdrop();
		const visible = isCanvasBackdropVisible();
		host.classList.toggle("lm-canvas-active", visible);
		host.classList.toggle("lm-canvas-spicy-hidden", canvasState.spicyOpen);
		const play = shouldPlayCanvasVideo();
		const activeVideo = canvasState.videos[canvasState.slot];
		const inactiveVideo = canvasState.videos[1 - canvasState.slot];
		if (activeVideo) {
			if (play && activeVideo.readyState >= 2) {
				activeVideo.play().catch(() => {});
			} else {
				try {
					activeVideo.pause();
				} catch {}
			}
		}
		if (inactiveVideo && !inactiveVideo.classList.contains("is-visible")) {
			try {
				inactiveVideo.pause();
			} catch {}
		}
		syncSidebarCanvasVideos();
		syncAnimation();
	}

	function deactivateCanvas(immediate = false) {
		canvasState.request++;
		canvasState.abort?.abort();
		canvasState.abort = null;
		canvasState.activeErrorCleanup?.();
		canvasState.activeErrorCleanup = null;
		clearCanvasTimers();
		const wasActive = canvasState.active;
		canvasState.active = false;
		canvasState.source = null;
		canvasState.covering = false;
		canvasState.loadedUri = null;
		canvasState.loadedUpc = null;
		ensureFallbackBackdrop();
		backdrop().classList.remove("lm-canvas-active");
		if (wasActive) safe(applyAccent);
		syncAnimation();
		if (immediate) {
			releaseVideoSlot(0);
			releaseVideoSlot(1);
		} else {
			canvasState.clearTimer = setTimeout(() => {
				canvasState.clearTimer = 0;
				if (!canvasState.active) {
					releaseVideoSlot(0);
					releaseVideoSlot(1);
				}
			}, CANVAS_FADE_MS + 80);
		}
	}

	async function canvasGraphqlReady(timeoutMs = 5000) {
		for (let waited = 0; ; waited += 100) {
			const gql = Spicetify.GraphQL;
			if (gql?.Request && gql.Definitions?.canvas) return gql;
			if (canvasState.gqlWaitSpent || waited >= timeoutMs) {
				canvasState.gqlWaitSpent = true;
				if (gql?.Request && !gql.Definitions?.canvas && !canvasState.defWarned) {
					canvasState.defWarned = true;
					warn("Spicetify.GraphQL.Definitions.canvas is not available on this Spotify version; falling back to Animated background");
				}
				return null;
			}
			await new Promise((resolve) => setTimeout(resolve, 100));
		}
	}

	async function getSpotifyAccessToken() {
		try {
			const direct = Spicetify.Platform?.Session?.accessToken;
			if (typeof direct === "string" && direct) return direct;
			if (typeof Spicetify.Platform?.AuthorizationAPI?.getState === "function") {
				const auth = await Spicetify.Platform.AuthorizationAPI.getState();
				if (typeof auth?.token?.accessToken === "string" && auth.token.accessToken) return auth.token.accessToken;
			}
		} catch {}
		return null;
	}

	function getCachedCanvas(uri) {
		if (!canvasCache.has(uri)) return null;
		const entry = canvasCache.get(uri);
		canvasCache.delete(uri);
		canvasCache.set(uri, entry);
		return entry;
	}

	function putCachedCanvas(uri, entry) {
		if (canvasCache.has(uri)) {
			canvasCacheBytes -= canvasCache.get(uri).totalBytes || 0;
			canvasCache.delete(uri);
		}
		canvasCache.set(uri, entry);
		canvasCacheBytes += entry.totalBytes || 0;
		while (canvasCache.size > CANVAS_CACHE_MAX || (canvasCache.size > 1 && canvasCacheBytes > CANVAS_CACHE_MAX_BYTES)) {
			const oldest = canvasCache.keys().next().value;
			canvasCacheBytes -= canvasCache.get(oldest)?.totalBytes || 0;
			canvasCache.delete(oldest);
		}
	}

	function summarizeProfile(profile) {
		if (!profile) return null;
		return {
			id: profile.id ?? profile.profile_id ?? null,
			width: profile.video_width ?? profile.width ?? null,
			height: profile.video_height ?? profile.height ?? null,
			codec: profile.video_codec ?? null,
			fileType: profile.file_type ?? null,
			bitrate: profile.video_bitrate ?? profile.bitrate ?? null,
		};
	}

	async function fetchCanvasBuffers(uri, signal) {
		const cached = getCachedCanvas(uri);
		if (cached) return { ...cached, found: true, fromCache: true };

		const gql = await canvasGraphqlReady();
		if (signal.aborted) return null;
		if (!gql) return { found: false, error: "Spicetify.GraphQL.Definitions.canvas unavailable" };

		let gqlRes;
		try {
			gqlRes = await gql.Request(gql.Definitions.canvas, { trackUri: uri });
		} catch (e) {
			return { found: false, error: `Canvas GraphQL request failed: ${e?.message || e}` };
		}
		if (signal.aborted) return null;

		const canvas = gqlRes?.data?.trackUnion?.canvas;
		if (!canvas || typeof canvas.type !== "string" || !canvas.type.includes("VIDEO") || !isValidCanvasFileId(canvas.fileId)) {
			return { found: false, error: null };
		}

		const token = await getSpotifyAccessToken();
		if (signal.aborted) return null;
		if (!token) return { found: false, fileId: canvas.fileId, error: "No Spotify access token available" };

		let manifest;
		try {
			const res = await fetch(CANVAS_MANIFEST_URL(canvas.fileId), {
				headers: { authorization: `Bearer ${token}` },
				signal,
			});
			if (!res.ok) return { found: false, fileId: canvas.fileId, error: `Manifest HTTP ${res.status}` };
			manifest = await res.json();
		} catch (e) {
			if (signal.aborted) return null;
			return { found: false, fileId: canvas.fileId, error: `Manifest fetch failed: ${e?.message || e}` };
		}
		if (signal.aborted) return null;

		const targetWidth = canvasBlur() >= 10 ? 480 : CANVAS_TARGET_WIDTH;
		const built = buildCanvasSegmentUrls(manifest, targetWidth);
		if (built.error) return { found: false, fileId: canvas.fileId, error: built.error };

		const urls = [built.initUrl, ...built.segmentUrls];
		for (const url of urls) {
			if (!CANVAS_CDN_URL_RE.test(url)) return { found: false, fileId: canvas.fileId, profile: built.profile, error: "Disallowed CDN URL" };
		}
		let buffers;
		let totalBytes = 0;
		try {
			buffers = await Promise.all(
				urls.map(async (url) => {
					const res = await fetch(url, { signal });
					if (!res.ok) throw new Error(`Segment HTTP ${res.status}`);
					const declared = Number(res.headers.get("content-length"));
					if (Number.isFinite(declared) && declared > CANVAS_MAX_BYTES) throw new Error("Canvas exceeds 10 MB cap");
					const buf = await res.arrayBuffer();
					totalBytes += buf.byteLength;
					if (totalBytes > CANVAS_MAX_BYTES) throw new Error("Canvas exceeds 10 MB cap");
					return buf;
				}),
			);
		} catch (e) {
			if (signal.aborted) return null;
			return { found: false, fileId: canvas.fileId, profile: built.profile, error: e?.message || `Segment fetch failed: ${e}` };
		}

		const entry = { fileId: canvas.fileId, profile: built.profile, buffers, totalBytes };
		putCachedCanvas(uri, entry);
		return { ...entry, found: true, fromCache: false };
	}

	function attachBuffersToVideo(video, slotIndex, buffers, req, signal) {
		return new Promise((resolve, reject) => {
			if (typeof MediaSource === "undefined" || !MediaSource.isTypeSupported(CANVAS_MIME)) {
				if (!canvasState.mseWarned) {
					canvasState.mseWarned = true;
					warn(`MediaSource does not support ${CANVAS_MIME}; falling back to Animated background`);
				}
				return reject(new Error(`MediaSource unsupported (${CANVAS_MIME})`));
			}
			releaseVideoSlot(slotIndex);
			const ms = new MediaSource();
			const url = URL.createObjectURL(ms);
			canvasState.objectUrls[slotIndex] = url;

			let settled = false;
			let readyTimeout = 0;
			const cleanup = () => {
				if (readyTimeout) {
					clearTimeout(readyTimeout);
					readyTimeout = 0;
				}
				video.removeEventListener("error", onVideoError);
				video.removeEventListener("loadeddata", onReady);
				video.removeEventListener("canplay", onReady);
				ms.removeEventListener("sourceopen", onSourceOpen);
				signal?.removeEventListener("abort", onSignalAbort);
			};
			const fail = (err) => {
				if (settled) return;
				settled = true;
				cleanup();
				reject(err instanceof Error ? err : new Error(String(err)));
			};
			const finishReady = () => {
				if (settled) return;
				settled = true;
				cleanup();
				resolve();
			};
			const stale = () => req !== canvasState.request || canvasState.destroyed || !!signal?.aborted;

			const onVideoError = () => fail(new Error(`Video decode error (${video.error?.code || "unknown"})`));
			const onSignalAbort = () => fail(new Error("aborted"));
			const onReady = () => finishReady();

			const onSourceOpen = async () => {
				if (stale()) return fail(new Error("aborted"));
				let sb;
				try {
					sb = ms.addSourceBuffer(CANVAS_MIME);
					sb.mode = "sequence";
				} catch (e) {
					return fail(e);
				}
				try {
					for (const buf of buffers) {
						if (stale() || ms.readyState !== "open") return fail(new Error("aborted"));
						await new Promise((res, rej) => {
							const done = () => {
								sb.removeEventListener("updateend", done);
								sb.removeEventListener("error", onErr);
								sb.removeEventListener("abort", onAbort);
								signal?.removeEventListener("abort", onAbort);
								res();
							};
							const onErr = () => {
								sb.removeEventListener("updateend", done);
								sb.removeEventListener("error", onErr);
								sb.removeEventListener("abort", onAbort);
								signal?.removeEventListener("abort", onAbort);
								rej(new Error("SourceBuffer append error"));
							};
							const onAbort = () => {
								sb.removeEventListener("updateend", done);
								sb.removeEventListener("error", onErr);
								sb.removeEventListener("abort", onAbort);
								signal?.removeEventListener("abort", onAbort);
								rej(new Error("SourceBuffer append aborted"));
							};
							sb.addEventListener("updateend", done, { once: true });
							sb.addEventListener("error", onErr, { once: true });
							sb.addEventListener("abort", onAbort, { once: true });
							signal?.addEventListener("abort", onAbort, { once: true });
							sb.appendBuffer(new Uint8Array(buf));
						});
					}
					if (stale()) return fail(new Error("aborted"));
					if (ms.readyState === "open") ms.endOfStream();
				} catch (e) {
					return fail(e);
				}

				if (video.readyState >= 2) return finishReady();
				readyTimeout = setTimeout(() => fail(new Error("Timed out waiting for Canvas first frame")), 5000);
				video.addEventListener("loadeddata", onReady, { once: true });
				video.addEventListener("canplay", onReady, { once: true });
			};

			if (stale()) return fail(new Error("aborted"));
			video.addEventListener("error", onVideoError, { once: true });
			ms.addEventListener("sourceopen", onSourceOpen, { once: true });
			signal?.addEventListener("abort", onSignalAbort, { once: true });

			video.src = url;
			try {
				video.load();
			} catch {}
		});
	}

	// ---- Motion Artwork helpers (album UPC → signed WebM URL)
	function isMotionMissed(upc) {
		const until = motionMissUntil.get(upc);
		if (until === undefined) return false;
		if (Date.now() < until) return true;
		motionMissUntil.delete(upc);
		return false;
	}

	function markMotionMissed(upc) {
		motionSignedUrls.delete(upc);
		motionMissUntil.delete(upc);
		motionMissUntil.set(upc, Date.now() + MOTION_MISS_TTL_MS);
		while (motionMissUntil.size > MOTION_META_CACHE_MAX) {
			motionMissUntil.delete(motionMissUntil.keys().next().value);
		}
	}

	function putMotionUpc(albumId, upc) {
		motionUpcCache.delete(albumId);
		motionUpcCache.set(albumId, upc);
		while (motionUpcCache.size > MOTION_META_CACHE_MAX) {
			motionUpcCache.delete(motionUpcCache.keys().next().value);
		}
	}

	function forgetMotionUrl(upc, url) {
		if (motionSignedUrls.get(upc) === url) motionSignedUrls.delete(upc);
	}

	async function fetchAlbumUpc(albumId, signal) {
		if (motionUpcCache.has(albumId)) return { upc: motionUpcCache.get(albumId), error: null };
		const gid = safe(() => Spicetify.URI?.idToHex?.(albumId)) || base62ToHex(albumId);
		if (!gid) return { upc: null, error: "Could not convert album ID to hex" };

		const send = async (token) => {
			const headers = {
				Accept: "application/json",
				Authorization: `Bearer ${token}`,
			};
			if (Spicetify.Platform?.version) headers["Spotify-App-Version"] = Spicetify.Platform.version;
			if (Spicetify.Platform?.PlatformData?.app_platform) headers["App-Platform"] = Spicetify.Platform.PlatformData.app_platform;
			return fetch(MOTION_ALBUM_METADATA_URL(gid), { headers, signal });
		};

		let token = await getSpotifyAccessToken();
		if (signal.aborted) return null;
		if (!token) return { upc: null, error: "No Spotify access token for album metadata" };
		try {
			let res = await send(token);
			if (res.status === 401 && typeof Spicetify.Platform?.AuthorizationAPI?.getState === "function") {
				const auth = await Spicetify.Platform.AuthorizationAPI.getState();
				const freshToken = auth?.token?.accessToken;
				if (freshToken && freshToken !== token) {
					token = freshToken;
					res = await send(token);
				}
			}
			if (res.status === 404) {
				putMotionUpc(albumId, null);
				return { upc: null, error: null };
			}
			if (!res.ok) return { upc: null, error: `Album metadata HTTP ${res.status}` };
			const data = await res.json();
			const entry = data?.external_id?.find((e) => e?.type?.toLowerCase() === "upc");
			const upc = normalizeUpc(entry?.id);
			putMotionUpc(albumId, upc);
			return { upc, error: null };
		} catch (e) {
			if (signal.aborted) return null;
			return { upc: null, error: `Album metadata fetch failed: ${e?.message || e}` };
		}
	}

	async function fetchMotionArtworkUrl(upc, signal, fresh = false) {
		const cached = motionSignedUrls.get(upc);
		if (cached && !fresh) {
			motionSignedUrls.delete(upc);
			motionSignedUrls.set(upc, cached);
			return { url: cached, reused: true, error: null };
		}
		try {
			const res = await fetch(MOTION_SIGN_URL(upc), { cache: "no-store", signal });
			if (!res.ok) return { url: null, reused: false, error: `Motion artwork sign API HTTP ${res.status}` };
			const url = buildMotionArtworkUrl(await res.json());
			if (!url) return { url: null, reused: false, error: "Motion artwork sign API returned invalid URL" };
			motionSignedUrls.delete(upc);
			motionSignedUrls.set(upc, url);
			while (motionSignedUrls.size > MOTION_SIGNED_URL_CACHE_MAX) {
				motionSignedUrls.delete(motionSignedUrls.keys().next().value);
			}
			return { url, reused: false, error: null };
		} catch (e) {
			if (signal.aborted) return null;
			return { url: null, reused: false, error: `Motion artwork sign fetch failed: ${e?.message || e}` };
		}
	}

	function attachUrlToVideo(video, slotIndex, url, req, signal) {
		return new Promise((resolve, reject) => {
			releaseVideoSlot(slotIndex);
			let settled = false;
			let readyTimeout = 0;
			const cleanup = () => {
				if (readyTimeout) {
					clearTimeout(readyTimeout);
					readyTimeout = 0;
				}
				video.removeEventListener("error", onVideoError);
				video.removeEventListener("loadeddata", onReady);
				video.removeEventListener("canplay", onReady);
				video.removeEventListener("playing", onReady);
				signal?.removeEventListener("abort", onSignalAbort);
			};
			const fail = (err, code = 0) => {
				if (settled) return;
				settled = true;
				cleanup();
				const error = err instanceof Error ? err : new Error(String(err));
				error.mediaErrorCode = code;
				reject(error);
			};
			const finishReady = () => {
				if (settled) return;
				settled = true;
				cleanup();
				if (!shouldPlayCanvasVideo()) {
					try {
						video.pause();
					} catch {}
				}
				resolve();
			};
			const stale = () => req !== canvasState.request || canvasState.destroyed || !!signal?.aborted;
			const onVideoError = () => {
				const code = video.error?.code || 0;
				fail(new Error(`Motion artwork video error (code ${code || "unknown"})`), code);
			};
			const onSignalAbort = () => fail(new Error("aborted"));
			const onReady = () => finishReady();

			if (stale()) return fail(new Error("aborted"));
			readyTimeout = setTimeout(() => fail(new Error("Timed out loading motion artwork")), MOTION_LOAD_TIMEOUT_MS);
			video.addEventListener("error", onVideoError, { once: true });
			video.addEventListener("loadeddata", onReady, { once: true });
			video.addEventListener("canplay", onReady, { once: true });
			video.addEventListener("playing", onReady, { once: true });
			signal?.addEventListener("abort", onSignalAbort, { once: true });

			video.src = url;
			video.play().catch(() => {});
		});
	}

	async function tryLoadMotionArtwork(item, req, signal) {
		const albumId = extractAlbumId(item);
		if (!albumId) return { ok: false, albumId: null, upc: null, error: null };

		const upcRes = await fetchAlbumUpc(albumId, signal);
		if (!upcRes || signal.aborted || req !== canvasState.request) return null;
		const { upc } = upcRes;
		if (!upc) return { ok: false, albumId, upc: null, error: upcRes.error };
		if (isMotionMissed(upc)) return { ok: false, albumId, upc, error: null };

		// Same album already playing motion artwork: keep the live video seamlessly without reloading.
		if (canvasState.active && canvasState.source === "motion" && canvasState.loadedUpc === upc && canvasState.videos[canvasState.slot]?.readyState >= 2) {
			return { ok: true, reusedActive: true, fromCache: true, albumId, upc, error: null };
		}

		ensureCanvasLayer();
		const incomingSlot = 1 - canvasState.slot;
		const outgoingSlot = canvasState.slot;
		const incoming = canvasState.videos[incomingSlot];
		const outgoing = canvasState.videos[outgoingSlot];

		let signed = await fetchMotionArtworkUrl(upc, signal, false);
		if (!signed || signal.aborted || req !== canvasState.request) return null;
		if (!signed.url) return { ok: false, albumId, upc, error: signed.error };

		for (let attempt = 0; attempt < 2; attempt++) {
			try {
				await attachUrlToVideo(incoming, incomingSlot, signed.url, req, signal);
				return { ok: true, reusedActive: false, fromCache: signed.reused, albumId, upc, url: signed.url, incomingSlot, outgoingSlot, incoming, outgoing, error: null };
			} catch (e) {
				if (req !== canvasState.request || canvasState.destroyed || signal.aborted) {
					releaseVideoSlot(incomingSlot);
					return null;
				}
				forgetMotionUrl(upc, signed.url);
				releaseVideoSlot(incomingSlot);
				if (attempt === 0 && signed.reused) {
					signed = await fetchMotionArtworkUrl(upc, signal, true);
					if (!signed || signal.aborted || req !== canvasState.request) return null;
					if (signed.url) continue;
					return { ok: false, albumId, upc, error: signed.error };
				}
				if (e?.mediaErrorCode && e.mediaErrorCode !== 2) {
					markMotionMissed(upc);
					return { ok: false, albumId, upc, error: null };
				}
				return { ok: false, albumId, upc, error: e?.message || String(e) };
			}
		}
		return { ok: false, albumId, upc, error: null };
	}

	function revealVideoSlot(incomingSlot, outgoingSlot, source, uri, upc, signedUrl) {
		const incoming = canvasState.videos[incomingSlot];
		const outgoing = canvasState.videos[outgoingSlot];
		canvasState.activeErrorCleanup?.();
		canvasState.activeErrorCleanup = null;
		clearCanvasTimers();

		canvasState.slot = incomingSlot;
		canvasState.active = true;
		canvasState.source = source;
		canvasState.loadedUri = uri;
		canvasState.loadedUpc = upc || null;

		if (source === "motion" && upc && signedUrl) {
			const onMidLoopError = () => {
				if (canvasState.slot !== incomingSlot || canvasState.source !== "motion") return;
				forgetMotionUrl(upc, signedUrl);
				deactivateCanvas(false);
			};
			incoming.addEventListener("error", onMidLoopError, { once: true });
			canvasState.activeErrorCleanup = () => incoming.removeEventListener("error", onMidLoopError);
		}

		backdrop().classList.toggle("lm-canvas-active", isCanvasBackdropVisible());
		incoming.classList.add("is-visible");
		outgoing?.classList.remove("is-visible");

		if (shouldPlayCanvasVideo()) {
			incoming.play().catch(() => {});
		} else {
			try {
				incoming.pause();
			} catch {}
		}

		safe(applyAccent);
		canvasState.covering = false;
		canvasState.coverTimer = setTimeout(() => {
			canvasState.coverTimer = 0;
			if (canvasState.active && canvasState.slot === incomingSlot) {
				canvasState.covering = true;
				state.settleUntil = 0;
				releaseVideoSlot(outgoingSlot);
				clearBackdropLayers();
				analysis.data = null;
				disposeKawarp();
				syncAnimation();
			}
		}, CANVAS_FADE_MS + 80);
	}

	async function loadCanvasForItem(item) {
		const uri = item?.uri || null;
		canvasState.trackUri = uri;

		if (
			canvasState.destroyed ||
			backgroundMode() !== "canvas" ||
			matchMedia(MOTION_QUERY).matches ||
			matchMedia(TRANSPARENCY_QUERY).matches
		) {
			deactivateCanvas(false);
			return;
		}
		if (canvasState.spicyOpen) {
			canvasState.request++;
			canvasState.abort?.abort();
			canvasState.abort = null;
			syncCanvasPlayback();
			return;
		}
		// While minimized or out of focus, don't download or decode new Canvas/Motion Artwork videos:
		// release any stale video from a previous song so the static backdrop matches, and load immediately on focus.
		if (document.hidden || !canvasState.focused) {
			canvasState.deferredLoad = true;
			if (canvasState.loadedUri !== uri) deactivateCanvas(true);
			else syncCanvasPlayback();
			return;
		}
		canvasState.deferredLoad = false;
		if (!uri || !uri.startsWith("spotify:track:")) {
			canvasState.last = {
				source: "fallback",
				trackUri: uri,
				found: false,
				fromCache: false,
				fileId: null,
				profile: null,
				segments: 0,
				bytes: 0,
				albumId: null,
				upc: null,
				motionFound: false,
				motionError: null,
				error: null,
			};
			deactivateCanvas(false);
			return;
		}
		if (canvasState.active && canvasState.loadedUri === uri && canvasState.videos[canvasState.slot]?.readyState >= 2) {
			syncCanvasPlayback();
			return;
		}

		const req = ++canvasState.request;
		canvasState.abort?.abort();
		const abort = new AbortController();
		canvasState.abort = abort;
		if (canvasState.active && canvasState.coverTimer) {
			canvasState.covering = true;
			state.settleUntil = 0;
			releaseVideoSlot(1 - canvasState.slot);
			syncAnimation();
		}
		clearCanvasTimers();

		// 1. Try Spotify Canvas first
		let canvasResult;
		try {
			canvasResult = await fetchCanvasBuffers(uri, abort.signal);
		} catch (e) {
			if (req !== canvasState.request || abort.signal.aborted) return;
			canvasResult = { found: false, error: e?.message || String(e) };
		}
		if (req !== canvasState.request || canvasState.destroyed || !canvasResult) return;

		let canvasError = canvasResult.error || null;
		if (canvasResult.found) {
			ensureCanvasLayer();
			const incomingSlot = 1 - canvasState.slot;
			const outgoingSlot = canvasState.slot;
			const incoming = canvasState.videos[incomingSlot];
			try {
				await attachBuffersToVideo(incoming, incomingSlot, canvasResult.buffers, req, abort.signal);
				if (req !== canvasState.request || canvasState.destroyed) {
					releaseVideoSlot(incomingSlot);
					return;
				}
				canvasState.last = {
					source: "canvas",
					trackUri: uri,
					found: true,
					fromCache: !!canvasResult.fromCache,
					fileId: canvasResult.fileId || null,
					profile: summarizeProfile(canvasResult.profile),
					segments: canvasResult.buffers.length,
					bytes: canvasResult.totalBytes,
					albumId: extractAlbumId(item),
					upc: null,
					motionFound: false,
					motionError: null,
					error: null,
				};
				revealVideoSlot(incomingSlot, outgoingSlot, "canvas", uri, null, null);
				return;
			} catch (e) {
				if (req !== canvasState.request || canvasState.destroyed) {
					releaseVideoSlot(incomingSlot);
					return;
				}
				canvasError = e?.message || String(e);
				warn("Canvas playback failed for", uri, "-", canvasError);
				releaseVideoSlot(incomingSlot);
			}
		} else if (canvasError) {
			warn("Canvas unavailable for", uri, "-", canvasError);
		}

		// 2. No playable Canvas → try Motion Artwork
		const motionResult = await tryLoadMotionArtwork(item, req, abort.signal);
		if (req !== canvasState.request || canvasState.destroyed || !motionResult) return;

		if (motionResult.ok) {
			canvasState.last = {
				source: "motion",
				trackUri: uri,
				found: false,
				fromCache: !!motionResult.fromCache,
				fileId: canvasResult.fileId || null,
				profile: summarizeProfile(canvasResult.profile),
				segments: 0,
				bytes: 0,
				albumId: motionResult.albumId,
				upc: motionResult.upc,
				motionFound: true,
				motionError: null,
				error: canvasError,
			};
			if (motionResult.reusedActive) {
				canvasState.loadedUri = uri;
				syncCanvasPlayback();
				return;
			}
			revealVideoSlot(motionResult.incomingSlot, motionResult.outgoingSlot, "motion", uri, motionResult.upc, motionResult.url);
			return;
		}

		// 3. Neither Canvas nor Motion Artwork → fall back to Animated (Kawarp)
		if (motionResult.error) warn("Motion artwork unavailable for", uri, "-", motionResult.error);
		canvasState.last = {
			source: "fallback",
			trackUri: uri,
			found: !!canvasResult.found,
			fromCache: false,
			fileId: canvasResult.fileId || null,
			profile: summarizeProfile(canvasResult.profile),
			segments: 0,
			bytes: 0,
			albumId: motionResult.albumId,
			upc: motionResult.upc,
			motionFound: false,
			motionError: motionResult.error,
			error: canvasError,
		};
		deactivateCanvas(false);
	}

	function onCanvasSongChange(item) {
		if (!canvasState.initialized) return;
		safe(syncSidebarCanvasVideos);
		if (backgroundMode() !== "canvas") {
			canvasState.trackUri = item?.uri || null;
			return;
		}
		safe(() => loadCanvasForItem(item));
	}

	function onCanvasModeChange(mode) {
		if (!canvasState.initialized) return;
		syncSidebarCanvasVideos();
		if (mode === "canvas" && !matchMedia(MOTION_QUERY).matches && !matchMedia(TRANSPARENCY_QUERY).matches) {
			safe(() => loadCanvasForItem(currentItem()));
		} else {
			deactivateCanvas(mode === "visualizer");
		}
	}

	function onCanvasMediaPrefChange() {
		if (!canvasState.initialized) return;
		syncSidebarCanvasVideos();
		if (backgroundMode() === "canvas") {
			if (matchMedia(MOTION_QUERY).matches || matchMedia(TRANSPARENCY_QUERY).matches) {
				deactivateCanvas(true);
				loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
			} else {
				loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
				if (!analysis.data) loadAnalysis(currentItem()?.uri);
				safe(() => loadCanvasForItem(currentItem()));
			}
		} else if (backgroundMode() === "visualizer") {
			safe(syncVisualizer);
			if (matchMedia(MOTION_QUERY).matches || matchMedia(TRANSPARENCY_QUERY).matches) {
				loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
			}
		} else {
			syncCanvasPlayback();
		}
	}

	function cleanupCanvas() {
		canvasState.destroyed = true;
		canvasState.initialized = false;
		canvasState.request++;
		canvasState.abort?.abort();
		canvasState.abort = null;
		canvasState.activeErrorCleanup?.();
		canvasState.activeErrorCleanup = null;
		clearCanvasTimers();
		if (canvasState.hiddenReleaseTimer) {
			clearTimeout(canvasState.hiddenReleaseTimer);
			canvasState.hiddenReleaseTimer = 0;
		}
		if (canvasState.spicyTimer) {
			clearTimeout(canvasState.spicyTimer);
			canvasState.spicyTimer = 0;
		}
		canvasState.spicyObserver?.disconnect();
		canvasState.spicyObserver = null;
		canvasState.spicyPageObserver?.disconnect();
		canvasState.spicyPageObserver = null;
		canvasState.spicyPageEl = null;
		canvasState.listeners?.abort();
		canvasState.listeners = null;
		if (canvasState.battery && canvasState.onBatteryChange) {
			try {
				canvasState.battery.removeEventListener("chargingchange", canvasState.onBatteryChange);
			} catch {}
		}
		canvasState.battery = null;
		canvasState.onBatteryChange = null;
		releaseVideoSlot(0);
		releaseVideoSlot(1);
		canvasState.wrap?.remove();
		canvasState.wrap = null;
		canvasState.videos = [null, null];
		canvasState.active = false;
		canvasState.source = null;
		canvasState.covering = false;
		canvasState.loadedUri = null;
		canvasState.loadedUpc = null;
		delete root.dataset.lmSuppressSidebarCanvas;
		document.getElementById("lm-backdrop")?.classList.remove("lm-canvas-active", "lm-canvas-spicy-hidden");
		cleanupVisualizer();
	}

	// ================================================================== Visualizer (vivy) background
	// Runs the exact installed vivy behind-lyrics engine (extensions/visualizer/behind-lyrics.js) inside
	// #lm-backdrop when Background = "Visualizer" is chosen, without touching CustomApps\visualizer or
	// colliding with Spicy Lyrics' own vivy instance. Shares ALL vivy settings (Preset, Knobs, Effects,
	// Colour, Picture, Frame rate) directly via vivy's localStorage keys, while keeping Darkness separate.
	const VIVY_SCRIPT_URL = "extensions/visualizer/behind-lyrics.js";
	const VIVY_SPICY_STORAGE_KEY = "vivy:behind-lyrics";
	const VIVY_SPICY_EVENT = "vivy-behind-lyrics";
	const VIVY_PRESET_KEY = "vivy:preset";
	const VIVY_PICTURE_KEY = "vivy:picture";
	const VIVY_BG_STORAGE_KEY = "lm-vivy-bg";
	const VIVY_BG_EVENT = "lm-vivy-bg";
	const VIVY_PRESETS = [
		["ridge", "Ridgeline"],
		["layers3d", "Drift"],
	];
	const VIVY_DEFAULT_PRESET = "ridge";
	const VIVY_DEFAULT_DIM = 0.35;
	const VIVY_PICTURE_DEFAULTS = { brightness: 1, contrast: 1, saturation: 1, transparency: 0 };
	const VIVY_PICTURE_RANGES = { brightness: [0, 2], contrast: [0, 2], saturation: [0, 2], transparency: [0, 1] };

	const vivyState = {
		initialized: false,
		loaded: false,
		loading: null,
		failed: false,
		error: null,
		host: null,
		active: false,
		listeners: null,
		wasOnVivyPage: false,
		writingStorage: false,
		restoreSetItem: null,
		contrastSvg: null,
	};

	function clampVivyDim(value, fallback = VIVY_DEFAULT_DIM) {
		const num = Number(value);
		return Number.isFinite(num) ? Math.round(Math.min(0.9, Math.max(0, num)) * 100) / 100 : fallback;
	}

	function normalizeVivyPreset(value, fallback = VIVY_DEFAULT_PRESET) {
		return VIVY_PRESETS.some(([id]) => id === value) ? value : fallback;
	}

	function readVivyPicture() {
		const out = { ...VIVY_PICTURE_DEFAULTS };
		try {
			const raw = JSON.parse(localStorage.getItem(VIVY_PICTURE_KEY) || "null");
			if (raw && typeof raw === "object") {
				for (const key of Object.keys(out)) {
					const val = raw[key];
					if (typeof val === "number" && Number.isFinite(val)) {
						out[key] = Math.max(VIVY_PICTURE_RANGES[key][0], Math.min(VIVY_PICTURE_RANGES[key][1], val));
					}
				}
			}
		} catch {}
		return out;
	}

	function readVivySharedPreset() {
		try {
			const raw = JSON.parse(localStorage.getItem(VIVY_SPICY_STORAGE_KEY) || "null");
			if (raw && VIVY_PRESETS.some(([id]) => id === raw.preset)) return raw.preset;
		} catch {}
		try {
			const p = localStorage.getItem(VIVY_PRESET_KEY);
			if (VIVY_PRESETS.some(([id]) => id === p)) return p;
		} catch {}
		return VIVY_DEFAULT_PRESET;
	}

	function readVivyBgPrefs() {
		const sharedPreset = readVivySharedPreset();
		try {
			const raw = JSON.parse(localStorage.getItem(VIVY_BG_STORAGE_KEY) || "null");
			if (!raw || typeof raw !== "object") return { on: false, preset: sharedPreset, dim: VIVY_DEFAULT_DIM };
			return {
				on: !!raw.on,
				preset: normalizeVivyPreset(raw.preset, sharedPreset),
				dim: clampVivyDim(raw.dim, VIVY_DEFAULT_DIM),
			};
		} catch {
			return { on: false, preset: sharedPreset, dim: VIVY_DEFAULT_DIM };
		}
	}

	function writeVivyBgPrefs(patch) {
		const next = { ...readVivyBgPrefs(), ...patch };
		next.preset = normalizeVivyPreset(next.preset, VIVY_DEFAULT_PRESET);
		next.dim = clampVivyDim(next.dim, VIVY_DEFAULT_DIM);
		next.on = !!next.on;
		store(VIVY_BG_STORAGE_KEY, JSON.stringify(next));
		return next;
	}

	const vivyPreset = () => readVivyBgPrefs().preset;
	const vivyDim = () => readVivyBgPrefs().dim;

	function applyVivyPreviewStyle() {
		root.style.setProperty("--lm-vivy-dim", String(vivyDim()));
	}

	// Applies vivy's exact Picture filter (brightness, SVG gamma contrast, saturation, screen transparency)
	// combined with LiquidMusic's separate Background Darkness on the background visualizer canvas.
	function applyVivyCanvasPictureFilter(canvas, dim) {
		if (!canvas) return;
		const pic = readVivyPicture();
		const effBrightness = Math.max(0, pic.brightness * (1 - clampVivyDim(dim, 0)));
		const filters = [];
		if (Math.abs(effBrightness - 1) > 1e-4) filters.push(`brightness(${effBrightness.toFixed(4)})`);
		if (Math.abs(pic.contrast - 1) > 1e-4) {
			const ns = "http://www.w3.org/2000/svg";
			let filter = document.getElementById("lm-vivy-contrast");
			if (!filter) {
				const svg = document.createElementNS(ns, "svg");
				svg.id = "lm-vivy-contrast-svg";
				svg.setAttribute("aria-hidden", "true");
				svg.setAttribute("style", "position:absolute;width:0;height:0;pointer-events:none");
				filter = document.createElementNS(ns, "filter");
				filter.id = "lm-vivy-contrast";
				filter.setAttribute("color-interpolation-filters", "sRGB");
				const transfer = document.createElementNS(ns, "feComponentTransfer");
				for (const ch of ["R", "G", "B"]) {
					const fn = document.createElementNS(ns, "feFunc" + ch);
					fn.setAttribute("type", "gamma");
					transfer.append(fn);
				}
				filter.append(transfer);
				svg.append(filter);
				document.body.append(svg);
				vivyState.contrastSvg = svg;
			}
			const exponent = String(2 ** (pic.contrast - 1));
			for (const fn of filter.firstElementChild.children) fn.setAttribute("exponent", exponent);
			filters.push('url("#lm-vivy-contrast")');
		}
		if (Math.abs(pic.saturation - 1) > 1e-4) filters.push(`saturate(${pic.saturation.toFixed(4)})`);
		canvas.style.filter = filters.join(" ");
		canvas.style.mixBlendMode = pic.transparency > 0 ? "screen" : "";
	}

	function setVivyPreset(preset) {
		const clean = normalizeVivyPreset(preset, VIVY_DEFAULT_PRESET);
		writeVivyBgPrefs({ preset: clean });
		// Sync preset with vivy (/visualizer & Spicy Lyrics) while leaving Spicy Lyrics' on/dim untouched.
		vivyState.writingStorage = true;
		try {
			store(VIVY_PRESET_KEY, clean);
			const cur = JSON.parse(localStorage.getItem(VIVY_SPICY_STORAGE_KEY) || "null");
			const nextSpicy = {
				on: typeof cur?.on === "boolean" ? cur.on : false,
				preset: clean,
				dim: typeof cur?.dim === "number" && Number.isFinite(cur.dim) ? cur.dim : VIVY_DEFAULT_DIM,
			};
			store(VIVY_SPICY_STORAGE_KEY, JSON.stringify(nextSpicy));
			window.dispatchEvent(new CustomEvent(VIVY_SPICY_EVENT, { detail: nextSpicy }));
		} catch {} finally {
			vivyState.writingStorage = false;
		}
		applyVivyPreviewStyle();
		safe(() => syncVisualizer(true));
	}

	function setVivyDim(dim) {
		// Darkness is strictly separate for LiquidMusic's background — never writes to vivy:behind-lyrics.
		writeVivyBgPrefs({ dim });
		applyVivyPreviewStyle();
		safe(() => syncVisualizer(false));
	}

	function resetVisualizerSettings() {
		// Resets LiquidMusic's own background darkness without wiping shared vivy knobs/colours/picture.
		writeVivyBgPrefs({ on: false, preset: readVivySharedPreset(), dim: VIVY_DEFAULT_DIM });
		applyVivyPreviewStyle();
		safe(syncVisualizer);
	}

	function isVivyPageOpen() {
		try {
			const path = Spicetify.Platform?.History?.location?.pathname || location.pathname || "";
			return /^\/(?:vivy|visualizer)(?:\/|$)/i.test(path);
		} catch {
			return false;
		}
	}

	function shouldRunVisualizer() {
		return (
			backgroundMode() === "visualizer" &&
			!canvasState.destroyed &&
			!document.hidden &&
			!canvasState.spicyOpen &&
			!isVivyPageOpen() &&
			!matchMedia(MOTION_QUERY).matches &&
			!matchMedia(TRANSPARENCY_QUERY).matches
		);
	}

	function shouldAnimateVisualizer() {
		return (
			shouldRunVisualizer() &&
			canvasState.focused &&
			!canvasState.onBattery &&
			!!Spicetify.Player.isPlaying?.()
		);
	}

	function isVisualizerCovering() {
		return vivyState.active && shouldRunVisualizer() && !vivyState.failed;
	}

	function ensureVivyHost() {
		const container = backdrop();
		if (vivyState.host?.isConnected && container.contains(vivyState.host)) return vivyState.host;
		for (const stale of container.querySelectorAll(".lm-backdrop-vivy-host")) stale.remove();
		const host = document.createElement("div");
		host.className = "lm-backdrop-vivy-host";
		host.setAttribute("aria-hidden", "true");
		// Append at the end so .lm-backdrop-layer stays at children[0] and [1] for showBackdrop().
		container.append(host);
		vivyState.host = host;
		return host;
	}

	function dispatchVivyBg(stateObj) {
		try {
			window.dispatchEvent(new CustomEvent(VIVY_BG_EVENT, { detail: stateObj }));
		} catch (e) {
			warn("Failed dispatching visualizer event:", e);
		}
	}

	function ensureVivyScriptLoaded() {
		if (vivyState.loaded) return Promise.resolve(true);
		if (vivyState.failed) return Promise.resolve(false);
		if (vivyState.loading) return vivyState.loading;
		vivyState.loading = (async () => {
			try {
				const res = await fetch(VIVY_SCRIPT_URL, { cache: "no-store" });
				if (!res.ok) throw new Error(`HTTP ${res.status} loading ${VIVY_SCRIPT_URL}`);
				const raw = await res.text();
				const patched = patchVivyBehindLyricsSource(raw);
				if (!patched) throw new Error("Installed vivy behind-lyrics.js did not match expected format");
				// Seed storage right before execution so vivy's initial boot reads our current on/preset/dim.
				writeVivyBgPrefs({ on: shouldRunVisualizer(), preset: vivyPreset(), dim: vivyDim() });
				const script = document.createElement("script");
				script.id = "lm-vivy-bg-runtime";
				script.textContent = patched;
				(document.head || document.documentElement).append(script);
				script.remove();
				vivyState.loaded = true;
				vivyState.error = null;
				safe(syncVisualizer);
				refreshSettingsMenu();
				return true;
			} catch (e) {
				vivyState.failed = true;
				vivyState.error = e?.message || String(e);
				warn("Visualizer (vivy) background unavailable, falling back:", vivyState.error);
				vivyState.active = false;
				backdrop().classList.remove("lm-vivy-active", "lm-vivy-transparent");
				vivyState.host?.remove();
				vivyState.host = null;
				if (backgroundMode() === "visualizer") {
					loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
				}
				refreshSettingsMenu();
				return false;
			} finally {
				vivyState.loading = null;
			}
		})();
		return vivyState.loading;
	}

	function syncVisualizer(redraw = false) {
		if (!vivyState.initialized) return;
		const onVivyPage = isVivyPageOpen();
		if (vivyState.wasOnVivyPage && !onVivyPage) {
			try {
				const pagePreset = localStorage.getItem(VIVY_PRESET_KEY);
				if (VIVY_PRESETS.some(([id]) => id === pagePreset)) writeVivyBgPrefs({ preset: pagePreset });
			} catch {}
		}
		vivyState.wasOnVivyPage = onVivyPage;
		applyVivyPreviewStyle();
		const want = shouldRunVisualizer() && !vivyState.failed;
		const wasActive = vivyState.active;
		vivyState.active = want;
		const prefs = writeVivyBgPrefs({ on: want, preset: vivyPreset(), dim: vivyDim() });
		const transparent = want && readVivyPicture().transparency > 0;
		const host = backdrop();
		host.classList.toggle("lm-vivy-active", want);
		host.classList.toggle("lm-vivy-transparent", transparent);
		if (want) {
			ensureVivyHost();
			if (transparent) {
				if (state.backdropUrl) showBackdrop(state.backdropUrl);
			} else {
				clearBackdropLayers();
			}
			disposeKawarp();
			if (vivyState.loaded) {
				// Pick up any knob/colour/picture/FPS edits made in /vivy whenever returning to active state.
				if (!wasActive) window.__lmVivySync?.();
				dispatchVivyBg(redraw ? { ...prefs, redraw: true } : prefs);
			} else {
				safe(ensureVivyScriptLoaded);
			}
		} else {
			if (vivyState.loaded) dispatchVivyBg(prefs);
			if (vivyState.host?.isConnected) vivyState.host.remove();
		}
		syncAnimation();
	}

	function createVisualizerSettingsControls(el, onUpdate) {
		const node = el("div", "lm-canvas-controls lm-vivy-controls");

		// Preset (Ridgeline / Drift) + separate Background Darkness; knobs, colours, picture, and FPS sync from /vivy.
		const presetRow = el("div", "lm-canvas-slider");
		const presetHead = el("span", "lm-canvas-slider-head");
		presetHead.append(el("span", "lm-canvas-slider-name", "Preset"));
		const presetGroup = el("div", "lm-segmented lm-vivy-preset-group");
		presetGroup.setAttribute("role", "radiogroup");
		presetGroup.setAttribute("aria-label", "Visualizer preset");
		const presetButtons = VIVY_PRESETS.map(([id, label]) => {
			const btn = el("button", "", label);
			btn.type = "button";
			btn.setAttribute("role", "radio");
			btn.addEventListener("click", () => {
				safe(() => setVivyPreset(id));
				onUpdate();
			});
			presetGroup.append(btn);
			return [id, btn];
		});
		presetRow.append(presetHead, presetGroup);
		node.append(presetRow);

		const dimRow = el("div", "lm-canvas-slider");
		const dimHead = el("span", "lm-canvas-slider-head");
		const dimTitle = el("span", "lm-canvas-slider-name lm-vivy-resettable", "Darkness");
		dimTitle.title = "Background darkness (separate from Spicy Lyrics). Double-click to reset to 0.35.";
		const dimReadout = el("span", "lm-canvas-slider-value");
		dimHead.append(dimTitle, dimReadout);
		const dimInput = el("input", "lm-canvas-range");
		dimInput.type = "range";
		dimInput.min = "0";
		dimInput.max = "0.9";
		dimInput.step = "0.01";
		dimInput.setAttribute("aria-label", "Background visualizer darkness");
		dimTitle.addEventListener("dblclick", () => {
			safe(() => setVivyDim(VIVY_DEFAULT_DIM));
			onUpdate();
		});
		dimInput.addEventListener("input", () => {
			safe(() => setVivyDim(Number(dimInput.value)));
			dimReadout.textContent = vivyDim().toFixed(2);
			onUpdate();
		});
		dimRow.append(dimHead, dimInput);
		node.append(dimRow);

		const note = el("div", "lm-vivy-note");
		node.append(note);

		return {
			node,
			sync: () => {
				node.hidden = backgroundMode() !== "visualizer";
				const currentPreset = vivyPreset();
				presetButtons.forEach(([id, btn]) => btn.setAttribute("aria-checked", String(id === currentPreset)));
				const d = vivyDim();
				dimInput.value = String(d);
				dimReadout.textContent = d.toFixed(2);
				note.textContent = vivyState.failed
					? `vivy unavailable (${vivyState.error || "not installed"})`
					: "Knobs, colours, picture, and FPS sync automatically from the vivy app.";
			},
		};
	}

	function onVivyStorageWrite(key, rawValue) {
		if (vivyState.writingStorage || !vivyState.initialized) return;
		if (key === VIVY_PRESET_KEY) {
			if (VIVY_PRESETS.some(([id]) => id === rawValue) && rawValue !== vivyPreset()) {
				writeVivyBgPrefs({ preset: rawValue });
				safe(() => syncVisualizer(true));
				refreshSettingsMenu();
			}
			return;
		}
		if (key === VIVY_SPICY_STORAGE_KEY) {
			try {
				const parsed = JSON.parse(rawValue || "null");
				if (VIVY_PRESETS.some(([id]) => id === parsed?.preset) && parsed.preset !== vivyPreset()) {
					writeVivyBgPrefs({ preset: parsed.preset });
					safe(() => syncVisualizer(true));
					refreshSettingsMenu();
				}
			} catch {}
			return;
		}
		if (key.startsWith("vivy:tune:") || key.startsWith("vivy:colours:") || key === "vivy:fps") {
			window.__lmVivySync?.();
			if (vivyState.active) safe(() => syncVisualizer(true));
			return;
		}
		if (key === VIVY_PICTURE_KEY) {
			if (vivyState.active) safe(() => syncVisualizer(false));
		}
	}

	function cleanupVisualizer() {
		vivyState.listeners?.abort();
		vivyState.listeners = null;
		vivyState.restoreSetItem?.();
		vivyState.restoreSetItem = null;
		const prefs = writeVivyBgPrefs({ on: false, preset: vivyPreset(), dim: vivyDim() });
		if (vivyState.loaded) dispatchVivyBg(prefs);
		vivyState.host?.remove();
		vivyState.host = null;
		vivyState.contrastSvg?.remove();
		vivyState.contrastSvg = null;
		vivyState.active = false;
		vivyState.initialized = false;
		delete window.__lmVivyPaused;
		delete window.__lmVivyApplyPic;
		delete window.__lmVivySync;
		document.getElementById("lm-backdrop")?.classList.remove("lm-vivy-active", "lm-vivy-transparent");
	}

	function initVisualizer() {
		if (vivyState.initialized) return;
		vivyState.initialized = true;
		window.__lmVivyPaused = () => !shouldAnimateVisualizer();
		window.__lmVivyApplyPic = (canvas, dim) => applyVivyCanvasPictureFilter(canvas, dim);
		applyVivyPreviewStyle();
		vivyState.listeners = new AbortController();
		const { signal } = vivyState.listeners;
		// Intercept vivy:* localStorage writes so any edit inside /visualizer (knobs, colours, picture, FPS, preset)
		// syncs into the background visualizer instantaneously without modifying CustomApps\visualizer.
		try {
			const origSetItem = Storage.prototype.setItem;
			const wrappedSetItem = function (key, value) {
				origSetItem.call(this, key, value);
				if (this === localStorage && typeof key === "string" && key.startsWith("vivy:")) {
					safe(() => onVivyStorageWrite(key, String(value)));
				}
			};
			Storage.prototype.setItem = wrappedSetItem;
			vivyState.restoreSetItem = () => {
				if (Storage.prototype.setItem === wrappedSetItem) Storage.prototype.setItem = origSetItem;
			};
		} catch {}
		// Mirror preset changes made in vivy's UI (/visualizer → behind the lyrics) — never overwrite separate Background Darkness.
		window.addEventListener(VIVY_SPICY_EVENT, (event) => {
			const detail = event?.detail;
			if (!detail || typeof detail !== "object") return;
			if (!VIVY_PRESETS.some(([id]) => id === detail.preset) || detail.preset === vivyPreset()) return;
			writeVivyBgPrefs({ preset: detail.preset });
			safe(() => syncVisualizer(true));
			refreshSettingsMenu();
		}, { signal });
		safe(syncVisualizer);
	}

	function visualizerDebugReport() {
		const host = vivyState.host;
		const canvas = host?.querySelector(".lm-vivy-canvas") || null;
		const animating = shouldAnimateVisualizer();
		let pausedReason = null;
		if (backgroundMode() !== "visualizer") pausedReason = `mode:${backgroundMode()}`;
		else if (matchMedia(MOTION_QUERY).matches) pausedReason = "reduced-motion";
		else if (matchMedia(TRANSPARENCY_QUERY).matches) pausedReason = "reduced-transparency";
		else if (canvasState.spicyOpen) pausedReason = "spicy-lyrics";
		else if (isVivyPageOpen()) pausedReason = "vivy-page";
		else if (document.hidden) pausedReason = "document-hidden";
		else if (!canvasState.focused) pausedReason = "window-unfocused";
		else if (canvasState.onBattery) pausedReason = "on-battery";
		else if (!Spicetify.Player.isPlaying?.()) pausedReason = "playback-paused";

		const report = {
			mode: backgroundMode(),
			active: vivyState.active,
			running: !!(vivyState.active && canvas?.isConnected),
			animating,
			pausedReason,
			loaded: vivyState.loaded,
			failed: vivyState.failed,
			preset: vivyPreset(),
			dim: vivyDim(),
			focused: canvasState.focused,
			onBattery: canvasState.onBattery,
			spicyOpen: canvasState.spicyOpen,
			vivyPageOpen: isVivyPageOpen(),
			hidden: document.hidden,
			canvasSize: canvas ? `${canvas.width}x${canvas.height}` : null,
			error: vivyState.error,
		};
		const statusLabel = report.running
			? report.animating
				? `visualizer (${report.preset}) animating`
				: `visualizer (${report.preset}) frozen (${pausedReason})`
			: `visualizer stopped (${pausedReason || "idle"})`;
		console.info("[LiquidMusic]", statusLabel, report);
		return report;
	}

	function initCanvas() {
		if (canvasState.initialized) return;
		canvasState.destroyed = false;
		canvasState.initialized = true;
		canvasState.focused = typeof document.hasFocus === "function" ? document.hasFocus() : true;
		applyCanvasStyle();
		ensureCanvasLayer();
		const scheduleDomCheck = () => {
			if (!canvasState.spicyTimer && !document.hidden && canvasState.focused) {
				canvasState.spicyTimer = setTimeout(() => {
					canvasState.spicyTimer = 0;
					safe(checkSpicyLyrics);
					safe(syncSidebarCanvasVideos);
				}, 300);
			}
		};
		const wakeFromIdle = () => {
			if (document.hidden) return;
			if (state.deferredSongChange) {
				safe(onSongChange);
				return;
			}
			safe(checkSpicyLyrics);
			safe(syncSidebarCanvasVideos);
			if (backgroundMode() === "animated" && !analysis.data) loadAnalysis(currentItem()?.uri);
			if (
				canvasState.focused &&
				backgroundMode() === "canvas" &&
				!matchMedia(MOTION_QUERY).matches &&
				!matchMedia(TRANSPARENCY_QUERY).matches
			) {
				const item = currentItem();
				const uri = item?.uri || null;
				if (canvasState.deferredLoad || (uri && uri !== canvasState.trackUri && !canvasState.spicyOpen)) {
					canvasState.deferredLoad = false;
					safe(() => loadCanvasForItem(item));
					return;
				}
			}
			safe(syncCanvasPlayback);
		};
		canvasState.spicyObserver = new MutationObserver(scheduleDomCheck);
		if (!document.hidden) canvasState.spicyObserver.observe(document.body, { childList: true, subtree: true });
		canvasState.listeners = new AbortController();
		const { signal } = canvasState.listeners;
		window.addEventListener("focus", () => {
			canvasState.focused = true;
			wakeFromIdle();
			safe(syncVisualizer);
		}, { signal });
		window.addEventListener("blur", () => {
			canvasState.focused = false;
			state.settleUntil = 0;
			if (canvasState.abort) {
				canvasState.abort.abort();
				canvasState.abort = null;
				canvasState.deferredLoad = true;
			}
			safe(syncCanvasPlayback);
			safe(syncVisualizer);
		}, { signal });
		document.addEventListener("visibilitychange", () => {
			if (document.hidden) {
				state.settleUntil = 0;
				canvasState.spicyObserver?.disconnect();
				if (canvasState.spicyTimer) {
					clearTimeout(canvasState.spicyTimer);
					canvasState.spicyTimer = 0;
				}
				if (canvasState.abort) {
					canvasState.abort.abort();
					canvasState.abort = null;
					canvasState.deferredLoad = true;
				}
				safe(syncCanvasPlayback);
				safe(syncVisualizer);
				if (!canvasState.hiddenReleaseTimer) {
					canvasState.hiddenReleaseTimer = setTimeout(() => {
						canvasState.hiddenReleaseTimer = 0;
						if (!document.hidden || canvasState.destroyed) return;
						// Release decoded VP9 video surfaces, MSE buffers, WebGL Kawarp context, and audio analysis RAM while minimized
						canvasState.request++;
						canvasState.abort?.abort();
						canvasState.abort = null;
						canvasState.activeErrorCleanup?.();
						canvasState.activeErrorCleanup = null;
						clearCanvasTimers();
						releaseVideoSlot(0);
						releaseVideoSlot(1);
						canvasState.active = false;
						canvasState.source = null;
						canvasState.covering = false;
						canvasState.loadedUri = null;
						canvasState.loadedUpc = null;
						canvasState.deferredLoad = true;
						backdrop().classList.remove("lm-canvas-active");
						clearBackdropLayers();
						disposeKawarp();
						analysis.data = null;
						analysis.uri = null;
						state.deferredSongChange = true;
					}, HIDDEN_RELEASE_DELAY_MS);
				}
			} else {
				if (canvasState.hiddenReleaseTimer) {
					clearTimeout(canvasState.hiddenReleaseTimer);
					canvasState.hiddenReleaseTimer = 0;
				}
				canvasState.spicyObserver?.observe(document.body, { childList: true, subtree: true });
				canvasState.focused = typeof document.hasFocus === "function" ? document.hasFocus() : true;
				wakeFromIdle();
				safe(syncVisualizer);
			}
		}, { signal });
		window.addEventListener("beforeunload", cleanupCanvas, { signal });
		if (typeof navigator !== "undefined" && typeof navigator.getBattery === "function") {
			navigator.getBattery().then((battery) => {
				if (canvasState.destroyed) return;
				canvasState.battery = battery;
				const updateBattery = () => {
					const onBat = !battery.charging;
					if (onBat === canvasState.onBattery) return;
					canvasState.onBattery = onBat;
					safe(syncCanvasPlayback);
					safe(syncVisualizer);
				};
				canvasState.onBatteryChange = updateBattery;
				battery.addEventListener("chargingchange", updateBattery);
				updateBattery();
			}).catch(() => {});
		}
		safe(checkSpicyLyrics);
		safe(syncSidebarCanvasVideos);
	}

	function canvasDebugReport() {
		const activeVideo = canvasState.videos[canvasState.slot];
		const playing = !!(activeVideo && !activeVideo.paused && !activeVideo.ended && activeVideo.readyState >= 2);
		let pausedReason = null;
		if (backgroundMode() !== "canvas") pausedReason = `mode:${backgroundMode()}`;
		else if (matchMedia(MOTION_QUERY).matches) pausedReason = "reduced-motion";
		else if (matchMedia(TRANSPARENCY_QUERY).matches) pausedReason = "reduced-transparency";
		else if (canvasState.spicyOpen) pausedReason = "spicy-lyrics";
		else if (document.hidden) pausedReason = "document-hidden";
		else if (!canvasState.focused) pausedReason = "window-unfocused";
		else if (canvasState.onBattery) pausedReason = "on-battery";
		else if (!canvasState.active) pausedReason = "fallback-animated";
		else if (!Spicetify.Player.isPlaying?.()) pausedReason = "playback-paused";

		const report = {
			mode: backgroundMode(),
			source: canvasState.active ? canvasState.source : "fallback",
			active: canvasState.active,
			playing,
			pausedReason,
			focused: canvasState.focused,
			onBattery: canvasState.onBattery,
			trackUri: canvasState.last.trackUri ?? canvasState.trackUri,
			found: canvasState.last.found,
			fromCache: canvasState.last.fromCache,
			fileId: canvasState.last.fileId,
			profile: canvasState.last.profile,
			segments: canvasState.last.segments,
			bytes: canvasState.last.bytes,
			albumId: canvasState.last.albumId,
			upc: canvasState.last.upc,
			motionFound: canvasState.last.motionFound,
			motionError: canvasState.last.motionError,
			cacheSize: canvasCache.size,
			cacheBytes: canvasCacheBytes,
			motionCacheSize: motionSignedUrls.size,
			videoReadyState: activeVideo?.readyState ?? 0,
			videoSize: activeVideo ? `${activeVideo.videoWidth}x${activeVideo.videoHeight}` : null,
			blur: canvasBlur(),
			dim: canvasDim(),
			spicyLyricsOpen: canvasState.spicyOpen,
			error: canvasState.last.error,
		};
		const statusLabel = report.active ? `${report.source} playing` : report.error || report.motionError ? `fallback (${report.error || report.motionError})` : "fallback (animated)";
		console.info("[LiquidMusic]", statusLabel, report);
		return report;
	}

	function init() {
		backdrop();
		safe(initCanvas);
		safe(initVisualizer);
		safe(startGlassOptics);
		safe(startGlassSwell);
		safe(startGlassKnobs);
		applyMode();
		matchMedia(LIGHT_QUERY).addEventListener("change", () => safe(applyMode));
		matchMedia(SOLID_SURFACES_QUERY).addEventListener("change", () => safe(applyAccent));
		watchMarketplaceScheme();
		applyPanelsMode();
		applyPlayerMode();
		safe(registerSettingsMenu);
		safe(watchLyricsViews);
		safe(keepIvLyricsMenusAbovePill);
		Spicetify.Player.addEventListener("onplaypause", () => {
			safe(syncAnimation);
			safe(syncCanvasPlayback);
			safe(syncVisualizer);
		});
		Spicetify.Player.addEventListener("onprogress", () => loop.id && safe(applySpeed));
		for (const query of [MOTION_QUERY, TRANSPARENCY_QUERY]) {
			matchMedia(query).addEventListener("change", () => {
				safe(syncAnimation);
				safe(onCanvasMediaPrefChange);
			});
		}
		Spicetify.Player.addEventListener("songchange", () => safe(onSongChange));
		watchPages(0);
		Object.assign(window.LiquidMusic, {
			refresh: () => onSongChange(),
			background: (mode) => BG_MODES.some(([id]) => id === mode) && (setBackgroundMode(mode), true),
			panels: (mode) => PANEL_MODES.some(([id]) => id === mode) && (setPanelsMode(mode), true),
			state: () => ({ mode: state.mode, auto: state.auto, accent: toHex(state.accent), request: state.request }),
			canvas: () => canvasDebugReport(),
			visualizer: () => visualizerDebugReport(),
			_cleanupCanvas: () => cleanupCanvas(),
		});
		whenItemReady(0);
	}

	// Flags the current page on <html data-lm-page>. Spicetify.Platform can arrive after the player APIs:
	// wait for its History (bounded to ~10 s).
	function watchPages(attempt) {
		const history = Spicetify.Platform?.History;
		if (!history?.listen) {
			if (attempt < 40) setTimeout(() => watchPages(attempt + 1), 250);
			return;
		}
		const markPage = (location) => {
			root.dataset.lmPage = pageKind(location?.pathname);
			safe(checkSpicyLyrics);
			safe(syncVisualizer);
		};
		markPage(history.location);
		history.listen((location) => safe(() => markPage(location)));
	}

	// At startup the player may not know the current item yet: wait for it (bounded to ~10 s).
	function whenItemReady(attempt) {
		if (currentItem() || attempt >= 40) return safe(onSongChange);
		setTimeout(() => whenItemReady(attempt + 1), 250);
	}

	(function waitForSpicetify(attempt) {
		const ready = window.Spicetify?.Player?.addEventListener && Spicetify.Config && document.body;
		if (ready) return safe(init);
		if (attempt >= 100) return warn("Spicetify APIs not available — dynamic colour disabled");
		setTimeout(() => waitForSpicetify(attempt + 1), 100);
	})(0);
})();
