import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";
import type { Order, OrderStatus } from "@/lib/order";
import { STATUS_META } from "@/lib/order";
import { BUSINESS } from "@/data/business";

const colors = {
  ink: "#14170f",
  cream: "#f7f0e1",
  mango: "#ffb703",
  flame: "#e8541f",
  leaf: "#1f5f3f",
  muted: "#6b6a5e",
};

const main = { backgroundColor: colors.cream, padding: "32px 0" };
const container = {
  backgroundColor: "#fffdf6",
  borderRadius: "20px",
  margin: "0 auto",
  maxWidth: "560px",
  overflow: "hidden",
  border: `1px solid #e5dcc8`,
};
const header = { backgroundColor: colors.ink, padding: "26px 32px" };
const body = { padding: "32px" };
const h1 = {
  color: colors.ink,
  fontFamily: "Arial, sans-serif",
  fontSize: "30px",
  lineHeight: "1.1",
  margin: "0 0 16px",
  letterSpacing: "-0.03em",
};
const paragraph = {
  color: "#3c3d33",
  fontFamily: "Arial, sans-serif",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 14px",
};
const small = { ...paragraph, color: colors.muted, fontSize: "13px" };
const label = {
  color: colors.muted,
  fontFamily: "Arial, sans-serif",
  fontSize: "11px",
  letterSpacing: "0.12em",
  textTransform: "uppercase" as const,
  margin: "0 0 4px",
};
const badge = {
  backgroundColor: colors.mango,
  borderRadius: "999px",
  color: colors.ink,
  display: "inline-block",
  fontFamily: "Arial, sans-serif",
  fontSize: "12px",
  fontWeight: "bold",
  letterSpacing: "0.06em",
  padding: "7px 14px",
  textTransform: "uppercase" as const,
};
const footer = {
  backgroundColor: "#f1e8d4",
  padding: "22px 32px",
  color: colors.muted,
  fontFamily: "Arial, sans-serif",
  fontSize: "12px",
  lineHeight: "1.5",
};

function money(cents: number) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(cents / 100);
}

function ItemRows({ order }: { order: Order }) {
  return (
    <Section style={{ margin: "10px 0 20px" }}>
      {order.items.map((item, index) => (
        <Row key={`${item.productId}-${index}`} style={{ marginBottom: "10px" }}>
          <Column style={{ width: "52px", verticalAlign: "top" }}>
            <Text style={{ ...paragraph, fontWeight: "bold", margin: 0 }}>
              {item.quantity}×
            </Text>
          </Column>
          <Column>
            <Text style={{ ...paragraph, margin: 0, fontWeight: "bold" }}>
              {item.name}
            </Text>
            {item.selections.map((group) => (
              <Text key={group.groupId} style={{ ...small, margin: "2px 0 0" }}>
                {group.options.map((option) => option.name).join(", ")}
              </Text>
            ))}
            {item.note ? (
              <Text style={{ ...small, margin: "2px 0 0", fontStyle: "italic" }}>
                “{item.note}”
              </Text>
            ) : null}
          </Column>
          <Column style={{ width: "80px", textAlign: "right" as const }}>
            <Text style={{ ...paragraph, margin: 0 }}>
              {money(item.lineTotalCents)}
            </Text>
          </Column>
        </Row>
      ))}
      <Hr style={{ borderColor: "#e5dcc8", margin: "16px 0" }} />
      <Row>
        <Column>
          <Text style={{ ...paragraph, margin: 0, fontWeight: "bold" }}>Total</Text>
        </Column>
        <Column style={{ textAlign: "right" as const }}>
          <Text style={{ ...paragraph, margin: 0, fontWeight: "bold" }}>
            {money(order.totalCents)}
          </Text>
        </Column>
      </Row>
      <Text style={{ ...small, margin: "6px 0 0" }}>
        Pay at the counter when you collect. No online payment taken.
      </Text>
    </Section>
  );
}

function OrderMeta({ order }: { order: Order }) {
  return (
    <Section
      style={{
        backgroundColor: "#f7f0e1",
        borderRadius: "14px",
        padding: "16px 18px",
        margin: "0 0 20px",
      }}
    >
      <Text style={{ ...label, margin: 0 }}>Order</Text>
      <Text style={{ ...paragraph, margin: "0 0 10px", fontWeight: "bold" }}>
        #{order.reference}
      </Text>
      <Text style={{ ...label, margin: 0 }}>Pickup</Text>
      <Text style={{ ...paragraph, margin: 0, fontWeight: "bold" }}>
        {order.pickup.label}
      </Text>
    </Section>
  );
}

