/** relynked.com/api/beta/todo/reminders: the "Morning reminders: on / off" switch on the to-do list (beta/todo.html; relynked 0638). The token is in the JSON body, never in the address. Passed to the API with the proxy secret (../_proxy.js). */
import { toBetaApi } from "../_proxy.js";

export const onRequestPost = (context) => toBetaApi(context, "/beta/todo/reminders");
export const onRequestGet = () => new Response(JSON.stringify({ ok: false, error: "post only" }), { status: 405, headers: { "content-type": "application/json; charset=utf-8", allow: "POST", "cache-control": "no-store" } });
