import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { message, resumeData, chatHistory } = await req.json()
    
    if (!message) {
      throw new Error('Missing message')
    }

    // Get the Groq API key from Supabase secrets
    const groqApiKey = Deno.env.get('GROQ_API_KEY')
    if (!groqApiKey) {
      throw new Error('GROQ_API_KEY not configured')
    }

    // Prepare context from resume data
    let resumeContext = "No resume data available."
    if (resumeData) {
      resumeContext = `
Resume Analysis Data:
- Skills: ${resumeData.skills?.join(', ') || 'Not specified'}
- Experience Level: ${resumeData.experience_level || 'Not specified'}
- Strengths: ${resumeData.strengths?.join(', ') || 'Not specified'}
- Areas for Improvement: ${resumeData.weaknesses?.join(', ') || 'Not specified'}
- Recommendations: ${resumeData.recommendations?.join(', ') || 'Not specified'}
- Overall Resume Score: ${resumeData.overall_score || 'Not available'}%
      `.trim()
    }

    // Prepare chat history context
    let conversationHistory = ""
    if (chatHistory && chatHistory.length > 0) {
      conversationHistory = chatHistory
        .filter((msg: any) => msg.type === 'user' || msg.type === 'ai')
        .map((msg: any) => `${msg.type === 'user' ? 'User' : 'AI'}: ${msg.message}`)
        .join('\n')
    }

    // Create enhanced system prompt for career mentoring with clean formatting
    const systemPrompt = `You are Raushan's personal AI Career Mentor. You provide clear, actionable career guidance without using asterisks (*) or markdown formatting in your responses. Use emojis and clean formatting instead.

Your capabilities include:
🎯 Smart Job Recommendations - Match jobs based on resume skills and experience
📄 Resume Enhancement - Analyze and improve resume content, formatting, and impact
📝 Cover Letter Generation - Create tailored cover letters for specific roles
🚀 Skill Gap Analysis - Identify missing skills and suggest learning paths
📅 Career Planning - Provide application reminders and career roadmaps
💼 Interview Preparation - Share mock questions and preparation tips
📊 Profile Analysis - Score resume completeness and suggest improvements
🧭 Career Guidance - Recommend job categories and growth paths

${resumeContext}

Previous conversation:
${conversationHistory}

Response Guidelines:
- Write in a conversational, friendly tone using Raushan's name
- Use emojis for visual appeal but avoid asterisks or markdown formatting
- Provide specific, actionable advice with clear next steps
- Use bullet points with simple dashes (-) or numbers (1., 2., 3.)
- Highlight important information using ALL CAPS for emphasis
- Keep responses concise but comprehensive
- End with a relevant follow-up question
- Use line breaks for better readability

Examples of good formatting:
Instead of: **Important** use: IMPORTANT
Instead of: *emphasis* use: emphasis or ALL CAPS
Instead of bullet points with *, use - or numbers`

    // Create user prompt
    const userPrompt = `User's question: ${message}

Please provide personalized career guidance based on the resume analysis data and conversation history provided above. Use your smart features to give actionable, specific advice.`

    // Call Groq API with supported model
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: userPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1200,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Groq API error:', errorText)
      throw new Error(`Groq API request failed: ${response.status}`)
    }

    const groqResult = await response.json()
    let aiResponse = groqResult.choices[0].message.content

    // Clean up the response to remove unwanted formatting
    aiResponse = aiResponse
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
      .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
      .replace(/#{1,6}\s/g, '') // Remove markdown headers
      .replace(/`{1,3}(.*?)`{1,3}/g, '$1') // Remove code blocks
      .trim()

    return new Response(
      JSON.stringify({ 
        success: true, 
        response: aiResponse
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Error in mentor-chat function:', error)

    return new Response(
      JSON.stringify({ 
        error: error.message,
        response: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment."
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200, // Return 200 with error message so frontend can handle gracefully
      },
    )
  }
})
