import type { ReactNode } from 'react';

interface MessageProps {
  title: string;
  body?: string;
  /** Usually a button or a link. */
  action?: ReactNode;
}

/** The common look for empty, error and information states. */
export function Message({ title, body, action }: MessageProps) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 px-6 py-10 text-center">
      <h1 className="text-xl font-bold">{title}</h1>
      {body && <p className="text-stone-600">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function FullPageMessage(props: MessageProps) {
  return (
    <main className="grid min-h-dvh place-items-center">
      <Message {...props} />
    </main>
  );
}
