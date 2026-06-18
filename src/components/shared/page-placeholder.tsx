type PagePlaceholderProps = {
  title: string;
  description?: string;
};

export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {description ? (
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      ) : null}
    </section>
  );
}
