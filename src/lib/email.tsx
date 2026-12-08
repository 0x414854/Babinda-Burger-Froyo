import { promises as fs } from "node:fs";
import path from "node:path";
import { render } from "@react-email/render";
import { Resend } from "resend";
import type { Order, OrderStatus } from "@/lib/order";
import { ORDER_DATA_DIR } from "@/lib/order-data-directory";
import { BUSINESS } from "@/data/business";
import {
  AdminNewOrderEmail,
  CustomerOrderReceivedEmail,
  CustomerStatusEmail,
} from "@/emails/templates";

const FROM =
  process.env.ORDER_EMAIL_FROM ?? "Babinda Burgers <onboarding@resend.dev>";
const ADMIN_TO = process.env.ORDER_EMAIL_TO ?? BUSINESS.email;

function getResend() {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

async function logToOutbox(entry: {
  to: string | string[];
  subject: string;
  html: string;
}) {
  await fs.mkdir(ORDER_DATA_DIR, { recursive: true });
  const line = `${new Date().toISOString()} → ${Array.isArray(entry.to) ? entry.to.join(", ") : entry.to} — ${entry.subject}\n`;
  await fs.appendFile(path.join(ORDER_DATA_DIR, "outbox.log"), line, "utf8");
  if (process.env.NODE_ENV !== "production") {
    console.info(`[email:dev] ${line.trim()}`);
  }
}

async function sendEmail(options: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}) {
  const resend = getResend();
  if (!resend) {
    await logToOutbox(options);
    return { delivered: false, reason: "RESEND_API_KEY not configured" };
  }

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
      replyTo: options.replyTo ?? BUSINESS.email,
    });
    if (error) {
      console.error("[email] Resend error:", error.message);
      await logToOutbox(options);
      return { delivered: false, reason: error.message };
    }
    return { delivered: true };
  } catch (error) {
    console.error("[email] Send failed:", error);
    await logToOutbox(options);
    return { delivered: false, reason: "send failed" };
  }
}

export async function sendAdminPasswordReset(token: string) {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const html = `<p>Someone requested a new admin password for Babinda Burgers & Froyo.</p>
    <p><a href="${site}/admin/reset-password?token=${encodeURIComponent(token)}">Reset the admin password</a></p>
    <p>This link expires in one hour. If you did not request it, you can ignore this email.</p>`;
  return sendEmail({
    to: ADMIN_TO,
    subject: "Reset the Babinda admin password",
    html,
  });
}

export async function sendOrderReceived(order: Order) {
  const html = await render(<CustomerOrderReceivedEmail order={order} />);
  const adminHtml = await render(<AdminNewOrderEmail order={order} />);

  await Promise.allSettled([
    sendEmail({
      to: order.customer.email,
      subject: `We have your order #${order.reference}`,
      html,
    }),
    sendEmail({
      to: ADMIN_TO,
      subject: `New order #${order.reference} — ${order.customer.name}`,
      html: adminHtml,
      replyTo: order.customer.email,
    }),
  ]);
}

export async function sendStatusUpdate(order: Order, status: OrderStatus) {
  if (status === "pending") return;
  const html = await render(<CustomerStatusEmail order={order} status={status} />);
  await sendEmail({
    to: order.customer.email,
    subject: `Order #${order.reference}: ${
      status === "ready"
        ? "ready for pickup"
        : status === "confirmed"
          ? "confirmed"
          : status
    }`,
    html,
  });
}
