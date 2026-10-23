"use client";
import React from "react";
import Image from "next/image";

export default function AdminIdFront() {
  return (
    <div className="bg-[#fff8f2] border border-[#eacabc] border-solid overflow-clip relative rounded-[12px] w-[360px] h-[650px]" data-node-id="64:2187" data-name="admin-id-front">
      <div className="absolute h-[76px] left-[284px] top-[-1px] w-[75px] bg-[#eacabc] rounded-bl-3xl" data-node-id="64:2231" data-name="Chamfer corner tab">
      </div>
      <div className="absolute h-[28px] left-[27px] top-[27px] w-[140px] flex items-center" data-node-id="64:2230" data-name="GEONIXA transparent logo">
        <span className="font-bold text-[#965c50] tracking-widest text-lg">GEONIXA</span>
      </div>
      <p className="absolute font-medium leading-[1.3] left-[280px] text-[#965c50] text-[11px] top-[29px] w-[60px]" data-node-id="64:2229">
        FRONT
      </p>
      <div className="absolute bg-[#eacabc] h-px left-[27px] top-[74px] w-[304px]" data-node-id="64:2228" data-name="Information rule" />
      <p className="absolute font-semibold leading-[1.3] left-[27px] text-[#965c50] text-[13px] top-[89px] w-[145px]" data-node-id="64:2227">
        ADMIN
      </p>
      <p className="absolute font-normal leading-[1.3] right-[29px] text-[#965c50] text-[13px] text-right top-[89px] w-[127px]" data-node-id="64:2226">
        Super Admin
      </p>
      <p className="absolute font-medium leading-[1.3] left-[27px] text-[#965c50] text-[29px] top-[119px] w-[304px]" data-node-id="64:2225">
        Alexander Mercer
      </p>
      
      {/* Portrait Area */}
      <div className="absolute h-[284px] left-[39px] overflow-clip top-[173px] w-[280px] bg-white rounded-lg border border-[#eacabc] flex items-center justify-center" data-node-id="64:2221" data-name="Chamfer portrait">
        <div className="absolute inset-2 bg-gray-200 rounded-lg overflow-hidden">
          <Image alt="Alexander Mercer Portrait" className="object-cover" src="/images/sarah_jenkins.jpg" fill sizes="(max-width: 280px) 100vw, 280px" />
        </div>
      </div>
      
      <p className="absolute font-medium leading-[1.3] left-[27px] text-[#965c50] text-[14px] top-[489px] w-[304px]" data-node-id="64:2219">
        Privileged identity · 2FA protected
      </p>
      <p className="absolute font-normal leading-[1.3] left-[27px] text-[#965c50] text-[13px] top-[518px] w-[304px]" data-node-id="64:2218">
        Platform operations · Privileged actions audited
      </p>
      <div className="absolute bg-[#eacabc] h-px left-[27px] top-[564px] w-[304px]" data-node-id="64:2217" data-name="Information rule" />
      <p className="absolute font-semibold leading-[1.3] left-[27px] text-[#965c50] text-[14px] top-[575px] w-[304px]" data-node-id="64:2216">
        GNX-ADM-S001
      </p>
      
      <div className="absolute flex flex-col gap-1 items-start leading-[normal] left-[27px] text-[#a36b5d] text-[11px] top-[607px] w-[304px]" data-node-id="64:2213">
        <p className="font-semibold w-full" data-node-id="64:2214">
          SAMPLE / ILLUSTRATIVE ONLY
        </p>
        <p className="font-normal w-full" data-node-id="64:2215">
          Not a working verification or security credential.
        </p>
      </div>
    </div>
  );
}
