"use client"

import { useState } from "react"

export default function Home() {
  const [url, setUrl] = useState("")
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    if (!url) return alert("Please enter a URL")

    setLoading(true)

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    })

    const data = await res.json()
    setResult(data)
    setLoading(false)
  }

  return (
    <main className="min-h-screen p-10 bg-gray-50">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow">
        <h1 className="text-3xl font-bold mb-6">
          AI Blog Content Repurposer
        </h1>

        <input
          type="text"
          placeholder="Paste blog URL here..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full p-3 border rounded-lg mb-4"
        />

        <button
          onClick={handleGenerate}
          className="bg-black text-white px-6 py-3 rounded-lg"
        >
          {loading ? "Generating..." : "Generate Content"}
        </button>

        {result && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-3">Result</h2>
            <pre className="bg-gray-100 p-4 rounded-lg whitespace-pre-wrap">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </main>
  )
}
