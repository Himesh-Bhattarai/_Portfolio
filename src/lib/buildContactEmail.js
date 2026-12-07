// Used by the public MCP create_email_draft tool; it does not send email.
const ADMIN_EMAIL = "himesh.hcb@gmail.com";

export function buildContactEmail({ name, email, subject, message, company }) {
  const fullSubject = `[Portfolio Contact] ${subject}`;

  const text = `New Portfolio Contact

Name: ${name}
Email: ${email}${company ? `\nCompany: ${company}` : ""}

Subject:
${subject}

Message:
${message}
`;

  return { to: ADMIN_EMAIL, subject: fullSubject, text };
}
