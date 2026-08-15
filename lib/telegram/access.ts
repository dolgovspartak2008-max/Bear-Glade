export function canUseAdminBot(actorId: string, adminId: string) {
  return actorId.length > 0 && actorId === adminId;
}

export function shouldNotifyGuest(booking: { guestTelegramChatId: string | null }) {
  return Boolean(booking.guestTelegramChatId);
}
