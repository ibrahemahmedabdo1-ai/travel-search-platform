import LomaSectionPage from "@/components/loma-section-page";

export default async function SectionRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <LomaSectionPage slug={slug} />;
}
