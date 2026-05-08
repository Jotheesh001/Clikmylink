// app/redirect/[token]/page.tsx

import RedirectClient from './redirect-client';
 
export default async function RedirectPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <RedirectClient token={token} />;
} 