/** relynked.com/api/beta/todo/number/finish: open the to-do list with a WhatsApp number and a code (beta/todo.html; relynked 0635). The number and the code are in the JSON body, never in the address. Passed to the API with the proxy secret (../../_proxy.js). */
import { toBetaApi } from "../../_proxy.js";

export const onRequestPost = (context) => toBetaApi(context, "/beta/todo/number/finish");
export const onRequestGet = () => new Response(JSON.stringify({ ok: false, error: "post only" }), { status: 405, headers: { "content-type": "application/json; charset=utf-8", allow: "POST", "cache-control": "no-store" } });
