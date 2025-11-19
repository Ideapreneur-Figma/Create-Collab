export const getCampaignExpirationWarning = (validTillDate: string) => {
  const today = new Date();
  const expiryDate = new Date(validTillDate);
  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 2 && diffDays > 0) {
    return {
      show: true,
      message: `This campaign will expire on ${expiryDate.toLocaleDateString()}`,
      daysLeft: diffDays,
    };
  }

  return { show: false, message: "", daysLeft: diffDays };
};
