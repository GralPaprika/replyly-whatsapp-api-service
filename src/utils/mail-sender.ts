import env from "@/config/env";
import type { Info } from "@/types/nodemailer";
import nodemailer from "nodemailer";

export function sendSessionDisconnectedMail(
    sessionId: string,
    disconnectReason: string,
    onError: (error: Error) => void,
    onSuccess: (info: Info) => void,
) {
    const sender = "dev@replyly.io";
    const recipient = "dev@gralpaprika.icu, skou259@gmail.com";
    const subject = "WhatsApp session disconnected";
    const text = `The WhatsApp session with ID ${sessionId} has been disconnected. Reason: ${disconnectReason}`;

    const transporter = nodemailer.createTransport({
            host: env.SMTP_SERVER_HOST,
            port: env.SMTP_SERVER_PORT,
            secure: env.SMPT_SERVER_SECURE,
            auth: {
                user: env.SMTP_SERVER_USER,
                pass: env.SMTP_SERVER_PASSWORD,
            },
        });
    
        const mailOptions = {
            from: sender,
            to: recipient,
            subject: subject,
            text: text,
        };
    
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                onError(error);
                return;
            }
            onSuccess(info);
        });
}