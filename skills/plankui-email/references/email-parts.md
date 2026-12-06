# PlankUI look in React Email (tested with react-email 6.11)

These passed `tsc`, `email export` and `check.mjs --email`. `theme.ts` is the file `scripts/email-theme.mjs` writes. With React Email v4/v5 change the import to `@react-email/components`.

## Mapping

| PlankUI | Email |
|---|---|
| `bg-paper-2` page, `bg-paper` card with `border-rule` | `Body` `backgroundColor: color.paper2`; `Container` 560 px, `color.paper`, 1 px `color.rule` border, `radius.card` |
| `h1`–`h4` display font, weight, tracking | `Heading` with `font.display`, 600, `letterSpacing: "-0.02em"` |
| `text-ink-2` body, `text-muted` small print | `Text` 15/24 px `color.ink2`; 13/20 px `color.muted` |
| Primary `Button` (keycap) | `Button` `color.accent` fill, `color.accentInk` text, `radius.input`, `borderBottom: 2px solid color.accentEdge` |
| `Badge` success / warning / danger | inline `Text` with `successWash` + `successWashInk` (etc.), `radius.sm`, and a word ("Paid") |
| `Card` / `Table` rows | `Section` with a `color.rule` border and `Row` / `Column`; numbers in a right-aligned `Column` |
| `Separator` | `Hr` with `borderColor: color.rule` |
| Code / OTP | `Text` in `font.code`, 32 px, `letterSpacing: "0.3em"`, on `color.paper2` |

## `emails/components/layout.tsx`

```tsx
import { Body, Button, Container, Head, Hr, Html, Link, Preview, Section, Text } from "react-email";
import type { CSSProperties, ReactNode } from "react";
import { color, font, radius } from "../theme";

export const text: CSSProperties = { color: color.ink2, fontFamily: font.body, fontSize: 15, lineHeight: "24px", margin: "0 0 16px" };
export const heading: CSSProperties = { color: color.ink, fontFamily: font.display, fontSize: 24, lineHeight: "30px", fontWeight: 600, letterSpacing: "-0.02em", margin: "0 0 16px" };
export const muted: CSSProperties = { ...text, color: color.muted, fontSize: 13, lineHeight: "20px" };

/** PlankUI primary button: accent fill, accent-ink text, input radius, a darker bottom edge like the keycap. */
export function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <>
      <Button href={href} style={{ backgroundColor: color.accent, color: color.accentInk, borderRadius: radius.input,
        borderBottom: `2px solid ${color.accentEdge}`, fontFamily: font.body, fontSize: 15, fontWeight: 600,
        padding: "12px 20px", textDecoration: "none", display: "inline-block" }}>
        {children}
      </Button>
      <Text style={muted}>Or paste this link into your browser: <Link href={href} style={{ color: color.accentWashInk }}>{href}</Link></Text>
    </>
  );
}

export function Layout({ preview, product, children, footer }: { preview: string; product: string; children: ReactNode; footer: ReactNode }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: color.paper2, margin: 0, padding: "32px 12px" }}>
        <Container style={{ maxWidth: 560, backgroundColor: color.paper, border: `1px solid ${color.rule}`, borderRadius: radius.card, padding: 32 }}>
          <Text style={{ ...heading, fontSize: 18, margin: "0 0 24px" }}>{product}</Text>
          <Section>{children}</Section>
          <Hr style={{ borderColor: color.rule, margin: "24px 0" }} />
          <Text style={{ ...muted, margin: 0 }}>{footer}</Text>
        </Container>
      </Body>
    </Html>
  );
}
```

## An email: `emails/verify-email.tsx`

```tsx
import { Heading, Text } from "react-email";
import { color, font, radius } from "./theme";
import { Layout, PrimaryButton, heading, muted, text } from "./components/layout";

export type VerifyEmailProps = { name: string; code: string; url: string; minutes: number };

// `email export` renders with no props, so fall back to the sample data.
const preview: VerifyEmailProps = { name: "Ana", code: "482913", url: "https://example.com/verify?token=abc", minutes: 10 };

export default function VerifyEmail(props: VerifyEmailProps) {
  const { name, code, url, minutes } = { ...preview, ...props };
  return (
    <Layout preview={`Your code is ${code}`} product="Acme" footer="You got this email because someone signed up with this address. If it wasn't you, ignore it.">
      <Heading as="h1" style={heading}>Confirm your email</Heading>
      <Text style={text}>Hi {name}, enter this code to finish signing up.</Text>
      <Text style={{ fontFamily: font.code, fontSize: 32, letterSpacing: "0.3em", color: color.ink, backgroundColor: color.paper2,
        borderRadius: radius.input, padding: "16px 20px", textAlign: "center", margin: "0 0 8px" }}>{code}</Text>
      <Text style={muted}>The code works for {minutes} minutes.</Text>
      <PrimaryButton href={url}>Confirm email</PrimaryButton>
    </Layout>
  );
}

VerifyEmail.PreviewProps = preview;
```

## Sending

```ts
import { render } from "react-email";
const html = await render(<VerifyEmail {...props} />);
const textBody = await render(<VerifyEmail {...props} />, { plainText: true });
// pass html + textBody to the project's mail provider
```
