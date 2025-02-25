import type { EventsType } from "@/types/websocket";
import type { SocketServer } from "@/server/websocket-server";
import env from "@/config/env";
import axios from "axios";
import eventsToWatch from "@/config/events-to-watch.json";

let socketServer: SocketServer | null = null;
export function initializeSocketEmitter(server: SocketServer) {
	socketServer = server;
}

export function emitEvent(
	event: EventsType,
	sessionId: string,
	data?: unknown,
	status: "success" | "error" = "success",
	message?: string,
) {
	if (env.ENABLE_WEBHOOK && eventsToWatch.includes(event)) {
		sendWebhook(event, sessionId, data, status, message).finally();
	}

	if (!socketServer) {
		console.error("Socket server not initialized. Call initializeSocketEmitter first.");
		return;
	}
	socketServer.emitEvent(event, sessionId, { status, message, data });
}

export async function sendWebhook(
	event: EventsType,
	sessionId: string,
	data?: unknown,
	status: "success" | "error" = "success",
	message?: string,
) {
	try {
		const body = {
			event,
			data,
			status,
			message,
		};

		const headers = {
			"Content-Type": "application/json",
			"x-api-key": env.WEBHOOK_API_KEY,
		};

		await axios.post(`${env.WEBHOOK_URL}/${sessionId}`, body, { headers });
	} catch (e) {
		console.error("Error sending webhook", e);
	}
}
