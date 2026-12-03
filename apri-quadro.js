(function () {
  'use strict';
  const destination = new URL('./sheets/', location.href);
  const google = window.SchedaGoogle?.makeClient(window.SchedaConfig || {});
  if (google?.callback) destination.hash = google.callback.error ? 'google-interrotto' : 'google';
  location.replace(destination.href);
})();
