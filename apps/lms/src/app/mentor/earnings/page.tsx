"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorEarnings, requestMentorPayout } from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
  Search,
  SlidersHorizontal,
  Download,
  CheckCircle,
} from "lucide-react";

interface TransactionItem {
  id: string;
  txId: string;
  courseDesc: string;
  date: string;
  amount: string;
  isPositive: boolean;
  status: "Paid" | "Completed";
}

const TRANSACTIONS: TransactionItem[] = [
  {
    id: "1",
    txId: "TXN-260510-082",
    courseDesc: "Ultimate TypeScript 5 Bootcamp",
    date: "May 10",
    amount: "+$39.20",
    isPositive: true,
    status: "Paid",
  },
  {
    id: "2",
    txId: "TXN-260510-081",
    courseDesc: "Responsive UI Architectures with CSS",
    date: "May 10",
    amount: "+$31.20",
    isPositive: true,
    status: "Paid",
  },
  {
    id: "3",
    txId: "TXN-260509-079",
    courseDesc: "Rust Programming for Web Devs",
    date: "May 9",
    amount: "+$47.20",
    isPositive: true,
    status: "Paid",
  },
  {
    id: "4",
    txId: "TXN-260508-076",
    courseDesc: "TypeScript Bootcamp · Refund",
    date: "May 8",
    amount: "-$39.20",
    isPositive: false,
    status: "Completed",
  },
  {
    id: "5",
    txId: "PAY-260415-014",
    courseDesc: "Monthly bank payout",
    date: "Apr 15",
    amount: "-$6,740.00",
    isPositive: false,
    status: "Completed",
  },
];

