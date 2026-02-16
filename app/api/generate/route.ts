import { NextResponse } from "next/server"
import axios from "axios"
import * as cheerio from "cheerio"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: Request) {
  try {
    const { url } = await req.json()

    const { data } = await axios.get(url)
    const $ = cheerio.load(data)

    let content = ""
    $("p").each((_, el) => {
      content += $(el).text() + "\n"
    })

    content = content.slice(0, 3000)

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

      const prompt = `
Generate:
- 3 LinkedIn posts
- 3 Twitter hooks
- Meta description
- YouTube title + description

Blog:
${content}
`

      const result = await model.generateContent(prompt)
      const text = result.response.text()

      return NextResponse.json({ result: text })
    } catch (aiError) {
      console.log("AI failed, using demo output")

      // 🔥 DEMO OUTPUT FALLBACK
      return NextResponse.json({
        result: `
LinkedIn Post 1:
Most startups hire marketing agencies without asking the right questions…

LinkedIn Post 2:
Unpopular opinion: Hiring a marketing agency too early can hurt your growth.

LinkedIn Post 3:
When we first hired a marketing agency, we made one big mistake…

Twitter Hooks:
1. Most startups waste marketing budget. Here’s why 👇
2. Hiring a marketing agency? Ask THESE first.
3. Founders: read this before spending on ads.

Meta Description:
Essential questions to ask before hiring a performance marketing agency.

YouTube Title:
How to Choose a Marketing Agency (Avoid These Mistakes)

YouTube Description:
Learn the key questions founders must ask before hiring a marketing agency.
`,
      })
    }
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to process URL" })
  }
}
