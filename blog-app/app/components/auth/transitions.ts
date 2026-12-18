// View-transition types for entering / leaving the auth pages (see the CSS in app/globals.css).
// Pass them to <Link transitionTypes={...}>; the (auth) layout's <ViewTransition> reacts to them.

/** Site → auth: the auth screen drops down from the top (-100% → 0) over the current page. */
export const AUTH_OPEN = ["auth-open"];
/** Auth → site: the auth screen slides back up (0 → -100%), revealing the page underneath. */
export const AUTH_CLOSE = ["auth-close"];
