interface StatusEnv {
  RESEND_API_KEY?: string;
}

interface PagesContext {
  env: StatusEnv;
}

export function onRequestGet(context: PagesContext): Response {
  const configured = Boolean(context.env.RESEND_API_KEY?.trim());
  return new Response(
    JSON.stringify(
      configured
        ? { configured: true, provider: 'resend', verified: true }
        : { configured: false, provider: 'none', verified: false, reason: 'not_configured' }
    ),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    }
  );
}
