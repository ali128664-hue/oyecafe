interface Props {
  name: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  eager?: boolean;
}

/** public/images/<name>.webp */
export function Photo({ name, alt, width, height, className, eager }: Props) {
  return (
    <img
      src={`./images/${name}.webp`}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
    />
  );
}
