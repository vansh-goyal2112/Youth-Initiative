import {
  adminAuth as auth,
} from "@/services/firebase";

import {
  appCheckFetch,
} from "@/services/appCheckApi";

export async function adminFetch(
  url,
  options = {}
) {
  const user =
    auth.currentUser;

  if (!user) {
    throw new Error(
      "Admin session unavailable."
    );
  }

  const authToken =
    await user.getIdToken();

  const headers =
    new Headers(
      options.headers || {}
    );

  headers.set(
    "Authorization",
    `Bearer ${authToken}`
  );

  /*
    appCheckFetch adds:
    X-Firebase-AppCheck
  */

  return appCheckFetch(
    url,
    {
      ...options,
      headers,
    }
  );
}