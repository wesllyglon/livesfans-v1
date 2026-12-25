import { fetchAggressiveExternalLives } from "@/modules/external-lives/service";
import { LiveExternalHub } from "@/components/catalog/LiveExternalHub";

export const dynamic = "force-dynamic";

interface AoVivoPageProps {
  searchParams: Promise<{ creator?: string }>;
}

export default async function AoVivoPage({ searchParams }: AoVivoPageProps) {
  const [{ creator }, data] = await Promise.all([
    searchParams,
    fetchAggressiveExternalLives(48),
  ]);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#171421] sm:text-3xl">
          Transmissões Ao Vivo
        </h1>
        <p className="text-sm text-[#777386]">
          Streams HLS em tempo real com chat interativo ao lado do player.
        </p>
      </div>

      <LiveExternalHub
        initialLives={data.items}
        totalOnline={data.totalOnline}
        source={data.source}
        initialCreator={creator}
      />
    </div>
  );
}
