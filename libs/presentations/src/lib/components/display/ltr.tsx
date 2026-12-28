/** Keeps numbers such as "#1234" readable inside right-to-left text. */
export const Ltr: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <bdi dir="ltr">{children}</bdi>
);
