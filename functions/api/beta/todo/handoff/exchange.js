/** relynked.com/api/beta/todo/handoff/exchange: the app's one time handoff code and its state (beta/todo.html; relynked 0635), in the JSON body, never in the address, traded once for the page's to-do token. Passed to the API with the proxy secret (../../_proxy.js). */
import { toBetaApi } from "../../_proxy.js";

export const onRequestPost = (context) => toBetaApi(context, "/beta/todo/handoff/exchange");
export const onRequestGet = () => new Response(JSON.stringify({ ok: false, error: "post only" }), { status: 405, headers: { "content-type": "application/json; charset=utf-8", allow: "POST", "cache-control": "no-store" } });
