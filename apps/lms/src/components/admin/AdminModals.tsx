"use client";

import { useState } from "react";
import { X, AlertCircle, CheckCircle } from "lucide-react";
import { 
  createAdminMentorInvitation, 
  approveAdminMentorKyc, 
  requestAdminMentorChanges,
  confirmAdminMentorPayout,
  assignCourseToStudent,
  authorizeAdminDriveLibrary
} from "@/lib/api";

// 1. Grant Approved Mentor Invitation Modal (30:62654)
export function GrantMentorInviteModal({
  isOpen,
  onClose,
  onSuccess
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const [email, setEmail] = useState("priya.sharma@example.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError("");
    try {
      await createAdminMentorInvitation(email.trim());
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to grant invitation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
        <div className="p-6 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">Grant approved mentor invitation</h3>
            <p className="text-xs text-[#64748B] mt-1">Admin approval is required before the mentor can sign up.</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Invited email · Sample</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-sm text-[#0F172A] outline-none transition-colors"
              placeholder="mentor@example.com"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <p className="text-[11px] font-bold text-[#64748B]">Invitation ID · Sample</p>
              <p className="text-xs font-mono font-bold text-[#0F172A] mt-0.5">GNX-INV-S026</p>
            </div>
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <p className="text-[11px] font-bold text-[#64748B]">Expires</p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5">13 Oct 2026 · 11:59 PM ET</p>
            </div>
          </div>

          <div className="text-[11px] text-[#64748B] flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span>Approved by Alexander Mercer · Single-use invitation</span>
          </div>

          <div className="p-3.5 bg-[#FFF4ED] border border-[#FFE2D5] rounded-xl text-xs text-[#9A3412]">
            <p className="font-bold text-[#C2410C] mb-1">Invitation is not final verification</p>
            <p className="text-[11px] leading-relaxed">
              This allows signup only. Profile, identity and bank details require separate admin review. No unassigned-course access is granted.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              {loading ? "Granting..." : "Grant & send invitation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 2. Approve Submitted Details Modal (Post-signup KYC 30:62684)
export function KycApprovalModal({
  isOpen,
  userId,
  mentorName = "Daniel Okafor",
  onClose,
  onSuccess
}: {
  isOpen: boolean;
  userId: string;
  mentorName?: string;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleApprove = async () => {
    setLoading(true);
    setError("");
    try {
      await approveAdminMentorKyc(userId);
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to approve KYC");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestChanges = async () => {
    const notes = prompt("Enter notes for changes requested:", "Please re-upload a higher resolution photo of your government ID.");
    if (!notes) return;
    setLoading(true);
    setError("");
    try {
      await requestAdminMentorChanges(userId, notes);
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to request changes");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
        <div className="p-6 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">Approve submitted details?</h3>
            <p className="text-xs text-[#64748B] mt-1">Review identity evidence and banking documents before a decision.</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <p className="text-[11px] font-bold text-[#64748B]">Sample mentor</p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">{mentorName} · GNX-MTR-5482</p>
          </div>

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-[#64748B]">Profile & credentials</p>
              <p className="text-xs text-[#0F172A] mt-0.5">Identity and teaching documents reviewed</p>
            </div>
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded-md">
              Checked
            </span>
          </div>

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <p className="text-[11px] font-bold text-[#64748B]">Bank summary · Sample</p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">First National Bank · ••• ••• 7261</p>
          </div>

          <div className="p-3.5 bg-[#FFF4ED] border border-[#FFE2D5] rounded-xl text-xs text-[#9A3412]">
            <p className="font-bold text-[#C2410C] mb-1">Approval and payout are separate</p>
            <p className="text-[11px] leading-relaxed">
              This decision records verification. It does not transfer funds, authorize a payment or grant access to unassigned courses.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRequestChanges}
              disabled={loading}
              className="text-xs font-bold text-[#475569] hover:text-[#0F172A] underline text-left"
            >
              Request changes instead
            </button>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
              >
                {loading ? "Approving..." : "Approve reviewed details"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 3. Confirm Mentor Payout Modal (30:62714)
export function ConfirmPayoutModal({
  isOpen,
  payoutId = "p-1",
  mentorName = "Dr. Sarah Jenkins",
  amount = "$3,840 USD",
  onClose,
  onSuccess
}: {
  isOpen: boolean;
  payoutId?: string;
  mentorName?: string;
  amount?: string;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await confirmAdminMentorPayout(payoutId);
      onSuccess?.();
      onClose();
    } catch {
      alert("Failed to confirm payout");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
        <div className="p-6 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">Confirm mentor payout review</h3>
            <p className="text-xs text-[#64748B] mt-1">Illustrative finance confirmation · No actual payment is executed.</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <p className="text-[11px] font-bold text-[#64748B]">Mentor</p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">{mentorName}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <p className="text-[11px] font-bold text-[#64748B]">Payout period</p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5">May 2026 · Sample</p>
            </div>
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <p className="text-[11px] font-bold text-[#64748B]">Amount</p>
              <p className="text-xs font-extrabold text-[#0F172A] mt-0.5">{amount}</p>
            </div>
          </div>

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <p className="text-[11px] font-bold text-[#64748B]">Verified bank · masked</p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">First National Bank · ••• ••• 4782</p>
          </div>

          <div className="p-3.5 bg-[#FFF4ED] border border-[#FFE2D5] rounded-xl text-xs text-[#9A3412]">
            <p className="font-bold text-[#C2410C] mb-1">Financial action warning</p>
            <p className="text-[11px] leading-relaxed">
              Check the payee, period and verified destination. A real payout requires finance authorization. This static design does not show a completed payment.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              {loading ? "Confirming..." : "Confirm payout · Illustrative"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. Confirm Course Assignment Modal (30:62745)
export function ConfirmCourseAssignmentModal({
  isOpen,
  studentName = "Alex Carter",
  courseName = "Ultimate TypeScript 5 Bootcamp",
  onClose,
  onSuccess
}: {
  isOpen: boolean;
  studentName?: string;
  courseName?: string;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await assignCourseToStudent("sample-id", courseName);
      onSuccess?.();
      onClose();
    } catch {
      alert("Failed to confirm assignment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
        <div className="p-6 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">Confirm course assignment</h3>
            <p className="text-xs text-[#64748B] mt-1">Only the eligible selected learner receives course-scoped access.</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <p className="text-[11px] font-bold text-[#64748B]">Course / mentor</p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">{courseName} · Dr. Sarah Jenkins</p>
          </div>

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <p className="text-[11px] font-bold text-[#64748B]">Eligible student</p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">{studentName} · 2026-A</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <p className="text-[11px] font-bold text-[#64748B]">Access starts</p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5">16 Oct 2026</p>
            </div>
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <p className="text-[11px] font-bold text-[#64748B]">Access ends</p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5">31 Jan 2027</p>
            </div>
          </div>

          <div className="p-3.5 bg-[#FFF4ED] border border-[#FFE2D5] rounded-xl text-xs text-[#9A3412]">
            <p className="font-bold text-[#C2410C] mb-1">Conflicts excluded</p>
            <p className="text-[11px] leading-relaxed">
              Maya: already assigned. Ethan: suspended. Only published materials in this course become accessible; no other course is unlocked.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              {loading ? "Assigning..." : "Confirm assignment"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. Authorize Drive Folder Modal (30:62776)
export function AuthorizeDriveFolderModal({
  isOpen,
  onClose,
  onSuccess
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const [folderScope, setFolderScope] = useState("/GEONIXA/course-uploads/TypeScript");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleAuthorize = async () => {
    setLoading(true);
    try {
      await authorizeAdminDriveLibrary(folderScope);
      onSuccess?.();
      onClose();
    } catch {
      alert("Failed to authorize folder scope");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
        <div className="p-6 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">Authorize a course-video folder</h3>
            <p className="text-xs text-[#64748B] mt-1">Illustrative account and folder selection, not actual Google authorization.</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <p className="text-[11px] font-bold text-[#64748B]">Google Drive account · Sample</p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">drive-admin@geonixa.example.com</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">Selected folder scope</label>
            <input
              type="text"
              value={folderScope}
              onChange={(e) => setFolderScope(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs font-mono text-[#0F172A] outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <p className="text-[11px] font-bold text-[#64748B]">Permission</p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5">Folder-scoped read / import</p>
            </div>
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <p className="text-[11px] font-bold text-[#64748B]">Destination</p>
              <p className="text-xs font-bold text-[#0F172A] mt-0.5">TypeScript / 2026 / October</p>
            </div>
          </div>

          <div className="p-3.5 bg-[#FFF4ED] border border-[#FFE2D5] rounded-xl text-xs text-[#9A3412]">
            <p className="font-bold text-[#C2410C] mb-1">Limit account permissions</p>
            <p className="text-[11px] leading-relaxed">
              Never select personal, bank or identity-document folders. Cancel to keep Drive disconnected. Import and student publication remain separate actions.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAuthorize}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              {loading ? "Authorizing..." : "Authorize selected folder"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
