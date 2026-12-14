import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { confirmedUser } from "@/lib/supabase/session-state";
import { isSameOrigin } from "@/lib/same-origin";
import { createIpLimit } from "@/lib/shared-limit";

// Deleting an account is rare: a few tries cover a failure and a retry.
const ipLimit = createIpLimit("account-delete", [{ windowMs: 10 * 60_000, limit: 5 }]);

/**
 * Deletes the signed-in user's account (#245). Their readings and lesson
 * progress go with it: both tables reference auth.users with `on delete
 * cascade`. The browser signs out locally afterwards, since the session it
 * holds now belongs to no one.
 */
export async function DELETE(request: Request): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  // An account whose email isn't confirmed counts as signed out (#224).
  const user = confirmedUser((await supabase.auth.getUser()).data.user);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Only signed-in requests count, so requests from other sites or with no
  // session can't use up the budget of readers who share an IP.
  const limited = await ipLimit(request);
  if (limited) return limited;

  const admin = createAdminClient();
  if (!admin) {
    console.error("Deleting an account needs SUPABASE_SECRET_KEY (see .env.example).");
    return NextResponse.json({ error: "Account deletion not configured" }, { status: 503 });
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("Deleting account failed:", error);
    return NextResponse.json({ error: "Could not delete account" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
