import { NextResponse } from "next/server"
import axios from "axios"
import * as cheerio from "cheerio"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: Request) {
  try {
    const { url } = await req.json()

    // Fetch blog HTML
    const { data } = await axios.get(url)

    // Extract text
    const $ = cheerio.load(data)
    let content = ""

    $("p").each((_, el) => {
      content += $(el).text() + "\n"
    })

    content = content.slice(0, 4000)

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
    })

    const prompt = `
You are a senior B2B content strategist.

Based on this blog content:

${content}

Generate:
1) Three LinkedIn posts (educational, controversial, personal story)
2) Three Twitter/X thread hooks
3) One SEO meta description (under 160 characters)
4) YouTube title + description
`

    const result = await model.generateContent(prompt)
    const text = result.response.text()

    return NextResponse.json({ result: text })

  } catch (error: any) {
    console.error(error)
    return NextResponse.json({ error: error.message })
  }
}
