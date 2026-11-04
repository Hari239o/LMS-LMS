export interface ProfileCompletionResult {
  percentage: number;
  isComplete: boolean;
  checklist: {
    emailGranted: boolean;
    personalInfo: boolean;
    professionalExpertise: boolean;
    kycIdentity: boolean;
    bankingDetails: boolean;
  };
  missingSections: string[];
}

export interface MentorProfileInput {
  email?: string | null;
  contactEmail?: string | null;
  displayName?: string | null;
  phone?: string | null;
  bio?: string | null;
  professionalTitle?: string | null;
  expertise?: string | null;
  yearsOfExperience?: number | string | null;
  website?: string | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  githubUrl?: string | null;
  idType?: string | null;
  idNumber?: string | null;
  idNumberMasked?: string | null;
  idProofNumber?: string | null;
  bankName?: string | null;
  accountNumber?: string | null;
  accountNumberMasked?: string | null;
  ifscRouting?: string | null;
  ifscCode?: string | null;
  [key: string]: unknown;
}

export function calculateMentorProfileCompletion(profile?: MentorProfileInput | null): ProfileCompletionResult {
  if (!profile) {
    return {
      percentage: 0,
      isComplete: false,
      checklist: {
        emailGranted: false,
        personalInfo: false,
        professionalExpertise: false,
        kycIdentity: false,
        bankingDetails: false,
      },
      missingSections: ['Email Access', 'Personal Information', 'Professional Expertise', 'Government ID Proof', 'Banking & Payout Info'],
    };
  }

  // 1. Email Access Granted (10 points)
  const hasEmail = Boolean(profile.contactEmail || profile.email);

  // 2. Personal Information (25 points):
  // displayName (5 pts) + phone (5 pts) + photo (10 pts) + bio (5 pts)
  const hasName = Boolean(profile.displayName && profile.displayName.trim().length >= 2);
  const hasPhone = Boolean(profile.phone && profile.phone.trim().length >= 5);
  const hasPhoto = Boolean(
    (profile.avatarUrl && typeof profile.avatarUrl === 'string' && profile.avatarUrl.trim().length > 5) ||
    (profile.photoUrl && typeof profile.photoUrl === 'string' && profile.photoUrl.trim().length > 5) ||
    (profile.avatar && typeof profile.avatar === 'string' && profile.avatar.trim().length > 5)
  );
  const hasBio = Boolean(profile.bio && profile.bio.trim().length >= 10);
  const personalInfoComplete = hasName && hasPhone && hasPhoto && hasBio;

  // 3. Professional Expertise (25 points):
  // professionalTitle (10 pts) + expertise (10 pts) + experience/links (5 pts)
  const hasTitle = Boolean(profile.professionalTitle && profile.professionalTitle.trim().length >= 2);
  const hasExpertise = Boolean(profile.expertise && profile.expertise.trim().length >= 2);
  const hasExpOrLinks = Boolean(
    profile.yearsOfExperience ||
    profile.website ||
    profile.linkedinUrl ||
    profile.portfolioUrl ||
    profile.githubUrl
  );
  const professionalExpertiseComplete = hasTitle && hasExpertise && hasExpOrLinks;

  // 4. KYC / ID Proof (20 points):
  // idType and idNumber / idNumberMasked
  const hasIdType = Boolean(profile.idType && profile.idType.trim().length >= 2);
  const hasIdNumber = Boolean(
    (profile.idNumber && profile.idNumber.trim().length >= 4) ||
    (profile.idNumberMasked && profile.idNumberMasked.trim().length >= 4) ||
    (profile.idProofNumber && profile.idProofNumber.trim().length >= 4)
  );
  const kycIdentityComplete = hasIdType && hasIdNumber;

  // 5. Banking Information (20 points):
  // bankName and accountHolderName and accountNumber and ifscRouting
  const hasBankName = Boolean(profile.bankName && profile.bankName.trim().length >= 2);
  const hasAccountHolder = Boolean(
    (profile.accountHolderName && typeof profile.accountHolderName === 'string' && profile.accountHolderName.trim().length >= 2) ||
    (profile.displayName && profile.displayName.trim().length >= 2)
  );
  const hasAccountNumber = Boolean(
    (profile.accountNumber && profile.accountNumber.trim().length >= 4) ||
    (profile.accountNumberMasked && profile.accountNumberMasked.trim().length >= 4)
  );
  const hasIfsc = Boolean(
    (profile.ifscRouting && profile.ifscRouting.trim().length >= 3) ||
    (profile.ifscCode && profile.ifscCode.trim().length >= 3)
  );
  const bankingDetailsComplete = hasBankName && hasAccountHolder && hasAccountNumber && hasIfsc;

  let score = 0;
  if (hasEmail) score += 10;
  if (hasName) score += 5;
  if (hasPhone) score += 5;
  if (hasPhoto) score += 10;
  if (hasBio) score += 5;
  if (hasTitle) score += 10;
  if (hasExpertise) score += 10;
  if (hasExpOrLinks) score += 5;
  if (kycIdentityComplete) score += 20;
  if (bankingDetailsComplete) score += 20;

  // Clamp to 100
  const percentage = Math.min(100, Math.max(0, score));
  const isComplete = percentage >= 100 &&
    hasEmail &&
    personalInfoComplete &&
    professionalExpertiseComplete &&
    kycIdentityComplete &&
    bankingDetailsComplete;

  const missingSections: string[] = [];
  if (!hasEmail) missingSections.push('Email Access');
  if (!hasName) missingSections.push('Full Name');
  if (!hasPhone) missingSections.push('Phone Number');
  if (!hasPhoto) missingSections.push('Profile Photo');
  if (!hasBio) missingSections.push('Teaching Biography');
  if (!hasTitle) missingSections.push('Professional Title');
  if (!hasExpertise) missingSections.push('Technical Expertise & Skills');
  if (!hasExpOrLinks) missingSections.push('Experience or Professional Link');
  if (!kycIdentityComplete) missingSections.push('Government ID Proof (Aadhaar/PAN/Passport)');
  if (!bankingDetailsComplete) missingSections.push('Banking & Payout Credentials');

  return {
    percentage,
    isComplete,
    checklist: {
      emailGranted: hasEmail,
      personalInfo: personalInfoComplete,
      professionalExpertise: professionalExpertiseComplete,
      kycIdentity: kycIdentityComplete,
      bankingDetails: bankingDetailsComplete,
    },
    missingSections,
  };
}
