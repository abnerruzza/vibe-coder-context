import type { FileNode as FileNodeType } from "../lib/types";
import FileNode from "./FileNode";

interface FileTreeProps {
  nodes: FileNodeType[];
}

export default function FileTree({ nodes }: FileTreeProps) {
  return (
    <ul className="space-y-1">
      {nodes.map(node => (
        <FileNode key={node.path} node={node} />
      ))}
    </ul>
  );
}
