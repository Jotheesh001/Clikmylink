import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function RedirectHandler({ params }: Props) {
  const { token } = await params;
  const random = Math.random();
  if (random < 0.7) { // Changed from 0.5 to 0.8 (80% chance)
    // For Google Search flow, redirect to WordPress redirect page
    redirect(`https://indianchapter.com/redirecting/?t=${token}`);
  } else {
    // For direct flow, redirect to contact page with token
    redirect(`https://indianchapter.com/contact/?t=${token}`);
  }
}
