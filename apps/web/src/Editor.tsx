import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import EditorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import TsWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";
(self as unknown as { MonacoEnvironment: unknown }).MonacoEnvironment = {
  getWorker(_: unknown, label: string) {
    return label === "typescript" || label === "javascript"
      ? new TsWorker()
      : new EditorWorker();
  },
};
loader.config({ monaco });
export default function CodeEditor({
  value,
  path,
  onMount,
}: {
  value: string;
  path: string;
  onMount?: (editor: monaco.editor.IStandaloneCodeEditor) => void;
}) {
  return (
    <Editor
      height="380px"
      path={path}
      language={path.endsWith(".ts") ? "typescript" : "markdown"}
      value={value}
      onMount={onMount}
      loading={<p className="loading">Preparando el editor…</p>}
      options={{
        readOnly: true,
        fontSize: 14,
        fontFamily: "Consolas, monospace",
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 22 },
        lineNumbersMinChars: 3,
        automaticLayout: true,
        wordWrap: "on",
        renderLineHighlight: "all",
        overviewRulerLanes: 0,
        contextmenu: false,
      }}
    />
  );
}
