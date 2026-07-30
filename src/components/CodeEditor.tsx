import { CODING_QUESTIONS, LANGUAGES } from "@/constants";
import { useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./ui/resizable";
import { ScrollArea, ScrollBar } from "./ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AlertCircleIcon, BookIcon, LightbulbIcon } from "lucide-react";
import Editor from "@monaco-editor/react";

function CodeEditor() {
  const [selectedQuestion, setSelectedQuestion] = useState(CODING_QUESTIONS[0]);
  const [language, setLanguage] = useState<"javascript" | "python" | "java">(LANGUAGES[0].id);
  const [code, setCode] = useState(selectedQuestion.starterCode[language]);

  const handleQuestionChange = (questionId: string) => {
    const question = CODING_QUESTIONS.find((q) => q.id === questionId)!;
    setSelectedQuestion(question);
    setCode(question.starterCode[language]);
  };

  const handleLanguageChange = (newLanguage: "javascript" | "python" | "java") => {
    setLanguage(newLanguage);
    setCode(selectedQuestion.starterCode[newLanguage]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem-1px)]">
      {/* 1. FIXED HEADER */}
      {/* This bar stays visible even when scrolling the description */}
      <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <Select value={selectedQuestion.id} onValueChange={handleQuestionChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select question" />
            </SelectTrigger>
            <SelectContent>
              {CODING_QUESTIONS.map((q) => (
                <SelectItem key={q.id} value={q.id}>
                  {q.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Select value={language} onValueChange={handleLanguageChange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue>
                <div className="flex items-center gap-2">
                  <img
                    src={`/${language}.png`}
                    alt={language}
                    className="w-5 h-5 object-contain"
                  />
                  {LANGUAGES.find((l) => l.id === language)?.name}
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((lang) => (
                <SelectItem key={lang.id} value={lang.id}>
                  <div className="flex items-center gap-2">
                    <img
                      src={`/${lang.id}.png`}
                      alt={lang.name}
                      className="w-5 h-5 object-contain"
                    />
                    {lang.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 2. MAIN SPLIT LAYOUT */}
      {/* Changed to horizontal split for better side-by-side workflow */}
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        
        {/* LEFT PANEL: PROBLEM DESCRIPTION */}
        <ResizablePanel defaultSize={40} minSize={25} maxSize={75}>
          <ScrollArea className="h-full">
            <div className="p-6 space-y-6">
              {/* HEADER INFO */}
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold tracking-tight">
                  {selectedQuestion.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Choose your language and solve the problem
                </p>
              </div>

              {/* PROBLEM DESC */}
              <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                  <BookIcon className="h-5 w-5 text-primary/80" />
                  <CardTitle>Problem Description</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="whitespace-pre-line">{selectedQuestion.description}</p>
                  </div>
                </CardContent>
              </Card>

              {/* EXAMPLES */}
              <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                  <LightbulbIcon className="h-5 w-5 text-yellow-500" />
                  <CardTitle>Examples</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedQuestion.examples.map((example, index) => (
                      <div key={index} className="space-y-2">
                        <p className="font-medium text-sm">Example {index + 1}:</p>
                        <div className="relative rounded-lg border bg-muted/50 overflow-hidden">
                          <ScrollArea className="w-full">
                            <pre className="p-3 text-sm font-mono">
                              <div><span className="font-semibold text-foreground">Input:</span> {example.input}</div>
                              <div><span className="font-semibold text-foreground">Output:</span> {example.output}</div>
                              {example.explanation && (
                                <div className="pt-2 text-muted-foreground">
                                  <span className="font-semibold text-foreground">Explanation:</span> {example.explanation}
                                </div>
                              )}
                            </pre>
                            <ScrollBar orientation="horizontal" />
                          </ScrollArea>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* CONSTRAINTS */}
              {selectedQuestion.constraints && (
                <Card>
                  <CardHeader className="flex flex-row items-center gap-2">
                    <AlertCircleIcon className="h-5 w-5 text-blue-500" />
                    <CardTitle>Constraints</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc list-inside space-y-1.5 text-sm marker:text-muted-foreground">
                      {selectedQuestion.constraints.map((constraint, index) => (
                        <li key={index} className="text-muted-foreground">
                          {constraint}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
            <ScrollBar />
          </ScrollArea>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* RIGHT PANEL: CODE EDITOR */}
        <ResizablePanel defaultSize={60} minSize={25} maxSize={75}>
          <div className="h-full relative">
            <Editor
              height={"100%"}
              defaultLanguage={language}
              language={language}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 16,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 16, bottom: 16 },
                wordWrap: "on",
                wrappingIndent: "indent",
              }}
            />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
export default CodeEditor;