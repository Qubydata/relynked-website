/** relynked.com/api/beta/todo/me: the tester's to-do list (beta/todo.html): first name and the 16 tasks with their state. The link's token is in the JSON body, never in the address. Passed to the API with the proxy secret (../_proxy.js). */
import { toBetaApi } from "../_proxy.js";

export const onRequestPost = (context) => toBetaApi(context, "/beta/todo/me");
export const onRequestGet = () => new Response(JSON.stringify({ ok: false, error: "post only" }), { status: 405, headers: { "content-type": "application/json; charset=utf-8", allow: "POST", "cache-control": "no-store" } });
