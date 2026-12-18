import { MapEmbedProps } from "@/app/interface/MapEmbed";
export default function MapEmbed({ query, title }: MapEmbedProps) {
  const encodedQuery = encodeURIComponent(query);
  
  // GIẢI PHÁP MỚI: Sử dụng URL Embed chính thức của Google, không lo bị chặn kết nối
  const mapUrl = `https://www.google.com/maps?q=${encodedQuery}&output=embed`;

  return (
    <div className="w-full h-full rounded-lg overflow-hidden border">
      <iframe
        src={mapUrl}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        title={title}
      />
    </div>
  );
}