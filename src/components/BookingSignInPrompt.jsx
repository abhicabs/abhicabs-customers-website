import React, { useEffect, useState } from "react";
import StateBlock from "./StateBlock";
import Button from "./ui/Button";
import { IconPhone, IconPin } from "./Icons";
import { isAuthenticated } from "../api/tokens";
import { rememberReturnTo } from "../lib/authEvents";

/**
 * Shown where a booking page can't load the booking.
 *
 * Bookings are only visible to the account that made them. A website guest
 * books on a temporary session that lasts 15 minutes, so opening the booking
 * link later (or on another phone) can't see it — the fix is to sign in with
 * the mobile number the booking was made with. The backend sends an SMS code
 * and, once verified, moves every guest booking on that number onto the
 * account, so this same link then opens normally.
 *
 * Signed-in customers who still can't see it most likely booked with a
 * different number; they're told so rather than shown the sign-in prompt.
 *
 * Auth is read after mount: it lives in localStorage, and reading it during
 * render would differ between the prerendered HTML and the browser.
 */
export default function BookingSignInPrompt({ fallbackHref = "/#booking", fallbackLabel = "Book a Cab" }) {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { setSignedIn(isAuthenticated()); }, []);

  if (signedIn) {
    return (
      <StateBlock
        tone="empty"
        icon={<IconPin className="w-6.5 h-6.5" />}
        title="Booking not found on this account"
        description="This booking isn't linked to the mobile number you're signed in with. If you booked with a different number, sign out and sign in with that one."
        action={<Button href="/my-booking">Go to My Bookings</Button>}
      />
    );
  }

  return (
    <StateBlock
      tone="info"
      icon={<IconPhone className="w-6.5 h-6.5" />}
      title="Sign in to view your booking"
      description="For your safety, bookings are shown only to the person who made them. Sign in with the mobile number you booked with — we'll send you a one-time code, and all your bookings will be right there."
      action={
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Button href="/login" onClick={() => rememberReturnTo()}>Sign in with mobile number</Button>
          <Button href={fallbackHref} variant="outline">{fallbackLabel}</Button>
        </div>
      }
    />
  );
}
