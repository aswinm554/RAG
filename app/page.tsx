"use client";
import React, { useState, useRef, useEffect } from "react";
type Source = {
  page_number: number;
  content: string;
  similarity?: number;
};

type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
};

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [expandedSource, setExpandedSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [documents, setDocuments] = useState<
    { document_name: string }[]
  >([]);
  const [selectedDocument, setSelectedDocument] = useState("");


  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);

    }
  }
  async function uploadPDF() {
    if (!selectedFile || uploading) {
      return;
    }

    setUploading(true);
    setUploadStatus("Uploading and processing PDF...");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadStatus("PDF uploaded and processed successfully!");
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      const documentsResponse = await fetch("/api/documents");
      const documentData = await documentsResponse.json();

      if (documentsResponse.ok) {
        const fetchedDocuments = documentData.documents ?? [];

        setDocuments(fetchedDocuments);
        setSelectedDocument(selectedFile.name);
      }
    } catch (error) {
      console.error(error);
      setUploadStatus("Failed to upload PDF.");
    } finally {
      setUploading(false);
    }
  }
  useEffect(() => {
    async function fetchDocuments() {
      try {
        const response = await fetch("/api/documents");

        if (!response.ok) {
          throw new Error("Failed to fetch documents");
        }

        const data = await response.json();

        const fetchedDocuments = data.documents ?? [];

        setDocuments(fetchedDocuments);

        if (fetchedDocuments.length > 0) {
          setSelectedDocument(fetchedDocuments[0].document_name);
        }
      } catch (error) {
        console.error("Error fetching documents:", error);
      }
    }

    fetchDocuments();
  }, []);

  async function handleSend() {
    if (!question.trim() || loading) return;

    const userQuestion = question.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userQuestion },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: userQuestion,
          documentName: selectedDocument,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get answer");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources,
        },
      ]);
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }


  async function deleteDocument(documentName: string) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${documentName}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch("/api/delete-document", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ documentName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete document");
      }

      // Remove deleted PDF from the sidebar
      setDocuments((prev) =>
        prev.filter((doc) => doc.document_name !== documentName)
      );

      // Clear chat if the deleted PDF was selected
      if (selectedDocument === documentName) {
        setSelectedDocument("");
        setMessages([]);
        setQuestion("");
        setExpandedSource(null);
      }
      if (selectedFile?.name === documentName) {
        setSelectedFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }

      alert("Document deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete document.");
    }
  }

  return (
    <div className="flex h-screen bg-[#0b0b0f] text-white">

      <aside className="w-72 border-r border-gray-800 p-5">
        <h1 className="text-2xl font-bold mb-6">
          <span className="text-blue-500">RAG</span>i
        </h1>

        <button
          onClick={() => {
            setMessages([]);
            setQuestion("");
          }}
          className="w-full rounded-lg border border-gray-700 p-3 text-sm hover:bg-gray-800 transition"
        >
          + New Chat
        </button>

        <div className="mt-8">
          <p className="text-xs text-gray-500 uppercase tracking-wider">
            Documents
          </p>
          <div className="mt-4 space-y-2">
            {documents.map((doc) => (
              <div
                key={doc.document_name}
                className={`flex items-center gap-2 rounded-lg p-2 ${selectedDocument === doc.document_name
                  ? "bg-blue-600"
                  : "bg-gray-900"
                  }`}
              >
                <button
                  onClick={() => setSelectedDocument(doc.document_name)}
                  className={`flex-1 min-w-0 text-left rounded-lg p-1 text-sm transition ${selectedDocument === doc.document_name
                    ? "text-white"
                    : "text-gray-300 hover:text-white"
                    }`}
                >
                  <span className="block truncate">📄 {doc.document_name}</span>
                </button>

                <button
                  onClick={() => deleteDocument(doc.document_name)}
                  className="shrink-0 rounded-md p-2 text-gray-400 hover:bg-red-600 hover:text-white transition"
                  title="Delete document"
                  aria-label={`Delete ${doc.document_name}`}
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-3">

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-400
    file:mr-3 file:rounded-lg file:border-0
    file:bg-gray-800 file:px-3 file:py-2
    file:text-white file:cursor-pointer
    hover:file:bg-gray-700"
            />

            {selectedFile && (
              <p className="break-all text-sm text-gray-300">
                Selected: {selectedFile.name}
              </p>
            )}

            <button
              onClick={uploadPDF}
              disabled={!selectedFile || uploading}
              className="w-full rounded-lg bg-blue-600 p-3 text-sm font-medium
        hover:bg-blue-700 transition
        disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload PDF"}
            </button>

            {uploadStatus && (
              <p className="text-sm text-gray-400">
                {uploadStatus}
              </p>
            )}

          </div>
        </div>
      </aside>

      {/* Main Chat */}
      <main className="flex flex-1 flex-col">
        {/* Header */}
        <header className="border-b border-gray-800 p-4">
          <h2 className="text-lg font-medium">Chat with your PDF</h2>
          <p className="text-sm text-gray-500">
            Ask questions about your documents
          </p>
        </header>

        {/* Chat area */}
        <section className="flex flex-1 flex-col overflow-y-auto p-6">

          {messages.length === 0 ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="text-center">
                <h2 className="text-2xl font-semibold">
                  Welcome to RAGi
                </h2>

                <p className="mt-3 text-gray-400">
                  Upload a PDF and start asking questions.
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl space-y-6">

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                    }`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 ${message.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-900 text-gray-200 border border-gray-800"
                      }`}
                  >
                    {message.content}
                    {message.role === "assistant" && message.sources && (
                      <div className="mt-3 border-t border-gray-700 pt-2">
                        <p className="text-xs text-gray-400 mb-2">Sources</p>

                        <div className="flex flex-wrap gap-2">
                          {Array.from(
                            new Set(message.sources.map((source) => source.page_number))
                          ).map((page) => {
                            const sourceId = `${index}-${page}`;

                            return (
                              <button
                                key={sourceId}
                                onClick={() =>
                                  setExpandedSource(
                                    expandedSource === sourceId ? null : sourceId
                                  )
                                }
                                className="text-xs bg-gray-700 text-gray-300 px-3 py-1 rounded-full hover:bg-blue-600 transition"
                              >
                                Page {page}
                              </button>
                            );
                          })}
                        </div>

                        {message.sources
                          .filter((source) => {
                            if (expandedSource === null) return false;

                            const [messageIndex, pageNumber] = expandedSource.split("-");

                            return (
                              Number(messageIndex) === index &&
                              source.page_number === Number(pageNumber)
                            );
                          })

                          .map((source, sourceIndex) => (
                            <div
                              key={`${index}-${sourceIndex}`}
                              className="mt-3 rounded-lg bg-[#15151b] border border-gray-700 p-3"
                            >
                              <p className="text-xs text-blue-400 mb-2">
                                Retrieved text — Page {source.page_number}
                              </p>

                              <p className="text-sm text-gray-300 whitespace-pre-wrap">
                                {source.content}
                              </p>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm text-gray-400">
                    RAGi is thinking...
                  </div>
                </div>
              )}

            </div>
          )}

        </section>

        {/* Input area */}
        <div className="border-t border-gray-800 p-5">
          <div className="mx-auto flex max-w-3xl gap-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSend();
                }
              }}
              placeholder="Ask a question about your document..."
              className="flex-1 rounded-xl border border-gray-700 bg-[#15151b] px-4 py-3 outline-none focus:border-blue-500"
            />

            <button
              onClick={handleSend}
              disabled={loading || !question.trim()}
              className="rounded-xl bg-blue-600 px-6 py-3 font-medium hover:bg-blue-700 transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Thinking..." : "Send"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
