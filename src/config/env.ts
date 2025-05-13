import { LogLevel } from "@/types";
import { config } from "dotenv";
import { z } from "zod";

config();

interface CustomProcessEnv {
	PORT?: number;
	NODE_ENV?: "development" | "production" | "test";
	WEBHOOK_URL?: string;
	ENABLE_WEBHOOK?: boolean;
	ENABLE_WEBSOCKET?: boolean;
	BOT_NAME?: string;
	DATABASE_URL?: string;
	LOG_LEVEL?: LogLevel;
	RECONNECT_INTERVAL?: number;
	MAX_RECONNECT_RETRIES?: number;
	SSE_MAX_QR_GENERATION?: number;
	QR_TIMEOUT?: number;
	CONNECT_TIMEOUT?: number;
	SESSION_CONFIG_ID?: string;
	PULL_CHAT_HISTORY?: boolean;
	API_KEY?: string;
	WEBHOOK_API_KEY?: string;
	SMTP_SERVER_HOST?: string;
	SMTP_SERVER_PORT?: number;
	SMPT_SERVER_SECURE?: boolean;
	SMTP_SERVER_USER?: string;
	SMTP_SERVER_PASSWORD?: string;
}

const envSchema = z
	.object({
		PORT: z.number(),
		NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
		WEBHOOK_URL: z.string().optional(),
		ENABLE_WEBHOOK: z.boolean(),
		ENABLE_WEBSOCKET: z.boolean(),
		BOT_NAME: z.string().optional().default("Baileys Bot"),
		DATABASE_URL: z.string(),
		LOG_LEVEL: z.nativeEnum(LogLevel).default(LogLevel.INFO),
		RECONNECT_INTERVAL: z.number().default(0),
		MAX_RECONNECT_RETRIES: z.number().default(5),
		SSE_MAX_QR_GENERATION: z.number().default(5),
		QR_TIMEOUT: z.number().default(60000),
		CONNECT_TIMEOUT: z.number().default(600000),
		SESSION_CONFIG_ID: z.string().optional().default("session-config"),
		PULL_CHAT_HISTORY: z.boolean().default(false),
		API_KEY: z.string(),
		WEBHOOK_API_KEY: z.string(),
		SMTP_SERVER_HOST: z.string().optional(),
		SMTP_SERVER_PORT: z.number().default(587),
		SMTP_SERVER_SECURE: z.boolean().default(false),
		SMTP_SERVER_USER: z.string().optional(),
		SMTP_SERVER_PASSWORD: z.string().optional(),
	})
	.superRefine((data, ctx) => {
		if (data.ENABLE_WEBHOOK && !data.WEBHOOK_URL) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "WEBHOOK_URL is required when ENABLE_WEBHOOK is true",
				path: ["WEBHOOK_URL"],
			});
		}
	});

const processEnv: Partial<CustomProcessEnv> = {
	PORT: process.env.PORT ? Number(process.env.PORT) : 3000,
	NODE_ENV: process.env.NODE_ENV as "development" | "production" | "test",
	WEBHOOK_URL: process.env.WEBHOOK_URL,
	ENABLE_WEBHOOK: process.env.ENABLE_WEBHOOK === "true",
	ENABLE_WEBSOCKET: process.env.ENABLE_WEBSOCKET === "true",
	BOT_NAME: process.env.BOT_NAME,
	DATABASE_URL: process.env.DATABASE_URL,
	LOG_LEVEL: process.env.LOG_LEVEL as LogLevel,
	RECONNECT_INTERVAL: process.env.RECONNECT_INTERVAL
		? Number(process.env.RECONNECT_INTERVAL)
		: undefined,
	MAX_RECONNECT_RETRIES: process.env.MAX_RECONNECT_RETRIES
		? Number(process.env.MAX_RECONNECT_RETRIES)
		: undefined,
	SSE_MAX_QR_GENERATION: process.env.SSE_MAX_QR_GENERATION
		? Number(process.env.SSE_MAX_QR_GENERATION)
		: undefined,
	QR_TIMEOUT: process.env.QR_TIMEOUT
		? Number(process.env.QR_TIMEOUT)
		: undefined,
	CONNECT_TIMEOUT: process.env.CONNECT_TIMEOUT
		? Number(process.env.CONNECT_TIMEOUT)
		: undefined,
	SESSION_CONFIG_ID: process.env.SESSION_CONFIG_ID,
	PULL_CHAT_HISTORY: process.env.PULL_CHAT_HISTORY === "true",
	API_KEY: process.env.API_KEY,
	WEBHOOK_API_KEY: process.env.WEBHOOK_API_KEY,
	SMTP_SERVER_HOST: process.env.SMTP_SERVER_HOST,
	SMTP_SERVER_PORT: process.env.SMTP_SERVER_PORT
		? Number(process.env.SMTP_SERVER_PORT)
		: undefined,
	SMTP_SERVER_USER: process.env.SMTP_SERVER_USER,
	SMTP_SERVER_PASSWORD: process.env.SMTP_SERVER_PASSWORD,
};

type EnvInput = z.input<typeof envSchema>;
type EnvOutput = z.output<typeof envSchema>;
type SafeParseReturn = z.SafeParseReturnType<EnvInput, EnvOutput>;

let env = process.env as CustomProcessEnv;
if (!process.env.SKIP_ENV_VALIDATION) {
	const formatErrors = (errors: z.ZodFormattedError<Map<string, string>, string>) =>
		Object.entries(errors)
			.map(([name, value]) => {
				if (value && "_errors" in value) return `${name}: ${value._errors.join(", ")}\n`;
				return null;
			})
			.filter(Boolean);

	const parsedEnv = envSchema.safeParse(processEnv) as SafeParseReturn;

	if (!parsedEnv.success) {
		const error = formatErrors(parsedEnv.error.format());
		console.error("❌ Invalid environment variables:\n", ...error);
		throw new Error("Invalid environment variables\n" + error.join(""));
	}

	env = parsedEnv.data as CustomProcessEnv;
} else {
	env = processEnv as CustomProcessEnv;
}

export default env;
