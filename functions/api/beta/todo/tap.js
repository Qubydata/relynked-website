/** relynked.com/api/beta/todo/tap: an "I did this" tap on the to-do list (beta/todo.html). The token is in the JSON body, never in the address. Passed to the API with the proxy secret (../_proxy.js). */
import { toBetaApi } from "../_proxy.js";

export const onRequestPost = (context) => toBetaApi(context, "/beta/todo/tap");
export const onRequestGet = () => new Response(JSON.stringify({ ok: false, error: "post only" }), { status: 405, headers: { "content-type": "application/json; charset=utf-8", allow: "POST", "cache-control": "no-store" } });
