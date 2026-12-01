import Image from "next/image";
import styles from "@/styles/ui/BrandLogo.module.css";

type Variant = "official" | "horizontal" | "hero3d" | "mark" | "wordmark";

type Props = {
  variant?: Variant;
  className?: string;
  priority?: boolean;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

/**
 * Official brand mark — locked live PNG wordmark for chrome.
 * Prefer `official` in header/footer.
 */
export function BrandLogo({
  variant = "official",
  className,
  priority,
}: Props) {
  if (variant === "official" || variant === "wordmark" || variant === "horizontal") {
    return (
      <span className={cx(styles.wrap, styles.official, className)}>
        <Image
          src="/brand/13-utopia-logo-live.png"
          alt="13 UTOPIA"
          width={320}
          height={72}
          className={styles.officialImg}
          priority={priority}
          sizes="180px"
        />
      </span>
    );
  }

  return (
    <span className={cx(styles.wrap, styles[variant], className)}>
      <Image
        src="/brand/13-utopia-logo-live.png"
        alt="13 UTOPIA"
        width={320}
        height={72}
        className={styles.image}
        priority={priority}
        sizes="180px"
      />
    </span>
  );
}
