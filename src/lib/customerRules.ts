export function canUseCustomerBenefits(session: { access?: string; customer?: { email_verified?: boolean } } | null) {
  return !!session?.access && session.customer?.email_verified === true;
}