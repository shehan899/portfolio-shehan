// Original transparent body and independent arm/foot layers. No whole-image frame swaps.
export default function OrbiRig({className=''}) {
  return <span className={'orbi-rig '+className} aria-hidden="true">
    <span className="rig-foot rig-foot-left"><img src="./orbit/orbi-rig-foot.webp" alt="" draggable={false}/></span>
    <span className="rig-foot rig-foot-right"><img src="./orbit/orbi-rig-foot.webp" alt="" draggable={false}/></span>
    <span className="rig-body"><img src="./orbit/orbi-rig-body.webp" alt="" draggable={false}/></span>
    <span className="rig-arm rig-arm-left"><img src="./orbit/orbi-rig-arm.webp" alt="" draggable={false}/></span>
    <span className="rig-arm rig-arm-right"><img src="./orbit/orbi-rig-arm.webp" alt="" draggable={false}/></span>
  </span>
}