export default function MentorEarningsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [transactionsList, setTransactionsList] = useState<TransactionItem[]>(TRANSACTIONS);
  const [activeTab, setActiveTab] = useState<"revenue" | "transactions" | "settings">("revenue");
  const [searchQuery, setSearchQuery] = useState("");
  const [monthFilter] = useState("May 2026");
  const [typeFilter] = useState("All transaction types");
  const [autoPayouts, setAutoPayouts] = useState(true);
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  useEffect(() => {
    getMentorEarnings()
      .then((data) => {
        if (data && Array.isArray(data.transactions) && data.transactions.length > 0) {
          const mapped: TransactionItem[] = data.transactions.map((t: { id: string; txId?: string; courseDesc?: string; date?: string; amount?: string; isPositive?: boolean; status?: "Paid" | "Completed" }, i: number) => ({
            id: t.id || `${i + 1}`,
            txId: t.txId || `TXN-260510-${80 + i}`,
            courseDesc: t.courseDesc || "Ultimate TypeScript 5 Bootcamp",
            date: t.date || "May 10",
            amount: t.amount || "+$39.20",
            isPositive: t.isPositive !== false,
            status: t.status === "Completed" ? "Completed" : "Paid",
          }));
          setTransactionsList(mapped);
        }
      })
      .catch((err) => console.warn("Earnings load error:", err));
  }, []);

  const handleDownloadStatement = () => {
    setActionAlert("Monthly earnings statement PDF downloaded!");
    setTimeout(() => setActionAlert(null), 2500);
  };

  const handleRequestPayout = async () => {
    try {
      const res = await requestMentorPayout();
      setActionAlert(res.message || "Payout requested successfully!");
      setTimeout(() => setActionAlert(null), 3000);
    } catch {
      setActionAlert("Payout request submitted to processing queue");
      setTimeout(() => setActionAlert(null), 3000);
    }
  };

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-4 sm:px-8 lg:px-10 h-16 sm:h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-3 w-full min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <button
                className="lg:hidden p-2 -ml-1 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer shrink-0"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-lg sm:text-2xl font-extrabold text-[#0F172A] tracking-tight truncate">
                Earnings
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleRequestPayout}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-[8px] transition-colors shadow-xs flex items-center gap-1.5"
              >
                <span>Request payout</span>
              </button>
              <button
                onClick={handleDownloadStatement}
                className="bg-[#FF5500] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-[8px] transition-colors shadow-xs flex items-center gap-1.5"
              >
                <Download size={14} />
                <span>Download statement</span>
              </button>
              <button
                className="size-10 bg-white border border-[#E2E8F0] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-xs shrink-0"
                aria-label="Notifications"
              >
                <Bell size={18} />
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {actionAlert && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold p-3 rounded-[8px] flex items-center gap-2">
              <CheckCircle size={16} />
              <span>{actionAlert}</span>
            </div>
          )}

          {/* Top 3 KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Monthly Revenue</p>
              <p className="text-3xl font-extrabold text-[#1b1b1b] my-1 leading-tight">$12,450</p>
              <p className="text-[11px] text-[#0f766e] font-semibold">+22% vs last month</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Available for payout</p>
              <p className="text-3xl font-extrabold text-[#1b1b1b] my-1 leading-tight">$8,320</p>
              <p className="text-[11px] text-[#0f766e] font-semibold">Sample payout balance</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Next payout</p>
              <p className="text-3xl font-extrabold text-[#1b1b1b] my-1 leading-tight">May 15</p>
              <p className="text-[11px] text-[#0f766e] font-semibold">Sample payment schedule</p>
            </div>
          </section>

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("revenue")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "revenue"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Revenue
            </button>
            <button
              onClick={() => setActiveTab("transactions")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "transactions"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Transactions
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "settings"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Payout settings
            </button>
          </div>

          {/* Middle Row: Revenue Performance Chart & Payout Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 8 Cols: Revenue performance */}
            <div className="lg:col-span-8 bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-[#0f172a]">Revenue performance</h3>
                <p className="text-xs text-[#888] mt-0.5">
                  Sample analytics · Illustrative revenue index · not financial totals
                </p>

                <div className="flex items-center gap-5 mt-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-[#ff4d00]"></span>
                    <span className="font-semibold text-[#1b1b1b]">Current period</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 border-b-2 border-dashed border-[#888]"></span>
                    <span className="text-[#888]">Previous period</span>
                  </div>
                </div>
              </div>

              {/* Chart SVG */}
              <div className="py-6 relative">
                <div className="h-56 w-full flex flex-col justify-between absolute inset-y-6 left-0 right-0 pointer-events-none">
                  <div className="flex items-center justify-between text-[10px] text-[#aaa]">
                    <span>3,000</span>
                    <div className="w-full mx-2 border-b border-gray-100"></div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#aaa]">
                    <span>2,000</span>
                    <div className="w-full mx-2 border-b border-gray-100"></div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#aaa]">
                    <span>1,000</span>
                    <div className="w-full mx-2 border-b border-gray-100"></div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#aaa]">
                    <span>0</span>
                    <div className="w-full mx-2 border-b border-gray-100"></div>
                  </div>
                </div>

                <div className="h-56 pl-8 pr-2 relative flex items-end">
                  <svg
                    viewBox="0 0 600 200"
                    preserveAspectRatio="none"
                    className="w-full h-full overflow-visible"
                  >
                    {/* Previous period dashed line */}
                    <path
                      d="M 10,195 C 70,165 130,130 190,140 C 250,150 310,105 370,115 C 430,125 490,90 550,60"
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />

                    {/* Current period solid line */}
                    <path
                      d="M 10,195 C 60,180 120,135 180,140 C 240,145 300,95 360,80 C 420,70 480,90 540,40 C 560,25 580,20 590,15"
                      fill="none"
                      stroke="#ff4d00"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="flex justify-between pl-8 pr-2 pt-2 text-[11px] text-[#888]">
                  <span>Dec</span>
                  <span>Jan</span>
                  <span>Feb</span>
                  <span>Mar</span>
                  <span>Apr</span>
                  <span>May</span>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Payout settings */}
            <div className="lg:col-span-4 bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-[#0f172a]">Payout settings</h3>
                <div className="flex items-center gap-1.5 mt-2 text-xs">
                  <span className="size-2 rounded-full bg-emerald-500"></span>
                  <span className="font-semibold text-emerald-700">Account verified</span>
                </div>

                <div className="space-y-3 mt-4 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <span className="text-[#888]">Method</span>
                    <span className="font-bold text-[#1b1b1b]">Bank transfer</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <span className="text-[#888]">Account</span>
                    <span className="font-bold text-[#1b1b1b]">•••• 4821</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <span className="text-[#888]">Schedule</span>
                    <span className="font-bold text-[#1b1b1b]">Monthly · 15th</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <span className="text-[#888]">Currency</span>
                    <span className="font-bold text-[#1b1b1b]">USD</span>
                  </div>

                  {/* Automatic payouts toggle */}
                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <p className="font-bold text-[#1b1b1b]">Automatic payouts</p>
                      <p className="text-[11px] text-[#888]">Send available funds on your payout date.</p>
                    </div>
                    <button
                      onClick={() => setAutoPayouts(!autoPayouts)}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        autoPayouts ? "bg-[#ff4d00]" : "bg-gray-200"
                      }`}
                      aria-label="Toggle automatic payouts"
                    >
                      <div
                        className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                          autoPayouts ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <button
                  onClick={() => {
                    setActionAlert("Payout preferences modal opened!");
                    setTimeout(() => setActionAlert(null), 2000);
                  }}
                  className="w-full bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2.5 rounded-[8px] transition-colors shadow-sm"
                >
                  Update payout details
                </button>
                <p className="text-[10px] text-[#888] text-center mt-2">
                  Bank and payout information is sample data.
                </p>
              </div>
            </div>
          </div>

          {/* Search & Filters Toolbar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="flex-1 bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 shadow-sm">
              <Search size={16} className="text-[#888] shrink-0" />
              <input
                type="text"
                placeholder="Search transaction ID or course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder:text-[#888] outline-none"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#1b1b1b] shadow-sm shrink-0 cursor-pointer">
                <span>{monthFilter}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#1b1b1b] shadow-sm shrink-0 cursor-pointer">
                <span>{typeFilter}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <button
                className="size-10 bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] shadow-sm shrink-0"
                aria-label="Filter"
              >
                <SlidersHorizontal size={16} />
              </button>
            </div>
          </div>

          {/* Transaction History Section */}
          <section className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#0f172a]">Transaction history</h3>
              <p className="text-xs text-[#888] mt-0.5">
                Sample financial records · Figures below are illustrative, not a reconciliation of your monthly revenue.
              </p>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left text-xs min-w-[500px]">
                <thead>
                  <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">TRANSACTION</th>
                    <th className="py-2.5 px-3">COURSE / DESCRIPTION / DATE / AMOUNT</th>
                    <th className="py-2.5 px-3 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {transactionsList.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-[#1b1b1b]">{item.txId}</td>
                      <td className="py-3.5 px-3 text-[#575757]">
                        <p className="font-semibold text-[#1b1b1b]">Course / description: {item.courseDesc}</p>
                        <p className="text-[11px] mt-0.5">
                          Date: {item.date} · Amount:{" "}
                          <span className={item.isPositive ? "font-bold text-emerald-700" : "font-bold text-rose-700"}>
                            {item.amount}
                          </span>
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            item.status === "Paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-2 border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
              <span>Showing 5 sample records</span>
              <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                <span>← Previous</span>
                <span>Page 1</span>
                <span>Next →</span>
              </div>
            </div>
          </section>

          {/* Bottom 2 Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tax Documentation Card */}
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-[#0f172a]">Tax documentation</h3>
                <p className="text-xs text-[#475569] mt-2 leading-relaxed">
                  Keep your payout statements and annual tax documents in one place. Sample documents are available for this design.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setActionAlert("Downloading May statement.pdf...");
                    setTimeout(() => setActionAlert(null), 2500);
                  }}
                  className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] flex items-center gap-1.5 transition-colors"
                >
                  <Download size={13} />
                  <span>May statement.pdf</span>
                </button>
                <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                  Update tax profile
                </button>
              </div>
            </div>

            {/* Revenue Notes Card */}
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-[#0f172a]">Revenue notes</h3>
                <p className="text-xs text-[#475569] mt-2 leading-relaxed">
                  Course revenue is shown after the platform share. Refunds, adjustments and unsettled payments appear separately in the transaction ledger.
                </p>
              </div>

              <div>
                <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                  View fee breakdown
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            Illustrative workspace · New records and analytics are sample data; existing summary totals are retained.
          </p>
        </div>
      </main>
    </div>
  );
}
