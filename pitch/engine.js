const DUR=+(document.body.dataset.dur||30);
function seek(t){
  document.querySelectorAll('.scene').forEach(s=>{
    const a=+s.dataset.s,b=+s.dataset.e,on=t>=a&&t<b;
    s.style.display=on?'flex':'none';
    if(!on)return;
    const r=(t-a)*1000;
    s.getAnimations({subtree:true}).forEach(an=>{an.pause();an.currentTime=r;});
    const fo=Math.max(0,Math.min(1,(t-(b-.35))/.35));      // scene fade-out
    s.style.opacity=1-fo;s.style.transform=`translateY(${-30*fo}px)`;
  });
  document.querySelector('.prog i').style.width=(t/DUR*100)+'%';
}
window.seek=seek;seek(0);
