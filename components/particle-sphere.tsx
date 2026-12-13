import Image from "next/image";
import styles from "@/app/home.module.scss";

type ParticleSphereProps = {
  src: string;
  className?: string;
};

export function ParticleSphere({ src, className }: ParticleSphereProps) {
  return (
    <div className={`${styles.kingScene} ${className ?? ""}`} aria-hidden="true">
      <Image
        src={src}
        alt=""
        width={600}
        height={600}
        sizes="(max-width: 620px) 58vw, (max-width: 820px) 28vw, 300px"
        unoptimized
        className={styles.kingFallback}
      />
    </div>
  );
}
