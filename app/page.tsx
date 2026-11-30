import Link from "next/link";

export default function Home() {
  return (
    <>
    <Link href="/dashboard" className="pt-btn pt-btn-primary">
      Go to Dashboard
    </Link>
    </>
  );
}
