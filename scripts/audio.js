(() => {
  let ctx=null, master=null, ambientNodes=[], enabled=false, ambientOn=false;
  const $ = (id)=>document.getElementById(id);
  const track=$("archiveTrack");
  const tracks={moon:"assets/music/fly-me-to-the-moon.mp3",summer:"assets/music/otsukare-summer.mp3",poem:"assets/music/diminished chords are cooler than I thought 0.mp3",lovegamble:"assets/music/Waltz for the Dead Clown.mp3"};
  let activeTrack="";
  function ensure(){
    if(ctx) return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    ctx=new AC(); master=ctx.createGain(); master.gain.value=.18; master.connect(ctx.destination);
  }
  function tone(freq,duration=1,type="sine",gain=.025,when=0){
    if(!ctx||!master)return;
    const osc=ctx.createOscillator(), g=ctx.createGain();
    osc.type=type;osc.frequency.value=freq;g.gain.setValueAtTime(.0001,ctx.currentTime+when);
    g.gain.exponentialRampToValueAtTime(gain,ctx.currentTime+when+.08);
    g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+when+duration);
    osc.connect(g);g.connect(master);osc.start(ctx.currentTime+when);osc.stop(ctx.currentTime+when+duration+.1);
  }
  function stopNodes(nodes){nodes.forEach(n=>{try{n.stop()}catch(e){}});nodes.length=0}
  function stopTrack(){if(track){track.pause();track.currentTime=0}activeTrack=""}
  function startAmbient(){
    ensure();if(!ctx||ambientOn)return;
    if(ctx.state==="suspended")ctx.resume();
    ambientOn=true;
    const freqs=[55,82.41,110,164.81];
    freqs.forEach((f,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter();
      o.type=i===0?"sine":"triangle";o.frequency.value=f;filter.type="lowpass";filter.frequency.value=340+i*70;
      g.gain.value=i===0?.035:.009;o.connect(filter);filter.connect(g);g.connect(master);o.start();ambientNodes.push(o);
    });
    const pulse=()=>{if(!ambientOn)return;tone(440,2,"sine",.008);tone(554.37,2,"sine",.006,2.8);setTimeout(pulse,9000)};
    pulse();
  }
  function stopAmbient(){ambientOn=false;stopNodes(ambientNodes)}
  function setEnabled(on){
    enabled=on;ensure();
    if(on){startAmbient();if(ctx)ctx.resume()}
    else{stopAmbient();stopTrack()}
    const b=$("audioButton");if(b)b.innerHTML=`<span>♫</span> AUDIO: ${on?"ON":"OFF"}`;
  }
  function scene(kind){
    if(!enabled)return;
    ensure();if(ctx?.state==="suspended")ctx.resume();
    stopTrack();
    const path=tracks[kind];
    if(path&&track){
      activeTrack=path;track.src=path;track.volume=.58;
      const p=track.play();
      if(p&&p.catch)p.catch(()=>{activeTrack="";fallback(kind)});
      return;
    }
    fallback(kind);
  }
  function fallback(kind){
    const motifs={moon:[261.63,329.63,392,523.25],summer:[392,493.88,587.33,659.25],space:[98,146.83,196,293.66],earth:[130.81,164.81,196,246.94],orbits:[110,164.81,220,329.63],milkyway:[87.31,130.81,174.61,261.63],galaxy:[130.81,196,261.63,392],backrooms:[73.42,82.41,110],default:[220,277.18,329.63]};
    (motifs[kind]||motifs.default).forEach((f,i)=>tone(f,2.8,i%2?"triangle":"sine",.016,i*.32));
  }
  function sfx(kind="click"){
    if(!enabled)return;
    const sounds={click:[720,.07],open:[520,.16],success:[660,.18],error:[155,.22],chime:[880,.5]};
    const [f,d]=sounds[kind]||sounds.click;tone(f,d,"sine",.025);
  }
  window.ArchiveAudio={setEnabled,scene,stopTrack,sfx,get enabled(){return enabled},get activeTrack(){return activeTrack}};
})();