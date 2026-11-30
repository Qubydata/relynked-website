/** relynked.com/api/beta/todo/open: the to-do email's one time code (beta/todo.html), in the JSON body, traded once for the page's lasting token, which only this answer carries. Passed to the API with the proxy secret (../_proxy.js). */
import { toBetaApi } from "../_proxy.js";

export const onRequestPost = (context) => toBetaApi(context, "/beta/todo/open");
export const onRequestGet = () => new Response(JSON.stringify({ ok: false, error: "post only" }), { status: 405, headers: { "content-type": "application/json; charset=utf-8", allow: "POST", "cache-control": "no-store" } });
