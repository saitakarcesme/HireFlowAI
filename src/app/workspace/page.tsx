import type { Metadata } from "next";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";

export const metadata: Metadata = {
  title: "Workspace",
};

export default function WorkspacePage() {
  return <WorkspaceShell />;
}
