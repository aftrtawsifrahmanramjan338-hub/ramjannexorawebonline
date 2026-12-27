import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,Sequence,interpolate,useCurrentFrame} from 'remotion';
const Scene=({scene})=>{const f=useCurrentFrame();const o=interpolate(f,[0,15],[0,1],{extrapolateRight:'clamp'});return <AbsoluteFill style={{backgroundColor:'#111827',color:'white',justifyContent:'center',alignItems:'center',fontFamily:'sans-serif',opacity:o}}>{scene.image&&<Img src={scene.image} style={{width:'100%',height:'100%',objectFit:'cover',position:'absolute'}}/>}<div style={{fontSize:60,fontWeight:700,position:'relative',background:'#0008',padding:20}}>{scene.title}</div></AbsoluteFill>};
const Video=({scenes,audio})=><AbsoluteFill>{scenes.map((s,i)=><Sequence key={i} from={i*150} durationInFrames={150}><Scene scene={s}/></Sequence>)}{audio&&<Audio src={audio}/>}</AbsoluteFill>;
const defaults={scenes:[{title:'Nexora Motion Studio'},{title:'Your story, animated'}],audio:null};
const Root=()=> <Composition id="NexoraVideo" component={Video} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={defaults} calculateMetadata={({props})=>({durationInFrames:Math.max(150,props.scenes.length*150)})}/>;
import {registerRoot} from 'remotion';registerRoot(Root);
