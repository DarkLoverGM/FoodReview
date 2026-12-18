/**
 * Wraps a login / register form action so the Server Action knows where to send the user afterwards:
 * the form's locale, and `?next=` from the URL (e.g. back to the comment box that asked them to log in).
 * Read at submit time from window.location, so the page needs no useSearchParams / Suspense.
 */
export function withRedirect(action: (formData: FormData) => void, lang: string) {
  return (formData: FormData) => {
    formData.set("lang", lang);
    formData.set("next", new URLSearchParams(window.location.search).get("next") ?? "");
    action(formData);
  };
}
