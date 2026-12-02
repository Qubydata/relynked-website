/** relynked.com/api/beta/business-apply: one business application from the business door on /beta (founder, 2 Dec 2026),
 *  passed to the API with the proxy secret (./_proxy.js), the same way as the tester application. */
import { toBetaApi } from "./_proxy.js";

export const onRequestPost = (context) => toBetaApi(context, "/beta/business-apply");
export const onRequestGet = () => new Response(JSON.stringify({ ok: false, error: "post only" }), { status: 405, headers: { "content-type": "application/json; charset=utf-8", allow: "POST" } });