export function CustomerOrderReceivedEmail({ order }: { order: Order }) {
  return (
    <Html>
      <Head />
      <Preview>We have your Babinda order #{order.reference}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Text
              style={{
                color: colors.mango,
                fontFamily: "Arial, sans-serif",
                fontSize: "13px",
                fontWeight: "bold",
                letterSpacing: "0.18em",
                margin: 0,
                textTransform: "uppercase",
              }}
            >
              Babinda Burgers & Froyo
            </Text>
            <Text
              style={{
                color: "#fffdf6",
                fontFamily: "Arial, sans-serif",
                fontSize: "20px",
                fontWeight: "bold",
                margin: "6px 0 0",
              }}
            >
              Best in the Tropics
            </Text>
          </Section>
          <Section style={body}>
            <Text style={badge}>Order received</Text>
            <Heading style={{ ...h1, marginTop: "18px" }}>
              Thanks, {order.customer.name.split(" ")[0]}.
            </Heading>
            <Text style={paragraph}>
              We have your order and the kitchen will confirm it shortly. This is a
              takeaway pickup order — no payment has been taken online.
            </Text>
            <OrderMeta order={order} />
            <ItemRows order={order} />
            <Text style={small}>
              We will email you again as soon as your order is confirmed. If you need
              to change something, call us on{" "}
              <Link href={BUSINESS.phone.href} style={{ color: colors.leaf }}>
                {BUSINESS.phone.display}
              </Link>
              .
            </Text>
          </Section>
          <Section style={footer}>
            <Text style={{ margin: 0 }}>
              {BUSINESS.address.display}
              <br />
              Open 7 days · 8am–8pm
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function CustomerStatusEmail({
  order,
  status,
}: {
  order: Order;
  status: OrderStatus;
}) {
  const meta = STATUS_META[status];
  return (
    <Html>
      <Head />
      <Preview>
        {meta.label} — Babinda order #{order.reference}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Text
              style={{
                color: colors.mango,
                fontFamily: "Arial, sans-serif",
                fontSize: "13px",
                fontWeight: "bold",
                letterSpacing: "0.18em",
                margin: 0,
                textTransform: "uppercase",
              }}
            >
              Babinda Burgers & Froyo
            </Text>
            <Text
              style={{
                color: "#fffdf6",
                fontFamily: "Arial, sans-serif",
                fontSize: "20px",
                fontWeight: "bold",
                margin: "6px 0 0",
              }}
            >
              Best in the Tropics
            </Text>
          </Section>
          <Section style={body}>
            <Text style={badge}>{meta.label}</Text>
            <Heading style={{ ...h1, marginTop: "18px" }}>
              {status === "ready"
                ? "Your order is ready."
                : status === "confirmed"
                  ? "Order confirmed."
                  : status === "cancelled"
                    ? "Order cancelled."
                    : meta.label}
            </Heading>
            <Text style={paragraph}>{meta.description}</Text>
            <OrderMeta order={order} />
            <ItemRows order={order} />
            <Text style={small}>
              {status === "ready"
                ? "Head to the counter and give the team your order number. See you soon."
                : "You can check the latest status any time using the link below."}
            </Text>
            <Section style={{ marginTop: "18px" }}>
              <Link
                href={`${BUSINESS.siteUrl}/order/${order.id}`}
                style={{
                  backgroundColor: colors.ink,
                  borderRadius: "999px",
                  color: "#fffdf6",
                  display: "inline-block",
                  fontFamily: "Arial, sans-serif",
                  fontSize: "14px",
                  fontWeight: "bold",
                  padding: "13px 22px",
                  textDecoration: "none",
                }}
              >
                View your order
              </Link>
            </Section>
          </Section>
          <Section style={footer}>
            <Text style={{ margin: 0 }}>
              {BUSINESS.address.display}
              <br />
              {BUSINESS.phone.display} · {BUSINESS.email}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function AdminNewOrderEmail({ order }: { order: Order }) {
  return (
    <Html>
      <Head />
      <Preview>New order #{order.reference} — {money(order.totalCents)}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={{ ...header, backgroundColor: colors.leaf }}>
            <Text
              style={{
                color: colors.mango,
                fontFamily: "Arial, sans-serif",
                fontSize: "13px",
                fontWeight: "bold",
                letterSpacing: "0.18em",
                margin: 0,
                textTransform: "uppercase",
              }}
            >
              New online order
            </Text>
            <Text
              style={{
                color: "#fffdf6",
                fontFamily: "Arial, sans-serif",
                fontSize: "24px",
                fontWeight: "bold",
                margin: "6px 0 0",
              }}
            >
              #{order.reference}
            </Text>
          </Section>
          <Section style={body}>
            <Text style={paragraph}>
              <strong>{order.customer.name}</strong>
              <br />
              {order.customer.phone} · {order.customer.email}
            </Text>
            <OrderMeta order={order} />
            {order.customer.notes ? (
              <Section
                style={{
                  borderLeft: `4px solid ${colors.flame}`,
                  paddingLeft: "12px",
                  margin: "0 0 18px",
                }}
              >
                <Text style={{ ...label, margin: 0 }}>Customer note</Text>
                <Text style={{ ...paragraph, margin: 0 }}>{order.customer.notes}</Text>
              </Section>
            ) : null}
            <ItemRows order={order} />
            <Section>
              <Link
                href={`${BUSINESS.siteUrl}/admin/orders/${order.id}`}
                style={{
                  backgroundColor: colors.ink,
                  borderRadius: "999px",
                  color: "#fffdf6",
                  display: "inline-block",
                  fontFamily: "Arial, sans-serif",
                  fontSize: "14px",
                  fontWeight: "bold",
                  padding: "13px 22px",
                  textDecoration: "none",
                }}
              >
                Open in admin
              </Link>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
