import { ReactNode } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const Layout = ({ title, children }: { title: string; children: ReactNode }) => {
  return (
    <div className="flex min-h-screen bg-paper dark:bg-ink-900">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <Navbar title={title} />
        <main className="flex-1 px-6 py-6">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
