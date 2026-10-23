"use client";
import React from "react";
import Image from "next/image";

export default function StudentIdFront() {
  return (
    <div className="bg-[#f8f5ff] border border-[#dcd2ef] border-solid overflow-clip relative rounded-[18px] w-[360px] h-[650px]" data-node-id="64:2057" data-name="student-id-front">
      <div className="absolute bg-[#e9e2fb] h-[145px] left-[277px] top-[-1px] w-[82px]" data-node-id="64:2092" data-name="Paper cut block" />
      <div className="absolute h-[28px] left-[27px] top-[27px] w-[140px] flex items-center" data-node-id="64:2091" data-name="GEONIXA transparent logo">
        <span className="font-bold text-[#544480] tracking-widest text-lg">GEONIXA</span>
      </div>
      <p className="absolute font-semibold leading-[1.3] left-[278px] text-[#544480] text-[11px] top-[33px] w-[60px]" data-node-id="64:2090">
        FRONT
      </p>
      <p className="absolute font-semibold leading-[1.3] left-[27px] text-[#544480] text-[27px] top-[82px] w-[304px]" data-node-id="64:2089">
        STUDENT
      </p>
      <p className="absolute font-normal leading-[1.3] left-[27px] text-[#736294] text-[14px] top-[121px] w-[304px]" data-node-id="64:2088">
        GEONIXA Premium Scholar
      </p>
      
      {/* Portrait block */}
      <div className="absolute bg-[#d9d1f6] h-[282px] left-[31px] top-[180px] w-[252px]" data-node-id="64:2087" data-name="Offset portrait paper" />
      <div className="absolute bg-[#fffdfc] border border-[#8270c9] border-solid h-[294px] left-[44px] top-[161px] w-[264px]" data-node-id="64:2086" data-name="Portrait frame" />
      <div className="absolute h-[282px] left-[50px] top-[167px] w-[252px] bg-white overflow-hidden" data-node-id="64:2085" data-name="Original portrait">
        <Image alt="Student Portrait" className="object-cover" src="/images/sarah_jenkins.jpg" fill sizes="(max-width: 252px) 100vw, 252px" />
      </div>
      
      <div className="absolute bg-[#8270c9] h-[18px] left-[27px] top-[152px] w-[41px]" data-node-id="64:2067" data-name="Paper cut tab" />
      
      <p className="absolute font-semibold leading-[1.3] left-[27px] text-[#544480] text-[35px] top-[478px] w-[304px]" data-node-id="64:2065">
        Alex Carter
      </p>
      <p className="absolute font-normal leading-[1.3] left-[27px] text-[#544480] text-[14px] top-[525px] w-[304px]" data-node-id="64:2064">
        ML Foundation / 2026-A cohort
      </p>
      <div className="absolute bg-[#dcd2ef] h-px left-[27px] top-[552px] w-[304px]" data-node-id="64:2063" data-name="Information rule" />
      <p className="absolute font-semibold leading-[1.3] left-[27px] text-[#544480] text-[14px] top-[564px] w-[196px]" data-node-id="64:2062">
        GNX-STU-S012
      </p>
      <p className="absolute font-medium leading-[1.3] right-[29px] text-[#544480] text-[12px] text-right top-[566px] w-[108px]" data-node-id="64:2061">
        Student · Active
      </p>
      
      <div className="absolute flex flex-col gap-1 items-start leading-[normal] left-[27px] text-[#736294] text-[11px] top-[605px] w-[304px]" data-node-id="64:2058">
        <p className="font-semibold w-full" data-node-id="64:2059">
          SAMPLE / ILLUSTRATIVE ONLY
        </p>
        <p className="font-normal w-full" data-node-id="64:2060">
          Not a working verification or security credential.
        </p>
      </div>
    </div>
  );
}
