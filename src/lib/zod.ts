import { z } from "zod";

// Zod checks whether it may compile validators with `new Function`, which the
// Content-Security-Policy blocks (#135): the browser reports a violation even
// though Zod falls back. Skip the check and the compiling everywhere.
z.config({ jitless: true });

export { z };
