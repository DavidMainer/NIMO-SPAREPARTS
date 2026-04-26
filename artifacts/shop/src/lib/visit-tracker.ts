import { useEffect } from "react";
import { useLocation } from "wouter";
import { trackVisit } from "@workspace/api-client-react";

function getSessionId(): string {
  const KEY = "shop_sid";
  let sid = sessionStorage.getItem(KEY);
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem(KEY, sid);
  }
  return sid;
}

export function useVisitTracker() {
  const [location] = useLocation();
  useEffect(() => {
    trackVisit({ path: location, sessionId: getSessionId() }).catch(() => {});
  }, [location]);
}
