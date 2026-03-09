import { Resend } from "resend";

const mockEmailClient = {
  emails: {
    send: async (payload: unknown) => {
      console.log("[EMAIL MOCK] Would send email:", JSON.stringify(payload, null, 2));
      return { data: { id: "mock-email-id" }, error: null };
    },
  },
};

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : (mockEmailClient as unknown as Resend);

const FROM_EMAIL = process.env.EMAIL_FROM ?? "noreply@crucible.app";
const APP_NAME = "Crucible";

export async function sendMagicLinkEmail(email: string, url: string) {
  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: `Sign in to ${APP_NAME}`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Sign in to ${APP_NAME}</h2>
        <p>Click the link below to sign in. This link expires in 24 hours and can only be used once.</p>
        <a href="${url}" style="
          display: inline-block;
          background: #1a1a1a;
          color: #fff;
          padding: 12px 24px;
          border-radius: 6px;
          text-decoration: none;
          font-weight: 600;
          margin: 16px 0;
        ">Sign in to ${APP_NAME}</a>
        <p style="color: #666; font-size: 14px;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

export async function sendWelcomeEmail(email: string, name: string) {
  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: `Welcome to ${APP_NAME}!`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Welcome to ${APP_NAME}, ${name || "there"}!</h2>
        <p>
          Your account is set up and you're ready to create your business website.
          It only takes a few minutes — just answer some questions about your business
          and we'll handle the rest.
        </p>
        <a href="${process.env.NEXTAUTH_URL}/onboarding" style="
          display: inline-block;
          background: #1a1a1a;
          color: #fff;
          padding: 12px 24px;
          border-radius: 6px;
          text-decoration: none;
          font-weight: 600;
          margin: 16px 0;
        ">Build my website</a>
        <p style="color: #666; font-size: 14px;">
          Questions? Reply to this email and we'll help you out.
        </p>
      </div>
    `,
  });
}

export async function sendLeadNotification({
  businessEmail,
  businessName,
  lead,
}: {
  businessEmail: string;
  businessName: string;
  lead: {
    name: string;
    email: string;
    phone?: string | null;
    message: string;
  };
}) {
  await resend.emails.send({
    from: FROM_EMAIL,
    to: businessEmail,
    subject: `New lead from ${lead.name} — ${businessName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>New contact from your website</h2>
        <p>Someone filled out the contact form on your ${APP_NAME} website.</p>
        <table style="border-collapse: collapse; width: 100%;">
          <tr>
            <td style="padding: 8px; border: 1px solid #eee; font-weight: 600;">Name</td>
            <td style="padding: 8px; border: 1px solid #eee;">${lead.name}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #eee; font-weight: 600;">Email</td>
            <td style="padding: 8px; border: 1px solid #eee;">
              <a href="mailto:${lead.email}">${lead.email}</a>
            </td>
          </tr>
          ${lead.phone ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #eee; font-weight: 600;">Phone</td>
            <td style="padding: 8px; border: 1px solid #eee;">${lead.phone}</td>
          </tr>` : ""}
          <tr>
            <td style="padding: 8px; border: 1px solid #eee; font-weight: 600;">Message</td>
            <td style="padding: 8px; border: 1px solid #eee;">${lead.message}</td>
          </tr>
        </table>
        <p style="margin-top: 24px;">
          <a href="${process.env.NEXTAUTH_URL}/dashboard" style="color: #1a1a1a;">
            View all leads in your dashboard &rarr;
          </a>
        </p>
      </div>
    `,
  });
}

export async function sendWeeklyDigest({
  businessEmail,
  businessName,
  stats,
}: {
  businessEmail: string;
  businessName: string;
  stats: {
    pageViews: number;
    newLeads: number;
    totalLeads: number;
  };
}) {
  await resend.emails.send({
    from: FROM_EMAIL,
    to: businessEmail,
    subject: `Your weekly summary — ${businessName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Your weekly summary for ${businessName}</h2>
        <p>Here's how your website performed this week:</p>
        <table style="border-collapse: collapse; width: 100%;">
          <tr>
            <td style="padding: 12px; border: 1px solid #eee; font-weight: 600;">Page Views</td>
            <td style="padding: 12px; border: 1px solid #eee; font-size: 24px; font-weight: 700;">
              ${stats.pageViews}
            </td>
          </tr>
          <tr>
            <td style="padding: 12px; border: 1px solid #eee; font-weight: 600;">New Leads</td>
            <td style="padding: 12px; border: 1px solid #eee; font-size: 24px; font-weight: 700;">
              ${stats.newLeads}
            </td>
          </tr>
          <tr>
            <td style="padding: 12px; border: 1px solid #eee; font-weight: 600;">Total Leads</td>
            <td style="padding: 12px; border: 1px solid #eee; font-size: 24px; font-weight: 700;">
              ${stats.totalLeads}
            </td>
          </tr>
        </table>
        <p style="margin-top: 24px;">
          <a href="${process.env.NEXTAUTH_URL}/dashboard" style="
            display: inline-block;
            background: #1a1a1a;
            color: #fff;
            padding: 12px 24px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 600;
          ">View Dashboard</a>
        </p>
      </div>
    `,
  });
}
