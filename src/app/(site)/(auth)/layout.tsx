export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain">
      <div className="container-x flex min-h-[calc(100dvh-4rem)] items-center justify-center py-12">
        <div className="card w-full max-w-md p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
