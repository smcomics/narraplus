export const formatPhoneInput = (phone: string) => {
  // Remove non-digits
  const cleaned = phone.replace(/\D/g, '');

  // Handle Nigerian numbers
  if (cleaned.startsWith('234')) {
    // Format +234 XXX XXX XXXX
    return `+234 ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(
      9,
      13
    )}`;
  }

  if (cleaned.startsWith('0') && cleaned.length === 11) {
    // Format 080 XXX XXXX
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(
      7,
      11
    )}`;
  }

  // Fallback: return cleaned
  return cleaned;
};

export function generateReferralCode(username: string, uid: string) {
  const shortId = uid.slice(0, 6);
  return `${username?.split(' ')[0]?.toLowerCase()}-${shortId}`;
}

export const formatDate = (timestamp: any) => {
  if (!timestamp || typeof timestamp.toDate !== 'function') {
    return 'Invalid date';
  }

  try {
    const date = timestamp.toDate();
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

export const getRandomAvatar = (userId: string) => {
  return `https://api.dicebear.com/7.x/thumbs/png?seed=${encodeURIComponent(
    userId
  )}`;
};

export const calculateNextPaymentDate = (
  intervalCount: number,
  paidAt: Date
): Date => {
  const oneDayMs = 24 * 60 * 60 * 1000;
  const nextPayment = new Date(paidAt.getTime() + intervalCount * oneDayMs);
  return nextPayment;
};
