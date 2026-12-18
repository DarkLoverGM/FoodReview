import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Author } from "@/app/interface/Review";

/** "Quỳnh Anh" -> "QA" */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

// Photo avatar, or the name's initials for accounts without a photo (empty `avatar`).
export default function Avatar({
  author,
  size = 40,
  className,
}: {
  author: Pick<Author, "name" | "avatar" | "avatarPosition">;
  size?: number;
  className?: string;
}) {
  if (!author.avatar) {
    return (
      <span
        role="img"
        aria-label={author.name}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
        className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-primary-fixed font-bold text-on-primary-fixed", className)}
      >
        {initials(author.name)}
      </span>
    );
  }
  return (
    <Image
      src={author.avatar}
      alt={author.name}
      width={size}
      height={size}
      style={{ width: size, height: size, objectPosition: author.avatarPosition }}
      className={cn("shrink-0 rounded-full object-cover", className)}
    />
  );
}
